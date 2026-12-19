import assert from 'node:assert/strict'
import test from 'node:test'
import { action, aim, chamber, pause, tick } from '../src/game/chamber.ts'

// Keep the ball away from machinery while exercising precise attack boundaries.
function setup(stage, exposed = false) {
  const g = chamber(stage, 'barge')
  action(g)
  g.ticks = 359
  g.balls = [{ x: 400, y: 550, vx: 0, vy: -12 }]
  if (exposed) {
    g.core.exposed = true
    g.bricks = []
    g.remaining = 0
  }
  return g
}

function advance(g, ticks) {
  for (let i = 0; i < ticks; i++) assert.deepEqual(tick(g), [])
}

for (const stage of [5, 10]) {
  test('exposure preserves a locked volley and queues phase II on stage ' + stage, () => {
    const g = setup(stage)
    const first = stage === 5 ? 'lock' : 'fork'
    const second = stage === 5 ? 'echo' : 'grid'
    assert.equal(tick(g)[0].pattern, first)
    const locked = structuredClone(g.laser)
    aim(g, 450)
    g.remaining = 1
    g.bricks = [{ x: 200, y: 250, hp: 1, maxHp: 1, w: 59, h: 33, kind: 'glass' }]
    g.balls.push({ x: 200, y: 280, vx: 0, vy: -720 })
    assert.deepEqual(tick(g).map(c => c.kind), ['target', 'expose'])
    g.balls.pop()
    assert.deepEqual(g.laser, { ...locked, warning: 179 })
    advance(g, 178)
    assert.equal(tick(g)[0].pattern, first)
    assert.equal(g.laser.active, 24)
    aim(g, 400)
    advance(g, 23)
    assert.equal(tick(g)[0].pattern, second)
    assert.equal(g.laser.warning, g.laser.duration)
    assert.ok(g.laser.duration >= 120)
    assert.equal(g.lives, 3)
  })
}

test('Fork and Grid hit both decimal edges of every lane but spare tiny gaps', () => {
  for (const exposed of [false, true]) {
    const g = setup(10, exposed)
    aim(g, exposed ? 325.1 : 225.1)
    tick(g)
    advance(g, g.laser.warning - 1)
    for (const lane of g.laser.lanes) for (const side of [-1, 1]) {
      for (const gap of [0, 1e-10]) {
        const shot = structuredClone(g)
        aim(shot, lane + side * (33 + gap))
        assert.deepEqual(tick(shot).map(c => c.kind), gap ? ['laser'] : ['laser', 'miss'])
        assert.equal(shot.lives, gap ? 3 : 2)
      }
    }
  }
})

test('Echo retargets once after the pulse and freezes during either countdown', () => {
  const g = setup(5, true)
  tick(g)
  for (const followup of [false, true]) {
    assert.equal(g.laser.followup, followup)
    assert.deepEqual(g.laser.lanes, [g.paddle.x])
    assert.equal(g.laser.warning, 144)
    aim(g, g.paddle.x + 50)
    advance(g, 143)
    pause(g)
    const frozen = structuredClone(g)
    advance(g, 30)
    assert.deepEqual(g, frozen)
    action(g)
    assert.equal(tick(g)[0].pattern, 'echo')
    advance(g, 23)
    aim(g, g.paddle.x + 20)
    assert.deepEqual(tick(g).map(c => c.kind), followup ? [] : ['warning'])
  }
  assert.equal(g.laser, null)
  advance(g, 120)
})

test('widest Barge can dodge inward from either stop with keys or pointer', () => {
  for (const exposed of [false, true]) for (const side of [-1, 1]) {
    const g = setup(10, exposed)
    g.upgrades = ['rail', 'rail', 'rail']
    g.pickups = [{ kind: 'wide', x: 400, y: 596 }]
    g.ticks--
    tick(g)
    assert.equal(g.paddle.w, 316)
    aim(g, 400 + side * 400)
    tick(g)
    const { x, lanes, warning, w } = g.laser
    assert.equal(w, 42)
    assert.equal(lanes.length, exposed ? 3 : 2)
    assert.equal(lanes[0], x)
    for (const lane of lanes) {
      assert.ok(lane >= 158 && lane <= 642)
      for (const offset of [48, 60]) assert.ok(Math.abs(x - side * offset - lane) > 33)
    }
    g.left = side > 0
    g.right = side < 0
    advance(g, 8)
    g.left = g.right = false
    advance(g, warning - 9)
    for (const lane of lanes) for (const offset of [33, 34]) {
      const pointer = structuredClone(g)
      pointer.net = true
      aim(pointer, lane - side * offset)
      assert.deepEqual(tick(pointer).map(c => c.kind), offset === 33 ? ['laser', 'miss'] : ['laser'])
      assert.equal(pointer.lives, offset === 33 ? 2 : 3)
    }
    assert.deepEqual(tick(g).map(c => c.kind), ['laser'])
  }
})

test('loss cancels Echo even on simultaneous last-ball loss or a pending retarget', () => {
  for (const when of ['hit', 'overlap', 'active', 'followup']) {
    const g = setup(5, true)
    tick(g)
    advance(g, 143)
    if (when === 'active' || when === 'followup') {
      aim(g, 450)
      tick(g)
      advance(g, 23)
      if (when === 'followup') {
        tick(g)
        advance(g, 143)
      }
    }
    if (when === 'overlap' || when === 'active') g.balls[0].y = 660
    assert.equal(tick(g).filter(c => c.kind === 'miss').length, 1)
    assert.equal(g.lives, 2)
    assert.equal(g.laser, null)
    action(g)
    g.balls = [{ x: 400, y: 550, vx: 0, vy: -12 }]
    advance(g, 359)
    assert.equal(tick(g)[0].pattern, 'echo')
    assert.equal(g.laser.followup, false)
  }
})

test('final core strike clears a simultaneous volley before damage or draft', () => {
  for (const stage of [5, 10]) {
    const g = setup(stage, true)
    tick(g)
    advance(g, g.laser.warning - 1)
    g.core.hp = 1
    g.balls = [{ x: g.core.x, y: 128, vx: 0, vy: -400 }]
    assert.deepEqual(tick(g).map(c => c.kind), ['core'])
    assert.equal(g.phase, stage === 5 ? 'upgrade' : 'won')
    assert.equal(g.laser, null)
    assert.equal(g.lives, 3)
    if (stage === 10) {
      action(g)
      assert.deepEqual(g, chamber(1, 'barge'))
    }
  }
})

test('Stock pointer inputs survive every pattern in Campaign and three Endless cycles', () => {
  for (const mode of ['campaign', 'endless']) {
    for (const wave of mode === 'campaign' ? [5, 10] : [5, 10, 15, 20, 25, 30]) {
      const g = chamber(wave, 'stock', mode)
      action(g)
      const fired = new Set()
      while (g.phase === 'playing' && g.ticks < 15000) {
        aim(g, g.balls[0].x)
        if (g.laser?.warning === 1) aim(g, g.laser.x + (g.laser.x > 400 ? -50 : 50))
        for (const c of tick(g)) {
          if (c.kind === 'laser') fired.add(g.laser.followup ? 'followup' : c.pattern)
        }
      }
      assert.equal(g.lives, 3)
      assert.equal(g.core.hp, 0)
      assert.deepEqual([...fired], g.stage === 5 ? ['lock', 'echo', 'followup'] : ['fork', 'grid'])
    }
  }
})
