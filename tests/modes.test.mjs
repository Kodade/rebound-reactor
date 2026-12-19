import assert from 'node:assert/strict'
import { test } from 'node:test'
import { action, aim, chamber, chooseUpgrade, pause, restart, rigs, tick, width } from '../src/game/chamber.ts'

function checkSpeed(ball, expected) {
  assert.ok(Math.abs(Math.hypot(ball.vx, ball.vy) - expected) < 1e-8)
}

test('default Campaign, difficulty and rig modifiers survive launches and retries', () => {
  assert.deepEqual(chamber(), chamber(1, 'stock', 'campaign', 'normal'))
  for (const [difficulty, lives, factor] of [['easy', 4, .85], ['normal', 3, 1], ['hard', 2, 1.15]]) {
    for (const rig of Object.keys(rigs)) {
      const g = chamber(1, rig, 'campaign', difficulty)
      assert.equal(g.lives, lives)
      action(g)
      for (let i = lives; i > 0; i--) {
        checkSpeed(g.balls[0], 410 * factor * rigs[rig].speed)
        g.balls = []
        tick(g)
        assert.equal(g.phase, i === 1 ? 'lost' : 'ready')
        action(g)
      }
      assert.deepEqual(g, chamber(1, rig, 'campaign', difficulty))
    }
  }
})

test('Endless rotates complete rows on safe rails and changes every chamber between cycles', () => {
  const silhouette = bricks => bricks.map(b => [b.y, b.x, b.kind]).sort()
  for (let stage = 1; stage <= 10; stage++) {
    const base = chamber(stage, 'forge')
    const rows = [...new Set(base.bricks.map(b => b.y))].sort((a, b) => a - b)
    let previous
    // Cover every combination of row offset and mirror parity, including wrap.
    for (let cycle = 0; cycle <= 2 * rows.length; cycle++) {
      const g = chamber(stage + cycle * 10, 'forge', 'endless')
      assert.equal(g.boss, base.boss)
      assert.equal(g.bricks.length, base.bricks.length)
      const layout = silhouette(g.bricks)
      if (previous) assert.notDeepEqual(layout, previous)
      previous = layout
      for (const [index, b] of g.bricks.entries()) {
        const original = base.bricks[index]
        const y = rows[(rows.indexOf(original.y) + cycle) % rows.length]
        const x = cycle % 2 ? width - original.x : original.x
        assert.deepEqual(b, { ...original, x, y })
        // Allow full rail travel and stay between the core and rotor sweep.
        assert.ok(b.x - b.w / 2 >= 34 && b.x + b.w / 2 <= width - 34)
        assert.ok(b.y - b.h / 2 > g.core.y + g.core.h / 2)
        assert.ok(b.y + b.h / 2 < 474 - 38 - 16)
      }
    }
  }
})

test('pointer play clears three full Endless cycles including lasers, pickups and drafts', () => {
  const g = chamber(1, 'forge', 'endless')
  let pickups = 0
  for (let wave = 1; wave <= 30; wave++) {
    const stage = (wave - 1) % 10 + 1
    const base = chamber(stage, 'forge')
    assert.equal(g.wave, wave)
    assert.equal(g.stage, stage)
    assert.equal(g.started, wave !== 1)
    assert.equal(g.required, base.required + 1)
    assert.equal(g.remaining, g.required)
    const before = g.score
    const cues = new Set()
    action(g)
    for (let i = 0; i < 20000 && g.phase === 'playing'; i++) {
      aim(g, g.balls[0].x)
      if (g.laser?.warning === 1) aim(g, g.laser.x + (g.laser.x > 400 ? -50 : 50))
      for (const cue of tick(g)) cues.add(cue.kind)
      if (g.phase === 'ready') action(g)
    }
    assert.equal(g.phase, 'upgrade')
    assert.ok(g.score > before)
    if (cues.has('pickup')) pickups++
    assert.equal(cues.has('laser'), stage % 5 === 0)
    assert.equal(new Set(g.choices).size, 3)
    const { score, lives, upgrades, choices: [pick] } = g
    chooseUpgrade(g, 0)
    assert.equal(g.score, score)
    assert.equal(g.lives, (stage === 10 ? Math.min(3, lives) : lives) + Number(pick === 'repair'))
    assert.deepEqual(g.upgrades, stage === 10 ? [pick] : [...upgrades, pick])
  }
  assert.ok(pickups > 0)
  assert.equal(g.wave, 31)
  assert.equal(g.score, 882050)
})

// Isolate the final core contact to exercise late waves without a long replay.
function finish(g) {
  action(g)
  g.bricks = []
  g.remaining = 0
  g.core.exposed = true
  g.core.hp = 1
  g.balls = [{ x: g.core.x, y: 128, vx: 0, vy: -600 }]
  assert.ok(tick(g).some(c => c.kind === 'core' && c.destroyed))
  assert.equal(g.phase, 'upgrade')
  assert.equal(new Set(g.choices).size, 3)
}

test('pressure saturates after five loops and Reserve applies after the life cap', () => {
  const g = chamber(1, 'barge', 'endless', 'hard')
  for (let wave = 1; wave <= 71; wave++) {
    const bonus = Math.min(5, Math.floor((wave - 1) / 10))
    const base = chamber(g.stage)
    assert.equal(g.wave, wave)
    assert.equal(g.core.hp, base.core.hp + bonus)
    assert.equal(g.core.maxHp, g.core.hp)
    const coolant = g.upgrades.filter(k => k === 'coolant').length
    checkSpeed(g.balls[0], (410 + 17 * (g.stage - 1)) * (1.15 + .05 * bonus) * 1.15 * .9 ** coolant)
    if (wave === 19) g.upgrades = ['twin', 'drill', 'drill', 'drive', 'drive', 'coolant', 'coolant', 'fuse', 'fuse']
    finish(g)
    if (wave === 19) assert.deepEqual(g.choices.toSorted(), ['fuse', 'rail', 'repair'])
    if (g.stage === 10) {
      g.lives = wave === 10 ? 1 : 8
      const frozen = structuredClone(g)
      chooseUpgrade(g, -1)
      assert.deepEqual(g, frozen)
      // Isolate Reserve application from offer ordering.
      g.choices = ['repair']
      chooseUpgrade(g, 0)
      assert.equal(g.lives, wave === 10 ? 2 : 3)
      assert.deepEqual(g.upgrades, ['repair'])
    } else chooseUpgrade(g, 0)
  }
})

test('the boundary draft ignores old caps without clearing the build until selection', () => {
  const g = chamber(10, 'stock', 'endless')
  g.upgrades = ['twin', 'drive', 'drive', 'rail', 'rail', 'rail', 'drill', 'drill', 'repair']
  const fresh = chamber(10, 'stock', 'endless')
  finish(g)
  finish(fresh)
  assert.deepEqual(g.choices, fresh.choices)
  assert.equal(g.upgrades.length, 9)
  const pick = g.choices[0]
  chooseUpgrade(g, 0)
  assert.deepEqual(g.upgrades, [pick])
})

test('Endless laser defeats Net, freezes on pause and retries with the same settings', () => {
  const g = chamber(10, 'dart', 'endless', 'hard')
  action(g)
  g.lives = 1
  g.pickups = [{ x: 400, y: 595, kind: 'net' }]
  g.balls = [{ x: 400, y: 577, vx: 0, vy: 500 }]
  assert.deepEqual(tick(g).map(c => c.kind), ['return', 'pickup'])
  assert.equal(g.net, true)
  g.laser = { x: 400, w: 42, warning: 1, active: 0 }
  pause(g)
  tick(g)
  assert.equal(g.laser.warning, 1)
  action(g)
  assert.deepEqual(tick(g).map(c => c.kind), ['laser', 'miss'])
  assert.equal(g.phase, 'lost')
  action(g)
  assert.deepEqual(g, chamber(1, 'dart', 'endless', 'hard'))
  restart(g, 'stock', 'campaign', 'normal')
  assert.deepEqual(g, chamber())
})
