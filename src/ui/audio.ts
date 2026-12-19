import type { Cue } from '../game/model.ts'

let context: AudioContext | undefined
let muted = false

export function enableAudio(mute = muted) {
  muted = mute
  try {
    if (mute) void context?.suspend().catch(() => {})
    else if (window.AudioContext) {
      context ??= new AudioContext()
      void context.resume().catch(() => {})
    }
  } catch { /* Audio is optional. */ }
}

function sweep(from: number, to: number, duration: number, delay = 0, type: OscillatorType = 'sine') {
  if (!context || muted) return
  const note = context.createOscillator()
  const volume = context.createGain()
  const start = context.currentTime + delay
  note.type = type
  note.frequency.setValueAtTime(from, start)
  note.frequency.exponentialRampToValueAtTime(to, start + duration)
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(.07, start + .004)
  volume.gain.exponentialRampToValueAtTime(.0001, start + duration)
  note.connect(volume).connect(context.destination)
  note.start(start)
  note.stop(start + duration)
}

// Siren sings in harmony and then in sequence. Leviathan sounds lower pulses.
function warning(pattern: Cue['pattern']) {
  switch (pattern) {
    case 'echo':
      sweep(660, 420, .13, 0, 'square')
      return sweep(660, 420, .13, .16, 'square')
    case 'fork':
      sweep(390, 220, .32, 0, 'triangle')
      return sweep(440, 880, .32, 0, 'triangle')
    case 'grid':
      for (const [i, hz] of [330, 495, 740].entries()) sweep(hz, hz * 1.2, .12, i * .1, 'square')
      return
    case 'duet':
      sweep(620, 990, .36)
      return sweep(930, 1485, .36)
    case 'canon':
      sweep(620, 990, .24)
      return sweep(930, 1485, .24, .14)
    case 'ribs':
      for (const [i, hz] of [240, 160, 240, 160].entries()) sweep(hz, hz / 2, .1, i * .09, 'triangle')
      return
    case 'maw':
      sweep(290, 75, .42, 0, 'sawtooth')
      return sweep(150, 300, .24, .16, 'triangle')
    default: return sweep(520, 260, .3, 0, 'square')
  }
}

export function tone({ kind, combo, pattern }: Cue) {
  const pitch = 390 * 2 ** (Math.min(combo, 24) / 12)
  switch (kind) {
    case 'target': return sweep(pitch, pitch * 1.2, .15)
    case 'return': return sweep(320, 110, .1, 0, 'triangle')
    case 'miss': return sweep(240, 55, .55)
    case 'blast': return sweep(130, 32, .35, 0, 'sawtooth')
    case 'core': return sweep(720, 90, .27, 0, 'triangle')
    case 'laser': {
      const pitch = {
        lock: 1450, echo: 1900, fork: 960, grid: 650,
        duet: 1220, canon: 1680, ribs: 480, maw: 340,
      }[pattern ?? 'lock']
      return sweep(pitch, 80, .32, 0, 'sawtooth')
    }
    case 'warning': return warning(pattern)
    case 'expose':
    case 'pickup':
      for (const [i, f] of [440, 660, 880].entries()) sweep(f, f, .24, i * (kind === 'pickup' ? .06 : .14))
  }
}
