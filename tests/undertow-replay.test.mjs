import assert from 'node:assert/strict'
import test from 'node:test'
import { route } from './route.mjs'

test('Stock clears Undertow with nine drafts and survives both paired volleys', () => {
  const stages = route('undertow')
  assert.equal(stages.length, 10)
  for (const [i, entry] of stages.entries()) {
    assert.equal(entry.stage, i + 1)
    assert.equal(entry.turns.reduce((sum, [, ticks]) => sum + ticks, 0), entry.ticks)
    assert.ok(entry.score > (stages[i - 1]?.score ?? 0))
    if (i < 9) assert.ok(entry.index >= 0 && entry.index < 3)
    else assert.equal(entry.index, -1)
    if (entry.stage % 5 === 0) {
      const fired = entry.attacks.filter(attack => !attack.warning)
      const [single, pair] = entry.stage === 5 ? ['duet', 'canon'] : ['ribs', 'maw']
      assert.equal(fired[0].pattern, single)
      assert.deepEqual(fired.filter(a => a.pattern === pair).slice(0, 2).map(a => a.followup), [false, true])
    }
  }
  assert.deepEqual(route('undertow'), stages)
})
