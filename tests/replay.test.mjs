import assert from 'node:assert/strict'
import test from 'node:test'
import { route } from './route.mjs'

test('keyboard replay clears ten stages with nine picks and dodges both bosses', () => {
  const stages = route()
  assert.equal(stages.length, 10)
  for (const [i, stage] of stages.entries()) {
    assert.equal(stage.stage, i + 1)
    assert.equal(stage.turns.reduce((sum, [, duration]) => sum + duration, 0), stage.ticks)
    assert.ok(stage.score > (stages[i - 1]?.score ?? 0))
    if (i < 9) assert.ok(stage.index >= 0 && stage.index < 3)
    if (stage.stage >= 4) assert.ok(stage.ticks > 5 * 120 && stage.ticks < 60 * 120)
    if (stage.stage % 5 === 0) assert.ok(stage.dodges >= 2)
  }
  assert.deepEqual(route(), stages)
})
