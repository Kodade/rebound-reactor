// Optional production playtest. Supply the path to an existing Playwright index.mjs.
import assert from 'node:assert/strict'
import { route } from './route.mjs'
const { chromium } = await import(process.argv[2])
const stages = route()
const browser = await chromium.launch({ channel: 'chrome' })
const timeout = setTimeout(() => {
  console.error('Production replay timed out')
  process.exit(1)
}, 120_000)
try {
  console.log(browser.version())
  for (const viewport of [{ width: 360, height: 800 }, { width: 1280, height: 720 }]) {
    const page = await browser.newPage({ viewport, hasTouch: viewport.width === 360, reducedMotion: 'no-preference' })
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
    const score = async () => Number(await value('score'))
    const heading = () => page.locator('#overlay h2').textContent()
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

    for (const { stage, lives, turns, ticks, score: expected, index, label } of stages) {
      assert.equal(await value('stage'), String(stage).padStart(2, '0') + ' / 10')
      await click('action')
      for (const [direction, duration] of turns) {
        const key = direction < 0 ? 'ArrowLeft' : 'ArrowRight'
        if (direction) await page.keyboard.down(key)
        await advance(duration)
        if (direction) await page.keyboard.up(key)
      }
      assert.equal(await score(), expected, 'stage ' + stage)
      assert.equal(await value('lives'), String(lives))
      assert.equal(await value('score'), await value('best'))
      assert.equal(await heading(), label ? 'Chamber clear' : 'Plant demolished')
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth &&
        document.querySelector('#options').getBoundingClientRect().bottom <= innerHeight))
      if (label) {
        await page.keyboard.press(String(index + 1))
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
    if (viewport.width === 360) {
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
        // The white ball should still cover the quarter-width serve point one tick in.
        assert.ok(await page.locator('canvas').evaluate(canvas => {
          const pixel = canvas.getContext('2d').getImageData(canvas.width / 4, canvas.height * 575 / 640, 1, 1)
          return pixel.data.slice(0, 3).every(channel => channel > 240)
        }), 'Launch moved the serve')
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
    console.log(viewport, 'passed')
    await page.close()
  }
} finally {
  clearTimeout(timeout)
  await browser.close()
}
