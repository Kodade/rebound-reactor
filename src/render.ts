import { drawHardware } from './art/hardware.ts'
import { ballRadius, height, pickupRadius, width, type Ball, type Cue, type Game, type Laser, type Pickup, type Point } from './game/model.ts'
import { bay, lights } from './art/bay.ts'
import { casting, rail, reactor } from './art/machines.ts'
import { bevel, cyan, dark, disc, glow, heat, line, rect, shade, turn, type Context } from './art/metal.ts'

function drop(c: Context, { x, y, kind }: Pickup) {
  const color = kind === 'wide' ? cyan : kind === 'split' ? '#ffcd49' : '#d8a4ff'
  const r = pickupRadius
  glow(c, color + '70', x, y, 30)
  bevel(c, dark, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, 10)
  bevel(c, color, x - r, y - r, 2 * r, 2 * r, 9)
  if (kind === 'wide') {
    line(c, dark, 3, x - 10, y, x + 10, y)
    for (const s of [-1, 1]) line(c, dark, 3, x + s * 5, y - 6, x + s * 11, y, x + s * 5, y + 6)
  } else if (kind === 'split') {
    disc(c, dark, x, y - 6, 4.5)
    for (const s of [-1, 1]) disc(c, dark, x + 6 * s, y + 5, 4.5)
  } else {
    disc(c, dark, x, y, 10)
    disc(c, color, x, y, 7)
    line(c, dark, 3, x, y - 6, x, y, x + 5, y + 2)
  }
}

function beam(c: Context, { x, w, warning }: Laser) {
  const left = x - w / 2
  if (warning) {
    rect(c, '#ff203742', left, 0, w, height)
    for (const edge of [left, left + w]) {
      rect(c, '#ff4956', edge - 1, 0, 2, height)
      for (let y = 0; y < height; y += 22) line(c, '#ffb354', 4, edge - 3, y + 10, edge + 3, y)
    }
    for (let y = 30; y < height; y += 80) line(c, '#ff6464', 4, x - 10, y, x, y + 10, x + 10, y)
    rect(c, '#ffce63', left, height - 8, w, 8)
    rect(c, '#ff253a', left, height - 8, w * (1 - warning / 180), 8)
  } else {
    rect(c, shade(c, left, left + w, ['#fc1637', '#ff8848', '#fff19c', '#ff8848', '#fc1637'], true), left, 0, w, height)
    glow(c, '#ff4935cc', x, 594, 88)
  }
}

type Burst = Cue & { age: number }
function burst(c: Context, b: Burst) {
  const blast = b.kind === 'blast' || b.kind === 'expose' || b.kind === 'core'
  const color = b.kind === 'return' || b.kind === 'pickup' ? cyan : b.kind === 'target' ? '#a4dcff' : heat
  const t = b.age / (blast ? .46 : .27)
  if (t >= 1) return
  const distance = (blast ? 95 : 37) * t * (2 - t)
  c.save()
  c.translate(b.x, b.y)
  c.globalAlpha = 1 - t
  if (blast) {
    glow(c, '#ff5813db', 0, 0, distance + 38)
    c.beginPath()
    c.arc(0, 0, distance, 0, turn)
    c.strokeStyle = '#ffcf64'
    c.lineWidth = 5 * (1 - t)
    c.stroke()
  }
  if (b.age < .07) glow(c, color, 0, 0, blast ? 56 : 24)
  for (let i = 0; i < (blast ? 16 : 7); i++) {
    const angle = i * 2.4 + b.x
    const d = distance * (.6 + i % 5 * .13)
    const x = d * Math.cos(angle), y = d * Math.sin(angle) + t * t * 28
    line(c, i % 3 ? color : '#546579', i % 3 ? 2 : 5, x, y, x + 9 * Math.cos(angle + t), y + 9 * Math.sin(angle + t))
  }
  c.restore()
}

export function renderer(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  const background = document.createElement('canvas')
  const sprites = new Map<string, HTMLCanvasElement>()
  const trails = new Map<Ball, Point[]>()
  let stage = 0, time = 0, shake = 0
  let bursts: Burst[] = []

  function clear() {
    trails.clear()
    bursts = []
    time = shake = 0
  }

  function update(game: Game, cues: Cue[], dt: number) {
    time += dt
    shake = Math.max(0, shake - dt)
    if (game.phase !== 'playing') trails.clear()
    for (const ball of trails.keys()) if (!game.balls.includes(ball)) trails.delete(ball)
    if (game.phase === 'playing') for (const ball of game.balls) {
      const trail = trails.get(ball) ?? []
      trail.push({ x: ball.x, y: ball.y })
      if (trail.length > 11) trail.shift()
      trails.set(ball, trail)
    }
    for (const b of bursts) b.age += dt
    if (bursts.length) bursts = bursts.filter(b => b.age < .46)
    for (const cue of cues) {
      if (cue.kind === 'warning') continue
      if (cue.kind === 'blast' || cue.kind === 'core') shake = .12
      bursts.push({ ...cue, age: 0 })
    }
    if (bursts.length > 24) bursts.splice(0, bursts.length - 24)
  }

  function draw(game: Game) {
    const pixels = Math.min(width * 2, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
    if (!pixels) return
    if (canvas.width !== pixels || canvas.height !== Math.round(pixels * height / width)) {
      canvas.width = pixels
      canvas.height = Math.round(pixels * height / width)
    }
    if (stage !== game.stage || background.width !== pixels || background.height !== canvas.height) {
      stage = game.stage
      sprites.clear()
      background.width = pixels
      background.height = canvas.height
      const bg = background.getContext('2d')!
      bg.scale(pixels / width, canvas.height / height)
      bay(bg, stage)
    }
    c.setTransform(pixels / width, 0, 0, canvas.height / height, 0, 0)
    c.drawImage(background, 0, 0, width, height)
    c.save()
    c.translate(shake * 16 * Math.sin(time * 109), shake * 12 * Math.cos(time * 151))
    // Slow vapor from the side vents, frozen when effects are off.
    for (const x of [34, 766]) for (let i = 0; i < 4; i++) {
      const t = (time * .42 + i / 4) % 1
      c.globalAlpha = .15 * (1 - t)
      glow(c, lights[stage - 1], x + Math.sin(i + t * 4) * 13, 495 - t * 115, 17 + t * 40)
    }
    c.globalAlpha = 1
    reactor(c, game, time)
    for (const b of game.bricks) {
      const key = b.kind + b.hp + '/' + b.w + '/' + b.h
      let sprite = sprites.get(key)
      if (!sprite) {
        sprite = casting(b, stage)
        sprites.set(key, sprite)
      }
      c.drawImage(sprite, b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 8)
    }
    drawHardware(c, game.stage, game.ticks)
    for (const b of bursts) burst(c, b)
    c.restore()
    if (game.laser) beam(c, game.laser)
    for (const p of game.pickups) drop(c, p)
    rail(c, game.paddle, game.wide > 0)
    for (const ball of game.balls) {
      const trail = trails.get(ball)
      if (trail) for (let i = 0; i < trail.length; i++) {
        const t = (i + 1) / trail.length
        c.globalAlpha = t * .85
        disc(c, heat, trail[i].x, trail[i].y, t * ballRadius * .85)
      }
      c.globalAlpha = 1
      glow(c, '#ffae46ae', ball.x, ball.y, 27)
      disc(c, dark, ball.x, ball.y, ballRadius + 2)
      disc(c, '#ffffff', ball.x, ball.y, ballRadius)
    }
  }
  return { draw, update, clear }
}
