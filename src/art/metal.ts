// All artwork is drawn in logical chamber pixels.
export type Context = CanvasRenderingContext2D
type Paint = string | CanvasGradient
export const dark = '#020910', cyan = '#39f2e1', heat = '#ff9f32', turn = Math.PI * 2

export function rect(c: Context, color: Paint, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

export function bevel(c: Context, color: Paint, x: number, y: number, w: number, h: number, cut = 4) {
  const k = Math.min(cut, w / 2, h / 2)
  c.beginPath()
  c.moveTo(x + k, y)
  c.lineTo(x + w - k, y)
  c.lineTo(x + w, y + k)
  c.lineTo(x + w, y + h - k)
  c.lineTo(x + w - k, y + h)
  c.lineTo(x + k, y + h)
  c.lineTo(x, y + h - k)
  c.lineTo(x, y + k)
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function line(c: Context, color: Paint, weight: number, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.lineWidth = weight
  c.strokeStyle = color
  c.stroke()
}

export function disc(c: Context, color: Paint, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, turn)
  c.fillStyle = color
  c.fill()
}

export function shade(c: Context, start: number, end: number, colors: string[], horizontal = false) {
  const g = horizontal ? c.createLinearGradient(start, 0, end, 0) : c.createLinearGradient(0, start, 0, end)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function glow(c: Context, color: string, x: number, y: number, r: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  disc(c, g, x, y, r)
}

export function bolt(c: Context, x: number, y: number, r = 2) {
  disc(c, '#ffffff55', x, y + 1, r)
  disc(c, dark, x, y, r)
  rect(c, '#829ba8', x - r / 2, y - 1, r, 1)
}

export function stripes(c: Context, x: number, y: number, w: number, h: number, color: string) {
  rect(c, dark, x, y, w, h)
  for (let i = x + 2; i < x + w - h; i += h + 3) line(c, color, h / 2, i, y + h - 1, i + h * .7, y + 1)
}
