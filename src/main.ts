import { achievements, localRecords } from './records.ts'
import { showRecords } from './ui/records.ts'
import { showSetup } from './ui/setup.ts'
import { localEquipment } from './equipment.ts'
import { showPaddles, unlocked } from './ui/picker.ts'
import { rigs, action, aim, chamber, chooseUpgrade, pause, restart, tick } from './game/chamber.ts'
import { type Laser, finalStage, step, upgrades, width } from './game/model.ts'
import { renderer } from './render.ts'
import { enableAudio, tone } from './ui/audio.ts'

const element = (id: string) => document.getElementById(id)!
const canvas = document.querySelector('canvas')!
const field = element('field')
const view = renderer(canvas)
const equipment = localEquipment(() => window.localStorage)
const game = chamber(1, equipment.read().selected)
const records = localRecords(() => window.localStorage)
const announced = new Set(achievements(records.read()).filter(a => a.value >= a.goal).map(a => a.id))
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
const setup = element('setup')
const setupDialog = element('setup-dialog') as HTMLDialogElement
const recordsDialog = element('records-dialog') as HTMLDialogElement
const modalOpen = () => manual.open || picker.open || setupDialog.open || recordsDialog.open
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let pointer: number | undefined
let displayedScore = -1
let displayedBest = -1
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

function attackName(laser: Laser) {
  switch (laser.pattern) {
    case 'echo': return laser.followup ? 'Echo 2' : 'Echo 1'
    case 'fork': return 'Fork'
    case 'grid': return 'Grid'
    case 'duet': return 'Duet'
    case 'canon': return laser.followup ? 'Canon 2' : 'Canon 1'
    case 'ribs': return 'Ribs'
    case 'maw': return laser.followup ? 'Maw 2' : 'Maw 1'
    default: return 'Lock'
  }
}

function instruments() {
  const { score, combo, lives, core, remaining, required, laser } = game
  if (displayedScore !== score) {
    displayedScore = score
    display('score', score)
  }
  const best = records.best(game)
  if (displayedBest !== best) {
    displayedBest = best
    display('best', best)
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
  write(element('boss-phase'), game.boss ? (core.exposed ? 'Boss · Phase II' : 'Boss · Phase I') : '')
  // Keep the ticking display outside the live region. Only announce a change of attack.
  write(element('impact'), laser?.warning ? (Math.ceil(laser.warning * 10 * step) / 10).toFixed(1) + 's' : '')
  element('signal').classList.toggle('fault', !!laser || missed || game.phase === 'lost')
  write(status, laser ? (laser.warning ? 'Dodge ' : 'Fired · ') + attackName(laser) :
    game.paused ? 'Paused' : game.phase === 'lost' ? 'Out of lives' :
    game.phase === 'won' || game.phase === 'upgrade' ? 'Core destroyed' :
    missed ? 'Life lost' : core.exposed ? 'Hit the core' : 'Expose core')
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
  if (paused) records.flush()
  const endless = game.mode === 'endless'
  const cycle = Math.ceil(game.wave / finalStage)
  write(element('settings'), game.mode + ' · ' + game.difficulty)
  write(element('stage-label'), endless ? 'Wave ' + game.wave : 'Stage')
  write(element('stage'), endless ? 'Cycle ' + cycle : String(stage).padStart(2, '0') + ' / ' + finalStage)
  write(element('name'), game.name)
  const kit = [...new Set(game.upgrades)].map(key => {
    const count = game.upgrades.filter(k => k === key).length
    return upgrades[key].label + (count > 1 ? ' ×' + count : '')
  })
  setup.hidden = paddle.hidden = game.started
  element('dive-hint').hidden = game.mode === 'undertow'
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
  const notice = element('achievement')
  notice.hidden = true
  if (selecting || ended || paused) {
    const fresh = achievements(records.read()).filter(a => a.value >= a.goal && !announced.has(a.id))
    if (fresh.length) {
      fresh.forEach(a => announced.add(a.id))
      write(notice, 'Earned · ' + fresh.map(a => a.label).join(' · '))
      notice.hidden = false
    }
  }
  overlay.hidden = !paused && !ended && !selecting
  const victory = game.mode === 'undertow' ? 'Undertow cleared' : 'Plant demolished'
  write(overlay.querySelector('h2')!, paused ? 'Paused' : selecting ? 'Chamber clear' : phase === 'won' ? victory : 'Game over')
  reset.hidden = !paused
  choices.hidden = !selecting
  if (selecting) {
    const lives = Math.min(game.lives, { easy: 4, normal: 3, hard: 2 }[game.difficulty])
    write(choices.querySelector('p')!, endless && stage === finalStage
      ? `Keep score and ${lives} ${lives === 1 ? 'life' : 'lives'}. Pick one to replace all upgrades for cycle ${cycle + 1}.`
      : endless ? 'Choose one for this cycle' : 'Choose one for this run')
  }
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
  if (modalOpen() || game.phase === 'upgrade') return
  enableAudio()
  if (game.phase === 'lost' || game.phase === 'won') records.flush()
  const firstLaunch = !game.started
  action(game)
  if (firstLaunch && game.started) records.start(game)
  transition()
}
button.onclick = activate

// Let the browser restore focus synchronously. A queued close event can steal newer focus.
function prepareDialog() {
  const control = game.phase === 'upgrade' ? options[0] : button
  control.focus({ preventScroll: true })
}
setup.onclick = () => {
  if (!steerable() || game.started) return
  release()
  prepareDialog()
  showSetup(setupDialog, game.mode, game.difficulty, (mode, difficulty) => {
    const x = game.paddle.x
    records.flush()
    restart(game, game.rig, mode, difficulty)
    aim(game, x)
    transition()
  })
}
function refreshRecords() {
  records.refresh()
  instruments()
  if (recordsDialog.open) {
    const log = recordsDialog.querySelector('.log')!
    const focused = document.activeElement === log
    const scroll = log.scrollTop
    showRecords(recordsDialog, records.read())
    const next = recordsDialog.querySelector<HTMLElement>('.log')!
    next.scrollTop = scroll
    if (focused) next.focus({ preventScroll: true })
    else recordsDialog.querySelector('button')!.focus({ preventScroll: true })
  }
}

element('records').onclick = () => {
  suspend()
  prepareDialog()
  refreshRecords()
  showRecords(recordsDialog, records.read())
}
paddle.onclick = () => {
  if (!steerable() || game.started) return
  release()
  prepareDialog()
  showPaddles(picker, game.rig, equipment.read().cleared, key => {
    const x = game.paddle.x
    records.flush()
    restart(game, equipment.select(key).selected)
    aim(game, x)
    transition()
  })
}
reset.onclick = () => {
  records.flush()
  restart(game)
  transition()
}
options.forEach((option, index) => {
  option.onclick = () => {
    chooseUpgrade(game, index)
    // Count the new wave even if the player leaves before serving.
    records.observe(game, [])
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
  prepareDialog()
  manual.showModal()
}
manual.onclose = recordsDialog.onclose = setupDialog.onclose = picker.onclose = () => {
  if (modalOpen()) return
  previous = performance.now()
}
window.addEventListener('pagehide', () => records.flush())
window.addEventListener('blur', suspend)
window.addEventListener('focus', refreshRecords)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend()
  else refreshRecords()
})

function steerable() {
  return !modalOpen() && !game.paused && (game.phase === 'playing' || game.phase === 'ready')
}

function key(event: KeyboardEvent) {
  const down = event.type === 'keydown'
  const code = event.code
  if (modalOpen() || (down && (event.altKey || event.ctrlKey || event.metaKey))) return
  if (code === 'KeyM' && down && !event.repeat && !game.started) setup.click()
  if (code === 'KeyR' && down && !event.repeat) element('records').click()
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
  if (!reduced && !modalOpen() && (game.phase === 'upgrade' || game.phase === 'won')) {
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
    if (phase === 'playing') records.observe(game, cues)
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
