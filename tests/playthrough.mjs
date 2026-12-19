// Optional production playtest. Supply the path to an existing Playwright index.mjs.
import assert from 'node:assert/strict'
import { route } from './route.mjs'
const { chromium } = await import(process.argv[2])
const browser = await chromium.launch({ channel: 'chrome' })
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
    await click('play')
    await click('sound')
    await click('effects')
    for (const [index, turns] of route.entries()) {
      assert.equal(await value('stage'), String(index + 1).padStart(2, '0') + ' / 10')
      await click('action')
      let time = 0
      for (const [start, duration] of turns) {
        await advance(start - time)
        await page.keyboard.down('ArrowRight')
        await advance(duration)
        await page.keyboard.up('ArrowRight')
        time = start + duration
      }
      if (index === 9) {
        await page.evaluate(() => window.dispatchEvent(new Event('blur')))
        await advance(300)
        assert.equal(await value('action'), 'Resume')
        await page.keyboard.press('Space')
      }
      await advance(500)
      assert.equal(await value('action'), index === 9 ? 'Retry' : 'Next stage')
      assert.equal(await value('lives'), '3')
      assert.equal(await value('score'), await value('best'))
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth &&
        document.querySelector('#options').getBoundingClientRect().bottom <= innerHeight))
      await click('action')
    }
    assert.equal(await value('score'), '0000')
    assert.equal(await value('best'), '22000')
    for (const id of ['sound', 'effects']) assert.equal(await page.locator('#' + id).getAttribute('aria-pressed'), 'true')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { polling: 100, timeout: 10000 })
    await page.context().setOffline(true)
    const response = await page.reload()
    assert.ok(response.fromServiceWorker())
    await click('play')
    assert.equal(await value('best'), '22000')
    for (const id of ['sound', 'effects']) assert.equal(await page.locator('#' + id).getAttribute('aria-pressed'), 'false')
    if (viewport.width === 360) {
      await click('sound')
      await click('effects')
      const box = await page.locator('canvas').boundingBox()
      await page.touchscreen.tap(box.x + box.width * .432, box.y + box.height * .874)
      await click('action')
      await advance(342)
      assert.equal(await value('split'), '2 balls')
      await click('action')
      await click('restart')
      assert.equal(await value('score'), '0000')
      assert.equal(await value('lives'), '3')
      assert.equal(await value('action'), 'Launch')
    }
    console.log(viewport, 'passed')
    await page.close()
  }
} finally {
  await browser.close()
}
