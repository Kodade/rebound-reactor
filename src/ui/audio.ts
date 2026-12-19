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

export function tone({ kind, combo }: Cue) {
  const pitch = 390 * 2 ** (Math.min(combo, 24) / 12)
  switch (kind) {
    case 'target': return sweep(pitch, pitch * 1.2, .15)
    case 'return': return sweep(320, 110, .1, 0, 'triangle')
    case 'miss': return sweep(240, 55, .55)
    case 'blast': return sweep(130, 32, .35, 0, 'sawtooth')
    case 'core': return sweep(720, 90, .27, 0, 'triangle')
    case 'laser': return sweep(1450, 80, .32, 0, 'sawtooth')
    case 'warning':
      for (const delay of [0, .17]) sweep(460, 340, .16, delay, 'square')
      return
    case 'expose':
    case 'pickup':
      for (const [i, f] of [440, 660, 880].entries()) sweep(f, f, .24, i * (kind === 'pickup' ? .06 : .14))
  }
}
