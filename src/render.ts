import { angleDelta } from './game/geometry.ts'
import { finalStage, ballRadius, shieldSpan, pickupRadius, type Ball, rim, targetRadius, type Cue, type Game, type Point } from './game/chamber.ts'

const cyan = '#39f2e1', heat = '#ff9f32', glass = '#031019'
const circle = Math.PI * 2
const size = 576
type Flash = Cue & { age: number }

export function renderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const trails = new Map<Ball, Point[]>()
  let flashes: Flash[] = []

  function arc(r: number, color: string, width: number, start = 0, end = circle) {
    ctx.beginPath()
    ctx.arc(0, 0, r, start, end)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }

  function disc(p: Point, radius: number, color: string) {
    ctx.beginPath()
    ctx.arc(p.x, p.y, radius, 0, circle)
    ctx.fillStyle = color
    ctx.fill()
  }

  function clear() {
    trails.clear()
    flashes = []
  }

  function update(game: Game, cues: Cue[], dt: number) {
    if (game.phase !== 'playing') trails.clear()
    for (const ball of trails.keys()) if (!game.balls.includes(ball)) trails.delete(ball)
    if (game.phase === 'playing') for (const ball of game.balls) {
      const trail = trails.get(ball) ?? []
      trails.set(ball, trail)
      trail.push({ x: ball.x, y: ball.y })
      if (trail.length > 11) trail.shift()
    }
    for (const flash of flashes) flash.age += dt
    flashes = flashes.filter(f => f.age < 0.26)
    for (const cue of cues) flashes.push({ ...cue, age: 0 })
  }

  function draw(game: Game) {
    const halfSpan = shieldSpan(game)
    const width = canvas.clientWidth
    if (!width) return
    const pixels = Math.round(width * Math.min(2, devicePixelRatio))
    if (canvas.width !== pixels) canvas.width = canvas.height = pixels
    const scale = pixels / size
    ctx.setTransform(scale, 0, 0, scale, pixels / 2, pixels / 2)
    ctx.clearRect(-288, -288, size, size)
    const center = { x: 0, y: 0 }
    disc(center, rim, '#061923')
    for (const r of [70, 116, 170, 218]) arc(r, '#102c38', 1.5)
    for (let i = 0; i < 36; i++) {
      const a = i * circle / 36
      if (Math.abs(angleDelta(a, game.shield)) < halfSpan) continue
      arc(246, '#537681', i % 3 ? 6 : 13, a - 0.005, a + 0.005)
    }
    arc(249, '#537681', 2, game.shield + halfSpan, game.shield + circle - halfSpan)
    for (let i = 0; i < 8; i++) {
      const a = i * circle / 8
      arc(48, '#744425', 3, a, a + .59)
      arc(37, '#ad6427', 2, a + .18, a + .78)
    }
    ctx.shadowColor = heat
    ctx.shadowBlur = 12 * scale
    disc(center, 28, heat)
    ctx.shadowBlur = 0
    arc(24, '#ffca75', 2)
    const boss = game.stage === finalStage
    if (boss && game.targets.length === 6) {
      // Each rib vanishes with its plate. Gaps reveal the remaining armor.
      game.targets.forEach((target, i) => {
        if (!target.active) return
        const a = game.rotation + i * circle / 6
        arc(98, '#744425', 22, a - .46, a + .46)
        arc(87, heat, 3, a - .4, a + .4)
        arc(75, '#ad6427', 24, a - .07, a + .07)
      })
    }
    for (const target of game.targets) {
      if (!target.active) continue
      ctx.save()
      ctx.translate(target.x, target.y)
      if (boss && game.targets.length === 7) {
        disc(center, targetRadius, heat)
        arc(21, '#ffd296', 3)
        disc(center, 13, glass)
        ctx.fillStyle = '#ff7268'
        ctx.fillRect(-4, -10, 8, 20)
        ctx.restore()
        continue
      }
      ctx.rotate(Math.PI / 4)
      const r = targetRadius * .8
      ctx.beginPath()
      ctx.roundRect(-r, -r, 2*r, 2*r, 5)
      ctx.fillStyle = heat
      ctx.fill()
      ctx.strokeStyle = '#ffd296'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = glass
      ctx.fillRect(-6, -6, 12, 12)
      ctx.restore()
    }
    for (const p of game.pickups) {
      if (!p.active) continue
      ctx.save()
      ctx.translate(p.x, p.y)
      disc(center, pickupRadius, glass)
      arc(pickupRadius, cyan, 3)
      ctx.fillStyle = cyan
      ctx.font = 'bold 26px system-ui'
      ctx.textAlign = 'center'
      ctx.fillText({ wide: 'W', slow: 'S', split: '+' }[p.kind], 0, 9)
      ctx.restore()
    }
    ctx.lineCap = 'round'
    const start = game.shield - halfSpan + .03, end = game.shield + halfSpan - .03
    ctx.shadowColor = cyan
    ctx.shadowBlur = 12 * scale
    arc(249, cyan, 16, start, end)
    ctx.shadowBlur = 0
    arc(245, '#cbfffa', 3, start, end)
    arc(249, '#00766e', 9, game.shield - .009, game.shield + .009)
    ctx.lineCap = 'butt'
    for (const f of flashes) {
      if (f.kind === 'miss') continue
      if (f.kind === 'return' && f.age < .07) disc(f, 12, cyan)
      ctx.save()
      ctx.translate(f.x, f.y)
      ctx.globalAlpha = 1 - f.age / .26
      ctx.fillStyle = f.kind === 'target' ? heat : cyan
      for (let i = 0; i < 6; i++) {
        ctx.rotate(circle / 6)
        ctx.fillRect(10 + f.age * 140, -1.5, 9, 3)
      }
      ctx.restore()
    }
    for (const trail of trails.values()) trail.forEach((p, i) => {
      ctx.globalAlpha = i / 12
      disc(p, 2 + i * .48, heat)
    })
    ctx.globalAlpha = 1
    const radius = Math.max(ballRadius, 4.5 * size / width)
    for (const ball of game.balls) {
      disc(ball, radius + 2, glass)
      disc(ball, radius, '#f6fbf6')
    }
  }
  return { draw, update, clear }
}
