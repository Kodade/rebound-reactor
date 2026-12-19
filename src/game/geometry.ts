import { ballRadius, type Ball, type Rect } from './model.ts'

// Sweep the center against a box expanded by the ball radius. Ignore exit faces
// and existing overlaps so a glancing edge can't repeatedly damage a plate.
export function sweep(ball: Ball, dx: number, dy: number, box: Rect) {
  const x = box.x - ball.x, y = box.y - ball.y
  const w = box.w / 2 + ballRadius, h = box.h / 2 + ballRadius
  if ((!dx && Math.abs(x) >= w) || (!dy && Math.abs(y) >= h)) return
  const tx = dx ? (x - Math.sign(dx) * w) / dx : -Infinity
  const ty = dy ? (y - Math.sign(dy) * h) / dy : -Infinity
  const t = Math.max(tx, ty)
  if (t < 0 || t > 1) return
  if (dx && t > tx + 2 * w / Math.abs(dx)) return
  if (dy && t > ty + 2 * h / Math.abs(dy)) return
  return { t, side: tx > ty }
}
