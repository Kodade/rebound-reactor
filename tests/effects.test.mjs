import assert from 'node:assert/strict'
import { test } from 'node:test'
import { feedback } from '../src/art/effects.ts'
import { action, chamber, tick } from '../src/game/chamber.ts'

test('damage cues snapshot plating and destruction without retaining the brick', () => {
  const g = chamber()
  action(g)
  const brick = { kind: 'steel', x: 400, y: 250, w: 64, h: 32, hp: 2, maxHp: 2 }
  g.bricks = [brick]
  const hit = () => {
    g.balls = [{ x: 400, y: 350, vx: 0, vy: -18000 }]
    return tick(g)[0]
  }
  const first = hit(), second = hit()
  assert.equal(first.material, 'steel')
  assert.equal(first.destroyed, false)
  assert.equal(second.destroyed, true)
  g.core.exposed = true
  g.core.hp = 1
  g.core.x = 400
  g.core.y = 250
  const last = hit()
  assert.equal(last.kind, 'core')
  assert.equal(last.destroyed, true)
  assert.equal(g.phase, 'upgrade')
})

test('chains stagger four blasts, ignore duplicate target flashes and expire', () => {
  const fx = feedback()
  const cue = { x: 20, y: 20, combo: 1 }
  fx.emit({ ...cue, kind: 'target', destroyed: true, material: 'explosive' })
  fx.emit({ ...cue, kind: 'warning' })
  assert.equal(fx.active, 0)
  for (let i = 0; i < 100; i++) fx.emit({ ...cue, kind: 'blast', x: i })
  assert.equal(fx.active, 4)
  fx.advance(.53)
  assert.equal(fx.active, 3)
  fx.advance(.1)
  assert.equal(fx.active, 0)
})

test('busy scenes retain the finishing burst until expiry or immediate reset', () => {
  const fx = feedback()
  const cue = { x: 400, y: 100, combo: 1 }
  fx.emit({ ...cue, kind: 'core', destroyed: true })
  for (let i = 0; i < 100; i++) fx.emit({ ...cue, kind: 'target', material: 'glass', destroyed: true })
  assert.equal(fx.active, 12)
  fx.advance(.5)
  assert.equal(fx.active, 1)
  fx.advance(.23)
  assert.equal(fx.active, 0)
  fx.emit({ ...cue, kind: 'pickup', pickup: 'wide' })
  fx.clear()
  assert.equal(fx.active, 0)
})
