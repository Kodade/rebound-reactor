import { applyJets } from './tide.ts'
import { undertowWarning } from './undertow-boss.ts'
import { hardware, obstacleHit, deflect } from './hardware.ts'
import { sweep } from './geometry.ts'
import { coreOffset, machine, travelX } from './machines.ts'
import {
  ballRadius, finalStage, height, laserTouchesHub, pickupRadius, rigs, step, upgrades, width,
  type Ball, type Brick, type Cue, type Difficulty, type Game, type Mode, type Point, type Rig, type Upgrade,
} from './model.ts'
export * from './model.ts'

const level = (g: Game, key: Upgrade) => g.upgrades.filter(k => k === key).length
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
const contactY = (g: Game) => g.paddle.y - g.paddle.h / 2 - ballRadius

const startingLives = { easy: 4, normal: 3, hard: 2 }
const speedFactor = { easy: .85, normal: 1, hard: 1.15 }
const completedCycles = (wave: number) => Math.floor((wave - 1) / finalStage)
const pressure = (wave: number) => Math.min(5, completedCycles(wave))

function launch(g: Game, direction: number): Ball {
  const factor = speedFactor[g.difficulty] + .05 * pressure(g.wave)
  const speed = (410 + 17 * (g.stage - 1)) * factor * .9 ** level(g, 'coolant') * rigs[g.rig].speed
  return { x: g.paddle.x, y: contactY(g), vx: direction * speed * .24, vy: -speed * Math.sqrt(1 - .24 ** 2) }
}

export function chamber(stage = 1, rig: Rig = 'stock', mode: Mode = 'campaign', difficulty: Difficulty = 'normal'): Game {
  return createWave(stage, rig, mode, difficulty)
}

function createWave(wave: number, rig: Rig, mode: Mode, difficulty: Difficulty): Game {
  const stage = (wave - 1) % finalStage + 1
  const game: Game = {
    ...machine(stage, rig, mode), rig, started: false, net: false, pierce: 0,
    mode, difficulty, wave, stage, phase: 'ready', paused: false, left: false, right: false,
    lives: startingLives[difficulty], score: 0, combo: 0, ticks: 0, wide: 0, slow: 0, missTicks: 0,
    paddle: { x: width / 2, y: 596, w: rigs[rig].width, h: 18 },
    balls: [], pickups: [], laser: null, nextAttack: 360, outerBank: false, upgrades: [], choices: [],
  }
  if (mode === 'endless') {
    game.required++
    game.remaining = game.required
    game.core.maxHp += pressure(wave)
    game.core.hp = game.core.maxHp
    const cycles = completedCycles(wave)
    if (cycles > 0) {
      // Rotate whole rows onto existing rails, keeping each drop with its brick.
      const rows = [...new Set(game.bricks.map(brick => brick.y))]
      for (const brick of game.bricks) {
        brick.y = rows[(rows.indexOf(brick.y) + cycles) % rows.length]
        if (cycles % 2 === 1) brick.x = width - brick.x
      }
    }
  }
  game.balls = [launch(game, 1)]
  return game
}

export function aim(g: Game, x: number) {
  if (g.paused || !['ready', 'playing'].includes(g.phase) || !Number.isFinite(x)) return
  const half = g.paddle.w / 2
  g.paddle.x = clamp(x, half, width - half)
  if (g.phase === 'ready') g.balls[0].x = g.paddle.x
}

function resize(g: Game) {
  g.paddle.w = rigs[g.rig].width + 24 * level(g, 'rail') + (g.wide ? 64 : 0)
  aim(g, g.paddle.x)
}

export function pause(g: Game) {
  if (g.phase === 'ready' || g.phase === 'playing') g.paused = true
  g.left = g.right = false
}

export function restart(g: Game, rig = g.rig, mode = g.mode, difficulty = g.difficulty) {
  Object.assign(g, chamber(1, rig, mode, difficulty))
}

export function action(g: Game) {
  if (g.paused) g.paused = false
  else if (g.phase === 'playing') pause(g)
  else if (g.phase === 'ready') {
    g.started = true
    g.phase = 'playing'
    g.missTicks = 0
    if (level(g, 'twin')) g.balls.push(launch(g, -1))
  } else if (g.phase !== 'upgrade') restart(g)
}

export function chooseUpgrade(g: Game, index: number) {
  const key = g.choices[index]
  if (g.phase !== 'upgrade' || !Number.isInteger(index) || !key) return
  const fresh = g.stage === finalStage
  const lives = fresh ? Math.min(g.lives, startingLives[g.difficulty]) : g.lives
  Object.assign(g, createWave(g.wave + 1, g.rig, g.mode, g.difficulty), {
    started: true,
    lives: lives + Number(key === 'repair'), score: g.score, upgrades: fresh ? [key] : [...g.upgrades, key],
  })
  resize(g)
  g.balls = [launch(g, 1)]
}

function clearPowers(g: Game) {
  g.net = false
  g.pierce = g.wide = g.slow = 0
  g.pickups = []
  resize(g)
}

function complete(g: Game) {
  clearPowers(g)
  g.phase = g.mode !== 'endless' && g.stage === finalStage ? 'won' : 'upgrade'
  g.left = g.right = false
  g.laser = null
  if (g.phase === 'won') return
  const caps = { rail: 3, drive: 2, drill: 2, twin: 1, fuse: 2, repair: 9, coolant: 2 }
  const pool = (Object.keys(upgrades) as Upgrade[]).filter(key => g.stage === finalStage || level(g, key) < caps[key])
  // Only later Endless cycles have a tenth pick. If the first nine capped
  // all five cheaper upgrades, offer one extra blast radius increase.
  if (pool.length === 2) pool.push('fuse')
  // Reproducible draft, with score and prior picks varying the offers across runs.
  for (let i = 0; i < 3; i++) {
    const index = (g.wave * 17 + Math.floor(g.score / 50) + i * 5) % pool.length
    g.choices.push(...pool.splice(index, 1))
  }
}

function cue(g: Game, kind: Cue['kind'], { x, y }: Point): Cue {
  return { kind, x, y, combo: g.combo }
}

function damage(g: Game, brick: Brick, amount: number, cues: Cue[]) {
  if (brick.hp <= 0) return
  brick.hp -= amount
  g.score += 50 * ++g.combo
  cues.push({ ...cue(g, 'target', brick), material: brick.kind, destroyed: brick.hp <= 0 })
  if (brick.hp > 0) return
  g.remaining = Math.max(0, g.remaining - 1)
  if (brick.drop) g.pickups.push({ x: brick.x, y: brick.y, kind: brick.drop })
  if (brick.kind === 'explosive') {
    cues.push(cue(g, 'blast', brick))
    const radius = 77 + 40 * level(g, 'fuse')
    for (const other of g.bricks) {
      if (Math.hypot(other.x - brick.x, other.y - brick.y) <= radius) damage(g, other, 1, cues)
    }
  }
}

function strike(g: Game, brick: Brick | null, cues: Cue[]) {
  const power = 1 + level(g, 'drill') + Number(g.rig === 'forge')
  if (!brick) {
    g.core.hp = Math.max(0, g.core.hp - power)
    g.score += 200 * ++g.combo
    cues.push({ ...cue(g, 'core', g.core), destroyed: !g.core.hp })
    if (!g.core.hp) complete(g)
    return
  }
  damage(g, brick, g.pierce ? brick.hp : power, cues)
  g.bricks = g.bricks.filter(b => b.hp > 0)
  if (!g.remaining) {
    g.bricks = []
    g.core.exposed = true
    if (g.boss) g.nextAttack = g.ticks // wait for any locked volley to finish
    cues.push(cue(g, 'expose', g.core))
  }
}

function rebound(g: Game, b: Ball) {
  const offset = clamp((b.x - g.paddle.x) / (g.paddle.w / 2), -1, 1)
  const speed = Math.hypot(b.vx, b.vy)
  // Center catches steer out of cleared lanes. Shoulder catches give full control.
  let angle = offset * 1.07 + .13 * b.vx / speed
  if (Math.abs(offset) < .12) {
    const target = g.bricks.reduce<Point>((best, box) =>
      Math.abs(box.x - b.x) < Math.abs(best.x - b.x) ? box : best,
      g.bricks[0] ?? g.core)
    // Lead a moving core on center catches. Shoulder banks stay manual.
    const flight = Math.hypot(target.x - b.x, b.y - target.y) / (speed * step * (g.slow ? .7 : 1))
    const lead = g.core.exposed
      ? width / 2 + coreOffset(g, g.ticks + flight)
      : target.x
    const assist = Math.atan2(lead - b.x, b.y - target.y)
    angle = clamp(assist + angle * .3, -1, 1)
  }
  if (Math.abs(angle) < .06) angle = b.x < width / 2 ? .06 : -.06
  b.vx = speed * Math.sin(angle)
  b.vy = -speed * Math.cos(angle)
}

function move(g: Game, b: Ball, cues: Cue[], coreLive: boolean, prev: ReturnType<typeof hardware>, next: ReturnType<typeof hardware>) {
  const travel = step * (g.slow ? .7 : 1)
  let left = 1
  // Resolve nearest contacts in order, including the residual path after a bank.
  for (let count = 0; left > 0 && count < 8 && g.phase === 'playing'; count++) {
    const dx = b.vx * travel * left, dy = b.vy * travel * left
    const wall = dx ? ((dx > 0 ? width - ballRadius : ballRadius) - b.x) / dx : Infinity
    const ceiling = dy < 0 ? (ballRadius - b.y) / dy : Infinity
    const paddle = dy > 0 ? (contactY(g) - b.y) / dy : Infinity
    const caught = paddle >= 0 && paddle <= 1 &&
      Math.abs(b.x + dx * paddle - g.paddle.x) <= g.paddle.w / 2 + ballRadius
    // A charge caught during a miss can still rescue a partially visible ball.
    const net = g.net && dy > 0 ? Math.max(0, (height - ballRadius - b.y) / dy) : Infinity
    let t = Math.min(1, wall, ceiling, net, caught ? paddle : Infinity)
    let hit: Brick | null | undefined
    let sideSpeed: number | undefined
    for (const box of coreLive ? [g.core] : g.bricks) {
      const motion = travelX(g, box.y)
      const contact = sweep(b, dx - motion * left, dy, { ...box, x: box.x + motion * (1 - left) })
      if (contact && contact.t <= t) {
        t = contact.t
        sideSpeed = contact.side ? motion / travel : undefined
        hit = 'kind' in box ? box : null
      }
    }
    const obstacle = obstacleHit(b, dx, dy, left, prev, next)
    if (obstacle && obstacle.t < t) t = obstacle.t
    b.x += dx * t
    b.y += dy * t
    left *= 1 - t
    if (obstacle?.t === t) {
      deflect(b, obstacle, travel)
      cues.push({ ...cue(g, 'return', b), hardware: true })
    } else if (hit !== undefined) {
      if (hit && g.pierce) {
        strike(g, hit, cues)
        continue
      }
      if (sideSpeed === undefined) b.vy *= -1
      else {
        // Separate even when a moving face overtakes a slow ball.
        const speed = Math.hypot(b.vx, b.vy)
        const direction = Math.sign(sideSpeed - b.vx)
        const kick = Math.max(Math.abs(b.vx), direction * sideSpeed + 1)
        b.vx = direction * Math.min(speed, kick)
        b.vy = Math.sign(b.vy) * Math.sqrt(Math.max(0, speed ** 2 - b.vx ** 2))
      }
      strike(g, hit, cues)
    } else {
      if (caught && t === paddle) {
        rebound(g, b)
        cues.push(cue(g, 'return', b))
      }
      if (t === net) {
        g.net = false
        b.y = height - ballRadius
        b.vy *= -1
        cues.push({ ...cue(g, 'return', b), pickup: 'net' })
      }
      if (t === wall) b.vx = Math.abs(b.vx) * (dx > 0 ? -1 : 1)
      if (t === ceiling) b.vy *= -1
    }
  }
}

function collect(g: Game, cues: Cue[]) {
  const p = g.paddle
  g.pickups = g.pickups.filter(drop => {
    drop.y += 190 * step
    const reach = p.w / 2 + pickupRadius + 42 * level(g, 'drive')
    if (Math.abs(drop.y - p.y) > p.h / 2 + pickupRadius || Math.abs(drop.x - p.x) > reach) {
      return drop.y < height + pickupRadius
    }
    if (drop.kind === 'wide') {
      g.wide = 1200
      resize(g)
    }
    if (drop.kind === 'net') g.net = true
    if (drop.kind === 'pierce') g.pierce = 720
    if (drop.kind === 'slow') g.slow = 840
    if (drop.kind === 'split' && g.balls.length < 4) {
      const b = g.balls[0]
      const speed = Math.hypot(b.vx, b.vy)
      const angle = (b.vx > 0 ? -1 : 1) * (.26 + .12 * g.balls.length)
      g.balls.push({ ...b, vx: speed * Math.sin(angle), vy: -speed * Math.cos(angle) })
    }
    cues.push({ ...cue(g, 'pickup', drop), pickup: drop.kind })
    return false
  })
}

function warn(g: Game, cues: Cue[], followup = false) {
  if (g.mode === 'undertow') {
    g.laser = undertowWarning(g, followup)
    cues.push({ ...cue(g, 'warning', g.paddle), pattern: g.laser.pattern })
    return
  }
  const warden = g.stage === 5
  const exposed = g.core.exposed
  const pattern = warden ? (exposed ? 'echo' : 'lock') : (exposed ? 'grid' : 'fork')
  const duration = exposed ? 144 : 180
  const x = g.paddle.x
  const lanes = [x]
  if (!warden) {
    // Aim inward first. Fold the outer lane inward at the walls.
    const gap = (x < width / 2 ? 1 : -1) * (exposed ? 120 : 144)
    lanes.push(x + gap)
    if (exposed) {
      const outer = x - gap
      const half = g.paddle.w / 2
      lanes.push(outer >= half && outer <= width - half ? outer : x + 2 * gap)
    }
  }
  g.laser = { x, w: 42, warning: duration, active: 0, pattern, lanes, duration, followup }
  if (!followup) g.nextAttack = g.ticks + (warden ? 900 : 720)
  cues.push({ ...cue(g, 'warning', g.paddle), pattern })
}

function attack(g: Game, cues: Cue[]) {
  if (!g.boss) return false
  const beam = g.laser
  if (beam?.warning) {
    if (--beam.warning) return false
    beam.active = 24
    cues.push({ ...cue(g, 'laser', { x: beam.x, y: g.paddle.y }), pattern: beam.pattern ?? 'lock' })
    // A volley tests the hub once, only at ignition.
    return laserTouchesHub(beam, g.paddle.x)
  }
  if (beam) {
    if (--beam.active) return false
    g.laser = null
    if (!beam.followup && (beam.pattern === 'echo' || beam.pattern === 'canon' || beam.pattern === 'maw')) {
      warn(g, cues, true)
      return false
    }
  }
  if (g.ticks >= g.nextAttack) warn(g, cues)
  return false
}

function miss(g: Game, cues: Cue[]) {
  cues.push(cue(g, 'miss', g.paddle))
  clearPowers(g)
  g.phase = --g.lives ? 'ready' : 'lost'
  g.combo = 0
  g.missTicks = 120
  g.left = g.right = false
  g.laser = null
  if (g.boss) g.nextAttack = g.ticks + 360
  g.balls = g.lives ? [launch(g, 1)] : []
}

export function tick(g: Game): Cue[] {
  const cues: Cue[] = []
  if (g.paused || (g.phase !== 'playing' && g.phase !== 'ready')) return cues
  const speed = 760 * 1.25 ** level(g, 'drive')
  aim(g, g.paddle.x + (Number(g.right) - Number(g.left)) * speed * step)
  if (g.phase === 'ready') return cues
  g.ticks++
  // Exposure takes effect next tick for every ball, independent of launch order.
  const coreLive = g.core.exposed
  const prev = hardware(g.stage, g.ticks - 1, g.mode), next = hardware(g.stage, g.ticks, g.mode)
  for (const b of g.balls) {
    if (g.mode === 'undertow') applyJets(b, next.jets)
    move(g, b, cues, coreLive, prev, next)
  }
  for (const box of [...g.bricks, g.core]) box.x += travelX(g, box.y)
  if (g.phase !== 'playing') return cues
  g.balls = g.balls.filter(b => b.y < height + ballRadius)
  if (!g.balls.length || attack(g, cues)) {
    miss(g, cues)
    return cues
  }
  if (g.wide && --g.wide === 0) resize(g)
  if (g.slow) g.slow--
  if (g.pierce) g.pierce--
  collect(g, cues)
  return cues
}
