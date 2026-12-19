import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, restart, chamber, pause, rim, step, tick } from '../src/game/chamber.ts'

function advance(game, ticks) {
  return Array.from({ length: ticks }, () => tick(game)).flat()
}

function bank(ticks) {
  const g = chamber()
  action(g)
  g.right = true
  advance(g, ticks)
  g.right = false
  advance(g, 320 - ticks)
  return g
}

test('clockwise tap collects all three, keeps combo on first loss and resets on second', () => {
  const g = bank(16)
  assert.ok(g.pickups.every(p => !p.active))
  assert.equal(g.balls.length, 2)
  assert.ok(g.wide > g.slow && g.slow > 0)
  assert.equal(g.score, 100)
  pause(g)
  const frozen = structuredClone(g)
  advance(g, 1200)
  assert.deepEqual(g, frozen)
  action(g)
  advance(g, 130)
  assert.equal(g.balls.length, 1)
  assert.equal(g.phase, 'playing')
  assert.equal(g.lives, 2)
  assert.equal(g.combo, 2)
  assert.equal(g.score, 300)
  advance(g, 150)
  assert.equal(g.phase, 'ready')
  assert.equal(g.lives, 1)
  assert.equal(g.combo, 0)
  assert.ok(g.missTicks > 0)
  const ready = structuredClone(g)
  advance(g, 600)
  assert.deepEqual(g, ready)
  action(g)
  assert.equal(g.missTicks, 0)
  advance(g, 600)
  assert.equal(g.phase, 'won')
  assert.equal(g.score, 400)
  assert.equal(g.slow, 0)
  assert.ok(g.wide > 0)
  action(g)
  assert.equal(g.stage, 2)
  assert.equal(g.score, 400)
  assert.equal(g.lives, 1)
  assert.equal(g.wide, 0)
  restart(g)
  assert.deepEqual(g, chamber())
})

test('two left turns save both split balls and clear with a full combo', () => {
  const g = chamber()
  action(g)
  g.right = true
  advance(g, 16)
  g.right = false
  advance(g, 252 - 16)
  g.left = true
  advance(g, 94)
  g.left = false
  assert.equal(g.balls.length, 2)
  const first = advance(g, 462 - (252 + 94))
  assert.equal(first.filter(c => c.kind === 'return').length, 1)
  g.left = true
  advance(g, 54)
  g.left = false
  const second = advance(g, 240)
  assert.equal(second.filter(c => c.kind === 'return').length, 1)
  assert.equal(g.phase, 'won')
  assert.equal(g.balls.length, 2)
  assert.equal(g.score, 600)
  assert.equal(g.combo, 3)
  assert.equal(g.lives, 3)
})

test('shallower bank takes both timers without splitting', () => {
  const g = bank(14)
  assert.ok(g.wide && g.slow && g.pickups[2].active)
  assert.equal(g.balls.length, 1)
})

test('slow affects both balls equally and expires independently of wide', () => {
  const g = bank(16)
  const before = structuredClone(g.balls)
  tick(g)
  g.balls.forEach((b, i) => {
    assert.ok(Math.abs(b.x - before[i].x - b.vx * step * .65) < 1e-9)
  })
  const b = { x: 0, y: 0, vx: 1, vy: 0 }
  g.balls = [b]
  advance(g, g.slow - 1)
  assert.equal(g.slow, 1)
  tick(g)
  assert.equal(g.slow, 0)
  assert.ok(g.wide > 0)
  const x = b.x
  tick(g)
  assert.ok(Math.abs(b.x - x - step) < 1e-9)
  advance(g, g.wide)
  assert.equal(g.wide, 0)
})

const escape = () => ({ x: rim - 1, y: 0, vx: 205, vy: 0 })

test('wide catches on its last tick, then the same wrapped contact misses', () => {
  const g = chamber()
  action(g)
  g.wide = 1
  g.shield = 2 * Math.PI - .65
  g.balls = [escape()]
  assert.equal(tick(g)[0].kind, 'return')
  g.balls = [escape()]
  assert.equal(tick(g)[0].kind, 'miss')
})

test('two simultaneous escapes charge once each, stopping at zero', () => {
  for (const lives of [1, 2, 3]) {
    const g = bank(16)
    g.lives = lives
    g.balls = [escape(), escape()]
    assert.equal(tick(g).length, Math.min(lives, 2))
    assert.equal(g.lives, Math.max(0, lives - 2))
    assert.equal(g.phase, lives === 3 ? 'ready' : 'lost')
    assert.equal(g.combo, 0)
    if (!g.lives) {
      action(g)
      assert.deepEqual(g, chamber())
    }
  }
})

test('launch order breaks ties between last target and last life', () => {
  for (const win of [true, false]) {
    const g = bank(16)
    advance(g, 80)
    g.lives = 1
    const hit = { x: -100, y: 58, vx: 100, vy: 0 }
    g.balls = win ? [hit, escape()] : [escape(), hit]
    assert.equal(tick(g).length, 1)
    assert.equal(g.phase, win ? 'won' : 'lost')
    assert.equal(g.score, win ? 600 : 300)
  }
})

test('a fast sweep through the split ring spawns only once and defers movement', () => {
  const g = chamber()
  action(g)
  g.balls = [{ x: 40, y: -62, vx: 14400, vy: 0 }]
  assert.deepEqual(tick(g).map(c => c.kind), ['pickup'])
  assert.equal(g.balls.length, 2)
  assert.equal(g.balls[1].x, 91)
  assert.equal(g.balls[1].y, -62)
  tick(g)
  assert.equal(g.balls.length, 1)
  assert.equal(g.lives, 2)
})
