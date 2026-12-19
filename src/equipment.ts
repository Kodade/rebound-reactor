import { finalStage, rigs, type Rig } from './game/chamber.ts'

const key = 'rebound-reactor.equipment'
type Store = Pick<Storage, 'getItem' | 'setItem'>
type Profile = { cleared: number, selected: Rig }

function unlocked(rig: Rig, cleared: number) {
  return typeof rig === 'string' && Object.hasOwn(rigs, rig) && rigs[rig].unlock <= cleared
}

// Leave unfamiliar records intact, using a spare slot if the primary is occupied.
function load(store: Store) {
  let empty: string | undefined
  for (const slot of [key, key + '.v1']) {
    const raw = store.getItem(slot)
    if (raw === null) {
      empty ??= slot
      continue
    }
    try {
      const data = JSON.parse(raw)
      if (data?.version === 1 && Object.keys(data).length === 3 &&
          Number.isInteger(data.cleared) && data.cleared >= 0 && data.cleared <= finalStage &&
          unlocked(data.selected, data.cleared)) {
        return { slot, saved: data as Profile }
      }
    } catch { /* Malformed JSON belongs to the original writer. */ }
  }
  return { slot: empty, saved: undefined }
}

export function localEquipment(storage: () => Store) {
  let cleared = 0
  let selected: Rig = 'stock'
  let lastSaved: Rig | undefined

  function update(stage = 0, choice?: Rig): Profile {
    let store: Store | undefined
    let slot: string | undefined
    try {
      store = storage()
      const record = load(store)
      slot = record.slot
      if (record.saved) {
        cleared = Math.max(cleared, record.saved.cleared)
        // Keep an unsaved choice until another tab actually changes the selection.
        if (record.saved.selected !== lastSaved) selected = record.saved.selected
        lastSaved = record.saved.selected
      }
    } catch { /* Storage access may be denied. */ }

    const clear = Number.isInteger(stage) && stage > 0 && stage <= finalStage
    const select = choice !== undefined && unlocked(choice, cleared)
    if (clear) cleared = Math.max(cleared, stage)
    if (select) selected = choice
    if (store && slot && (clear || select)) {
      try {
        store.setItem(slot, JSON.stringify({ version: 1, cleared, selected }))
        lastSaved = selected
      } catch { /* Keep progress in memory when writes fail. */ }
    }
    return { cleared, selected }
  }

  return {
    read: () => update(),
    clear: (stage: number) => update(stage),
    select: (rig: Rig) => update(0, rig),
  }
}
