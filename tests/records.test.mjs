import assert from 'node:assert/strict'
import test from 'node:test'
import { action, ballRadius, chamber, chooseUpgrade, restart, tick } from '../src/game/chamber.ts'
import { achievements, localRecords } from '../src/records.ts'

const key = 'rebound-reactor.records'
const legacy = 'rebound-reactor.best'

function memory() {
  const data = new Map()
  const store = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  }
  return { data, store, open: () => localRecords(() => store) }
}

function finish(g, records) {
  Object.assign(g.core, { exposed: true, hp: 1 })
  g.remaining = 0
  g.bricks = []
  g.balls = [{ x: g.core.x, y: g.core.y + g.core.h / 2 + ballRadius + 1, vx: 0, vy: -480 }]
  records.observe(g, tick(g))
  assert.equal(g.core.hp, 0)
  records.observe(g, tick(g))
}

test('Endless counts each destroyed core once and reaches the next cycle only after the pick', () => {
  const { open } = memory()
  const records = open()
  const g = chamber(1, 'stock', 'endless', 'hard')
  records.observe(g, tick(g))
  assert.equal(records.read().maxWave, 0)
  for (let wave = 1; wave <= 20; wave++) {
    action(g)
    if (wave === 1) records.start(g)
    finish(g, records)
    const s = open().read()
    assert.equal(s.clears, wave)
    assert.equal(s.maxWave, wave)
    assert.equal(s.wins + s.hardWins, 0)
    assert.equal(s.runs, 1)
    assert.equal(s.bests['endless-hard'], g.score)
    const loop = achievements(s).find(a => a.goal === 11)
    assert.equal(loop.value >= loop.goal, wave >= 11)
    chooseUpgrade(g, 0)
    records.observe(g, tick(g))
    assert.equal(open().read().maxWave, wave + 1)
  }
})

test('Campaign wins on the final core only, with separate Hard progress', () => {
  const { open } = memory()
  for (const difficulty of ['normal', 'hard']) {
    const records = open()
    const g = chamber(9, 'stock', 'campaign', difficulty)
    action(g)
    records.start(g)
    const before = records.read()
    finish(g, records)
    assert.equal(records.read().wins, before.wins)
    chooseUpgrade(g, 0)
    action(g)
    finish(g, records)
    records.flush()
    assert.equal(open().read().wins, before.wins + 1)
    assert.equal(before.bests['campaign-' + difficulty], 0)
  }
  const s = open().read()
  assert.deepEqual([s.runs, s.wins, s.hardWins, s.clears, s.maxWave], [2, 2, 1, 4, 0])
  const goals = achievements(s)
  assert.equal(new Set(goals.map(a => a.id)).size, goals.length)
  assert.ok(goals.length >= 7 && goals.length <= 9)
  assert.deepEqual(goals.filter(a => a.value >= a.goal).map(a => a.id).sort(), ['campaign', 'clear', 'hard'])
})

test('count destroyed bricks, catches and peak combo even on loss, without counting re-serves', () => {
  const { open } = memory()
  const records = open()
  const g = chamber()
  action(g)
  records.start(g)
  records.observe(g, [
    { kind: 'target', destroyed: false, combo: 18 },
    { kind: 'target', destroyed: true, combo: 19 },
    { kind: 'blast', combo: 19 },
    { kind: 'target', destroyed: true, combo: 20 },
    { kind: 'pickup', pickup: 'net', combo: 20 },
    { kind: 'return', pickup: 'net', combo: 20 },
  ])
  while (g.lives) {
    g.balls = []
    records.observe(g, tick(g))
    if (g.lives) action(g)
  }
  assert.equal(g.phase, 'lost')
  const s = open().read()
  assert.deepEqual([s.runs, s.bricks, s.pickups, s.maxCombo, s.clears], [1, 2, 1, 20, 0])
  action(g)
  records.observe(g, tick(g))
  assert.deepEqual(records.read(), s)
  action(g)
  records.start(g)
  restart(g)
  assert.deepEqual(open().read(), { ...s, runs: 2 })
})

test('six independent scores, with legacy Best reserved for Normal Campaign', () => {
  const { data, open } = memory()
  data.set(legacy, JSON.stringify({ version: 1, best: 900 }))
  const records = open()
  const expected = {}
  let score = 1000
  for (const mode of ['campaign', 'endless']) {
    for (const difficulty of ['easy', 'normal', 'hard']) {
      const g = chamber(1, 'stock', mode, difficulty)
      const id = mode + '-' + difficulty
      assert.equal(records.best(g), id === 'campaign-normal' ? 900 : 0)
      expected[id] = g.score = ++score
      assert.equal(records.best(g), score)
      records.flush()
    }
  }
  assert.deepEqual(JSON.parse(data.get(key)).bests, expected)
  assert.deepEqual(open().read().bests, {
    ...expected, 'undertow-easy': 0, 'undertow-normal': 0, 'undertow-hard': 0,
  })
  assert.deepEqual(JSON.parse(data.get(legacy)), { version: 1, best: expected['campaign-normal'] })
})

test('frame reads and hits stay in memory until a checkpoint', () => {
  let accesses = 0
  const { store, open } = memory()
  const records = localRecords(() => { accesses++; return store })
  const g = chamber()
  records.start(g)
  const initial = accesses
  for (let i = 1; i <= 120; i++) {
    g.score = i * 50
    records.observe(g, [{ kind: 'target', combo: i, destroyed: true }])
    assert.equal(records.best(g), g.score)
    assert.equal(records.read().bricks, i)
  }
  assert.equal(accesses, initial)
  records.flush()
  assert.deepEqual(open().read(), records.read())
})

test('read-only refresh imports another tab’s run and Best without publishing pending progress', () => {
  const { open, store } = memory()
  const a = open(), b = open()
  const g = chamber()
  b.start(g)
  b.best({ ...g, score: 1050 })
  b.flush()
  a.refresh()
  assert.equal(a.read().runs, 1)
  assert.equal(a.best(g), 1050)

  a.observe({ ...g, score: 1500 }, [{ kind: 'pickup', combo: 1 }])
  b.observe(g, [{ kind: 'pickup', combo: 2 }])
  b.flush()
  const write = store.setItem
  let writes = 0
  store.setItem = () => { writes++ }
  a.refresh()
  a.refresh()
  assert.equal(writes, 0)
  assert.equal(a.read().pickups, 2)
  assert.equal(a.best(g), 1500)
  store.setItem = write
  a.flush()
  assert.deepEqual(open().read(), a.read())
})

test('stale tabs merge pending increments once, including after a failed write', () => {
  const { open, store } = memory()
  const a = open(), b = open()
  const g = chamber()
  a.start(g)
  b.start(g)
  const write = store.setItem
  store.setItem = () => { throw Error('full') }
  a.observe(g, [{ kind: 'pickup', combo: 5 }])
  a.flush()
  store.setItem = write
  b.observe(g, [{ kind: 'pickup', combo: 7 }])
  b.best({ ...g, score: 100 })
  b.flush()
  a.refresh()
  a.flush()
  a.flush()
  const s = open().read()
  assert.deepEqual([s.runs, s.pickups, s.maxCombo, s.bests['campaign-normal']], [2, 2, 7, 100])
})

test('unknown records, equipment and future Best survive spare and session saves', () => {
  const { data, open } = memory()
  open().flush()
  const save = JSON.parse(data.get(key))
  for (const raw of ['{', { ...save, version: 2 }, { ...save, extra: true }, { ...save, runs: -1 },
    { ...save, bests: { ...save.bests, future: 15 } }, { ...save, bests: {} }]) {
    data.clear()
    data.set(key, typeof raw === 'string' ? raw : JSON.stringify(raw))
    data.set(legacy, '{"version":42,"best":250}')
    data.set('rebound-reactor.equipment', 'untouched')
    const original = new Map(data)
    const g = chamber()
    const records = open()
    assert.equal(records.best(g), 250)
    g.score = 500
    records.best(g)
    records.start(g)
    assert.equal(open().read().runs, 1)
    assert.equal(open().best(chamber()), 500)
    for (const [k, v] of original) assert.equal(data.get(k), v)
    data.set(key + '.v1', 'occupied')
    const protectedData = new Map(data)
    records.start(g)
    assert.equal(records.read().runs, 2)
    assert.deepEqual(data, protectedData)
  }
})

test('blocked storage retains session achievements and best through retry', () => {
  const records = localRecords(() => { throw Error('blocked') })
  const g = chamber(10)
  action(g)
  records.start(g)
  finish(g, records)
  const score = g.score
  restart(g)
  records.refresh()
  assert.equal(records.best(g), score)
  assert.equal(records.read().wins, 1)
})

const undertow = key + '.undertow'
const dive = (difficulty, score) => ({ mode: 'undertow', difficulty, score, started: true, wave: 10 })

test('upgrading a v0.6.0 save retains all six scores and adds three independent Undertow bests', () => {
  const { data, store, open } = memory()
  const old = {
    version: 1, runs: 17, wins: 2, hardWins: 1, clears: 33, bricks: 123, pickups: 8, maxCombo: 5, maxWave: 14,
    bests: { 'campaign-easy': 1, 'campaign-normal': 2, 'campaign-hard': 3,
      'endless-easy': 4, 'endless-normal': 5, 'endless-hard': 6 },
  }
  data.set(key, JSON.stringify(old))
  data.set(legacy, '{"version":1,"best":2}')
  data.set('rebound-reactor.equipment', 'untouched')
  const writes = []
  const write = store.setItem
  store.setItem = (k, v) => { writes.push(k); write(k, v) }
  const records = open()
  records.flush()
  assert.deepEqual(writes, [])
  for (const [i, level] of ['easy', 'normal', 'hard'].entries()) {
    assert.equal(records.best(dive(level, 0)), 0)
    records.best(dive(level, 100 + i))
  }
  records.flush()
  records.refresh()
  records.flush()
  assert.deepEqual(writes, [undertow])
  const bests = { 'undertow-easy': 100, 'undertow-normal': 101, 'undertow-hard': 102 }
  assert.deepEqual(JSON.parse(data.get(undertow)), { version: 1, bests })
  assert.deepEqual(open().read().bests, { ...old.bests, ...bests })
  assert.deepEqual(JSON.parse(data.get(key)), old)
})

test('Undertow counts both campaign achievements and shared totals without touching Endless waves', () => {
  const { open } = memory()
  const records = open()
  const g = dive('hard', 500)
  records.start(g)
  const core = [{ kind: 'core', destroyed: true, combo: 3 }]
  records.observe({ ...g, phase: 'upgrade' }, core)
  assert.equal(open().read().wins, 0)
  records.observe({ ...g, phase: 'won', score: 700 }, core)
  const s = open().read()
  assert.deepEqual([s.runs, s.clears, s.wins, s.hardWins, s.maxWave], [1, 2, 1, 1, 0])
  assert.deepEqual(achievements(s).filter(a => a.value >= a.goal).map(a => a.id), ['clear', 'campaign', 'hard'])
  assert.equal(open().best(dive('hard', 0)), 700)
})

test('interleaved tabs retry each failed slot independently and retain higher Undertow scores', () => {
  for (const blocked of [key, undertow]) {
    const { store, open } = memory()
    const a = open(), b = open()
    const write = store.setItem
    store.setItem = (k, v) => {
      if (k === blocked) throw Error('full')
      write(k, v)
    }
    a.best(dive('hard', 300))
    a.best(dive('easy', 200))
    a.start(dive('hard', 0))
    assert.equal(open().read().runs, blocked === key ? 0 : 1)
    assert.equal(open().best(dive('hard', 0)), blocked === undertow ? 0 : 300)
    store.setItem = write
    b.best(dive('hard', 400))
    b.best(dive('normal', 100))
    b.start(chamber())
    a.refresh()
    assert.equal(a.best(dive('hard', 0)), 400)
    assert.equal(open().best(dive('easy', 0)), blocked === undertow ? 0 : 200)
    a.flush()
    b.flush()
    const s = open().read()
    assert.equal(s.runs, 2)
    assert.deepEqual(['easy', 'normal', 'hard'].map(d => s.bests['undertow-' + d]), [200, 100, 400])
  }
})

test('unknown Undertow slots survive spare saves and session-only retries', () => {
  const { data, open } = memory()
  for (const raw of ['{', '{"version":2}', '{"version":1,"bests":{"future":5}}']) {
    data.clear()
    data.set(undertow, raw)
    const records = open()
    records.best(dive('normal', 25))
    records.flush()
    assert.equal(open().best(dive('normal', 0)), 25)
    data.set(undertow + '.v1', 'occupied')
    records.best(dive('normal', 50))
    records.start(dive('normal', 0))
    records.refresh()
    assert.equal(records.best(dive('normal', 0)), 50)
    assert.equal(open().read().runs, 1)
    assert.equal(data.get(undertow), raw)
    assert.equal(data.get(undertow + '.v1'), 'occupied')
  }
})
