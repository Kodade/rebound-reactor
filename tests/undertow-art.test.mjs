import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chamber } from '../src/game/chamber.ts'
import { tide } from '../src/game/tide.ts'
import { renderer } from '../src/render.ts'

function instrument(t) {
  let frame, builds = 0
  const gradient = { addColorStop() {} }
  const context = methods => new Proxy({
    createLinearGradient: () => gradient, createRadialGradient: () => gradient, ...methods,
  }, { get: (target, key) => target[key] ?? (() => {}) })
  const offscreen = context({ fillText() { builds++ } })
  globalThis.document = { createElement: () => ({ getContext: () => offscreen }) }
  globalThis.devicePixelRatio = 1
  globalThis.Path2D = function () { return offscreen }
  t.after(() => {
    delete globalThis.document
    delete globalThis.devicePixelRatio
    delete globalThis.Path2D
  })
  const c = context({
    drawImage(sprite, x, y) { if (y === -76) frame.housing = sprite },
    fillText(label) { frame.labels.push(label) },
    fillRect(x, y, w) {
      if (this.fillStyle === '#ff253a') frame.lanes.push([x, w])
      if (this.fillStyle === '#ff3951') frame.charge++
    },
    translate(x, y) { frame.origin = [x, y] },
    scale(x) { frame.direction = x },
    stroke() { if (this.strokeStyle === '#65edff') frame.arrows.push([...frame.origin, frame.direction]) },
    arc(x, y, r) { frame.circle = [x, y, r] },
    fill() { if (this.fillStyle === '#e4b3ff') frame.pistons.push(frame.circle) },
  })
  const canvas = { clientWidth: 320, getContext: () => c }
  const view = renderer(canvas)
  return (game, size = 320) => {
    canvas.clientWidth = size
    frame = { arrows: [], pistons: [], labels: [], lanes: [], charge: 0 }
    view.draw(game)
    return { ...frame, builds }
  }
}

test('switching at the same stage invalidates the bay and restores original boss art', t => {
  const draw = instrument(t)
  const original = draw(chamber(5))
  const game = chamber(5, 'stock', 'undertow')
  const submerged = draw(game)
  assert.notEqual(submerged.housing, original.housing)
  assert.equal(submerged.builds, original.builds + 1)
  assert.equal(draw(game).builds, submerged.builds)
  assert.equal(draw(game, 360).builds, submerged.builds + 1)
  const back = draw(chamber(15, 'stock', 'endless'), 360)
  assert.equal(back.builds, submerged.builds + 2)
  assert.equal(back.housing, original.housing)
  assert.deepEqual(back.arrows, [])
  assert.deepEqual(back.pistons, [])
})

test('with animation frozen every arrow points with its jet and every bumper tracks its hitbox', t => {
  const draw = instrument(t)
  for (let stage = 1; stage <= 10; stage++) {
    const game = chamber(stage, 'stock', 'undertow')
    for (const ticks of [0, 90, 180, 270]) {
      game.ticks = ticks
      const { jets, pistons } = tide(stage, ticks)
      const frame = draw(game)
      assert.deepEqual(frame.arrows, jets.flatMap(({ x, y, direction }) => Array(3).fill([x, y, direction])))
      assert.deepEqual(frame.pistons, pistons.map(({ x, y, r }) => [x, y, r]))
    }
  }
})

test('both bosses keep pending locks on exposure and identify the second volley', t => {
  const draw = instrument(t)
  for (const [stage, first, second, lanes] of [[5, 'duet', 'canon', [100, 700]], [10, 'ribs', 'maw', [160, 320, 480, 640]]]) {
    const game = chamber(stage, 'stock', 'undertow')
    game.laser = { pattern: first, x: lanes[0], lanes, w: 42, duration: 180, warning: 90 }
    const locked = draw(game)
    assert.deepEqual(locked.labels, ['PHASE I', first.toUpperCase() + '  0.8s'])
    assert.deepEqual(locked.lanes, lanes.map(x => [x - 21, 21]))
    game.core.exposed = true
    assert.deepEqual(draw(game).lanes, locked.lanes)
    Object.assign(game.laser, { pattern: second, duration: 144, warning: 1, followup: true })
    const next = draw(game)
    assert.deepEqual(next.labels, ['PHASE II', second.toUpperCase() + ' 2  0.1s'])
    assert.ok(next.charge > locked.charge && locked.charge > 0)
  }
})
