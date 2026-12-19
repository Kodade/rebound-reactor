import { angleDelta } from './geometry.ts'

export const step = 1 / 120
export const rim = 232
export const halfSpan = 0.48
export const ballRadius = 9
export const targetRadius = 21
const speed = 205
const bottom = Math.PI / 2
const serveAngle = bottom - 0.24

export type Point = { x: number, y: number }
type Phase = 'ready' | 'playing' | 'won' | 'lost'
export type Cue = Point & { kind: 'return' | 'target' | 'miss' }

export function polar(angle: number, radius: number): Point {
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
}

export function chamber() {
  return {
    phase: 'ready' as Phase,
    paused: false,
    lives: 3,
    score: 0,
    shield: serveAngle,
    left: false,
    right: false,
    ball: { x: 0, y: 52, vx: 0, vy: speed },
    targets: [0, 1, 2].map(i => ({
      ...polar(bottom + (2 * i + 1) * Math.PI / 3, rim / 2), active: true,
    })),
  }
}
export type Game = ReturnType<typeof chamber>

export function pause(game: Game) {
  if (game.phase === 'playing' || game.phase === 'ready') game.paused = true
  game.left = game.right = false
}

export function action(game: Game) {
  if (game.paused) game.paused = false
  else if (game.phase === 'ready') game.phase = 'playing'
  else if (game.phase === 'playing') pause(game)
  else Object.assign(game, chamber())
}

// Project each target onto the finite path up to contact, including both ends.
function charge(game: Game, dx: number, dy: number, cues: Cue[]) {
  const { x, y } = game.ball
  for (const target of game.targets) {
    if (!target.active) continue
    const tx = target.x - x, ty = target.y - y
    const t = Math.max(0, Math.min(1, (tx * dx + ty * dy) / (dx * dx + dy * dy || 1)))
    if (Math.hypot(tx - t * dx, ty - t * dy) > targetRadius + ballRadius) continue
    target.active = false
    game.score += 100
    cues.push({ kind: 'target', x: target.x, y: target.y })
    if (game.targets.every(target => !target.active)) game.phase = 'won'
  }
}

export function tick(game: Game): Cue[] {
  const cues: Cue[] = []
  if (game.paused || game.phase === 'won' || game.phase === 'lost') return cues
  game.shield += (Number(game.right) - Number(game.left)) * Math.PI * step
  if (game.phase === 'ready') return cues

  const b = game.ball
  let remaining = step
  while (remaining > 0) {
    const dx = b.vx * remaining, dy = b.vy * remaining
    const crosses = Math.hypot(b.x + dx, b.y + dy) >= rim
    let t = 1
    if (crosses) {
      // Positive root of |position + t * displacement|² = rim².
      const dot = b.x * dx + b.y * dy
      const length2 = dx * dx + dy * dy
      const inside = Math.max(0, rim * rim - b.x * b.x - b.y * b.y)
      t = (Math.sqrt(dot * dot + length2 * inside) - dot) / length2
    }
    charge(game, dx * t, dy * t, cues)
    b.x += dx * t
    b.y += dy * t
    if (!crosses || game.targets.every(target => !target.active)) break

    const contact = Math.atan2(b.y, b.x)
    const offset = angleDelta(contact, game.shield)
    if (Math.abs(offset) > halfSpan) {
      cues.push({ kind: 'miss', x: b.x, y: b.y })
      game.lives--
      game.phase = game.lives ? 'ready' : 'lost'
      game.ball = chamber().ball
      game.shield = serveAngle
      game.left = game.right = false
      break
    }
    cues.push({ kind: 'return', x: b.x, y: b.y })
    // A centered catch goes through the core. Edge catches cut across the rim.
    const direction = contact + Math.PI - offset / halfSpan * Math.PI / 3
    const velocity = polar(direction, Math.hypot(b.vx, b.vy))
    b.vx = velocity.x
    b.vy = velocity.y
    remaining *= 1 - t
  }
  return cues
}
