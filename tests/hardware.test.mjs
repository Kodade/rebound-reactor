import assert from 'node:assert/strict'
import test from 'node:test'
import { action, chamber, pause, tick } from '../src/game/chamber.ts'
import { hardware } from '../src/game/hardware.ts'

test('gates alternate with open windows, visible charge and an unobstructed center', () => {
  for (const stage of [4, 7, 9]) {
    for (let t = 0; t < 420; t++) {
      const { gates } = hardware(stage, t)
      assert.equal(gates.length, 2)
      assert.ok(gates.some(g => !g.closed))
      assert.ok(gates.every(g => Math.abs(g.x - 400) - g.w / 2 > 100))
    }
    assert.ok(hardware(stage, 419).gates[0].charge > .95)
    assert.ok(hardware(stage, 420).gates[0].closed)
  }
})

test('a fast ball banks once off a live gate and passes through an open or closing gate', () => {
  for (const [ticks, y, reflects] of [[0, 530, true], [200, 530, false], [419, 475, false]]) {
    const game = chamber(4)
    action(game)
    game.ticks = ticks
    game.balls = [{ x: 206, y, vx: 0, vy: -12000 }]
    const cues = tick(game)
    assert.equal(cues.length, Number(reflects))
    assert.equal(game.balls[0].vy, reflects ? 12000 : -12000)
    assert.equal(game.score, 0)
  }
})

test('orbiting pads sweep fast crossings, preserve speed and separate after a bank', () => {
  for (const stage of [6, 8, 10]) {
    const game = chamber(stage)
    action(game)
    const { pads } = hardware(stage, 0).rotors[0]
    assert.notDeepEqual(pads, hardware(stage, 90).rotors[0].pads)
    game.balls = [{ x: pads[0].x + 6, y: 530, vx: 0, vy: -9600 }]
    pause(game)
    tick(game)
    assert.equal(game.ticks, 0)
    action(game)
    assert.deepEqual(tick(game).map(c => c.kind), ['return'])
    const b = game.balls[0]
    assert.ok(b.vy > 0 && b.vx > 0)
    assert.ok(Math.abs(Math.hypot(b.vx, b.vy) - 9600) < 1e-6)
    assert.deepEqual(tick(game), [])
    assert.equal(game.score, 0)
  }
})
