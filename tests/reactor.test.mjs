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
    // The turbine rotates after its fixed gauge. Ignore the Warden's gun pivots.
    arc(x, y, radius) { if (radius === 32) sample.gauge = true },
    rotate(angle) { if (sample.gauge) sample.angle ??= angle },
    fillText(text) { sample.labels.push(text) },
    createRadialGradient(x, y, r, u, v, radius) {
      if (!x && !y) sample.glow ??= radius
      return gradient
    },
    fillRect(x, y, w, h) {
      if (this.fillStyle === '#ff3348') sample.sensor = w
      if (this.fillStyle === '#ff253a') {
        sample.countdown = w
        sample.lanes.push(x)
      }
      if (y === 128 && h === 512 && this.fillStyle === gradient) sample.fired.push([x, w])
      if (w === 24 && h === 18 && y === 587) sample.hub = this.fillStyle
      if (x === 43 && y === 8 && h === 2) sample.bar = this.fillStyle
      if (x === 43 && y === 16 && h === 8) sample.segment = this.fillStyle
    }
  })
  const view = renderer({ clientWidth: 800, getContext: () => c })
  return { ...view, read(game) {
    sample = { labels: [], lanes: [], fired: [] }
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
      assert.deepEqual(frame.lanes, [350])
      assert.equal(frame.labels[1], fraction === .5 ? 'LOCK  0.8s' : 'LOCK  0.4s')
    }
  }
})

test('hub warning includes decimal contact and clears just outside either edge', t => {
  const view = instrument(t)
  const game = chamber(10)
  for (const lanes of [undefined, [225.1, 369.1]]) {
    game.laser = { x: 225.1, w: 42, warning: 90 }
    if (lanes) Object.assign(game.laser, { pattern: 'fork', lanes })
    for (const lane of lanes ?? [game.laser.x]) for (const side of [-1, 1]) {
      game.paddle.x = lane + side * 33
      assert.equal(view.read(game).hub, '#ff3148')
      game.paddle.x += side * 1e-10
      assert.equal(view.read(game).hub, '#39f2e1')
    }
  }
})

test('locked lanes survive exposure and pause, then fire together without a second danger signal', t => {
  const view = instrument(t)
  const game = chamber(20, 'barge', 'endless')
  game.laser = { pattern: 'fork', x: 120, lanes: [120, 264], w: 42, warning: 72, duration: 180 }
  game.paddle.x = 297
  const first = view.read(game)
  assert.deepEqual(first.labels, ['PHASE I', 'FORK  0.6s'])
  assert.deepEqual(first.lanes, [99, 243])
  assert.equal(first.hub, '#ff3148')
  game.core.exposed = true
  const exposed = view.read(game)
  assert.deepEqual(exposed.labels, ['PHASE II', 'FORK  0.6s'])
  assert.deepEqual(exposed.lanes, first.lanes)
  assert.equal(exposed.countdown, first.countdown)
  game.paused = true
  view.update(game, [], 10)
  assert.deepEqual(view.read(game), exposed)
  game.paused = false
  game.paddle.x += .01
  assert.equal(view.read(game).hub, '#39f2e1')
  Object.assign(game.laser, { pattern: 'grid', lanes: [120, 240, 360], duration: 144 })
  const grid = view.read(game)
  assert.equal(grid.sensor, 18.5)
  assert.equal(grid.countdown, 21)
  assert.deepEqual(grid.lanes, [99, 219, 339])
  game.paddle.x = 360
  assert.equal(view.read(game).hub, '#ff3148')
  game.laser.warning = 0
  const pulse = view.read(game)
  assert.deepEqual(pulse.fired, [[99, 42], [219, 42], [339, 42]])
  assert.deepEqual(pulse.labels, ['PHASE II', 'GRID  FIRE'])
  assert.equal(pulse.hub, undefined)
  assert.deepEqual(view.read(chamber()).labels, [])
})

test('each echo identifies its own target and rounds time up until ignition', t => {
  const view = instrument(t)
  const game = chamber(5)
  game.core.exposed = true
  for (const followup of [false, true]) {
    const x = followup ? 680 : 400
    game.laser = { pattern: 'echo', x, lanes: [x], w: 42, duration: 144, warning: 1, followup }
    const frame = view.read(game)
    assert.deepEqual(frame.lanes, [x - 21])
    assert.deepEqual(frame.labels, ['PHASE II', followup ? 'ECHO 2  0.1s' : 'ECHO 1  0.1s'])
  }
})
