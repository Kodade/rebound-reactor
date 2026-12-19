import type { Mode, Difficulty } from '../game/chamber.ts'

export function showSetup(dialog: HTMLDialogElement, mode: Mode, difficulty: Difficulty,
  apply: (mode: Mode, difficulty: Difficulty) => void) {
  const form = dialog.querySelector<HTMLFormElement>('#run-form')!
  const modes = form.elements.namedItem('mode') as RadioNodeList
  const levels = form.elements.namedItem('difficulty') as RadioNodeList
  modes.value = mode
  levels.value = difficulty
  function describe() {
    dialog.querySelector('#mode-info')!.textContent = modes.value === 'campaign'
      ? 'Clear ten chambers, defeat both bosses and choose nine upgrades along the way.'
      : 'Repeat all ten chambers until defeat. Each cycle brings faster shots, tougher cores and a fresh draft. Keep score and surviving lives up to your starting count.'
  }
  describe()
  form.onchange = describe
  form.onsubmit = event => {
    event.preventDefault()
    dialog.close()
    apply(modes.value as Mode, levels.value as Difficulty)
  }
  dialog.showModal()
  form.querySelector<HTMLInputElement>('input:checked')!.focus()
}
