import { tide } from '../game/tide.ts'
import { bevel, bolt, dark, disc, glow, line, rect, shade, turn, type Context } from './metal.ts'

const lamps = ['#55f3db', '#ffbd64', '#72dcff', '#b2f65e', '#ff87ef',
  '#52ffd8', '#f9a265', '#739eff', '#ff6952', '#ff425f']

function ring(c: Context, x: number, y: number, r: number, weight: number, color: string) {
  c.beginPath()
  c.arc(x, y, r, 0, turn)
  c.strokeStyle = color
  c.lineWidth = weight
  c.stroke()
}

// Silhouettes seen through the two halves of the pressure hull.
function landmark(c: Context, stage: number, light: string) {
  const iron = '#051724', rim = '#306072'
  switch (stage) {
    case 1: // Dock crane and suspended cargo
      line(c, iron, 30, 75, 560, 75, 65, 310, 65)
      line(c, iron, 11, 75, 244, 234, 65)
      line(c, iron, 5, 205, 65, 205, 342, 273, 342, 273, 65)
      bevel(c, iron, 171, 342, 136, 87, 8)
      for (let x = 185; x < 300; x += 18) rect(c, rim, x, 354, 6, 63)
      break
    case 3: // Ballast tanks
      for (const x of [85, 199, 313]) {
        const y = 88 + (x - 85) * .6
        rect(c, iron, x - 14, 0, 28, y)
        bevel(c, shade(c, x - 50, x + 50, [iron, rim, iron]), x - 50, y, 100, 420, 48)
        for (let i = 40; i < 400; i += 78) rect(c, iron, x - 53, y + i, 106, 16)
      }
      break
    case 2: // Intake impellers
    case 5: // Siren's concentric acoustic horns
      c.translate(stage === 2 ? 154 : 46, stage === 2 ? 356 : 272)
      if (stage === 2) {
        ring(c, 0, 0, 157, 24, iron)
        for (let i = 0; i < 8; i++) {
          c.rotate(turn / 8)
          line(c, iron, 40, 0, 0, 61, 23, 119, 0)
          line(c, rim, 3, 26, -12, 61, 0, 113, -19)
        }
      } else {
        for (let r = 64; r < 365; r += 56) {
          ring(c, 0, 0, r, 20, iron)
          ring(c, 0, 0, r + 10, 4, light + '70')
        }
      }
      disc(c, iron, 0, 0, 46)
      ring(c, 0, 0, 30, 6, rim)
      break
    case 6: // Thermal chimneys
    case 9: // Ruptured steam mains
      for (let i = 0; i < 4; i++) {
        const x = 65 + i * 83, y = [255, 382, 177, 325][i]
        const end = stage === 6 ? x : x + 68
        line(c, iron, 56, x, 600, x, y + 80, end, y)
        line(c, rim, 6, x - 16, 600, x - 16, y + 80, end - 16, y)
        rect(c, iron, end - 35, y, 70, 21)
        rect(c, light, end - 29, y, 58, 5)
        glow(c, light + '60', end, y - 12, 87)
        for (let j = 1; j < 6; j++) {
          disc(c, light + '0d', end + Math.sin(j + i) * 18, y - j * 26, j * 9)
        }
      }
      break
    case 7: // Anchor chain
      c.translate(37, -36)
      c.rotate(-.48)
      for (let i = 0; i < 9; i++) {
        c.translate(0, 65)
        c.beginPath()
        c.ellipse(0, 0, i % 2 ? 9 : 31, 53, 0, 0, turn)
        c.strokeStyle = iron
        c.lineWidth = 21
        c.stroke()
      }
      break
    case 8: // Braced drilling derrick
      for (let y = 0; y < 570; y += 93) {
        line(c, iron, 16, 68, y, 218, y + 93, 68, y + 93, 218, y)
        rect(c, rim, 42, y, 201, 5)
      }
      for (const x of [53, 211]) rect(c, iron, x, 0, 19, 580)
      break
    case 4: // Tethered bathyspheres
      for (const [x, y, r] of [[123, 331, 94], [291, 144, 53]]) {
        rect(c, iron, x - 5, 0, 10, y)
        bevel(c, iron, x - 29, y - r - 15, 58, 33)
        disc(c, iron, x, y, r)
        ring(c, x, y, r * .65, 12, rim)
        disc(c, light + '54', x, y, r * .48)
        glow(c, light + '55', x, y, r)
      }
      break
    case 10: // Hull ribs closing around the trench
      for (let i = 0; i < 6; i++) {
        const y = i * 92
        const rib = [0, y - 80, 125, y, 340 - i * 24, y + 38]
        line(c, iron, 52, ...rib)
        line(c, light + '60', 5, ...rib)
      }
  }
}

export function submerged(c: Context, stage: number) {
  const light = lamps[stage - 1]
  rect(c, shade(c, 0, 640, ['#197889', '#09425c', '#011021']), 0, 0, 800, 640)
  c.save()
  c.globalAlpha = stage * .055
  rect(c, '#010a22', 0, 0, 800, 640)
  c.restore()
  for (const x of [73, 124, 291, 572, 748, 815]) {
    line(c, shade(c, 0, 510, ['#79fff82e', '#79fff800']), x % 3 ? 38 : 9, x, -20, x - 192, 510)
  }
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) { c.translate(800, 0); c.scale(-1, 1) }
    c.save()
    landmark(c, stage, light)
    c.restore()
    // Riveted caisson seams with inset inspection windows.
    rect(c, shade(c, 0, 36, [dark, '#467381', '#142838', dark], true), 0, 0, 36, 640)
    for (let y = 54; y < 590; y += 158) {
      bevel(c, '#324b59', 0, y - 33, 50, 66, 9)
      for (const dy of [-26, 26]) bolt(c, 18, y + dy, 3)
      disc(c, dark, 23, y, 21)
      disc(c, '#14516a', 23, y, 14)
      line(c, '#84e0eb', 3, 15, y + 2, 24, y - 8)
      ring(c, 23, y, 18, 3, '#658397')
      rect(c, light, 5, y + 49, 4, 47)
      glow(c, light + '55', 10, y + 71, 54)
    }
    c.restore()
  }
  rect(c, shade(c, 0, 800, ['#010f1920', '#02132399', '#020e20c0', '#02132399', '#010f1920'], true), 0, 0, 800, 640)
  rect(c, shade(c, 487, 640, ['#02081200', '#020812f5']), 0, 487, 800, 153)
  c.save()
  c.textAlign = 'center'
  c.font = '900 80px monospace'
  c.fillStyle = light + '32'
  c.fillText(String(stage).padStart(2, '0'), 400, 496)
  c.restore()

  // Opposite points of the 360-tick stroke locate each fixed guide rail.
  const opposite = tide(stage, 180).pistons
  tide(stage, 0).pistons.forEach(({ x, y }, i) => {
    const mid = (x + opposite[i].x) / 2
    bevel(c, '#586783', mid - 48, y - 8, 96, 16)
    rect(c, dark, mid - 46, y - 5, 92, 10)
    for (const dx of [-45, 45]) bolt(c, mid + dx, y, 4)
  })
}

export function bubbles(c: Context, time: number) {
  for (const x of [52, 748]) for (let i = 0; i < 10; i++) {
    const t = (time * .16 + i * .37) % 1
    ring(c, x + Math.sin(i + t * 9) * 14, 545 - t * 480, 2 + i % 5, 1.5, '#91ecff55')
  }
}

export function currents(c: Context, stage: number, ticks: number, time: number) {
  const { jets, pistons } = tide(stage, ticks)
  for (const { x, y, w, h, direction } of jets) {
    c.save()
    c.translate(x, y)
    c.scale(direction, 1)
    rect(c, shade(c, -w / 2, w / 2, ['#009ab588', '#00cafa33', '#009ab511'], true), -w / 2, -h / 2, w, h)
    for (const dy of [-h / 2, h / 2]) line(c, '#58cbe2', 2, -w / 2, dy, w / 2, dy)
    for (let i = -1; i <= 1; i++) {
      const dx = i * 30 + Math.sin(time * 4) * 4
      const arrow = [dx - 9, -16, dx + 7, 0, dx - 9, 16]
      line(c, dark, 12, ...arrow)
      line(c, '#65edff', 7, ...arrow)
    }
    c.restore()
  }
  for (const { x, y, r } of pistons) {
    glow(c, '#ad56ff99', x, y, r * 2)
    disc(c, dark, x, y, r + 2)
    disc(c, '#e4b3ff', x, y, r)
    disc(c, '#7123bd', x, y, r - 4)
    disc(c, dark, x, y, r - 8)
    bolt(c, x, y, 6)
    for (const dx of [-7, 7]) rect(c, '#ecbaff', x + dx - 2, y - 5, 4, 10)
  }
}
