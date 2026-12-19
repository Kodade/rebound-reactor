// The build prepends assets and revision to this classic worker.
const scope = self.registration.scope
const prefix = 'rebound-reactor:' + encodeURIComponent(scope) + ':'
const cacheName = prefix + revision
const urls = new Map(Object.entries(assets).map(([path, integrity]) =>
  [new URL(path, scope).href, integrity]))

self.addEventListener('install', event => {
  // Atomic install. A missing asset or a mixed deployment leaves the old game intact.
  const requests = Array.from(urls, ([url, integrity]) =>
    new Request(url, { cache: 'reload', integrity, redirect: 'error' }))
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)))
})

self.addEventListener('activate', event => {
  // Keep the default waiting phase so open games finish with their original files.
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  url.hash = ''
  if (request.mode === 'navigate') {
    url.search = ''
    if (url.href === scope) url.pathname += 'index.html'
  }
  if (!urls.has(url.href)) return
  event.respondWith(caches.match(url.href, { cacheName })
    .then(response => response || fetch(request)))
})
