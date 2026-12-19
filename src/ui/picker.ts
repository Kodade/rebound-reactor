import { rigs, type Rig } from '../game/chamber.ts'

const goals = {
  stock: '', barge: 'Clear stage 1', dart: 'Beat the Warden', forge: 'Beat the Overlord',
}
const rails = {
  stock: 'M10 5H80L84 10 80 15H10L6 10Z',
  barge: 'M1 4H89V14L78 18H12L1 14Z',
  dart: 'M14 13L26 5H64L76 13H58L53 16H37L32 13Z',
  forge: 'M18 5H31L35 2H55L59 5H72V16H59L55 19H35L31 16H18Z',
}
const keys = Object.keys(rigs) as Rig[]

export function unlocked(before: number, after: number) {
  return keys.filter(key => rigs[key].unlock > before && rigs[key].unlock <= after)
    .map(key => rigs[key].label).join(', ')
}

export function showPaddles(dialog: HTMLDialogElement, selected: Rig, cleared: number, equip: (key: Rig) => void) {
  const buttons = keys.map(key => {
    const { label, description, unlock } = rigs[key]
    const button = document.createElement('button')
    button.disabled = unlock > cleared
    button.setAttribute('aria-pressed', String(selected === key))
    button.autofocus = selected === key
    const state = button.disabled ? 'Locked · ' + goals[key] : selected === key ? 'Selected' : 'Equip'
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 90 22">
      <path fill="#127183" stroke="#39f2e1" stroke-width="2" d="${rails[key]}"/>
      <path stroke="#84fff3" stroke-width="2" d="M28 7h34"/>
      <path fill="#031019" d="M36 5h18l-3 10H39Z"/>
      <path fill="#ffae43" d="M41 8h8v4h-8Z"/>
    </svg><span><strong>${label}</strong>${description}<em>${state}</em></span>`
    button.onclick = () => {
      dialog.close()
      equip(key)
    }
    return button
  })
  dialog.querySelector('#rigs')!.replaceChildren(...buttons)
  dialog.showModal()
}
