import { scenery } from './scenery.ts'
import { dark, glow, line, rect, shade, stripes, type Context } from './metal.ts'

// Dock lights, painted identification marks and conduit routing change by deck.
export const lights = ['#39caff', '#ff952d', '#42edac', '#b693ff', '#ff5061',
  '#ffca43', '#52eee9', '#f463bc', '#ff763f', '#ff334c']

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
    if (!side || stage !== 5) scenery[stage - 1](c, light)
    c.restore()
  }
  // Set machinery back into the shaft and keep the catch zone quiet.
  rect(c, shade(c, 0, 800, ['#02091636', '#02091678', '#020916ba', '#02091678', '#02091636'], true), 0, 0, 800, 640)
  rect(c, shade(c, 480, 640, ['#02091600', '#020916c0']), 0, 480, 800, 160)
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) { c.translate(800, 0); c.scale(-1, 1) }
    rect(c, shade(c, 0, 13, ['#597582', '#172f3d', dark, '#344e5a'], true), 0, 0, 13, 640)
    for (let y = 4; y < 640; y += 40) {
      rect(c, light, 1, y, 2, 27)
      rect(c, '#607681', 6, y, 5, 1)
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
