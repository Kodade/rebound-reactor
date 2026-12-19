import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { buildOffline } from '../scripts/offline.mjs'

const scope = 'https://example.org/game/'

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'reactor-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await mkdir(join(dir, 'assets'))
  await writeFile(join(dir, 'index.html'), '<head></head>')
  await writeFile(join(dir, 'assets/game-123.js'), 'play()')
  await writeFile(join(dir, 'controls.svg'), '<svg/>')
  return dir
}

async function loadWorker(dir, caches) {
  await buildOffline(dir)
  const source = await readFile(join(dir, 'rebound-worker.js'), 'utf8')
  const events = {}
  const self = {
    registration: { scope },
    addEventListener(type, listener) { events[type] = listener },
    clients: { claim() {} }
  }
  runInNewContext(source, { self, caches, URL, Request })
  return { events, source }
}

test('install covers the final page and every emitted asset, including unversioned files', async t => {
  const dir = await fixture(t)
  let requests
  const caches = { async open() { return { addAll(batch) { requests = batch } } } }
  const { source, events } = await loadWorker(dir, caches)
  assert.equal((await loadWorker(dir, caches)).source, source)
  const html = await readFile(join(dir, 'index.html'), 'utf8')
  assert.equal(html.match(/serviceWorker\.register/g)?.length, 1)
  await new Promise(resolve => events.install({ waitUntil: resolve }))
  assert.deepEqual(Array.from(requests, r => r.url).sort(),
    ['assets/game-123.js', 'controls.svg', 'index.html'].map(name => scope + name))
  for (const request of requests) {
    const bytes = await readFile(join(dir, request.url.slice(scope.length)))
    assert.equal(request.integrity, 'sha256-' + createHash('sha256').update(bytes).digest('base64'))
    assert.equal(request.cache, 'reload')
  }
  await writeFile(join(dir, 'controls.svg'), '<svg>changed</svg>')
  const updated = await loadWorker(dir, caches)
  const revision = code => code.match(/const revision = '([a-f0-9]+)'/)[1]
  assert.notEqual(revision(updated.source), revision(source))
})

test('only game requests and older caches for this scope are handled', async t => {
  const prefix = 'rebound-reactor:' + encodeURIComponent(scope) + ':'
  const deleted = []
  let current
  const caches = {
    async match(url, { cacheName }) { current = cacheName; return url },
    async keys() { return [current, prefix + 'old', 'rebound-reactor:another:old', 'other'] },
    async delete(key) { deleted.push(key) }
  }
  const { events } = await loadWorker(await fixture(t), caches)
  function handle(path, options = {}) {
    let result
    const request = { url: new URL(path, scope).href, method: 'GET', headers: new Headers(), ...options }
    events.fetch({ request, respondWith(response) { result = response } })
    return result
  }
  assert.equal(await handle('?start', { mode: 'navigate' }), scope + 'index.html')
  assert.equal(await handle('controls.svg#play'), scope + 'controls.svg')
  assert.ok(current.startsWith(prefix))
  assert.equal(handle('other', { mode: 'navigate' }), undefined)
  assert.equal(handle('https://other.org/game/controls.svg'), undefined)
  assert.equal(handle('controls.svg?other'), undefined)
  assert.equal(handle('controls.svg', { method: 'POST' }), undefined)
  assert.equal(handle('controls.svg', { headers: new Headers({ range: 'bytes=0-1' }) }), undefined)
  await new Promise(resolve => events.activate({ waitUntil: resolve }))
  assert.deepEqual(deleted, [prefix + 'old'])
})
