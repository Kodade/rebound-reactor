import { test } from 'node:test'
import assert from 'node:assert/strict'
import { action, aim, chamber, chooseUpgrade, pause, restart, tick, upgrades } from '../src/game/chamber.ts'
import { localBest } from '../src/best.ts'

test('play all ten machines with paddle input, draft nine upgrades, then retry', () => {
  const g = chamber()
  const names = new Set()
  for (let stage = 1; stage <= 10; stage++) {
    names.add(g.name)
    assert.equal(g.stage, stage)
    assert.equal(g.phase, 'ready')
    assert.equal(g.combo + g.slow + g.wide, 0)
    assert.equal(g.upgrades.length, stage - 1)
    const previous = g.score
    action(g)
    for (let i = 0; i < 12000 && g.phase === 'playing'; i++) {
      aim(g, g.balls[0].x)
      if (g.laser?.warning === 1) aim(g, g.laser.x + (g.laser.x > 400 ? -50 : 50))
      tick(g)
      if (g.phase === 'ready') action(g)
    }
    assert.equal(g.core.hp, 0, g.name)
    assert.ok(g.score > previous)
    if (stage === 10) break
    assert.equal(g.phase, 'upgrade')
    assert.equal(new Set(g.choices).size, 3)
    assert.ok(g.choices.every(key => upgrades[key]))
    const frozen = structuredClone(g)
    action(g)
    chooseUpgrade(g, 3)
    tick(g)
    assert.deepEqual(g, frozen)
    const key = g.choices[0]
    chooseUpgrade(g, 0)
    assert.equal(g.upgrades.at(-1), key)
    assert.equal(g.lives, frozen.lives + Number(key === 'repair'))
    assert.equal(g.score, frozen.score)
  }
  assert.equal(names.size, 10)
  assert.equal(g.phase, 'won')
  action(g)
  assert.deepEqual(g, chamber())
})

test('boss attacks lock onto the old position, freeze on pause and fire once', () => {
  for (const stage of [5, 10]) {
    const g = chamber(stage)
    action(g)
    g.ticks = 359
    g.balls = [{ x: 400, y: 550, vx: 0, vy: -60 }] // isolate the attack cycle
    const first = g.bricks[0].x
    assert.equal(tick(g)[0].kind, 'warning')
    assert.notEqual(g.bricks[0].x, first)
    assert.notEqual(g.core.x, 400)
    assert.equal(g.laser.warning, 180)
    pause(g)
    const frozen = structuredClone(g)
    tick(g)
    assert.deepEqual(g, frozen)
    action(g)
    if (stage === 10) aim(g, 600)
    for (let i = 0; i < 179; i++) tick(g)
    assert.equal(g.laser.x, 400)
    assert.equal(g.laser.warning, 1)
    const cues = tick(g).map(c => c.kind)
    assert.deepEqual(cues, stage === 5 ? ['laser', 'miss'] : ['laser'])
    aim(g, 400)
    for (let i = 0; i < 24; i++) tick(g)
    assert.equal(g.lives, stage === 5 ? 2 : 3)
    assert.equal(g.laser, null)
  }
})

// The 12 px hub radius plus the 21 px lane half-width makes 33 px a hit.
for (const offset of [33, 34]) {
  test(`stage 5 laser at ${offset} px from the paddle center at ignition`, () => {
    const g = chamber(5)
    action(g)
    g.ticks = 359
    g.balls = [{ x: 400, y: 550, vx: 0, vy: -60 }]
    assert.equal(tick(g)[0].kind, 'warning')
    aim(g, g.laser.x + offset)
    for (let i = 0; i < 179; i++) tick(g)
    assert.equal(g.laser.warning, 1)
    assert.equal(g.paddle.x - g.laser.x, offset)
    g.combo = 7

    const hit = offset === 33
    assert.deepEqual(tick(g).map(c => c.kind), hit ? ['laser', 'miss'] : ['laser'])
    assert.equal(g.lives, hit ? 2 : 3)
    assert.equal(g.combo, hit ? 0 : 7)
    assert.equal(g.phase, hit ? 'ready' : 'playing')
  })
}

test('last life and immediate restart clear held input, choices and effects', () => {
  const g = chamber(10)
  action(g)
  Object.assign(g, { lives: 1, left: true, combo: 10, wide: 100, upgrades: ['rail'] })
  g.balls = [{ x: 100, y: 647, vx: 0, vy: 500 }]
  tick(g)
  assert.equal(g.phase, 'lost')
  assert.equal(g.lives, 0)
  action(g)
  assert.deepEqual(g, chamber())
  action(g)
  pause(g)
  restart(g)
  assert.deepEqual(g, chamber())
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
