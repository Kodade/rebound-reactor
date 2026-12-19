import { localBest } from './best.ts'
import { localEquipment } from './equipment.ts'
import { showPaddles, unlocked } from './ui/picker.ts'
import { rigs, action, aim, chamber, chooseUpgrade, pause, restart, tick } from './game/chamber.ts'
import { finalStage, step, upgrades, width } from './game/model.ts'
import { renderer } from './render.ts'
import { enableAudio, tone } from './ui/audio.ts'

const element = (id: string) => document.getElementById(id)!
const canvas = document.querySelector('canvas')!
const field = element('field')
const view = renderer(canvas)
const equipment = localEquipment(() => window.localStorage)
const game = chamber(1, equipment.read().selected)
const best = localBest(() => window.localStorage)
const button = element('action')
const reset = element('restart')
const sound = element('sound')
const effects = element('effects')
const status = document.querySelector<HTMLElement>('[role=status]')!
const fill = document.querySelector<HTMLElement>('.gauge div')!
const overlay = element('overlay')
const choices = element('choices')
const options = Array.from(choices.querySelectorAll('button'))
const manual = element('help-dialog') as HTMLDialogElement
const picker = element('picker') as HTMLDialogElement
const paddle = element('paddle')
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let pointer: number | undefined
let displayedScore = -1
let previous = performance.now()
let accumulator = 0
const held = new Set<string>()

function write(node: Element, text: string) {
  if (node.textContent !== text) node.textContent = text
}

// Seven-segment displays keep real text for assistive technology.
function display(id: string, value: number) {
  const node = element(id)
  const digits = String(value).padStart(6, '0')
  const paths = ['M2 1h6','M9 2v5','M9 9v5','M2 15h6','M1 9v5','M1 2v5','M2 8h6']
  const masks = [63,6,91,79,102,109,125,7,127,111]
  node.innerHTML = '<span>' + digits + '</span>' + [...digits].map(digit =>
    '<svg aria-hidden="true" viewBox="0 0 10 16">' + paths.map((path, i) =>
      '<path opacity="' + (masks[Number(digit)] & (1 << i) ? 1 : .09) + '" d="' + path + '"/>'
    ).join('') + '</svg>').join('')
}

function instruments() {
  const { score, combo, lives, core, remaining, required, laser } = game
  if (displayedScore !== score) {
    displayedScore = score
    display('score', score)
    display('best', best(score))
  }
  if (element('lives').textContent !== String(lives)) {
    write(element('lives'), String(lives))
    element('bars').replaceChildren(...Array.from({ length: Math.max(lives, 3) }, (_, i) => {
      const bar = document.createElement('i')
      bar.classList.toggle('empty', i >= lives)
      return bar
    }))
  }
  write(element('combo'), '×' + combo)
  for (const key of ['wide','slow','pierce'] as const) {
    write(element(key), game[key] ? Math.ceil(game[key] * step) + 's' : '—')
  }
  write(element('net'), game.net ? '×1' : '—')
  write(element('split'), game.balls.length > 1 ? '×' + game.balls.length : '—')
  const progress = core.exposed ? core.hp : required - remaining
  const total = core.exposed ? core.maxHp : required
  write(element('target'), core.exposed ? 'Core HP' : 'Brick quota')
  write(element('quota'), progress + ' / ' + total)
  fill.style.width = (100 * progress / Math.max(1, total)) + '%'
  const missed = game.missTicks > 0
  status.classList.toggle('fault', !!laser || missed || game.phase === 'lost')
  write(status, game.paused ? 'Paused' : game.phase === 'lost' ? 'Out of lives' :
    game.phase === 'won' || game.phase === 'upgrade' ? 'Core destroyed' :
    missed ? 'Life lost' : laser ? 'Dodge laser!' : core.exposed ? 'Hit the core' : 'Expose core')
}

function release() {
  held.clear()
  game.left = game.right = false
  if (pointer !== undefined && field.hasPointerCapture(pointer)) field.releasePointerCapture(pointer)
  pointer = undefined
}

function transition(focus = true) {
  release()
  accumulator = 0
  previous = performance.now()
  const { paused, phase, stage } = game
  const selecting = phase === 'upgrade'
  const ended = phase === 'lost' || phase === 'won'
  const playing = !paused && phase === 'playing'
  if (!paused && phase === 'ready') view.clear()
  write(element('stage'), String(stage).padStart(2, '0') + ' / ' + finalStage)
  write(element('name'), (game.boss ? 'Boss · ' : '') + game.name)
  const kit = [...new Set(game.upgrades)].map(key => {
    const count = game.upgrades.filter(k => k === key).length
    return upgrades[key].label + (count > 1 ? ' ×' + count : '')
  })
  paddle.hidden = game.started
  const rig = rigs[game.rig].label
  write(element('loadout'), kit.length ? [rig, ...kit].join(' · ') : rig + ' paddle')
  for (const key of ['net', 'pierce']) element(key).parentElement!.hidden = game.rig === 'stock'
  const earned = element('earned')
  earned.hidden = true
  if (selecting || phase === 'won') {
    const before = equipment.read().cleared
    const names = unlocked(before, equipment.clear(stage).cleared)
    if (names) {
      earned.hidden = false
      write(earned, names + ' unlocked · Equip next run')
    }
  }
  overlay.hidden = !paused && !ended && !selecting
  write(overlay.querySelector('h2')!, paused ? 'Paused' : selecting ? 'Chamber clear' : phase === 'won' ? 'Plant demolished' : 'Game over')
  reset.hidden = !paused
  choices.hidden = !selecting
  if (selecting) game.choices.forEach((key, i) => {
    const { label, description } = upgrades[key]
    const title = document.createElement('strong')
    title.textContent = (i + 1) + ' · ' + label
    options[i].replaceChildren(title, description)
  })
  const label = paused ? 'Resume' : ended ? 'Retry' : selecting ? 'Choose' : playing ? 'Pause' : 'Launch'
  write(button.querySelector('span')!, label)
  button.querySelector('use')!.setAttribute('href', '/icons/controls.svg#' + (ended ? 'restart' : playing ? 'pause' : 'play'))
  button.hidden = selecting
  effects.setAttribute('aria-pressed', String(reduced))
  instruments()
  view.draw(game)
  if (focus) (playing ? canvas : selecting ? options[0] : button).focus({ preventScroll: true })
}

function activate() {
  if (manual.open || picker.open || game.phase === 'upgrade') return
  enableAudio()
  action(game)
  transition()
}
button.onclick = activate
paddle.onclick = () => {
  if (!steerable() || game.started) return
  release()
  showPaddles(picker, game.rig, equipment.read().cleared, key => {
    const x = game.paddle.x
    restart(game, equipment.select(key).selected)
    aim(game, x)
    transition()
  })
}
reset.onclick = () => {
  restart(game)
  transition()
}
options.forEach((option, index) => {
  option.onclick = () => {
    chooseUpgrade(game, index)
    transition()
  }
})
// Pointer toggles should return Space to the field. Keep keyboard focus for Tab users.
function restoreField(event: MouseEvent) {
  if (event.detail && steerable()) canvas.focus({ preventScroll: true })
}
sound.onclick = event => {
  restoreField(event)
  const muted = sound.getAttribute('aria-pressed') !== 'true'
  sound.setAttribute('aria-pressed', String(muted))
  sound.querySelector('use')!.setAttribute('href', '/icons/controls.svg#' + (muted ? 'muted' : 'sound'))
  enableAudio(muted)
}
effects.onclick = event => {
  restoreField(event)
  reduced = !reduced
  effects.setAttribute('aria-pressed', String(reduced))
  view.clear()
  view.draw(game)
}

function suspend() {
  release()
  if (game.paused || game.phase !== 'playing') return
  pause(game)
  transition()
}
element('help').onclick = () => {
  suspend()
  manual.showModal()
}
manual.onclose = () => {
  previous = performance.now()
  const control = game.phase === 'upgrade' ? options[0] : button
  control.focus({ preventScroll: true })
}
window.addEventListener('blur', suspend)
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend() })

function steerable() {
  return !manual.open && !picker.open && !game.paused && (game.phase === 'playing' || game.phase === 'ready')
}

function key(event: KeyboardEvent) {
  const down = event.type === 'keydown'
  const code = event.code
  if (manual.open || picker.open || (down && (event.altKey || event.ctrlKey || event.metaKey))) return
  if (code === 'KeyP' && down && !event.repeat && !game.started) paddle.click()
  if (code === 'Escape' && down) suspend()
  if (['Space','Enter','NumpadEnter'].includes(code)) {
    if (down && event.repeat) event.preventDefault()
    if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement) return
    event.preventDefault()
    if (down && !event.repeat) activate()
    return
  }
  if (game.phase === 'upgrade' && down && !event.repeat && /^[123]$/.test(event.key)) {
    options[Number(event.key) - 1].click()
    return
  }
  if (!steerable() || !['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code)) return
  event.preventDefault()
  if (event.repeat) return
  if (down) held.add(code)
  else held.delete(code)
  game.left = held.has('ArrowLeft') || held.has('KeyA')
  game.right = held.has('ArrowRight') || held.has('KeyD')
}
window.addEventListener('keydown', key)
window.addEventListener('keyup', key)

function point(event: PointerEvent) {
  if (!steerable() || held.size) return
  const box = canvas.getBoundingClientRect()
  aim(game, (event.clientX - box.left) * width / box.width)
}
field.onpointerdown = event => {
  if (!steerable() || !event.isPrimary || event.button !== 0) return
  pointer = event.pointerId
  field.setPointerCapture(pointer)
  canvas.focus({ preventScroll: true })
  point(event)
}
field.onpointermove = event => {
  const hover = pointer === undefined && event.pointerType === 'mouse' && event.movementX !== 0
  if (pointer === event.pointerId || (game.phase === 'playing' && hover)) point(event)
}
field.onlostpointercapture = field.onpointercancel = field.onpointerup = event => {
  if (pointer === event.pointerId) pointer = undefined
}

function frame(now: number) {
  requestAnimationFrame(frame)
  if (!reduced && !manual.open && (game.phase === 'upgrade' || game.phase === 'won')) {
    view.settle(game, Math.max(0, (now - previous) / 1000))
    previous = now
    return
  }
  if (!steerable()) return
  accumulator += Math.max(0, Math.min(.1, (now - previous) / 1000))
  previous = now
  while (accumulator >= step) {
    accumulator -= step
    const phase = game.phase
    const cues = tick(game)
    if (!reduced) view.update(game, cues, step)
    for (const cue of cues) tone(cue)
    if (phase !== game.phase) return transition()
  }
  instruments()
  view.draw(game)
}
new ResizeObserver(() => view.draw(game)).observe(canvas)
transition(false)
requestAnimationFrame(frame)
