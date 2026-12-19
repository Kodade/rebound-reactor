import assert from 'node:assert/strict'
import test from 'node:test'
import { action, aim, chamber, chooseUpgrade, laserTouchesHub, pause, restart, rigs, tick } from '../src/game/chamber.ts'
import { undertow } from '../src/game/undertow.ts'

test('ten new silhouettes use the standard rails and leave original layouts intact', () => {
  const layouts = new Set()
  assert.equal(undertow.length, 10)
  for (const [i, [name, rows]] of undertow.entries()) {
    for (const row of rows) assert.match(row, /^[gsax.]{11}$/)
    const original = chamber(i + 1)
    const dive = chamber(i + 1, 'stock', 'undertow')
    assert.equal(dive.name, name)
    assert.equal(dive.boss, [5, 10].includes(i + 1))
    assert.deepEqual(chamber(i + 1, 'stock', 'endless').bricks, original.bricks)
    for (const g of [original, dive]) {
      layouts.add(JSON.stringify(g.bricks.map(({ x, y }) => [x, y])))
      assert.ok(g.required > 0 && g.required < g.bricks.length)
    }
  }
  assert.equal(layouts.size, 20)
})

test('nine drafts, a finite victory and clean retries on every rig and difficulty', () => {
  for (const rig of Object.keys(rigs)) for (const difficulty of ['easy', 'normal', 'hard']) {
    const g = chamber(1, rig, 'undertow', difficulty)
    for (let stage = 1; stage <= 10; stage++) {
      assert.deepEqual([g.mode, g.stage, g.wave, g.upgrades.length], ['undertow', stage, stage, stage - 1])
      action(g)
      g.core.exposed = true
      g.core.hp = 1
      g.bricks = []
      g.balls = [{ x: 400, y: 128, vx: 0, vy: -400 }]
      tick(g)
      assert.equal(g.phase, stage === 10 ? 'won' : 'upgrade')
      if (stage < 10) {
        assert.equal(new Set(g.choices).size, 3)
        const score = g.score
        chooseUpgrade(g, 0)
        assert.equal(g.score, score)
      }
    }
    assert.deepEqual(g.choices, [])
    action(g)
    assert.deepEqual(g, chamber(1, rig, 'undertow', difficulty))
    restart(g, rig, 'campaign')
    assert.deepEqual(g, chamber(1, rig, 'campaign', difficulty))
  }
})

// Hold a slow ball above the paddle to isolate the warning clock.
function fight(stage, exposed, x) {
  const g = chamber(stage, 'barge', 'undertow')
  action(g)
  g.balls = [{ x: 400, y: 560, vx: 0, vy: -1 }]
  g.upgrades = ['rail', 'rail', 'rail']
  g.pickups = [{ x: 400, y: 596, kind: 'wide' }]
  g.ticks = 358
  tick(g)
  assert.equal(g.paddle.w, 316)
  aim(g, x)
  if (exposed) {
    g.core.exposed = true
    g.bricks = []
    g.remaining = 0
  }
  const [warning] = tick(g)
  assert.equal(warning.kind, 'warning')
  assert.equal(warning.pattern, g.laser.pattern)
  return g
}

function quiet(g, ticks) {
  for (let i = 0; i < ticks; i++) assert.deepEqual(tick(g), [])
}

for (const [stage, first, second] of [[5, 'duet', 'canon'], [10, 'ribs', 'maw']]) {
  test(first + ' stays locked across exposure, then ' + second + ' warns twice', () => {
    const g = fight(stage, false, 240)
    assert.equal(g.laser.pattern, first)
    const locked = structuredClone(g.laser)
    aim(g, 360)
    g.remaining = 1
    g.bricks = [{ x: 200, y: 230, w: 59, h: 33, hp: 1, maxHp: 1, kind: 'glass' }]
    g.balls.push({ x: 200, y: 258, vx: 0, vy: -600 })
    assert.deepEqual(tick(g).map(c => c.kind), ['target', 'expose'])
    g.balls.pop()
    assert.deepEqual(g.laser, { ...locked, warning: 179 })
    quiet(g, 178)
    assert.equal(tick(g)[0].pattern, first)
    quiet(g, 23)
    for (const followup of [false, true]) {
      assert.equal(tick(g)[0].pattern, second)
      assert.equal(g.laser.followup, followup)
      assert.equal(g.laser.warning, 144)
      assert.deepEqual(g.laser.lanes, stage === 5
        ? (followup ? [500, 300] : [360, 440])
        : (followup ? [160, 320, 480, 640] : [80, 240, 400, 560, 720]))
      aim(g, followup ? 400 : 500)
      quiet(g, 143)
      pause(g)
      const frozen = structuredClone(g)
      quiet(g, 30)
      assert.deepEqual(g, frozen)
      action(g)
      assert.deepEqual(tick(g).map(c => c.kind), ['laser'])
      quiet(g, 23)
    }
    quiet(g, 1)
    assert.equal(g.laser, null)
  })

  test(first + ' and ' + second + ' leave a keyboard escape at either widest stop', () => {
    for (const exposed of [false, true]) for (const wall of [0, 800]) {
      const g = fight(stage, exposed, wall)
      const { warning, lanes } = g.laser
      assert.equal(warning, exposed ? 144 : 180)
      assert.ok(laserTouchesHub(g.laser, g.paddle.x))
      g.right = wall === 0
      g.left = !g.right
      quiet(g, 9)
      g.left = g.right = false
      quiet(g, warning - 10)
      for (const lane of lanes) {
        const hit = structuredClone(g)
        aim(hit, lane)
        assert.deepEqual(tick(hit).map(c => c.kind), ['laser', 'miss'])
        assert.equal(hit.lives, 2)
        assert.equal(hit.laser, null)
      }
      assert.deepEqual(tick(g).map(c => c.kind), ['laser'])
      assert.equal(g.lives, 3)
    }
  })
}

test('Ribs alternates banks even before exposure', () => {
  const g = fight(10, false, 400)
  assert.deepEqual(g.laser.lanes, [160, 320, 480, 640])
  quiet(g, 179)
  assert.equal(tick(g)[0].kind, 'laser')
  quiet(g, 539)
  assert.equal(tick(g)[0].pattern, 'ribs')
  assert.deepEqual(g.laser.lanes, [80, 240, 400, 560, 720])
})

test('a centered Siren lock stays visible and costs only one life across both lanes', () => {
  const g = fight(5, false, 400)
  const [left, right] = g.laser.lanes
  assert.equal(left + right, 800)
  assert.ok(right - left > g.laser.w)
  quiet(g, 179)
  assert.deepEqual(tick(g).map(c => c.kind), ['laser', 'miss'])
  assert.equal(g.lives, 2)
})

test('last-ball loss cancels paired attacks and retry resets the bank and input', () => {
  for (const stage of [5, 10]) {
    const g = fight(stage, true, 200)
    aim(g, 400)
    quiet(g, 143)
    assert.equal(tick(g)[0].kind, 'laser')
    quiet(g, 23)
    assert.equal(tick(g)[0].kind, 'warning')
    assert.equal(g.laser.followup, true)
    g.lives = 1
    g.combo = 9
    g.left = true
    g.balls[0].y = 660
    assert.deepEqual(tick(g).map(c => c.kind), ['miss'])
    assert.equal(g.phase, 'lost')
    assert.equal(g.laser, null)
    action(g)
    assert.deepEqual(g, chamber(1, 'barge', 'undertow'))
  }
})
