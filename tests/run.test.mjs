import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, chamber, pause, tick } from '../src/game/chamber.ts'
import { localBest } from '../src/best.ts'
import { route } from './route.mjs'

test('ten launches and timed Right presses clear the run and retry from scratch', () => {
  const game = chamber()
  const scores = [600, 1600, 2600, 4100, 6200, 8300, 11100, 14700, 19200, 22000]
  for (const [index, turns] of route.entries()) {
    assert.equal(game.stage, index + 1)
    assert.equal(game.phase, 'ready')
    assert.equal(game.combo, 0)
    assert.equal(game.wide + game.slow, 0)
    assert.ok(game.pickups.every(p => p.active))
    action(game)
    for (let t = 0; t < 1500 && game.phase === 'playing'; t++) {
      game.right = turns.some(([start, duration]) => t >= start && t < start + duration)
      tick(game)
    }
    assert.equal(game.phase, 'won', 'stage ' + game.stage)
    assert.equal(game.lives, 3)
    assert.equal(game.score, scores[index])
    action(game)
  }
  assert.deepEqual(game, chamber())
})

test('boss moves only during flight and pauses in place', () => {
  const game = chamber(10)
  tick(game)
  assert.equal(game.rotation, 0)
  action(game)
  tick(game)
  assert.ok(game.targets[0].y > 0)
  pause(game)
  const frozen = structuredClone(game)
  tick(game)
  assert.deepEqual(game, frozen)
})

test('a grazing bank passes plate 5 without earning a second hit', () => {
  const game = chamber(10)
  game.shield = Math.PI / 2 + .2461
  action(game)
  for (let i = 0; i < 220; i++) tick(game)
  assert.equal(game.targets[5].active, true)
  assert.equal(game.score, 100)
  assert.equal(game.combo, 1)
})

test('a fast ball clips a rotating plate between tick endpoints', () => {
  const game = chamber(10)
  game.balls = [{ x: 106, y: -29.7, vx: 40 * 120, vy: 0 }]
  action(game)
  tick(game)
  assert.equal(game.targets[0].active, false)
  assert.equal(game.score, 100)
})

test('a return uses only the remaining part of the plate orbit', () => {
  // Travel 60 to the rim and 140 back. The plate moves away from the bank.
  for (const [clearance, hit] of [[29.64, true], [29.69, false]]) {
    const game = chamber(10)
    game.pickups = []
    game.balls = [{ x: 172, y: 0, vx: 200 * 120, vy: 0 }]
    game.shield = Math.asin(clearance / (232 - 126)) * .48 / (Math.PI / 3)
    action(game)
    const cues = tick(game)
    assert.equal(cues[0].kind, 'return')
    assert.equal(game.targets[0].active, !hit)
  }
})

test('a second ball crossing the eye before exposure cannot win', () => {
  const game = chamber(10)
  for (const plate of game.targets.slice(1)) plate.active = false
  game.balls = [
    { x: 0, y: 0, vx: 120 * 120, vy: 0 },
    { x: 80, y: 0, vx: 0, vy: 100 * 120 },
  ]
  action(game)
  tick(game)
  assert.equal(game.targets[6].active, true)
  assert.equal(game.score, 100)
})

test('the slowed second ball clips the reverse eye during its sweep', () => {
  const game = chamber(10)
  for (const plate of game.targets) plate.active = false
  game.targets.push({ x: 80, y: 0, active: true })
  game.slow = 2
  game.balls.push({ x: 60, y: 29.78, vx: 40 * 120 / .65, vy: 0 })
  action(game)
  tick(game)
  assert.equal(game.phase, 'won')
  assert.equal(game.score, 100)
})

test('record survives reload, lower scores and inaccessible storage', () => {
  const data = new Map()
  const storage = () => ({ getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) })
  const best = localBest(storage)
  assert.equal(best(0), 0)
  assert.equal(best(600), 600)
  assert.equal(localBest(storage)(200), 600)
  assert.equal(JSON.parse(data.get('rebound-reactor.best')).version, 1)
  for (const unavailable of [() => { throw Error() }, () => ({ getItem: () => null, setItem: () => { throw Error() } })]) {
    const session = localBest(unavailable)
    session(400)
    assert.equal(session(0), 400)
  }
})

test('unexpected records stay byte-for-byte intact when improving the best', () => {
  const key = 'rebound-reactor.best'
  for (const raw of ['{', 'null', '{"version":1,"best":-1}', '{"version":0,"best":500}', '{"version":2,"best":500}']) {
    const data = new Map([[key, raw]])
    const storage = () => ({ getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) })
    const best = localBest(storage)
    assert.equal(best(0), raw.includes('500') ? 500 : 0)
    best(600)
    assert.equal(data.get(key), raw)
    assert.equal(localBest(storage)(0), 600)
  }
})
