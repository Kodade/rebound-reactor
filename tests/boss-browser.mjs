import assert from 'node:assert/strict'

// Stock exposes the Warden during Lock, then wins four ticks into Echo 2.
// A later catch keeps the core intact through the second ignition.
export function longWarden(turns) {
  const result = []
  let remaining = 1330
  for (const [direction, ticks] of turns) {
    const count = Math.min(remaining, ticks)
    result.push([direction, count])
    remaining -= count
    if (!remaining) break
  }
  return [...result, [1, 3], [0, 217], [-1, 15], [0, 135], [1, 15], [0, 348]]
}

// A centered Fork marks x=256 and x=400. Tap halfway between on the steering strip.
export async function tapForkGap(page) {
  const canvas = await page.locator('canvas').boundingBox()
  const track = await page.locator('#track').boundingBox()
  await page.touchscreen.tap(canvas.x + canvas.width * 328 / 800, track.y + track.height / 2)
}

// [tick, phase, attack, displayed time]. Empty time means ignition.
export function checkpoints(stage, endless, extended) {
  if (stage === 5) return [
    [420, 'I', 'Lock', '1.0s'],
    [540, 'I', 'Lock'],
    [1351, 'II', 'Lock', '0.8s'],
    [1464, 'II', 'Echo 1', '1.2s'],
    [1608, 'II', 'Echo 1'],
    [1632, 'II', 'Echo 2', '1.2s'],
    ...(extended ? [[1776, 'II', 'Echo 2']] : []),
  ]
  if (stage !== 10) return []
  // The standard serve exposes the Overlord before its first Fork.
  if (extended) return [[420, 'I', 'Fork', '1.0s'], [540, 'I', 'Fork']]
  const exposed = endless ? 338 : 334
  return [[exposed, 'II', 'Grid', '1.2s'], [exposed + 144, 'II', 'Grid']]
}

export async function checkAttack(page, [tick, phase, attack, time = '']) {
  const read = async () => page.locator('#boss-phase, #signal [role=status], #impact')
    .evaluateAll(nodes => nodes.map(node => node.checkVisibility() ? node.textContent : ''))
  const expected = ['Boss · Phase ' + phase, (time ? 'Dodge ' : 'Fired · ') + attack, time]
  assert.deepEqual(await read(), expected, 'boss HUD at tick ' + tick)
  if (tick === 420) {
    await page.keyboard.press('Escape')
    await page.evaluate(() => window.advance(240))
    assert.equal(await page.locator('#action').textContent(), 'Resume')
    assert.deepEqual(await read(), expected, 'paused during ' + attack)
    await page.locator('#action').evaluate(button => button.click())
  }
}
