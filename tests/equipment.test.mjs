import assert from 'node:assert/strict'
import test from 'node:test'
import { localEquipment } from '../src/equipment.ts'

const key = 'rebound-reactor.equipment'
const initial = { cleared: 0, selected: 'stock' }

function memory() {
  const data = new Map()
  const store = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  }
  return { data, store, open: () => localEquipment(() => store) }
}

test('each paddle unlocks at its milestone and stays selected across reloads', () => {
  const { open } = memory()
  let equipment = open()
  assert.deepEqual(equipment.read(), initial)
  for (const [stage, rig] of [[1, 'barge'], [5, 'dart'], [10, 'forge']]) {
    const before = equipment.clear(stage - 1)
    assert.deepEqual(equipment.select(rig), before)
    assert.deepEqual(equipment.clear(stage), { ...before, cleared: stage })
    const expected = { cleared: stage, selected: rig }
    assert.deepEqual(equipment.select(rig), expected)
    equipment = open()
    assert.deepEqual(equipment.read(), expected)
  }
  assert.deepEqual(equipment.select('stock'), { cleared: 10, selected: 'stock' })
})

test('invalid inputs and locked selections do not write', () => {
  const { data, open } = memory()
  const equipment = open()
  for (const stage of [-1, 0, 1.5, 11, Infinity, NaN, '5']) assert.deepEqual(equipment.clear(stage), initial)
  for (const rig of ['forge', 'other', 'constructor', '__proto__', ['stock'], null]) {
    assert.deepEqual(equipment.select(rig), initial)
  }
  assert.equal(data.size, 0)
})

test('stale tabs merge progress and preserve the latest choice on clear', () => {
  const { open } = memory()
  const a = open(), b = open()
  a.clear(1)
  a.select('barge')
  b.clear(5)
  b.select('dart')
  assert.deepEqual(a.clear(2), { cleared: 5, selected: 'dart' })
  b.clear(10)
  a.select('forge')
  assert.deepEqual(open().read(), { cleared: 10, selected: 'forge' })
})

test('unknown saves and Best stay intact while progress survives in a spare slot', () => {
  const valid = { version: 1, cleared: 5, selected: 'dart' }
  for (const raw of ['{', 'null', ...[
    { version: 2 }, { extra: true }, { selected: 'unknown' }, { selected: 'forge' },
    { cleared: 5.5 }, { cleared: 11 }, { cleared: -1 }, { cleared: '5' },
  ].map(change => JSON.stringify({ ...valid, ...change }))]) {
    const { data, open } = memory()
    data.set(key, raw)
    data.set('rebound-reactor.best', '{"version":1,"best":700}')
    const original = [...data]
    const equipment = open()
    assert.deepEqual(equipment.read(), initial)
    equipment.clear(1)
    equipment.select('barge')
    assert.deepEqual(open().read(), { cleared: 1, selected: 'barge' })
    for (const [slot, value] of original) assert.equal(data.get(slot), value)
  }
})

test('denied access, failed reads and occupied slots allow session play', () => {
  const deny = () => { throw Error('denied') }
  const { data, open } = memory()
  data.set(key, 'unknown')
  data.set(key + '.v1', 'future')
  const original = [...data]
  for (const equipment of [localEquipment(deny), localEquipment(() => ({ getItem: deny })), open()]) {
    equipment.clear(5)
    equipment.select('dart')
    assert.deepEqual(equipment.read(), { cleared: 5, selected: 'dart' })
  }
  assert.deepEqual([...data], original)
})

test('failed writes retain session choices over older data until storage recovers', () => {
  const { store, open } = memory()
  const equipment = open()
  equipment.clear(1)
  const write = store.setItem
  store.setItem = () => { throw Error('full') }
  equipment.clear(10)
  equipment.select('forge')
  const expected = { cleared: 10, selected: 'forge' }
  assert.deepEqual(equipment.read(), expected)
  store.setItem = write
  equipment.clear(2)
  assert.deepEqual(open().read(), expected)
})
