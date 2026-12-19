import assert from 'node:assert/strict'

// Pause a second before the first ignition. Check every subsequent lock and shot.
export function undertowChecks(attacks) {
  return attacks.map(({ tick, exposed, pattern, followup, warning }, i) => {
    const name = { duet: 'Duet', canon: 'Canon', ribs: 'Ribs', maw: 'Maw' }[pattern]
    const pair = pattern === 'canon' || pattern === 'maw'
    const delay = i === 0 ? 60 : 0
    return [tick + delay, exposed ? 'II' : 'I', pair ? name + (followup ? ' 2' : ' 1') : name,
      warning ? ((warning - delay) / 120).toFixed(1) + 's' : '']
  })
}

export async function dive(stages, { page, setup, play, tapOrClick, click, advance, value, hasTouch, checkServe }) {
  await click('sound')
  await click('effects')
  const scores = {}
  for (const [difficulty, lives] of [['easy', 4], ['hard', 2]]) {
    await setup(difficulty, lives, 0, 'undertow')
    const box = await page.locator('canvas').boundingBox()
    const track = await page.locator('#track').boundingBox()
    const x = box.x + box.width / 4
    if (hasTouch) await page.touchscreen.tap(x, track.y + track.height / 2)
    else await page.mouse.click(x, box.y + box.height / 2)
    await page.keyboard.press('Space')
    await advance(1)
    await checkServe()
    await advance(119)
    scores[difficulty] = Number(await value('score'))
    assert.ok(scores[difficulty] > 0)
    await page.keyboard.press('Escape')
    await click('restart')
    assert.equal(Number(await value('score')), 0)
    assert.equal(Number(await value('best')), scores[difficulty])
  }

  await setup('normal', 3, 0, 'undertow')
  for (const entry of stages) {
    assert.equal(await value('stage'), String(entry.stage).padStart(2, '0') + ' / 10')
    await play(entry, 'undertow')
    if (!entry.label) break
    const choices = page.locator('#choices button:visible')
    assert.equal(await choices.count(), 3)
    await tapOrClick(choices.nth(entry.index))
    assert.ok((await value('loadout')).includes(entry.label))
    assert.ok(await page.locator('#setup').isHidden())
  }
  assert.equal(await page.locator('#overlay h2').textContent(), 'Undertow cleared')
  await tapOrClick(page.locator('#action'))
  assert.equal(await value('settings'), 'undertow · normal')
  assert.equal(await value('stage'), '01 / 10')
  assert.equal(Number(await value('score')), 0)
  assert.equal(await value('loadout'), 'Stock paddle')
  assert.equal(Number(await value('best')), stages.at(-1).score)
  console.log('Undertow cleared', stages.at(-1).score, 'Duet, Canon, Ribs, Maw')
  return scores
}
