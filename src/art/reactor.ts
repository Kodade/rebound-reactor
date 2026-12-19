import type { Game } from '../game/model.ts'
import { bevel, bolt, dark, disc, glow, heat, line, rect, shade, stripes, turn, type Context } from './metal.ts'

// One double-resolution casting per chassis. The hoses run off the top of the bay.
const frames = new Map<number, HTMLCanvasElement>()
const steel = ['#c3d5da', '#597583', '#1c3041', '#0b1826', '#758d9c', '#263548']

function housing(game: Game) {
  const model = game.boss ? game.stage : 0
  const cached = frames.get(model)
  if (cached) return cached
  const sprite = document.createElement('canvas')
  sprite.width = 800
  sprite.height = 256
  const c = sprite.getContext('2d')!
  c.scale(2, 2)
  c.translate(200, 76)
  const half = game.core.w / 2
  const metal = shade(c, -42, 42, steel)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 3; i++) {
      const x = half + 21 + 16 * i, y = -15 + i * 15
      const pipe = [half - 15, y, x, y, x + 36, y - 36, x + 36, -80]
      line(c, dark, 14, ...pipe)
      line(c, '#314858', 10, ...pipe)
      line(c, '#132232', 7, ...pipe)
      line(c, i === 1 ? '#af5526' : '#476171', 3, ...pipe)
      rect(c, dark, x - 10, y - 8, 10, 16)
      rect(c, shade(c, y - 7, y + 7, steel), x - 8, y - 7, 6, 14)
    }
    bevel(c, dark, 0, -42, half, 86, model === 5 ? 5 : 15)
    bevel(c, metal, 0, -40, half - 2, 80, model === 5 ? 4 : 14)
    bevel(c, '#08131e', 6, -34, half - 14, 68, 7)
    if (model === 10) {
      // Overlord's swept crown and split lower mandible.
      for (const sign of [-1, 1]) {
        const edge = [25, sign * 34, 48, sign * 22, 84, sign * 38, 91, sign * 16]
        line(c, dark, 17, ...edge)
        line(c, sign < 0 ? '#bd796b' : '#743c46', 12, ...edge)
        line(c, '#451c31', 8, ...edge)
        line(c, '#eb6631', 2, ...edge)
      }
      line(c, dark, 12, 45, 3, 81, -14)
    } else if (model === 5) {
      // Warden's heavy vertical guard plates and recessed gun ports.
      bevel(c, shade(c, 73, 93, steel, true), 73, -41, 20, 82, 4)
      for (const y of [-31, 31]) bolt(c, 83, y, 4)
      stripes(c, 42, -33, 32, 10, '#efab45')
      disc(c, metal, 59, -5, 18)
      disc(c, dark, 59, -5, 15)
      for (let i = 0; i < 3; i++) rect(c, dark, 79, -14 + 11 * i, 10, 6)
    } else {
      stripes(c, 39, -31, 30, 9, '#db8c2d')
      for (let i = 0; i < 4; i++) {
        const y = -18 + i * 7
        rect(c, shade(c, y, y + 5, ['#708695', '#1d2d40']), 40, y, 27, 5)
      }
      for (const y of [-25, 25]) bolt(c, 73, y, 2.5)
    }
    c.restore()
  }
  disc(c, dark, 0, 0, 43)
  disc(c, metal, 0, 0, 41)
  disc(c, dark, 0, 0, 36)
  for (let i = 0; i < 12; i++) {
    c.rotate(turn / 12)
    rect(c, '#344957', -7, -34, 14, 4)
    bolt(c, 0, -38)
  }
  frames.set(model, sprite)
  return sprite
}

function sensor(c: Context, overlord: boolean, charge: number) {
  const color = charge ? '#ff253d' : '#d45b24'
  if (overlord) {
    line(c, color, 7, 45, 3, 81, -14)
    line(c, '#ffbf68', 3, 48, 2, 56 + 24 * charge, -2 - 11 * charge)
  } else {
    disc(c, color, 59, -5, 8 + 6 * charge)
    disc(c, dark, 59, -5, 6)
    rect(c, '#ffbd5c', 55, -7, 8, 4)
  }
  if (charge) {
    glow(c, '#ff172d88', 62, -5, 18 + charge * 34)
    rect(c, '#ff3348', 44, 8, charge * 37, 4)
  }
}

export function reactor(c: Context, game: Game, rotation: number, pulsePhase: number) {
  const { x, y, hp, maxHp, exposed } = game.core
  const destroyed = game.required - game.remaining
  const progress = destroyed / game.required
  const litSegments = exposed ? hp : Math.floor(destroyed * 5 / game.required)
  const charge = game.laser ? 1 - game.laser.warning / 180 : 0
  const damage = 1 - hp / maxHp
  const pulse = Math.sin(pulsePhase)
  c.save()
  c.translate(x, y)
  c.drawImage(housing(game), -200, -76, 400, 128)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (game.boss) sensor(c, game.stage === 10, charge)
    else {
      for (let i = 0; i < 4; i++) {
        rect(c, exposed || i < litSegments ? heat : '#87422b', 43, 8 - i * 7, 22, 2)
      }
    }
    const width = game.boss ? 38 : 26
    bevel(c, dark, 41, 13, width + 4, 14, 2)
    const count = exposed ? maxHp : 5
    for (let i = 0; i < count; i++) {
      rect(c, i < litSegments ? '#ffbf48' : '#57352d', 43 + i * width / count, 16, width / count - 1.5, 8)
    }
    c.restore()
  }

  // The outer gauge stays fixed as the inner turbine turns.
  const fraction = exposed ? hp / maxHp : progress
  c.beginPath()
  c.arc(0, 0, 32, -turn / 4, turn * (fraction - .25))
  c.strokeStyle = exposed ? '#ffcf59' : heat
  c.lineWidth = 5
  c.stroke()
  glow(c, exposed ? '#ff50009a' : '#ff722477', 0, 0, (exposed ? 70 : 32 + progress * 22) + 4 * pulse)
  c.save()
  c.rotate(rotation)
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8)
    line(c, exposed ? '#ff8e19' : '#516371', 8, -10, -24, 6, -16)
    line(c, exposed ? '#ffdf75' : '#9baebb', 2, -8, -27, 8, -19)
  }
  c.restore()
  if (exposed) {
    disc(c, hp ? '#ff620d' : dark, 0, 0, 21)
    if (hp) {
      disc(c, '#ffb323', 0, 0, 16 + pulse)
      bevel(c, '#ffe68a', -9, -11, 18, 22, 6)
      glow(c, '#ffb32c77', 0, 0, 36 + pulse * 5)
      if (hp < maxHp) line(c, '#912f0e', 3, 17, -14, 7, -5, 10, 0, 9 - damage * 13, 7)
    }
  } else {
    disc(c, dark, 0, 0, 21)
    disc(c, heat, 0, 0, 18)
    line(c, dark, 4, -6, 0, -6, -8, -3, -11, 3, -11, 6, -8, 6, 0)
    bevel(c, dark, -10, -2, 20, 13, 2)
    rect(c, heat, -1.5, 1, 3, 6)
  }
  c.restore()
}
