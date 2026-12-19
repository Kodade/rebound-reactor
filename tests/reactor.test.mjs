import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chamber } from '../src/game/chamber.ts'
import { step } from '../src/game/model.ts'
import { renderer } from '../src/render.ts'

// Record only the moving layer. Cached canvases draw into a separate context.
function instrument(t) {
  const gradient = { addColorStop() {} }
  const context = overrides => new Proxy({
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    ...overrides
  }, { get: (target, key) => target[key] ?? (() => {}) })
  const offscreen = context()
  globalThis.document = { createElement: () => ({ getContext: () => offscreen }) }
  globalThis.devicePixelRatio = 1
  globalThis.Path2D = function () { return offscreen }
  t.after(() => {
    delete globalThis.document
    delete globalThis.devicePixelRatio
    delete globalThis.Path2D
  })
  let sample
  const c = context({
    rotate(angle) { sample.angle ??= angle },
    createRadialGradient(x, y, r, u, v, radius) {
      if (!x && !y) sample.glow ??= radius
      return gradient
    },
    fillRect(x, y, w, h) {
      if (this.fillStyle === '#ff3348') sample.sensor = w
      if (this.fillStyle === '#ff253a') sample.countdown = w
      if (x === 43 && y === 8 && h === 2) sample.bar = this.fillStyle
      if (x === 43 && y === 16 && h === 8) sample.segment = this.fillStyle
    }
  })
  const view = renderer({ clientWidth: 800, getContext: () => c })
  return { ...view, read(game) {
    sample = {}
    view.draw(game)
    return sample
  } }
}

test('a long launch wait does not amplify speed changes on hit, exposure or damage', t => {
  const view = instrument(t)
  const game = chamber()
  view.update(game, [], 70)
  const before = view.read(game)
  game.remaining -= 5
  view.update(game, [], step)
  const hit = view.read(game)
  assert.ok(Math.abs(hit.angle - before.angle - .7 * step) < 1e-9)
  game.remaining = 0
  Object.assign(game.core, { exposed: true, hp: 2, maxHp: 2 })
  view.update(game, [], step)
  const exposed = view.read(game)
  assert.ok(Math.abs(exposed.angle - hit.angle - 1.7 * step) < 1e-9)
  assert.ok(Math.abs(exposed.glow - (70 + 4 * Math.sin(210 + 9 * step))) < 1e-9)
  game.core.hp--
  view.update(game, [], step)
  const damaged = view.read(game)
  assert.ok(Math.abs(damaged.angle - exposed.angle - 2.2 * step) < 1e-9)
  assert.ok(Math.abs(damaged.glow - (70 + 4 * Math.sin(210 + 17 * step))) < 1e-9)
  game.paused = true
  view.update(game, [], 1)
  assert.deepEqual(view.read(game), damaged)
  view.clear()
  assert.equal(view.read(game).angle, 0)
  assert.equal(view.read(game).glow, 70)
})

test('both indicator rows light at exactly one fifth even without effects updates', t => {
  const view = instrument(t)
  for (const stage of [6, 9]) {
    const game = chamber(stage)
    game.remaining = game.required * 4 / 5 + 1
    const below = view.read(game)
    assert.equal(below.bar, '#87422b')
    assert.equal(below.segment, '#57352d')
    game.remaining--
    const exact = view.read(game)
    assert.equal(exact.bar, '#ff9f32')
    assert.equal(exact.segment, '#ffbf48')
  }
})

test('boss sensors and warning countdown follow game state with decoration frozen', t => {
  const view = instrument(t)
  for (const stage of [5, 10]) {
    const game = chamber(stage)
    game.laser = { x: 400, w: 100, warning: 90 }
    for (const fraction of [.5, .75]) {
      game.laser.warning = 180 * (1 - fraction)
      const frame = view.read(game)
      assert.equal(frame.sensor, 37 * fraction)
      assert.equal(frame.countdown, 100 * fraction)
      assert.equal(frame.angle, 0)
    }
  }
})
