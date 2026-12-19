import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const registration = `<script>
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./rebound-worker.js', { updateViaCache: 'none' })
          .catch(error => console.warn('Offline play unavailable', error))
      }
    </script>`

export async function buildOffline(directory) {
  const index = join(directory, 'index.html')
  const html = await readFile(index, 'utf8')
  if (!html.includes('</head>')) throw new Error('Missing game page head')
  if (!html.includes(registration)) {
    await writeFile(index, html.replace('</head>', registration + '\n  </head>'))
  }

  const files = await readdir(directory, { recursive: true, withFileTypes: true })
  const assets = {}
  for (const file of files.filter(file => file.isFile())) {
    const path = join(file.parentPath, file.name)
    const name = relative(directory, path)
    if (name === 'rebound-worker.js') continue
    const digest = createHash('sha256').update(await readFile(path)).digest('base64')
    assets[name.split(sep).map(encodeURIComponent).join('/')] = 'sha256-' + digest
  }

  const manifest = JSON.stringify(assets, Object.keys(assets).sort(), 2)
  const worker = await readFile(new URL('./offline-worker.mjs', import.meta.url), 'utf8')
  const revision = createHash('sha256').update(manifest).update(worker).digest('hex')
  await writeFile(join(directory, 'rebound-worker.js'),
    `const assets = ${manifest}\nconst revision = '${revision}'\n${worker}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await buildOffline('dist')
