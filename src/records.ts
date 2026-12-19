import { localBest } from './best.ts'
import type { Cue, Game } from './game/chamber.ts'

const counters = ['runs', 'wins', 'hardWins', 'clears', 'bricks', 'pickups'] as const
const fields = [...counters, 'maxCombo', 'maxWave'] as const
export type Records = Record<typeof fields[number], number> & { bests: Record<string, number> }

export function achievements(s: Records) {
  return [
    { id: 'clear', label: 'First breach', description: 'Clear a chamber.', value: s.clears, goal: 1 },
    { id: 'combo', label: 'Chain reaction', description: 'Reach a 20-hit combo.', value: s.maxCombo, goal: 20 },
    { id: 'drops', label: 'Collector', description: 'Catch 25 power-ups.', value: s.pickups, goal: 25 },
    { id: 'bricks', label: 'Demolition crew', description: 'Break 500 bricks.', value: s.bricks, goal: 500 },
    { id: 'campaign', label: 'Shutdown', description: 'Win either campaign.', value: s.wins, goal: 1 },
    { id: 'hard', label: 'Overclocked', description: 'Win either campaign on Hard.', value: s.hardWins, goal: 1 },
    { id: 'loop', label: 'Second shift', description: 'Reach Endless wave 11.', value: s.maxWave, goal: 11 },
    { id: 'veteran', label: 'Reactor veteran', description: 'Clear 50 chambers.', value: s.clears, goal: 50 },
  ]
}

const key = 'rebound-reactor.records'
const undertowKey = key + '.undertow'
const difficulties = ['easy', 'normal', 'hard']
const scores = ['campaign', 'endless'].flatMap(mode => difficulties.map(d => mode + '-' + d))
const undertowScores = difficulties.map(d => 'undertow-' + d)
const legacy = 'campaign-normal'
type Store = Pick<Storage, 'getItem' | 'setItem'>

function empty(): Records {
  const bests = Object.fromEntries([...scores, ...undertowScores].map(id => [id, 0]))
  return { runs: 0, wins: 0, hardWins: 0, clears: 0, bricks: 0, pickups: 0, maxCombo: 0, maxWave: 0, bests }
}

const valid = (n: number) => Number.isSafeInteger(n) && n >= 0

// Only replace a fully recognized payload. Prefer an existing save to an empty slot.
function load(store: Store, key: string, ids: string[], totals: readonly string[] = []) {
  let vacant: string | undefined
  for (const slot of [key, key + '.v1']) {
    const raw = store.getItem(slot)
    if (raw === null) {
      vacant ??= slot
      continue
    }
    try {
      const data = JSON.parse(raw)
      if (data?.version === 1 && Object.keys(data).length === totals.length + 2 &&
          totals.every(k => valid(data[k])) && data.bests &&
          Object.keys(data.bests).length === ids.length && ids.every(k => valid(data.bests[k]))) {
        return { slot, saved: { ...empty(), ...data } as Records, existing: true }
      }
    } catch { /* Preserve unknown data. */ }
  }
  return { slot: vacant, saved: empty(), existing: false }
}

export function localRecords(storage: () => Store) {
  const stats = empty()
  let baseline = empty()

  function bestsFor(ids: string[]) {
    return Object.fromEntries(ids.map(id => [id, stats.bests[id]]))
  }

  // Keep the six-score payload readable by v0.6.0, even after an Undertow win.
  function syncUndertow(write: boolean) {
    try {
      const store = storage()
      const { slot, saved } = load(store, undertowKey, undertowScores)
      for (const id of undertowScores) stats.bests[id] = Math.max(stats.bests[id], saved.bests[id])
      if (write && slot && undertowScores.some(id => stats.bests[id] > saved.bests[id])) {
        store.setItem(slot, JSON.stringify({ version: 1, bests: bestsFor(undertowScores) }))
      }
    } catch { /* Retry independently of the shared counters. */ }
  }

  // Add only this tab's unsaved counts to newer totals. Keep failed writes pending.
  function sync(write: boolean) {
    syncUndertow(write)
    // A fresh legacy reader with score zero cannot write back a pending Best.
    const legacyBest = localBest(storage)(write ? stats.bests[legacy] : 0)
    stats.bests[legacy] = Math.max(stats.bests[legacy], legacyBest)
    try {
      const store = storage()
      const { slot, saved, existing } = load(store, key, scores, fields)
      for (const k of counters) {
        const delta = stats[k] - baseline[k]
        baseline[k] = Math.max(baseline[k], saved[k])
        stats[k] = Math.min(Number.MAX_SAFE_INTEGER, baseline[k] + delta)
      }
      stats.maxCombo = Math.max(stats.maxCombo, saved.maxCombo)
      stats.maxWave = Math.max(stats.maxWave, saved.maxWave)
      for (const k of scores) stats.bests[k] = Math.max(stats.bests[k], saved.bests[k])
      const changed = fields.some(k => stats[k] !== saved[k]) || scores.some(id => stats.bests[id] !== saved.bests[id])
      if (write && slot && (!existing || changed)) {
        store.setItem(slot, JSON.stringify({ version: 1, ...stats, bests: bestsFor(scores) }))
        baseline = { ...stats }
      }
    } catch { /* Storage may be blocked or full. Continue in memory. */ }
  }

  const refresh = () => sync(false)
  refresh()
  const flush = () => sync(true)

  function best(g: Game) {
    const id = g.mode + '-' + g.difficulty
    stats.bests[id] = Math.max(stats.bests[id], g.score)
    return stats.bests[id]
  }

  function start(g: Game) {
    stats.runs++
    if (g.mode === 'endless') stats.maxWave = Math.max(stats.maxWave, g.wave)
    flush()
  }

  function observe(g: Game, cues: Cue[]) {
    const reached = g.started && g.mode === 'endless' && g.wave > stats.maxWave
    if (reached) stats.maxWave = g.wave
    if (!reached && !cues.length) return
    best(g)
    let checkpoint = reached
    for (const cue of cues) {
      stats.maxCombo = Math.max(stats.maxCombo, cue.combo)
      if (cue.kind === 'target' && cue.destroyed) stats.bricks++
      if (cue.kind === 'pickup') stats.pickups++
      if (cue.kind === 'miss') checkpoint = true
      if (cue.kind === 'core' && cue.destroyed) {
        checkpoint = true
        stats.clears++
        if (g.mode !== 'endless' && g.phase === 'won') {
          stats.wins++
          if (g.difficulty === 'hard') stats.hardWins++
        }
      }
    }
    if (checkpoint) flush()
  }

  return { read: () => ({ ...stats, bests: { ...stats.bests } }), start, observe, best, refresh, flush }
}
