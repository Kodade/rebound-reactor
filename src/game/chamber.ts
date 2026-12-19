import { angleDelta } from './geometry.ts'

export const step = 1 / 120
export const rim = 232
const halfSpan = 0.48
export const pickupRadius = 20
export const ballRadius = 9
export const targetRadius = 21
export const finalStage = 10
const bottom = Math.PI / 2
const serveAngle = bottom - 0.24

export type Point = { x: number, y: number }
type Phase = 'ready' | 'playing' | 'won' | 'lost'
type Pickup = Point & { kind: 'wide' | 'slow' | 'split', active: boolean }
export type Ball = Point & { vx: number, vy: number }
export type Cue = Point & { kind: 'return' | 'target' | 'miss' | 'pickup', combo: number }

function serve(stage: number): Ball {
  return { x: 0, y: 52, vx: 0, vy: 205 + (stage - 1) * 6 }
}

export function polar(angle: number, radius: number): Point {
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
}

// Angles run clockwise from three o'clock. Alternate rings on the later stages.
function layout(stage: number) {
  const ring = (count: number, radius: number, start = 0) =>
    Array.from({ length: count }, (_, i) => polar(start + i * 2 * Math.PI / count, radius))
  const patterns = [
    ring(3, rim / 2, bottom + Math.PI / 3),
    ring(4, 129, Math.PI / 4),
    [...ring(2, 138), ...ring(2, 82, 1)],
    ring(5, 137, -bottom),
    [...ring(3, 84, -bottom), ...ring(3, 140, bottom + .42)],
    ring(6, 136),
    [...ring(5, 140, -bottom), ...ring(2, 80)],
    [...ring(4, 80, .55), ...ring(4, 140, Math.PI / 4)],
    [...ring(6, 140), ...ring(3, 80, -bottom)],
    ring(6, 126),
  ]
  return patterns[stage - 1].map(p => ({ ...p, active: true }))
}

export function chamber(stage = 1) {
  return {
    stage,
    rotation: 0,
    phase: 'ready' as Phase,
    paused: false,
    lives: 3,
    score: 0,
    shield: serveAngle,
    left: false,
    right: false,
    balls: [serve(stage)],
    combo: 0,
    wide: 0,
    slow: 0,
    missTicks: 0,
    pickups: (stage === 1 ? [
      { kind: 'wide', x: 46, y: 152, active: true },
      { kind: 'slow', x: 94, y: -4, active: true },
      { kind: 'split', x: 120, y: -62, active: true },
    ] : [
      { kind: 'wide', ...polar(-2.4, 194), active: true },
      { kind: 'slow', ...polar(-.8, 194), active: true },
      { kind: 'split', ...polar(0, 194), active: true },
    ]) as Pickup[],
    targets: layout(stage),
  }
}
export type Game = ReturnType<typeof chamber>

export function pause(game: Game) {
  if (game.phase === 'playing' || game.phase === 'ready') game.paused = true
  game.left = game.right = false
}

export function restart(game: Game) {
  Object.assign(game, chamber())
}

export function action(game: Game) {
  if (game.paused) game.paused = false
  else if (game.phase === 'ready') {
    game.missTicks = 0
    game.phase = 'playing'
  } else if (game.phase === 'playing') pause(game)
  else if (game.phase === 'won' && game.stage < finalStage) {
    Object.assign(game, chamber(game.stage + 1), { score: game.score, lives: game.lives })
  } else restart(game)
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

type Orbit = { start: number, turn: number, eyeFrom: number }

function bossPosition(index: number, angle: number) {
  return index === 6 ? polar(-angle, 80) : polar(angle + index * Math.PI / 3, 126)
}

// Sweep relative to the target's chord over just this part of the tick.
function bossEntry(b: Ball, dx: number, dy: number, index: number,
                   orbit: Orbit, start: number, duration: number) {
  // A second ball cannot hit the eye before the last plate breaks.
  const from = index === 6 ? Math.max(start, orbit.eyeFrom) : start
  const end = start + duration
  if (from > end || !duration) return Infinity
  const skip = (from - start) / duration
  const a = bossPosition(index, orbit.start + orbit.turn * from)
  const z = bossPosition(index, orbit.start + orbit.turn * end)
  const ball = { ...b, x: b.x + dx * skip, y: b.y + dy * skip }
  const t = entry(ball, dx * (1 - skip) - (z.x - a.x), dy * (1 - skip) - (z.y - a.y),
    a, ballRadius + targetRadius)
  return t <= 1 ? skip + t * (1 - skip) : Infinity
}

function collect(game: Game, b: Ball, dx: number, dy: number, cues: Cue[],
                 orbit: Orbit, start: number, duration: number) {
  const hits = [...game.targets, ...game.pickups].map((p, index) => {
    if (!p.active) return { p, t: Infinity }
    if ('kind' in p) return { p, t: entry(b, dx, dy, p, ballRadius + pickupRadius) }
    const t = game.stage === finalStage
      ? bossEntry(b, dx, dy, index, orbit, start, duration)
      : entry(b, dx, dy, p, ballRadius + targetRadius)
    return { p, t }
  }).filter(hit => hit.t <= 1).sort((a, b) => a.t - b.t)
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
        if (game.stage === finalStage && game.targets.length === 6) {
          orbit.eyeFrom = start + t * duration
          game.targets.push({ ...bossPosition(6, game.rotation), active: true })
        } else {
          game.phase = 'won'
          game.left = game.right = false
        }
        return
      }
    }
  }
}

function move(game: Game, b: Ball, travel: number, cues: Cue[], orbit: Orbit) {
  let remaining = travel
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
    collect(game, b, dx * t, dy * t, cues, orbit, 1 - remaining / travel, t * remaining / travel)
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
        game.balls = game.lives ? [serve(game.stage)] : []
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
  const orbit = { start: game.rotation, turn: 0, eyeFrom: 0 }
  if (game.stage === finalStage) {
    orbit.turn = travel * (.42 + game.targets.filter(t => !t.active).length * .055)
    game.rotation += orbit.turn
    game.targets.forEach((target, i) => {
      if (target.active) Object.assign(target, bossPosition(i, game.rotation))
    })
  }
  if (game.missTicks) game.missTicks--
  for (const b of [...game.balls]) {
    move(game, b, travel, cues, orbit)
    if (game.phase !== 'playing') break
  }
  if (game.wide) game.wide--
  if (game.slow && travel < step) game.slow--
  return cues
}
