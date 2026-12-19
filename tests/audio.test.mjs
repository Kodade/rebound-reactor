import assert from 'node:assert/strict'
import test from 'node:test'
import { enableAudio, tone } from '../src/ui/audio.ts'

test('boss cues distinguish all four attacks, default to Lock and respect mute', () => {
  const notes = []
  class AudioContext {
    currentTime = 0
    async resume() {}
    async suspend() {}
    createGain() {
      return {
        connect() {},
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
      }
    }
    createOscillator() {
      const note = {}
      return {
        connect: output => output,
        frequency: {
          setValueAtTime(hz) { note.from = hz },
          exponentialRampToValueAtTime(hz) { note.to = hz },
        },
        start(time) { notes.push({ ...note, time, type: this.type }) },
        stop() {},
      }
    }
  }
  globalThis.window = { AudioContext }
  globalThis.AudioContext = AudioContext
  try {
    enableAudio(false)
    for (const kind of ['warning', 'laser']) {
      const play = pattern => {
        tone({ kind, pattern, combo: 0 })
        return notes.splice(0)
      }
      const sounds = ['lock', 'echo', 'fork', 'grid'].map(play)
      assert.ok(sounds.every(sound => sound.length))
      assert.equal(new Set(sounds.map(sound => JSON.stringify(sound))).size, 4)
      assert.deepEqual(play(), sounds[0])
      enableAudio(true)
      assert.deepEqual(play('grid'), [])
      enableAudio(false)
      assert.deepEqual(play('echo'), sounds[1])
    }
  } finally {
    delete globalThis.window
    delete globalThis.AudioContext
  }
})
