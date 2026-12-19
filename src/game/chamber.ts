import { angleDelta } from './geometry.ts'

export const step = 1 / 120
export const rim = 232
const halfSpan = 0.48
export const pickupRadius = 20
export const ballRadius = 9
export const targetRadius = 21
const speed = 205
const bottom = Math.PI / 2
const serveAngle = bottom - 0.24

export type Point = { x: number, y: number }
type Phase = 'ready' | 'playing' | 'won' | 'lost'
type Pickup = Point & { kind: 'wide' | 'slow' | 'split', active: boolean }
export type Ball = Point & { vx: number, vy: number }
export type Cue = Point & { kind: 'return' | 'target' | 'miss' | 'pickup', combo: number }

function serve(): Ball {
  return { x: 0, y: 52, vx: 0, vy: speed }
}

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
    balls: [serve()],
    combo: 0,
    wide: 0,
    slow: 0,
    missTicks: 0,
    pickups: [
      { kind: 'wide', x: 46, y: 152, active: true },
      { kind: 'slow', x: 94, y: -4, active: true },
      { kind: 'split', x: 120, y: -62, active: true },
    ] as Pickup[],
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
  else if (game.phase === 'ready') {
    game.missTicks = 0
    game.phase = 'playing'
  } else if (game.phase === 'playing') pause(game)
  else Object.assign(game, chamber())
}

export function shieldSpan(game: Game) {
  return game.wide ? halfSpan * 1.6 : halfSpan
}

// Earliest contact along this finite segment, including an initial overlap.
function entry(b: Ball, dx: number, dy: number, p: Point, radius: number) {
  const x = p.x - b.x, y = p.y - b.y
  const c = x*x + y*y - radius*radius
  if (c <= 0) return 0
  const dot = x*dx + y*dy
  const length2 = dx*dx + dy*dy
  if (dot <= 0) return Infinity
  const discriminant = dot*dot - length2*c
  return discriminant < 0 ? Infinity : (dot - Math.sqrt(discriminant)) / length2
}

function collect(game: Game, b: Ball, dx: number, dy: number, cues: Cue[]) {
  const hits = [...game.targets, ...game.pickups].filter(p => p.active).map(p => ({
    p, t: entry(b, dx, dy, p, ballRadius + ('kind' in p ? pickupRadius : targetRadius)),
  })).filter(hit => hit.t <= 1).sort((a, b) => a.t - b.t)
  for (const { p, t } of hits) {
    p.active = false
    if ('kind' in p) {
      if (p.kind === 'wide') game.wide = 8 * 120
      if (p.kind === 'slow') game.slow = 5 * 120
      if (p.kind === 'split') {
        const v = polar(Math.atan2(b.vy, b.vx) - 1.38, Math.hypot(b.vx, b.vy))
        game.balls.push({ x: b.x + t*dx, y: b.y + t*dy, vx: v.x, vy: v.y })
      }
      cues.push({ kind: 'pickup', x: p.x, y: p.y, combo: game.combo })
    } else {
      game.score += 100 * ++game.combo
      cues.push({ kind: 'target', x: p.x, y: p.y, combo: game.combo })
      if (game.targets.every(target => !target.active)) {
        game.phase = 'won'
        return
      }
    }
  }
}

function move(game: Game, b: Ball, remaining: number, cues: Cue[]) {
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
    collect(game, b, dx * t, dy * t, cues)
    b.x += dx * t
    b.y += dy * t
    if (!crosses || game.phase === 'won') break

    const contact = Math.atan2(b.y, b.x)
    const offset = angleDelta(contact, game.shield)
    if (Math.abs(offset) > shieldSpan(game)) {
      cues.push({ kind: 'miss', x: b.x, y: b.y, combo: game.combo })
      game.lives--
      game.missTicks = 120
      game.balls.splice(game.balls.indexOf(b), 1)
      if (!game.lives || !game.balls.length) {
        game.combo = 0
        game.phase = game.lives ? 'ready' : 'lost'
        game.balls = game.lives ? [serve()] : []
        game.shield = serveAngle
        game.left = game.right = false
      }
      break
    }
    cues.push({ kind: 'return', x: b.x, y: b.y, combo: game.combo })
    // A centered catch goes through the core. Edge catches cut across the rim.
    const direction = contact + Math.PI - Math.max(-1, Math.min(1, offset / halfSpan)) * Math.PI / 3
    const velocity = polar(direction, Math.hypot(b.vx, b.vy))
    b.vx = velocity.x
    b.vy = velocity.y
    remaining *= 1 - t
  }
}

export function tick(game: Game): Cue[] {
  const cues: Cue[] = []
  if (game.paused || game.phase === 'won' || game.phase === 'lost') return cues
  game.shield += (Number(game.right) - Number(game.left)) * Math.PI * step
  if (game.phase === 'ready') return cues

  // Lock travel time for both balls. Resolve in launch order, split joins next tick.
  const travel = step * (game.slow ? .65 : 1)
  if (game.missTicks) game.missTicks--
  for (const b of [...game.balls]) {
    move(game, b, travel, cues)
    if (game.phase !== 'playing') break
  }
  if (game.wide) game.wide--
  if (game.slow && travel < step) game.slow--
  return cues
}
