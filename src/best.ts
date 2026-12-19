const key = 'rebound-reactor.best'
const fallback = key + '.v1'

function read(raw: string | null) {
  if (raw === null) return { best: 0, writable: true }
  try {
    const record = JSON.parse(raw)
    if (Number.isSafeInteger(record?.best) && record.best >= 0) {
      return { best: record.best, writable: record.version === 1 && Object.keys(record).length === 2 }
    }
  } catch { /* Leave unrecognized data intact. */ }
  return { best: 0, writable: false }
}

// Recheck both slots before improving a record, including after another tab plays.
export function localBest(storage: () => Pick<Storage, 'getItem' | 'setItem'>) {
  let best = 0
  return (score: number) => {
    best = Math.max(best, score)
    try {
      const store = storage()
      const primary = read(store.getItem(key))
      const spare = read(store.getItem(fallback))
      const saved = Math.max(primary.best, spare.best)
      best = Math.max(best, saved)
      const slot = primary.writable ? key : spare.writable ? fallback : null
      if (slot && best > saved) store.setItem(slot, JSON.stringify({ version: 1, best }))
    } catch { /* Storage may be disabled or full. Keep the session record. */ }
    return best
  }
}
