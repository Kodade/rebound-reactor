import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, aim, chamber, pause, tick } from '../src/game/chamber.ts'

test('ready ball tracks keyboard and clamped pointer, pause drops input and requires resume', () => {
  const g = chamber()
  aim(g, -100)
  assert.equal(g.paddle.x, 72)
  g.right = true
  tick(g)
  assert.ok(g.paddle.x > 72)
  assert.equal(g.balls[0].x, g.paddle.x)
  aim(g, 900)
  assert.equal(g.paddle.x, 728)
  pause(g)
  assert.equal(g.right, false)
  const frozen = structuredClone(g)
  aim(g, 200)
  tick(g)
  assert.deepEqual(g, frozen)
  action(g)
  assert.equal(g.phase, 'ready')
  action(g)
  assert.equal(g.phase, 'playing')
})

test('fast oblique return uses crossing position and only travels the remaining time', () => {
  const g = chamber()
  action(g)
  g.balls = [{ x: 390, y: 518, vx: 12000, vy: 14400 }]
  const cues = tick(g)
  assert.deepEqual(cues, [{ kind: 'return', x: 440, y: 578, combo: 0 }])
  const b = g.balls[0]
  assert.ok(b.vy < 0 && b.vx > 0)
  assert.ok(Math.abs(Math.hypot(b.x - 440, b.y - 578) - Math.hypot(50, 60)) < 1e-8)
})

test('paddle shoulders give opposite banks, preserving speed', () => {
  for (const sign of [-1, 1]) {
    const g = chamber()
    action(g)
    g.balls = [{ x: 400 + sign * 70, y: 577, vx: 0, vy: 420 }]
    tick(g)
    const b = g.balls[0]
    assert.ok(sign * b.vx > 300 && b.vy < -150)
    assert.ok(Math.abs(Math.hypot(b.vx, b.vy) - 420) < 1e-8)
  }
})

test('wall and roof corner reflects both axes and never escapes', () => {
  const g = chamber()
  action(g)
  g.balls = [{ x: 10, y: 10, vx: -480, vy: -480 }]
  tick(g)
  assert.deepEqual(g.balls[0], { x: 12, y: 12, vx: 480, vy: 480 })
})

test('fast hit damages armor once, preserves combo across returns and resets on loss', () => {
  const g = chamber()
  action(g)
  g.bricks = [{ kind: 'armor', x: 400, y: 250, w: 64, h: 32, hp: 3, maxHp: 3 }]
  g.balls = [{ x: 400, y: 350, vx: 0, vy: -18000 }]
  assert.deepEqual(tick(g).map(c => c.kind), ['target'])
  assert.equal(g.bricks[0].hp, 2)
  assert.equal(g.balls[0].y, 350)
  tick(g)
  assert.equal(g.score, 50)
  assert.equal(tick(g)[0].kind, 'return')
  for (let i = 0; i < 3 && g.combo < 2; i++) tick(g)
  assert.equal(g.score, 150)
  g.balls = [{ x: 100, y: 550, vx: 0, vy: 15000 }]
  assert.equal(tick(g)[0].kind, 'miss')
  assert.equal(g.lives, 2)
  assert.equal(g.combo, 0)
  assert.equal(g.bricks[0].hp, 1)
})

test('chained cells blast once each and expose the core without a last brick hunt', () => {
  const g = chamber()
  action(g)
  g.remaining = 3
  g.bricks = [200, 264, 328, 600].map((x, i) => ({
    x, y: 250, hp: 1, maxHp: 1, w: 59, h: 33, kind: i < 2 ? 'explosive' : 'glass',
  }))
  g.balls = [{ x: 200, y: 280, vx: 0, vy: -720 }]
  assert.deepEqual(tick(g).map(c => c.kind), ['target', 'blast', 'target', 'blast', 'target', 'expose'])
  assert.equal(g.score, 300)
  assert.equal(g.remaining, 0)
  assert.equal(g.bricks.length, 0)
  assert.equal(g.core.exposed, true)
  assert.equal(g.phase, 'playing')
})

test('a rail overtaking a vertical ball scores once and pushes the ball clear', () => {
  const g = chamber(3)
  action(g)
  g.bricks = [{ x: 400, y: 152, w: 60, h: 32, hp: 3, maxHp: 3, kind: 'armor' }]
  g.balls = [{ x: 439.1, y: 152, vx: 0, vy: 400 }]
  assert.equal(tick(g).length, 1)
  assert.ok(g.balls[0].vx > 0)
  tick(g)
  assert.equal(g.bricks[0].hp, 2)
})

test('a simultaneous second ball cannot damage the core before exposure', () => {
  const g = chamber()
  action(g)
  g.remaining = 1
  g.bricks = [{ x: 400, y: 250, w: 60, h: 32, hp: 1, maxHp: 1, kind: 'glass' }]
  g.balls = [{ x: 400, y: 278, vx: 0, vy: -480 }, { x: 400, y: 128, vx: 0, vy: -480 }]
  assert.deepEqual(tick(g).map(c => c.kind), ['target', 'expose'])
  assert.equal(g.core.hp, 1)
})
