import assert from 'node:assert/strict'
import test from 'node:test'
import { route } from './route.mjs'

test('Normal Campaign preserves the v0.4.0 Stock score trace', () => {
  assert.deepEqual(route().map(stage => stage.score), [
    18600, 38600, 66350, 100300, 156400, 179350, 218050, 241650, 283500, 363450,
  ])
})

test('Normal Endless completes two cycles without ending or losing score', () => {
  const waves = route('endless')
  assert.equal(waves.length, 20)
  for (const [i, wave] of waves.entries()) {
    assert.equal(wave.stage, i % 10 + 1)
    assert.ok(wave.score > (waves[i - 1]?.score ?? 0))
    assert.ok(wave.index >= 0 && wave.index < 3)
  }
})
