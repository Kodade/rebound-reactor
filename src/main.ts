import { localBest } from './best.ts'
import { action, finalStage, restart, chamber, pause, step, tick, type Cue } from './game/chamber.ts'
import { renderer } from './render.ts'

const element = (id: string) => document.getElementById(id)!
const canvas = document.querySelector('canvas')!
const view = renderer(canvas)
const game = chamber()
const button = element('action')
const reset = element('restart')
const best = localBest(() => window.localStorage)
const sound = element('sound')
const effects = element('effects')
const status = document.querySelector('[role=status]')!
const overlay = element('overlay')
const cabinet = element('game')
let muted = false
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let audio: AudioContext | undefined
let pointer: number | undefined
let previous = 0
let accumulator = 0

function enableAudio() {
  if (muted || !window.AudioContext) return
  audio ??= new AudioContext()
  void audio.resume()
}

function tone({ kind, combo }: Cue) {
  if (!audio || muted) return
  const note = audio.createOscillator()
  const volume = audio.createGain()
  const now = audio.currentTime
  note.frequency.value = { return: 440 * 2 ** (combo / 6), miss: 146, target: 880 * 2 ** (combo / 6), pickup: 660 }[kind]
  note.frequency.exponentialRampToValueAtTime(note.frequency.value * (kind === 'miss' ? .5 : 1.5), now + .1)
  volume.gain.setValueAtTime(.075, now)
  volume.gain.exponentialRampToValueAtTime(.0001, now + .22)
  note.connect(volume).connect(audio.destination)
  note.start()
  note.stop(now + .23)
}

function powers() {
  for (const p of game.pickups) {
    const node = element(p.kind)
    const seconds = p.kind === 'split' ? 0 : Math.ceil(game[p.kind] * step)
    const split = p.kind === 'split' && game.balls.length > 1
    const label = { wide: 'W Wide', slow: 'S Slow', split: '+ Split' }[p.kind]
    node.textContent = split ? '2 balls' : seconds ? label + ' ' + seconds + 's' : label
    node.classList.toggle('spent', !p.active && !seconds && !split)
  }
}

function refresh() {
  powers()
  element('combo').textContent = game.combo ? '×' + game.combo : ''
  const { phase, lives, score, paused } = game
  const ended = phase === 'won' || phase === 'lost'
  const advance = phase === 'won' && game.stage < finalStage
  const boss = game.stage === finalStage
  const hits = game.targets.filter(t => !t.active).length
  const progress = boss ? hits < 6 ? 'Armor ' + hits + ' / 6' : 'Hit the eye' :
    hits + ' / ' + game.targets.length + ' diamonds'
  element('stage').textContent = String(game.stage).padStart(2, '0') + ' / ' + finalStage
  element('best').textContent = String(best(score)).padStart(4, '0')
  reset.hidden = !advance && !paused
  const missed = game.missTicks > 0 && phase !== 'lost' && phase !== 'won'
  element('score').textContent = String(score).padStart(4, '0')
  element('lives').textContent = String(lives)
  document.querySelectorAll('i').forEach((bar, i) => bar.classList.toggle('empty', i >= lives))
  overlay.hidden = !paused && !ended
  overlay.querySelector('h2')!.textContent = paused ? 'Paused' : advance ? 'Chamber clear' : phase === 'won' ? 'Reactor secured' : 'Game over'
  status.classList.toggle('fault', !paused && (missed || phase === 'lost'))
  status.textContent = paused ? 'Run suspended' : missed ? '× Miss · Life lost' :
    phase === 'lost' ? '× Out of lives' : advance ? 'Stage ' + game.stage + ' complete' :
    phase === 'won' ? 'All ten stages clear' : phase === 'ready' && !boss ? 'Catch at six o’clock' : progress
  const label = paused ? 'Resume' : advance ? 'Next stage' : ended ? 'Retry' : phase === 'ready' ? 'Launch' : 'Pause'
  button.querySelector('span')!.textContent = label
  button.querySelector('use')!.setAttribute('href', '/icons/controls.svg#' + (ended && !advance ? 'restart' : label === 'Pause' ? 'pause' : 'play'))
  effects.setAttribute('aria-pressed', String(reduced))
  view.draw(game)
}

function transition() {
  pointer = undefined
  accumulator = 0
  previous = performance.now()
  refresh()
}

function activate() {
  enableAudio()
  action(game)
  if (!game.paused && game.phase === 'ready') view.clear()
  transition()
  if (game.phase === 'playing' && !game.paused) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    canvas.focus({ preventScroll: true })
  } else button.focus({ preventScroll: true })
}

element('play').onclick = () => {
  element('hero').hidden = true
  cabinet.hidden = false
  window.scrollTo(0, 0)
  enableAudio()
  transition()
  button.focus({ preventScroll: true })
  requestAnimationFrame(frame)
}
button.onclick = activate
reset.onclick = () => {
  restart(game)
  view.clear()
  transition()
  button.focus({ preventScroll: true })
}
sound.onclick = () => {
  muted = !muted
  sound.setAttribute('aria-pressed', String(muted))
  sound.querySelector('use')!.setAttribute('href', '/icons/controls.svg#' + (muted ? 'muted' : 'sound'))
  enableAudio()
}
effects.onclick = () => {
  reduced = !reduced
  view.clear()
  refresh()
}

function suspend() {
  if (cabinet.hidden || game.paused) return
  pause(game)
  if (game.paused) {
    transition()
    button.focus({ preventScroll: true })
  }
}
window.addEventListener('blur', suspend)
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend() })

function key(event: KeyboardEvent) {
  const down = event.type === 'keydown'
  if (cabinet.hidden || (down && (event.altKey || event.ctrlKey || event.metaKey))) return
  if (event.code === 'Space') {
    if (event.target === reset || event.target === sound || event.target === effects || event.target instanceof HTMLAnchorElement) return
    event.preventDefault()
    if (down && !event.repeat) activate()
    return
  }
  if (event.code === 'Escape' && down) suspend()
  if (game.paused || game.phase === 'won' || game.phase === 'lost') return
  const direction = ['ArrowLeft', 'KeyA'].includes(event.code) ? 'left' :
    ['ArrowRight', 'KeyD'].includes(event.code) ? 'right' : undefined
  if (!direction) return
  event.preventDefault()
  if (!event.repeat) game[direction] = down
}
window.addEventListener('keydown', key)
window.addEventListener('keyup', key)

function aim(event: PointerEvent) {
  if (game.paused || game.phase === 'won' || game.phase === 'lost') return
  if (event.pointerType !== 'mouse' && pointer !== event.pointerId) return
  const box = canvas.getBoundingClientRect()
  const x = event.clientX - box.left - box.width / 2
  const y = event.clientY - box.top - box.height / 2
  if (Math.hypot(x, y) > box.width * .1) game.shield = Math.atan2(y, x)
}
canvas.onpointerdown = event => {
  if (!event.isPrimary) return
  pointer = event.pointerId
  if (event.pointerType === 'mouse') canvas.setPointerCapture(pointer)
  aim(event)
}
canvas.onpointermove = aim
canvas.onpointerup = canvas.onpointercancel = event => {
  if (pointer === event.pointerId) pointer = undefined
}

new ResizeObserver(() => view.draw(game)).observe(canvas)

function frame(now: number) {
  requestAnimationFrame(frame)
  if (game.paused) return
  accumulator += Math.max(0, Math.min(.1, (now - previous) / 1000))
  previous = now
  while (accumulator >= step) {
    accumulator -= step
    const wasMiss = game.missTicks > 0
    const wide = game.wide, slow = game.slow
    const cues = tick(game)
    if (!reduced) view.update(game, cues, step)
    for (const cue of cues) tone(cue)
    if (cues.length || (wasMiss && !game.missTicks)) {
      refresh()
      if (game.phase !== 'playing') {
        pointer = undefined
        button.focus({ preventScroll: true })
      }
    } else if ((wide !== game.wide && game.wide % 120 === 0) ||
               (slow !== game.slow && game.slow % 120 === 0)) powers()
  }
  view.draw(game)
}
