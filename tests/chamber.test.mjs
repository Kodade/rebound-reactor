import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, restart, chamber, pause, polar, rim, tick } from '../src/game/chamber.ts'

function advance(game, frames) {
  return Array.from({ length: frames }, () => tick(game)).flat()
}

test('three banks using only launch and clockwise key presses', () => {
  const game = chamber()
  action(game)
  assert.deepEqual(advance(game, 110).map(c => c.kind), ['return'])
  for (let i = 1; i <= 3; i++) {
    game.right = true
    advance(game, 80)
    game.right = false
    advance(game, 156)
    assert.equal(game.score, i * (i + 1) * 50)
  }
  assert.equal(game.phase, 'won')
  assert.equal(game.balls.length, 1)
  assert.ok(game.pickups.every(p => p.active))
  assert.equal(game.lives, 3)
  restart(game)
  assert.deepEqual(game, chamber())
})

test('each uncovered serve costs one life, loss freezes and retry clears input', () => {
  const game = chamber()
  for (let i = 2; i >= 0; i--) {
    action(game)
    game.left = true
    assert.deepEqual(advance(game, 300).map(c => c.kind), ['miss'])
    assert.equal(game.lives, i)
  }
  assert.equal(game.phase, 'lost')
  game.right = true
  action(game)
  assert.deepEqual(game, chamber())
})

test('pause freezes play until explicit resume and drops held keys', () => {
  const game = chamber()
  action(game)
  game.right = true
  pause(game)
  const frozen = structuredClone(game)
  advance(game, 100)
  assert.deepEqual(game, frozen)
  action(game)
  tick(game)
  assert.equal(game.shield, frozen.shield)
  assert.ok(game.balls[0].y > frozen.balls[0].y)
})

test('fast oblique crossing uses the wrapped contact, not the endpoint', () => {
  const game = chamber()
  action(game)
  game.shield = Math.PI * 2 - 0.04
  const p = polar(0.04, rim)
  game.balls[0] = { x: p.x - 50, y: p.y - 50, vx: 18000, vy: 18000 }
  assert.deepEqual(tick(game).map(c => c.kind), ['return'])
  assert.ok(Math.hypot(game.balls[0].x, game.balls[0].y) < rim)
  assert.ok(game.balls[0].vx < 0)
  assert.equal(game.lives, 3)
})

test('swept target scores once, stays cleared after a miss', () => {
  const game = chamber()
  action(game)
  game.balls[0] = { x: 0, y: 0, vx: 0, vy: -24000 }
  assert.deepEqual(advance(game, 2).map(c => c.kind), ['target', 'miss'])
  action(game)
  game.balls[0] = { x: 0, y: 0, vx: 0, vy: -24000 }
  assert.deepEqual(tick(game), [])
  assert.equal(game.score, 100)
})

test('the same incoming ball banks differently at center and either shoulder', () => {
  const returns = [-0.24, 0, 0.24].map(offset => {
    const game = chamber()
    game.shield = Math.PI / 2 + offset
    action(game)
    advance(game, 110)
    return game.balls[0]
  })
  assert.ok(returns[0].vx < -100)
  assert.ok(Math.abs(returns[1].vx) < 1e-8)
  assert.ok(returns[2].vx > 100)
  for (const ball of returns) assert.ok(ball.vy < 0)
})
