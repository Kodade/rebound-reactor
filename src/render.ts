import { feedback, pickupColor } from './art/effects.ts'
import { drawHardware } from './art/hardware.ts'
import { ballRadius, height, pickupRadius, width, type Ball, type Cue, type Game, type Laser, type Pickup, type Point } from './game/model.ts'
import { bay, lights } from './art/bay.ts'
import { casting, rail, reactor } from './art/machines.ts'
import { bevel, dark, disc, glow, heat, line, rect, shade, type Context } from './art/metal.ts'

function drop(c: Context, { x, y, kind }: Pickup) {
  const color = pickupColor(kind)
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
  } else if (kind === 'net') {
    line(c, dark, 3, x - 11, y - 7, x + 11, y - 7)
    for (const s of [-1, 1]) {
      line(c, dark, 3, x + 10 * s, y - 7, x + 6 * s, y + 9, x, y + 9)
      line(c, dark, 3, x + 5 * s, y - 7, x - 5 * s, y + 9)
    }
  } else if (kind === 'pierce') {
    line(c, dark, 4, x - 8, y, x, y - 9, x + 8, y)
    rect(c, dark, x - 2, y - 8, 4, 19)
    for (const dx of [-11, 5]) rect(c, dark, x + dx, y + 4, 6, 5)
  } else {
    disc(c, dark, x, y, 10)
    disc(c, color, x, y, 7)
    line(c, dark, 3, x, y - 6, x, y, x + 5, y + 2)
  }
}

function safetyNet(c: Context) {
  const color = pickupColor('net')
  const y = height - 14
  rect(c, '#092719', 0, y, width, 14)
  rect(c, color, 0, y, width, 3)
  c.beginPath()
  for (let x = 0; x < width; x += 20) {
    c.moveTo(x, y + 2)
    c.lineTo(x + 10, height - 1)
    c.lineTo(x + 20, y + 2)
  }
  c.strokeStyle = color
  c.lineWidth = 2
  c.stroke()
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

export function renderer(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  const background = document.createElement('canvas')
  const sprites = new Map<string, HTMLCanvasElement>()
  const trails = new Map<Ball, Point[]>()
  let stage = 0, time = 0, shake = 0
  let rotation = 0, pulsePhase = 0
  const effects = feedback()

  function clear() {
    trails.clear()
    effects.clear()
    time = shake = rotation = pulsePhase = 0
  }

  function update(game: Game, cues: Cue[], dt: number) {
    if (game.paused) return
    time += dt
    // Speed changes affect only the current step, even after a long wait on Launch.
    const { exposed, hp, maxHp } = game.core
    const damage = 1 - hp / maxHp
    const progress = (game.required - game.remaining) / game.required
    rotation += dt * (exposed ? 1.7 + damage : .45 + progress * .6)
    pulsePhase += dt * (exposed ? 6 + damage * 4 : 3)
    shake = Math.max(0, shake - dt)
    if (game.phase !== 'playing') trails.clear()
    for (const ball of trails.keys()) if (!game.balls.includes(ball)) trails.delete(ball)
    if (game.phase === 'playing') for (const ball of game.balls) {
      const trail = trails.get(ball) ?? []
      trail.push({ x: ball.x, y: ball.y })
      if (trail.length > 11) trail.shift()
      trails.set(ball, trail)
    }
    effects.advance(dt)
    for (const cue of cues) {
      if (cue.kind === 'blast' || cue.kind === 'core') shake = .12
      effects.emit(cue)
    }
  }

  // Finish the last impact behind the choices without advancing the chamber.
  function settle(game: Game, dt: number) {
    if (!effects.active) return
    update(game, [], dt)
    draw(game)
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
    reactor(c, game, rotation, pulsePhase)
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
    effects.draw(c)
    c.restore()
    if (game.net) safetyNet(c)
    if (game.laser) beam(c, game.laser)
    for (const p of game.pickups) drop(c, p)
    rail(c, game.paddle, game.wide > 0, game.rig)
    const piercing = game.pierce > 0
    const fire = pickupColor('pierce')
    for (const ball of game.balls) {
      const trail = trails.get(ball)
      if (trail) for (let i = 0; i < trail.length; i++) {
        const t = (i + 1) / trail.length
        c.globalAlpha = t * .85
        disc(c, piercing ? fire : heat, trail[i].x, trail[i].y, t * ballRadius * (piercing ? 1.45 : .85))
      }
      c.globalAlpha = 1
      // The energized rim remains visible when reduced effects suppress trails.
      if (piercing) {
        glow(c, fire + 'df', ball.x, ball.y, 35)
        disc(c, dark, ball.x, ball.y, ballRadius + 8)
        disc(c, fire, ball.x, ball.y, ballRadius + 6)
      } else glow(c, '#ffae46ae', ball.x, ball.y, 27)
      disc(c, dark, ball.x, ball.y, ballRadius + 2)
      disc(c, '#ffffff', ball.x, ball.y, ballRadius)
    }
  }
  return { draw, update, clear, settle }
}
