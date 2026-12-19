import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, aim, chamber, tick } from '../src/game/chamber.ts'

test('a destroyed carrier drops a falling capsule that must reach the paddle', () => {
  const g = chamber()
  action(g)
  const carrier = g.bricks.at(-2)
  const { x, y, drop } = carrier
  g.balls = [{ x, y: y + 26, vx: 0, vy: -180 }]
  tick(g)
  assert.equal(g.pickups[0].kind, drop)
  assert.ok(g.pickups[0].y > y)
  assert.equal(g.wide, 0)
  aim(g, x)
  for (let i = 0; i < 250 && !g.wide; i++) tick(g)
  assert.equal(g.wide, 1200)
  assert.equal(g.paddle.w, 208)
  assert.deepEqual(g.pickups, [])
})

test('slow applies equally to split balls, wide expires after its final extended catch', () => {
  const g = chamber()
  action(g)
  g.pickups = ['wide', 'slow', 'split'].map(kind => ({ kind, x: 400, y: 575 }))
  assert.deepEqual(tick(g).map(c => c.pickup), ['wide', 'slow', 'split'])
  assert.equal(g.balls.length, 2)
  const before = structuredClone(g.balls)
  tick(g)
  g.balls.forEach(({x, y}, i) => {
    assert.ok(Math.abs(Math.hypot(x - before[i].x, y - before[i].y) - 410 * .7 / 120) < 1e-8)
  })
  g.wide = 1
  g.balls[0] = { x: 501, y: 577, vx: 0, vy: 400 }
  assert.equal(tick(g)[0].kind, 'return')
  assert.equal(g.paddle.w, 144)
  assert.equal(g.slow, 838)
  g.balls[0] = { x: 501, y: 577, vx: 0, vy: 400 }
  assert.deepEqual(tick(g), [])
  assert.ok(g.balls[0].vy > 0)
})

test('missed capsules expire and split balls cost one life only when the last leaves', () => {
  const g = chamber()
  action(g)
  g.pickups = [{ kind: 'slow', x: 100, y: 654 }]
  const lost = { x: 200, y: 648, vx: 0, vy: 400 }
  g.balls.push({ ...lost })
  tick(g)
  assert.equal(g.lives, 3)
  assert.equal(g.balls.length, 1)
  assert.equal(g.pickups.length + g.slow, 0)
  g.balls = [{ ...lost }, { ...lost }]
  assert.equal(tick(g).length, 1)
  assert.equal(g.lives, 2)
  assert.equal(g.phase, 'ready')
})
