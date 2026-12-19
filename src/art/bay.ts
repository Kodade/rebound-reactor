import { bevel, bolt, dark, glow, line, rect, shade, stripes, type Context } from './metal.ts'

// Dock lights, painted identification marks and conduit routing change by deck.
export const lights = ['#39caff', '#ff952d', '#42edac', '#b693ff', '#ff5061',
  '#ffca43', '#52eee9', '#f463bc', '#ff763f', '#ff334c']

function gantry(c: Context, stage: number, light: string) {
  const run = 64 + 14 * (stage % 4)
  for (let i = 0; i < 4; i++) {
    const x = 23 + i * 10
    const y = 365 + i * 6 - stage % 3 * 32
    const path = [x, 0, x, y, x + run, y + run, x + run, 640]
    line(c, dark, 10, ...path)
    line(c, '#19303b', 7, ...path)
    c.translate(-1.5, 0)
    line(c, i === stage % 4 ? light + '60' : '#324754', 2, ...path)
    c.translate(1.5, 0)
  }
  for (let y = 0; y < 640; y += 120) {
    bevel(c, dark, 2, y, 64, 88, 10)
    bevel(c, shade(c, y, y + 84, ['#354c58', '#142532', '#091722']), 2, y, 63, 84, 10)
    bevel(c, dark, 13, y + 10, 42, 57)
    for (let j = 0; j < 7; j++) {
      const top = y + 13 + j * 7.5
      line(c, '#203440', 4, 16, top + 3, 52, top)
      line(c, '#405764', 1, 16, top + 1, 52, top - 2)
    }
    bolt(c, 19, y + 75, 3)
    bolt(c, 49, y + 75, 3)
    rect(c, light + '99', 27, y + 73, 14, 2)
    glow(c, light + '27', 34, y + 75, 26)
  }
  rect(c, shade(c, 0, 13, ['#597582', '#172f3d', dark, '#344e5a'], true), 0, 0, 13, 640)
  for (let y = 4; y < 640; y += 40) {
    rect(c, light, 1, y, 2, 27)
    rect(c, '#607681', 6, y, 5, 1)
  }
}

export function bay(c: Context, stage: number) {
  const light = lights[stage - 1]
  rect(c, shade(c, 0, 640, ['#020910', '#0a1c29', '#030d17']), 0, 0, 800, 640)
  glow(c, light + '1c', 400, 70, 450)
  for (let x = 80; x <= 720; x += 80) {
    line(c, '#88bbcf10', 1, x, 0, x, 640)
    for (let y = 40; y < 640; y += 80) {
      rect(c, '#8fbcce26', x - 2, y, 5, 1)
      rect(c, '#8fbcce26', x, y - 2, 1, 5)
    }
  }
  for (let y = 40; y < 640; y += 80) rect(c, '#88bbcf0c', 0, y, 800, 1)
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) { c.translate(800, 0); c.scale(-1, 1) }
    gantry(c, stage, light)
    for (let y = 0; y < 640; y += 160) {
      const path = [68, y, 109, y, 125, y + 16, 274, y + 16, 294, y + 36]
      line(c, '#000711', 4, ...path)
      line(c, '#2c414e', 1, ...path)
      bolt(c, 111, y + 24)
    }
    c.restore()
  }
  c.save()
  c.translate(400, 457)
  c.transform(1, 0, -.14, 1, 0, 0)
  c.textAlign = 'center'
  c.font = '900 96px monospace'
  c.fillStyle = light + '15'
  c.fillText(String(stage).padStart(2, '0'), 0, 29)
  rect(c, '#071620', -72, -9, 144, 3)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = sign * (89 + j * 12)
      line(c, light + '20', 5, x, -18, x + sign * 10, -5, x, 8)
    }
  }
  c.restore()
  stripes(c, 12, 632, 776, 8, '#805027')
  rect(c, '#182934', 0, 0, 800, 5)
  for (let x = 80; x < 800; x += 160) rect(c, light + '88', x - 24, 0, 48, 2)
}
