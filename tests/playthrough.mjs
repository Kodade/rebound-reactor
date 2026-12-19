// Optional production playtest. Supply the path to an existing Playwright index.mjs.
import assert from 'node:assert/strict'
import { checkAttack, checkpoints, longWarden, tapForkGap } from './boss-browser.mjs'
import { dive, undertowChecks } from './undertow-browser.mjs'
import { route } from './route.mjs'
const { chromium } = await import(process.argv[2])
const stages = route()
const undertow = route('undertow')
const endless = route('endless').slice(0, 11)
const browser = await chromium.launch({ channel: 'chrome' })
const timeout = setTimeout(() => {
  console.error('Production replay timed out')
  process.exit(1)
}, 360_000)
try {
  console.log(browser.version())
  for (const viewport of [{ width: 320, height: 640 }, { width: 360, height: 800 }, { width: 1280, height: 720 }]) {
    const hasTouch = viewport.width < 600
    const page = await browser.newPage({ viewport, hasTouch, reducedMotion: 'no-preference' })
    page.on('pageerror', error => { throw error })
    await page.addInitScript(() => {
      let now = 0
      let frames = []
      performance.now = () => now
      window.requestAnimationFrame = callback => frames.push(callback)
      window.advance = ticks => {
        while (ticks > 0) {
          const count = Math.min(ticks, 8)
          ticks -= count
          now += count * 1000 / 120 + .000001
          const pending = frames
          frames = []
          pending.forEach(callback => callback(now))
        }
      }
    })
    await page.goto(process.argv[3])
    const click = id => page.locator('#' + id).evaluate(node => node.click())
    const value = id => page.locator('#' + id).textContent()
    const advance = ticks => page.evaluate(n => window.advance(n), ticks)
    const checkServe = async () => {
      // The white ball should still cover the quarter-width serve point one tick in.
      assert.ok(await page.locator('canvas').evaluate(canvas => {
        const pixel = canvas.getContext('2d').getImageData(canvas.width / 4, canvas.height * 575 / 640, 1, 1)
        return pixel.data.slice(0, 3).every(channel => channel > 240)
      }), 'Launch moved the serve')
    }
    const score = async () => Number(await value('score'))
    const heading = () => page.locator('#overlay h2').textContent()
    const rig = name => page.locator('#rigs button').filter({ hasText: name })
    // Playwright's locator clicks wait for animation frames on the frozen clock.
    const tapOrClick = async control => {
      const rect = await control.boundingBox()
      const x = rect.x + rect.width / 2
      const y = rect.y + rect.height / 2
      if (hasTouch) await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y)
    }
    const play = async ({ turns, score: expected, lives, stage, attacks }, mode = 'campaign', extended = false) => {
      const checks = mode === 'undertow' ? undertowChecks(attacks) : checkpoints(stage, mode === 'endless', extended)
      if (checks.length) {
        assert.equal(await value('boss-phase'), 'Boss · Phase I')
        for (const id of ['sound', 'effects']) {
          assert.equal(await page.locator('#' + id).getAttribute('aria-pressed'), 'true')
        }
      }
      if (extended && stage === 5) turns = longWarden(turns)
      // Stay centered until Fork locks, then dodge left.
      const touchFork = extended && stage === 10 && hasTouch
      if (extended && stage === 10) turns = touchFork ? [[0, 485], [0, 55]] : [[0, 485], [-1, 10], [0, 45]]
      await click('action')
      let elapsed = 0
      for (const [direction, duration] of turns) {
        const key = direction < 0 ? 'ArrowLeft' : 'ArrowRight'
        const end = elapsed + duration
        // Release before pausing. Resume any remaining hold with a fresh keydown.
        while (elapsed < end) {
          const next = Math.min(end, checks[0]?.[0] ?? end)
          if (direction) await page.keyboard.down(key)
          await advance(next - elapsed)
          if (direction) await page.keyboard.up(key)
          elapsed = next
          if (touchFork && elapsed === 485) await tapForkGap(page)
          if (elapsed === checks[0]?.[0]) await checkAttack(page, checks.shift())
        }
      }
      assert.deepEqual(checks, [])
      assert.equal(await value('lives'), String(lives))
      if (extended && stage === 10) return
      assert.equal(await value('impact'), '')
      assert.equal(await score(), expected, 'stage ' + stage)
      if (!extended) assert.equal(await value('score'), await value('best'))
    }
    const checkLockedRun = async () => {
      assert.ok(await page.locator('#setup').isHidden())
      await page.keyboard.press('m')
      assert.ok(await page.locator('#setup-dialog').isHidden())
      assert.ok(await page.locator('#paddle').isHidden())
      await page.keyboard.press('p')
      assert.ok(await page.locator('#picker').isHidden())
    }
    const checkLockedPicker = async () => {
      await page.keyboard.press('p')
      assert.equal(await rig('Stock').getAttribute('aria-pressed'), 'true')
      for (const [name, stage] of [['Barge', 1], ['Dart', 5], ['Forge', 10]]) {
        assert.ok(await rig(name).isDisabled())
        assert.equal(await rig(name).locator('em').textContent(), `Locked · Clear stage ${stage}`)
      }
    }
    await checkLockedPicker()
    // Move focus in the same task as dismissal, before the queued close event.
    await page.locator('#picker').evaluate(dialog => new Promise(resolve => {
      dialog.addEventListener('close', () => resolve(), { once: true })
      dialog.close()
      document.querySelector('#sound').focus()
    }))
    assert.equal(await page.evaluate(() => document.activeElement.id), 'sound')
    await setup('normal', 3, 0, 'undertow')
    await checkLockedPicker()
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'action')
    await setup('normal', 3, 0, 'campaign')

    await page.locator('#sound').press('Space')
    await page.locator('#effects').press('Enter')
    assert.equal(await value('action'), 'Launch')
    for (const id of ['sound', 'effects']) {
      assert.equal(await page.locator('#' + id).getAttribute('aria-pressed'), 'true')
    }

    // Check focus loss and restart before the uninterrupted timed trace.
    await click('action')
    await advance(120)
    assert.ok(await score() > 0)
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await advance(300)
    assert.equal(await value('action'), 'Resume')
    await page.keyboard.press('Space')
    assert.equal(await value('action'), 'Pause')
    await page.keyboard.press('Escape')
    await click('restart')
    assert.equal(await score(), 0)
    assert.equal(await value('action'), 'Launch')

    for (const entry of stages) {
      const { stage, ticks, score: expected, index, label } = entry
      assert.equal(await value('stage'), String(stage).padStart(2, '0') + ' / 10')
      await play(entry)
      if (stage === 1) {
        assert.ok(await page.locator('#achievement').isVisible())
        assert.match(await value('achievement'), /First breach/)
      }
      assert.equal(await heading(), label ? 'Chamber clear' : 'Plant demolished')
      const earned = { 1: 'Barge', 5: 'Dart', 10: 'Forge' }[stage]
      assert.equal(await page.locator('#earned').isVisible(), !!earned)
      if (earned) assert.match(await value('earned'), new RegExp(earned + ' unlocked'))
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth &&
        document.querySelector('#options').getBoundingClientRect().bottom <= innerHeight))
      if (label) {
        await page.keyboard.press(String(index + 1))
        await checkLockedRun()
        assert.ok((await value('loadout')).includes(label))
        assert.equal(await value('action'), 'Launch')
      }
      console.log(stage, ticks, expected, label ?? 'won')
    }
    const best = await value('best')
    await click('action')
    assert.equal(await score(), 0)
    assert.equal(await value('loadout'), 'Stock paddle')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { polling: 100, timeout: 10000 })
    await page.context().setOffline(true)
    const response = await page.reload()
    assert.ok(response.fromServiceWorker())
    assert.equal(await value('best'), best)
    await click('sound')
    await click('effects')
    const box = await page.locator('canvas').boundingBox()
    const x = box.x + box.width / 4
    const y = box.y + box.height * .85
    if (hasTouch) {
      await page.touchscreen.tap(x, y)
      await page.keyboard.press('Space')
    } else {
      await page.mouse.click(x, y)
      const launch = await page.locator('#action').boundingBox()
      const target = [launch.x + launch.width / 2, launch.y + launch.height / 2]
      await page.mouse.move(...target, { steps: 24 })
      await page.mouse.click(...target)
    }
    for (let lives = 3; lives > 0; lives--) {
      if (lives === 3) {
        await advance(1)
        await checkServe()
        await advance(119)
        assert.equal(await score(), 50)
      } else {
        await click('action')
        await advance(120)
      }
      await advance(480)
      assert.equal(Number(await value('lives')), lives - 1)
    }
    assert.equal(await heading(), 'Game over')
    await click('action')
    assert.equal(await value('lives'), '3')
    assert.equal(await score(), 0)
    assert.equal(await value('best'), best)
    // Select after retry, then reload offline with an equipped paddle.
    if (hasTouch) {
      await tapOrClick(page.locator('#paddle'))
      await tapOrClick(rig('Barge'))
    } else {
      await page.keyboard.press('p')
      await page.keyboard.press('Tab')
      await page.keyboard.press('Enter')
    }
    assert.equal(await value('loadout'), 'Barge paddle')
    assert.ok((await page.reload()).fromServiceWorker())
    assert.equal(await value('loadout'), 'Barge paddle')
    await page.keyboard.press('p')
    assert.equal(await rig('Barge').getAttribute('aria-pressed'), 'true')
    for (const name of ['Barge', 'Dart', 'Forge']) assert.ok(await rig(name).isEnabled())
    await page.keyboard.press('Escape')

    // From center, park Barge under Net. The saved ball knocks down Pierce.
    await click('action')
    await page.keyboard.down('ArrowRight')
    await advance(20)
    await page.keyboard.up('ArrowRight')
    await advance(260)
    assert.ok(await page.locator('#net').isVisible())
    assert.equal(await value('net'), '×1')
    await checkLockedRun()
    await advance(180)
    assert.equal(await value('net'), '—')
    assert.equal(await value('lives'), '3')
    assert.ok(await page.locator('#pierce').isVisible())
    assert.equal(await value('pierce'), '6s')
    await page.keyboard.press('Escape')
    await click('restart')
    assert.equal(await value('loadout'), 'Barge paddle')
    assert.equal(await value('pierce'), '—')
    for (let lives = 2; lives >= 0; lives--) {
      await click('action')
      await advance(600)
      assert.equal(await value('lives'), String(lives))
      await checkLockedRun()
    }
    assert.equal(await heading(), 'Game over')
    await click('action')
    assert.equal(await value('loadout'), 'Barge paddle')
    await page.keyboard.press('p')
    await tapOrClick(rig('Stock'))
    assert.equal(await value('loadout'), 'Stock paddle')
    for (const id of ['net', 'pierce']) assert.ok(await page.locator('#' + id).isHidden())

    async function setup(difficulty, lives, bestScore = 0, mode = 'endless') {
      await tapOrClick(page.locator('#setup'))
      for (const option of [mode, difficulty]) {
        await tapOrClick(page.locator(`#run-form label:has(input[value="${option}"])`))
      }
      await tapOrClick(page.locator('#run-form button'))
      assert.equal(await value('settings'), mode + ' · ' + difficulty)
      assert.equal(await value('lives'), String(lives))
      assert.equal(Number(await value('best')), bestScore)
    }
    await setup('easy', 4)
    await setup('hard', 2)
    await click('action')
    await advance(120)
    await checkLockedRun()
    const hard = await score()
    assert.ok(hard > 0)
    await page.keyboard.press('r')
    assert.ok(await page.locator('#records-dialog').isVisible())
    await page.keyboard.press('Escape')
    await advance(600)
    assert.equal(await value('action'), 'Resume')
    assert.equal(await score(), hard)
    await click('action')
    assert.equal(await value('action'), 'Pause')
    await page.keyboard.press('Escape')
    await click('restart')
    assert.equal(await value('settings'), 'endless · hard')
    assert.equal(Number(await value('best')), hard)

    await click('sound')
    await click('effects')
    await setup('normal', 3)
    for (const [i, wave] of endless.entries()) {
      assert.equal(await value('stage-label'), 'Wave ' + (i + 1))
      assert.equal(await value('stage'), i < 10 ? 'Cycle 1' : 'Cycle 2')
      await play(wave, 'endless')
      if (i === 10) {
        assert.ok(await page.locator('#achievement').isVisible())
        assert.match(await value('achievement'), /Second shift/)
        break
      }
      assert.equal(await page.locator('#choices button:visible').count(), 3)
      await page.keyboard.press(String(wave.index + 1))
      if (i === 9) {
        await checkLockedRun()
        assert.equal(await value('loadout'), 'Stock · ' + wave.label)
        assert.equal(await score(), wave.score)
      }
    }
    assert.ok((await page.reload()).fromServiceWorker())
    assert.equal(await value('settings'), 'campaign · normal')
    assert.equal(await value('best'), best)
    await tapOrClick(page.locator('#records'))
    const records = page.locator('#records-dialog')
    const row = level => records.locator('tr').filter({ hasText: level }).locator('td')
      .evaluateAll(cells => cells.map(cell => Number(cell.textContent.replaceAll(',', ''))))
    assert.deepEqual(await row(/normal/i), [Number(best), endless.at(-1).score, 0])
    assert.deepEqual(await row(/hard/i), [0, hard, 0])
    assert.equal(await records.locator('li.earned').filter({ hasText: 'Second shift' }).count(), 1)
    assert.equal(await records.locator('dl div').filter({ hasText: /wave/i }).locator('dd').textContent(), '11')
    await page.keyboard.press('Escape')
    const scores = await dive(undertow, { page, setup, play, tapOrClick, click, advance, value, hasTouch, checkServe })
    await setup('normal', 3, Number(best), 'campaign')
    await setup('normal', 3, undertow.at(-1).score, 'undertow')
    assert.ok((await page.reload()).fromServiceWorker())
    assert.equal(await value('settings'), 'campaign · normal')
    assert.equal(await value('best'), best)
    await tapOrClick(page.locator('#records'))
    assert.deepEqual(await row(/easy/i), [0, 0, scores.easy])
    assert.deepEqual(await row(/normal/i), [Number(best), endless.at(-1).score, undertow.at(-1).score])
    assert.deepEqual(await row(/hard/i), [0, hard, scores.hard])
    assert.equal(await records.locator('dl div').filter({ hasText: /campaign wins/i }).locator('dd').textContent(), '2')
    // Replay alternate catches only after verifying the original scores and records.
    for (const run of [stages, endless]) {
      await page.reload()
      await click('sound')
      await click('effects')
      if (run === endless) await setup('normal', 3, endless.at(-1).score)
      for (const entry of run) {
        await play(entry, run === endless ? 'endless' : 'campaign', true)
        if (entry.stage === 10) break
        await page.keyboard.press(String(entry.index + 1))
      }
    }
    console.log(viewport, 'passed, Endless wave 11', endless.at(-1).score, 'Campaign and Endless: Lock, Echo 1 + 2, Fork, Grid')
    await page.close()
  }
} finally {
  clearTimeout(timeout)
  await browser.close()
}
