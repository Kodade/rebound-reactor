import { hardware, orbit, bumperRadius } from '../game/hardware.ts'
import { bevel, bolt, dark, disc, glow, line, rect, shade, turn, type Context } from './metal.ts'

const violet = '#cf89ff'
const steel = ['#dbedf4', '#5e748a', '#263544', '#0b1324', '#657b90']

export function drawHardware(c: Context, stage: number, ticks: number) {
  const { gates, rotors } = hardware(stage, ticks)
  for (const { x, y, angle, pads } of rotors) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    // Recessed track and direction marks sit behind the two solid pads.
    c.beginPath()
    c.arc(0, 0, orbit, 0, turn)
    c.strokeStyle = '#ab93ce55'
    c.lineWidth = 2
    c.stroke()
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, side * Math.sign(x - 400))
      line(c, '#d1b0ffa6', 2, 24, 26, 20, 33, 28, 33)
      c.restore()
    }
    c.restore()
    for (const pad of pads) {
      c.save()
      c.translate(pad.x, pad.y)
      glow(c, '#b361ff88', 0, 0, 31)
      disc(c, dark, 0, 0, bumperRadius + 2)
      disc(c, shade(c, -16, 16, steel), 0, 0, bumperRadius)
      disc(c, dark, 0, 0, 13)
      disc(c, violet, 0, 0, 11)
      disc(c, '#491d6c', 0, 0, 8)
      c.rotate(angle)
      for (let i = 0; i < 4; i++) {
        rect(c, dark, -2, -13, 4, 5)
        c.rotate(turn / 4)
      }
      bolt(c, 0, 0, 5)
      c.restore()
    }
  }
  for (const { x, y, w, h, closed, charge } of gates) {
    c.save()
    c.translate(x, y)
    const half = w / 2
    if (closed) {
      rect(c, '#a248ff55', -half, -10, w, 20)
      rect(c, shade(c, -5, 5, ['#8d3df4', violet, '#fce4ff', violet, '#8d3df4']), -half, -h / 2, w, h)
    } else {
      for (let i = -half + 8; i < half; i += 12) rect(c, '#c7a0ff70', i, -1, 4, 2)
    }
    for (const side of [-1, 1]) {
      c.scale(side, 1)
      if (charge) rect(c, violet, half * (1 - charge), -2, half * charge, 4)
      bevel(c, dark, half - 8, -15, 16, 30)
      bevel(c, shade(c, -13, 13, steel), half - 6, -13, 12, 26)
      rect(c, closed || charge ? violet : '#584876', half - 7, -7, 5, 14)
      if (closed || charge) glow(c, '#cb66ffaa', half - 4, 0, 18)
      c.scale(side, 1)
    }
    c.restore()
  }
}
