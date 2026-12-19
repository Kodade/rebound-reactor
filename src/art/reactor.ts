import type { Game } from '../game/model.ts'
import { bevel, bolt, dark, disc, glow, heat, line, rect, shade, stripes, turn, type Context } from './metal.ts'

// One double-resolution casting per chassis. The hoses run off the top of the bay.
const frames = new Map<string, HTMLCanvasElement>()
const steel = ['#c3d5da', '#597583', '#1c3041', '#0b1826', '#758d9c', '#263548']

function housing(game: Game) {
  const model = game.boss ? game.stage : 0
  const aquatic = game.mode === 'undertow' && game.boss
  const key = (aquatic ? 'sea' : 'bay') + model
  const cached = frames.get(key)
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
    for (let i = 0; i < (aquatic ? 1 : 3); i++) {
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
    if (aquatic) {
      const trim = model === 5 ? '#6de7ed' : '#ff8154'
      bevel(c, trim, 36, -33, 51, 43, 12)
      bevel(c, '#071322', 39, -30, 45, 37, 10)
      for (let i = 0; i < 5; i++) rect(c, '#304553', 44 + 8 * i, -23, 5, 22)
      for (const x of [46, 79]) bolt(c, x, 32, 3)
    } else if (model === 10) {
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
  frames.set(key, sprite)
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

// The recessed actuators sit behind the bright, collidable face of each boss.
function warden(c: Context, exposed: boolean, charge: number, aim: number) {
  const x = exposed ? 141 : 114
  const alloy = shade(c, x - 19, x + 19, ['#283744', '#9da9a6', '#506374', '#172633'], true)
  for (const y of [-20, 19]) {
    rect(c, dark, 90, y - 9, x - 90, 18)
    rect(c, '#65747c', 90, y - 5, x - 90, 10)
    rect(c, '#243444', 90, y, x - 90, 5)
  }
  bevel(c, dark, x - 21, -43, 42, 81, 8)
  bevel(c, alloy, x - 18, -40, 36, 75, 6)
  stripes(c, x - 17, -35, 34, 10, heat)
  // The second bank slides out of the sleeve on exposure.
  if (exposed) {
    bevel(c, dark, 94, -28, 26, 57)
    for (let i = 0; i < 5; i++) rect(c, i < charge * 5 ? '#ff4255' : '#985534', 98, 17 - 10 * i, 18, 6)
  }
  disc(c, dark, x, -6, 17)
  disc(c, '#8c6236', x, -6, 13)
  disc(c, dark, x, -6, 9)
  c.save()
  c.translate(x, -6)
  c.rotate(-Math.atan2(aim - x, 526))
  c.translate(-x, 6)
  const length = 24 + charge * 11
  bevel(c, dark, x - 12, -5, 24, length + 7)
  rect(c, shade(c, x - 9, x + 9, steel, true), x - 9, -5, 18, length)
  bevel(c, '#38202a', x - 14, length - 9, 28, 13)
  rect(c, charge ? '#ff3b45' : '#ac642e', x - 11, length - 5, 22, 6)
  c.restore()
}

function overlord(c: Context, exposed: boolean, charge: number) {
  // Swept emitter blades spread into a trident around a hot central bus.
  for (const sign of exposed ? [-1, 0, 1] : [-1, 1]) {
    const tip = sign === 0 ? 182 : exposed ? 164 : 146
    const rise = sign * (exposed ? 37 : 17)
    const path = [88, sign * 13, 116, sign * 8, tip, rise]
    line(c, dark, 23, ...path)
    line(c, '#975361', 17, ...path)
    line(c, '#3e2039', 12, ...path)
    line(c, charge ? '#ff3352' : '#d87140', 4, ...path)
    line(c, dark, 12, tip - 10, rise + 7, tip + 13, rise - 7)
    line(c, '#df8070', 7, tip - 10, rise + 7, tip + 13, rise - 7)
    line(c, '#ffce74', 4, tip - 8, rise + 6, tip + 10 * charge, rise - 6 * charge)
  }
  disc(c, dark, 105, 0, 13)
  disc(c, '#843649', 105, 0, 9)
  bolt(c, 105, 0, 5)
}

export function reactor(c: Context, game: Game, rotation: number, pulsePhase: number, charge = 0) {
  const { x, y, hp, maxHp, exposed } = game.core
  const destroyed = game.required - game.remaining
  const progress = destroyed / game.required
  const litSegments = exposed ? hp : Math.floor(destroyed * 5 / game.required)
  const damage = 1 - hp / maxHp
  const pulse = Math.sin(pulsePhase)
  c.save()
  c.translate(x, y)
  c.drawImage(housing(game), -200, -76, 400, 128)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (game.boss) {
      if (game.mode === 'undertow') {
        if (game.stage === 5) horns(c, exposed, charge, pulse)
        else jaws(c, exposed, charge, pulse)
        for (let i = 0; i < 5; i++) {
          if (charge > i / 5) rect(c, '#ff3951', 44 + 8 * i, -23, 5, 22)
        }
      } else if (game.stage === 5) warden(c, exposed, charge, ((game.laser?.x ?? game.paddle.x) - x) * side)
      else overlord(c, exposed, charge)
      line(c, exposed ? '#ffbb43' : '#adc8d2', 3, 4, -41, 85, -41, 92, -34, 92, 34, 85, 41, 4, 41)
      if (game.mode !== 'undertow') sensor(c, game.stage === 10, charge)
    } else {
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

// Siren opens a second pair of flared sonar bells on exposure.
function horns(c: Context, exposed: boolean, charge: number, pulse: number) {
  for (const sign of exposed ? [-1, 1] : [0]) {
    c.save()
    c.translate(88, sign * 21)
    c.rotate(sign * (.09 + .035 * pulse))
    const tip = 76 + 10 * charge + 2 * pulse
    const radius = exposed ? 17 : 33
    line(c, dark, 9, 0, -10, 31, -10, tip, -radius, tip, radius, 31, 10, 0, 10, 0, -10)
    c.fillStyle = shade(c, -radius, radius, ['#acf8ff', '#278fa4', '#133253', '#7364bf'])
    c.fill()
    for (const x of [8, 21, 34]) rect(c, '#0d273a', x, -12, 6, 24)
    bevel(c, '#8cf9ff', tip - 11, -radius - 3, 22, radius * 2 + 6, 9)
    bevel(c, dark, tip - 7, -radius, 14, radius * 2, 6)
    rect(c, charge ? '#ff304b' : '#cf86ff', tip - 4, -radius + 5, 8, radius * 2 - 10)
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.arc(tip, 0, 21 + i * 12, -.67, .67)
      c.strokeStyle = charge > i / 3 ? '#ff4050' : '#6ae8ff'
      c.lineWidth = 4
      c.stroke()
    }
    c.restore()
  }
}

// Leviathan's plated jaws unhinge, exposing two rows of illuminated teeth.
function jaws(c: Context, exposed: boolean, charge: number, pulse: number) {
  bevel(c, '#150d1d', 88, -15, 106, 30, 14)
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(88, 0)
    c.scale(1, sign)
    c.rotate((exposed ? .18 : -.03) + .06 * charge + pulse * .025)
    for (let i = 0; i < 5; i++) {
      const x = 13 + 19 * i
      const length = (i % 2 ? 9 : 16) + charge * 3
      line(c, dark, 4, x, 21, x + 13, 21, x + 4, 19 - length, x, 21)
      c.fillStyle = charge > i / 5 ? '#ff364b' : '#ffc581'
      c.fill()
    }
    line(c, dark, 6, 0, 10, 79, 16, 123, 4, 93, 28, 30, 37, 0, 31, 0, 10)
    c.fillStyle = shade(c, 12, 37, ['#ff9162', '#933843', '#301d36'])
    c.fill()
    line(c, '#ff9162', 3, 14, 29, 71, 24, 106, 14)
    for (const x of [16, 36, 56]) bolt(c, x, 22, 3)
    c.restore()
  }
  disc(c, dark, 95, 0, 14)
  disc(c, charge ? '#ff273e' : '#ff8f35', 95, 0, 10)
  bevel(c, dark, 92, -8, 6, 16)
}
