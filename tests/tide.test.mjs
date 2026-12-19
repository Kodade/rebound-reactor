import assert from 'node:assert/strict'
import test from 'node:test'
import { deflect, hardware, obstacleHit } from '../src/game/hardware.ts'
import { ballRadius, step } from '../src/game/model.ts'
import { applyJets, tide } from '../src/game/tide.ts'

test('Undertow introduces jets then pistons and replaces all legacy hardware', () => {
  assert.equal(tide(1, 0).pistons.length, 0)
  assert.equal(tide(2, 0).jets.length, 0)
  for (let stage = 1; stage <= 10; stage++) {
    const original = hardware(stage, 70)
    assert.deepEqual(hardware(stage, 70, 'campaign'), original)
    assert.deepEqual(hardware(stage, 70, 'endless'), original)
    assert.deepEqual(original.jets, [])
    assert.deepEqual(original.pistons, [])
    const layout = tide(stage, 70)
    assert.deepEqual(hardware(stage, 70, 'undertow'), { gates: [], rotors: [], ...layout })
    assert.ok(layout.jets.length + layout.pistons.length > 0)
    if (stage === 5 || stage === 10) assert.ok(layout.jets.length && layout.pistons.length)
  }
})

test('a full stroke leaves wall banks, central approach, bricks and paddle clear', () => {
  for (let stage = 1; stage <= 10; stage++) {
    for (let tick = 0; tick < 360; tick++) {
      const { jets, pistons } = tide(stage, tick)
      const boxes = [...jets, ...pistons.map(p => ({ ...p, w: 2 * p.r, h: 2 * p.r }))]
      for (const [i, box] of boxes.entries()) {
        assert.ok(Math.abs(box.x - 400) - box.w / 2 >= 100)
        assert.ok(Math.abs(box.x - 400) + box.w / 2 <= 360)
        assert.ok(box.y - box.h / 2 > 402 + 2 * ballRadius)
        assert.ok(box.y + box.h / 2 <= 524)
        for (const other of boxes.slice(i + 1)) {
          assert.ok(Math.abs(box.x - other.x) > (box.w + other.w) / 2)
        }
      }
    }
  }
})

test('jets bend both ways, keep speed and never flatten or reverse a shot', () => {
  const { jets } = tide(1, 0)
  for (const { x, y, direction } of jets) {
    for (const vy of [-410, 410]) {
      const ball = { x, y, vx: 0, vy }
      for (let i = 1; i <= 180; i++) {
        applyJets(ball, jets)
        if (i === 20) assert.ok(ball.vx * direction > 90)
        assert.ok(Math.abs(Math.hypot(ball.vx, ball.vy) - 410) < 1e-8)
        assert.ok(ball.vy / vy > .22)
      }
    }
  }
  const center = { x: 400, y: 474, vx: 80, vy: -540 }
  const before = { ...center }
  applyJets(center, jets)
  assert.deepEqual(center, before)
})

test('glancing piston shots coast with a jet and turn gradually against it', () => {
  const { jets } = tide(1, 0)
  for (const { x, y, direction } of jets) {
    for (const vy of [-110, 110]) {
      const vx = direction * Math.sqrt(500 ** 2 - vy ** 2)
      const withJet = { x, y, vx, vy }
      applyJets(withJet, jets)
      assert.deepEqual(withJet, { x, y, vx, vy })

      const against = { x, y, vx: -vx, vy }
      applyJets(against, jets)
      assert.ok(direction * (against.vx + vx) > 0)
      assert.ok(against.vy / vy > 1)
      assert.ok(Math.abs(Math.hypot(against.vx, against.vy) - 500) < 1e-8)
      const angle = Math.atan2(against.vx, Math.abs(against.vy))
      assert.ok(Math.abs(angle - Math.atan2(-vx, Math.abs(vy)) - direction * 1.5 * step) < 1e-12)
    }
  }
})

test('piston sweeps a grazing shot during a partial tick and separates under Slow', () => {
  const prev = hardware(2, 0, 'undertow'), next = hardware(2, 1, 'undertow')
  const { x, y, r } = prev.pistons[0]
  const travel = step * .7
  const ball = { x: x + r + ballRadius + .4, y, vx: 0, vy: 320 }
  const hit = obstacleHit(ball, 0, ball.vy * travel / 2, .5, prev, next)
  assert.ok(hit.t > 0 && hit.t < 1)
  ball.y += ball.vy * travel * hit.t / 2
  deflect(ball, hit, travel)
  assert.ok((ball.vx - hit.mx / travel) * hit.nx + ball.vy * hit.ny > 0)
  assert.ok(Math.abs(Math.hypot(ball.vx, ball.vy) - 320) < 1e-8)
  const left = (1 - hit.t) / 2
  assert.equal(obstacleHit(ball, ball.vx * travel * left, ball.vy * travel * left, left, prev, next), undefined)
})

test('fast crossing banks on the first piston even when traversing both in reverse order', () => {
  const prev = hardware(2, 0, 'undertow'), next = hardware(2, 1, 'undertow')
  const ball = { x: 750, y: 470, vx: -700 / step, vy: 0 }
  const hit = obstacleHit(ball, -700, 0, 1, prev, next)
  assert.ok(hit.t > .15 && hit.t < .17)
  deflect(ball, hit, step)
  assert.ok(ball.vx > 0 && Math.abs(ball.vy) >= .22 * 700 / step)
  assert.ok(Math.abs(Math.hypot(ball.vx, ball.vy) - 700 / step) < 1e-8)
})
