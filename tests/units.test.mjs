import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, chamber, chooseUpgrade, tick } from '../src/game/chamber.ts'
import { sweep } from '../src/game/geometry.ts'

test('parallel sweeps reject misses and separating contacts, including exact boundaries', () => {
  const box = { x: 60, y: 80, w: 42, h: 22 }
  const b = { x: 30, y: 80, vx: 0, vy: 0 }
  assert.equal(sweep(b, -80, 0, box), undefined)
  assert.deepEqual(sweep(b, 80, 0, box), { t: 0, side: true })
  assert.equal(sweep(b, 0, 40, box), undefined)
  assert.deepEqual(sweep({ ...b, x: 60, y: 10 }, 0, 100, box), { t: .5, side: false })
})

test('stacked upgrades change launch, power, paddle speed and width', () => {
  const g = chamber()
  for (const key of ['rail', 'rail', 'drive', 'coolant', 'twin', 'drill']) {
    Object.assign(g, { phase: 'upgrade', choices: [key], slow: 80, wide: 50 })
    chooseUpgrade(g, 0)
  }
  assert.equal(g.paddle.w, 192)
  assert.equal(g.slow + g.wide, 0)
  g.right = true
  tick(g)
  assert.ok(Math.abs(g.paddle.x - 400 - 760 * 1.25 / 120) < 1e-8)
  action(g)
  assert.equal(g.balls.length, 2)
  const [a, b] = g.balls
  assert.equal(a.vx, -b.vx)
  assert.ok(Math.abs(Math.hypot(a.vx, a.vy) - (410 + 17 * 6) * .9) < 1e-8)
  g.balls = [{ x: 400, y: 130, vx: 0, vy: -500 }]
  g.core.exposed = true
  g.bricks = []
  tick(g)
  assert.equal(g.core.hp, 0)
})
