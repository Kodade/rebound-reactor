import type { Cue, PickupKind } from '../game/model.ts'
import { cyan, glow, heat, line, rect, turn, type Context } from './metal.ts'

const colors: Record<PickupKind, string> = {
  wide: cyan, split: '#ffcd49', slow: '#d8a4ff', net: '#9df858', pierce: '#ff8242',
}

export function pickupColor(kind: PickupKind) {
  return colors[kind]
}

type Impact = Cue & { age: number, life: number, color: string }

function tint(cue: Cue) {
  if (cue.pickup) return pickupColor(cue.pickup)
  if (cue.kind === 'return') return cue.hardware ? '#ce96ff' : cyan
  if (cue.material === 'glass') return '#80daff'
  return heat
}

// One record per impact. Fragments are evaluated from age, never integrated per frame.
export function feedback() {
  const impacts: Impact[] = []
  function advance(dt: number) {
    for (let i = impacts.length - 1; i >= 0; i--) {
      const b = impacts[i]
      b.age += dt
      if (b.age >= b.life) impacts.splice(i, 1)
    }
  }

  function emit(cue: Cue) {
    const { kind, material, destroyed } = cue
    // An explosive already produces a blast at the same location.
    if (kind === 'warning' || (material === 'explosive' && destroyed)) return
    const core = kind === 'expose' || kind === 'core'
    const blast = kind === 'blast'
    const count = blast ? impacts.reduce((n, b) => n + Number(b.kind === 'blast'), 0) : 0
    if (count >= 4) return
    if (impacts.length >= 12) {
      const index = impacts.findIndex(b => b.kind === 'target')
      if (index < 0 && kind === 'target') return
      impacts.splice(Math.max(0, index), 1)
    }
    const life = core ? (destroyed ? .72 : .5) : blast ? .52 : destroyed ? .43 : .29
    impacts.push({ ...cue, age: -count * .035, life, color: tint(cue) })
  }

  return {
    emit, advance,
    clear() { impacts.length = 0 },
    get active() { return impacts.length },
    draw(c: Context) {
      for (const b of impacts) if (b.age >= 0) paint(c, b)
    },
  }
}

function paint(c: Context, b: Impact) {
  const t = b.age / b.life
  const fade = 1 - t
  const spread = t * (2 - t)
  const core = b.kind === 'core' || b.kind === 'expose'
  const collapse = core && b.destroyed
  const fire = b.kind === 'blast'
  const catchBall = b.kind === 'return' && !b.hardware
  const collect = b.kind === 'pickup'
  const glass = b.material === 'glass'
  c.save()
  c.translate(b.x, b.y)
  c.globalAlpha = fade * fade
  glow(c, b.color + 'ac', 0, 0, core ? 154 : fire ? 103 : 65)
  if (catchBall || collect) {
    // A compression wave travels along the rail from the contact point.
    const y = catchBall ? 6 : 0
    const reach = 12 + spread * (collect ? 95 : 64)
    c.globalAlpha = fade
    for (const sign of [-1, 1]) {
      line(c, b.color, 4, sign * reach * .45, y, sign * reach, y, sign * (reach + 8), y - 8)
    }
    glow(c, b.color, 0, y, 33)
  }
  if (fire || core) {
    const radius = 15 + spread * (collapse ? 192 : core ? 112 : 64)
    glow(c, '#ff5314df', 0, 0, radius + 36)
    c.globalAlpha = fade * .85
    c.lineWidth = 1 + 4 * fade
    c.strokeStyle = '#ffca56'
    c.beginPath()
    c.arc(0, 0, radius, 0, turn)
    c.stroke()
    if (core) {
      // Segmented pressure front and a narrow flare across the housing.
      c.strokeStyle = '#ff872a'
      c.lineWidth = 9 * fade
      for (let i = 0; i < 8; i++) {
        const start = i * turn / 8 + t
        c.beginPath()
        c.arc(0, 0, radius * .8, start, start + .49)
        c.stroke()
      }
      c.save()
      c.scale(1, .09)
      glow(c, '#ffe588', 0, 0, (collapse ? 340 : 210) * fade)
      c.restore()
    }
  }
  const count = collapse ? 32 : core || fire ? 16 : b.destroyed || collect ? 10 : 6
  for (let i = 0; i < count; i++) {
    const seed = i * 2.4 + b.x + b.combo
    const angle = catchBall || collect ? -2.95 + 2.76 * i / (count - 1) : seed
    const dx = Math.cos(angle), dy = Math.sin(angle)
    const size = .65 + (i * 7 % 11) * .065
    const reach = collapse ? 188 : core || fire ? 95 : collect ? 73 : b.destroyed ? 55 : 41
    const d = (8 + reach * spread) * size
    const chip = b.destroyed && !glass && i % 3 === 0
    const gravity = chip ? 620 : glass ? 390 : fire ? -95 : 115
    const x = dx * d, y = dy * d + gravity * b.age ** 2
    c.globalAlpha = Math.min(.94, fade * 1.6)
    if (glass || chip) {
      c.save()
      c.translate(x, y)
      c.rotate(seed + t * (i % 2 ? 6 : -8))
      c.scale(size, size)
      if (glass) {
        c.fillStyle = i % 2 ? '#56bde9' : '#a4e4f7'
        c.beginPath()
        c.moveTo(-7, -3)
        c.lineTo(8, 0)
        c.lineTo(-3, 4)
        c.fill()
        line(c, '#ceeaff', 1.5, -7, -3, 8, 0)
      } else {
        const w = b.material === 'armor' ? 14 : 9
        rect(c, '#405265', -w / 2, -3, w, 7)
        rect(c, '#afc6cf', -w / 2, -3, w, 2)
      }
      c.restore()
    } else {
      const length = (fire ? 22 : 14) * size * fade
      const color = fire || core ? (i % 2 ? '#ff7020' : '#ffd259') : b.color
      line(c, color, fire ? 4 : 2.5, x - dx * length, y - dy * length, x, y)
    }
  }
  c.restore()
}
