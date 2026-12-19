import { test } from 'node:test'
import assert from 'node:assert/strict'
import { angleDelta } from '../src/game/geometry.ts'

test('the shield covers contacts on either side of zero', () => {
  assert.ok(Math.abs(angleDelta(0.1, 2 * Math.PI - 0.1) - 0.2) < 1e-10)
  assert.ok(Math.abs(angleDelta(-0.1, 0.1) + 0.2) < 1e-10)
})
