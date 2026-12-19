import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, aim, chamber, chooseUpgrade, pause, restart, rigs, tick } from '../src/game/chamber.ts'

const variants = ['barge', 'dart', 'forge']

test('Stock stays standard and every alternate paddle has five reachable drops from Ignition', () => {
  assert.equal(chamber().rig, 'stock')
  assert.deepEqual(Object.values(rigs).map(r => r.unlock), [0, 1, 5, 10])
  const original = ['wide', 'slow', 'split']
  for (let stage = 1; stage <= 10; stage++) {
    for (const rig of ['stock', ...variants]) {
      const drops = chamber(stage, rig).bricks.flatMap(b => b.drop ?? [])
      assert.deepEqual(new Set(drops), new Set(rig === 'stock' ? original : [...original, 'net', 'pierce']))
    }
  }
  // Serve into different lanes and chase the oldest falling drop with pointer input.
  for (const rig of variants) {
    const caught = new Set()
    for (const x of [100, 110, 130, 220, 300, 350, 450]) {
      const g = chamber(1, rig)
      aim(g, x)
      action(g)
      for (let i = 0; i < 800 && g.phase === 'playing'; i++) {
        aim(g, g.pickups[0]?.x ?? g.balls[0].x)
        for (const cue of tick(g)) if (cue.kind === 'pickup') caught.add(cue.pickup)
      }
    }
    assert.deepEqual(caught, new Set([...original, 'net', 'pierce']), rig)
  }
})

test('rig stats stack with Rail, Drive, Coolant, Twin and Wide across drafts', () => {
  for (const [rig, width, speed] of [['stock', 144, 1], ['barge', 180, 1.15], ['dart', 120, .85], ['forge', 108, 1]]) {
    const g = chamber(1, rig)
    assert.equal(g.started, false)
    aim(g, 0)
    assert.equal(g.paddle.x, width / 2)
    assert.equal(g.balls[0].x, width / 2)
    action(g)
    assert.equal(g.started, true)
    for (const key of ['rail', 'drive', 'coolant', 'twin']) {
      Object.assign(g, { phase: 'upgrade', choices: [key] })
      chooseUpgrade(g, 0)
      assert.equal(g.rig, rig)
      assert.equal(g.started, true)
    }
    assert.equal(g.paddle.w, width + 24)
    g.right = true
    tick(g)
    assert.equal(g.paddle.x, 400 + 950 / 120)
    g.right = false
    aim(g, 400)
    action(g)
    assert.equal(g.balls.length, 2)
    for (const b of g.balls) assert.ok(Math.abs(Math.hypot(b.vx, b.vy) - 478 * speed * .9) < 1e-8)
    g.pickups = [{ kind: 'wide', x: g.paddle.x + g.paddle.w / 2 + 57, y: 575 }]
    tick(g)
    assert.equal(g.paddle.w, width + 24 + 64)
    restart(g)
    assert.deepEqual(g, chamber(1, rig))
    restart(g, 'stock')
    assert.deepEqual(g, chamber())
  }
})

function catchDrops(g, ...kinds) {
  g.pickups = kinds.map(kind => ({ kind, x: g.paddle.x, y: 575 }))
  assert.deepEqual(tick(g).map(c => c.pickup), kinds)
}

test('Net caps at one, returns one split ball with residual travel and preserves combo', () => {
  const g = chamber(1, 'dart')
  action(g)
  catchDrops(g, 'net', 'net', 'split', 'pierce')
  g.combo = 8
  for (const b of g.balls) Object.assign(b, { x: 50, y: 630, vx: 0, vy: 2400 })
  const [cue] = tick(g)
  assert.equal(cue.kind, 'return')
  assert.equal(cue.pickup, 'net')
  assert.equal(g.net, false)
  assert.deepEqual(g.balls, [{ x: 50, y: 612, vx: 0, vy: -2400 }])
  assert.equal(g.combo, 8)
  assert.equal(g.lives, 3)
  assert.equal(g.pierce, 719)
  g.balls[0].vy = 4800
  tick(g)
  assert.equal(g.lives, 2)
  assert.equal(g.started, true)
  assert.equal(g.pierce, 0)
})

test('Pierce refreshes, freezes and destroys successive plates through its final tick', () => {
  const g = chamber(1, 'barge')
  action(g)
  catchDrops(g, 'pierce')
  tick(g)
  catchDrops(g, 'pierce')
  assert.equal(g.pierce, 720)
  pause(g)
  tick(g)
  assert.equal(g.pierce, 720)
  action(g)
  g.balls = [{ x: 400, y: 400, vx: 0, vy: -1 }]
  for (let i = 0; i < 719; i++) tick(g)
  assert.equal(g.pierce, 1)
  g.bricks = [300, 240, 180].map(y => ({ x: 400, y, w: 59, h: 33, kind: 'armor', hp: 3, maxHp: 3 }))
  g.balls = [{ x: 400, y: 330, vx: 0, vy: -12000 }]
  assert.deepEqual(tick(g).map(c => c.destroyed), [true, true])
  assert.equal(g.balls[0].y, 230)
  assert.equal(g.pierce, 0)
  assert.equal(tick(g)[0].destroyed, false)
  assert.equal(g.bricks[0].hp, 2)
  assert.ok(g.balls[0].vy > 0)
})

test('Forge stacks with Drill on direct hits only, Pierce still banks off core, gates and walls', () => {
  const g = chamber(4, 'forge')
  action(g)
  g.upgrades = ['drill']
  const plate = { x: 400, y: 230, w: 59, h: 33, kind: 'armor', hp: 3, maxHp: 3 }
  const neighbor = { ...plate, x: 528 }
  g.bricks = [plate, { ...plate, x: 464, kind: 'explosive', hp: 1 }, neighbor]
  g.balls = [{ x: 400, y: 256, vx: 0, vy: -400 }, { x: 464, y: 256, vx: 0, vy: -400 }]
  tick(g)
  assert.deepEqual(g.bricks, [neighbor])
  assert.equal(neighbor.hp, 2)
  g.pierce = 100
  g.bricks = []
  Object.assign(g.core, { exposed: true, hp: 5, maxHp: 5 })
  g.balls = [{ x: 400, y: 128, vx: 0, vy: -400 }, { x: 206, y: 489, vx: 0, vy: -400 },
    { x: 10, y: 400, vx: -400, vy: 0 }]
  assert.equal(tick(g)[1].hardware, true)
  assert.equal(g.core.hp, 2)
  assert.ok(g.balls[0].vy > 0 && g.balls[1].vy > 0 && g.balls[2].vx > 0)
})

test('laser ignition bypasses Net and all temporary powers clear on loss, draft and victory', () => {
  for (const stage of [5, 10]) {
    const g = chamber(stage, 'forge')
    action(g)
    for (const laser of [true, false]) {
      catchDrops(g, 'net', 'pierce', 'slow', 'wide')
      g.pickups.push({ kind: 'net', x: 400, y: 300 })
      if (laser) g.laser = { x: 400, w: 42, warning: 1, active: 0 }
      else {
        g.bricks = []
        Object.assign(g.core, { exposed: true, hp: 1 })
        g.balls = [{ x: 400, y: 128, vx: 0, vy: -400 }]
      }
      tick(g)
      assert.equal(g.phase, laser ? 'ready' : stage === 5 ? 'upgrade' : 'won')
      assert.equal(g.lives, 2)
      assert.equal(g.started, true)
      assert.equal(g.net, false)
      assert.equal(g.pierce + g.wide + g.slow, 0)
      assert.equal(g.paddle.w, 108)
      assert.deepEqual(g.pickups, [])
      action(g)
    }
    if (stage === 10) assert.deepEqual(g, chamber(1, 'forge'))
  }
})
