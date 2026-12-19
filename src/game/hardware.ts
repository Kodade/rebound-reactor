import { ballRadius, type Ball, type Point, type Rect } from './model.ts'
import { tide } from './tide.ts'
import { sweep } from './geometry.ts'

export const orbit = 38, bumperRadius = 16
export function hardware(stage: number, ticks: number, mode = 'campaign') {
  const gates: (Rect & { closed: boolean, charge: number })[] = []
  const rotors: (Point & { angle: number, pads: Point[] })[] = []
  if (mode === 'undertow') return { gates, rotors, ...tide(stage, ticks) }

  for (const side of [-1, 1]) {
    const x = 400 + side * 194, y = 474
    if ([4, 7, 9].includes(stage)) {
      // Opposite phases guarantee at least one open lane. Last half second charges.
      const phase = (ticks + (side > 0 ? 210 : 0)) % 420
      gates.push({ x, y, w: 128, h: 10, closed: phase < 180, charge: Math.max(0, (phase - 360) / 60) })
    }
    if ([6, 8, 10].includes(stage)) {
      const angle = side * ticks * (stage === 10 ? .015 : .011)
      const dx = orbit * Math.cos(angle), dy = orbit * Math.sin(angle)
      rotors.push({ x, y, angle, pads: [{ x: x + dx, y: y + dy }, { x: x - dx, y: y - dy }] })
    }
  }
  return { gates, rotors, jets: [], pistons: [] }
}

// Sweep against the pad's chord over this fixed step (arc error < .002 px).
function padHit(b: Ball, dx: number, dy: number, start: Point, end: Point, left: number, r = bumperRadius) {
  const mx = end.x - start.x, my = end.y - start.y
  const x = b.x - end.x + mx * left, y = b.y - end.y + my * left
  const u = dx - mx * left, v = dy - my * left
  const dot = x * u + y * v
  if (dot >= 0) return
  const a = u * u + v * v, radius = r + ballRadius
  const d = dot * dot - a * (x * x + y * y - radius * radius)
  if (d <= 0) return
  const t = Math.max(0, (-dot - Math.sqrt(d)) / a)
  if (t > 1) return
  return { t, nx: (x + u * t) / radius, ny: (y + v * t) / radius, mx, my }
}

type Hardware = ReturnType<typeof hardware>
export function obstacleHit(b: Ball, dx: number, dy: number, left: number, prev: Hardware, next: Hardware) {
  let hit
  for (const gate of next.gates) {
    if (!gate.closed) continue
    const contact = sweep(b, dx, dy, gate)
    if (contact && (!hit || contact.t < hit.t)) {
      hit = { t: contact.t, nx: Number(contact.side), ny: Number(!contact.side), mx: 0, my: 0 }
    }
  }
  for (const [i, rotor] of next.rotors.entries()) {
    for (const [j, pad] of rotor.pads.entries()) {
      const contact = padHit(b, dx, dy, prev.rotors[i].pads[j], pad, left)
      if (contact && (!hit || contact.t < hit.t)) hit = contact
    }
  }
  for (const [i, piston] of next.pistons.entries()) {
    const contact = padHit(b, dx, dy, prev.pistons[i], piston, left, piston.r)
    if (contact && (!hit || contact.t < hit.t)) hit = contact
  }
  return hit
}

export function deflect(b: Ball, hit: NonNullable<ReturnType<typeof obstacleHit>>, travel: number) {
  const { nx, ny, mx, my } = hit
  if (!mx && !my) {
    if (nx) b.vx *= -1
    else b.vy *= -1
    return
  }
  const speed = Math.hypot(b.vx, b.vy)
  const normal = b.vx * nx + b.vy * ny
  const surface = (mx * nx + my * ny) / travel
  // Keep the outgoing normal faster than the pad without accelerating the ball.
  const outgoing = Math.max(-normal, surface + 1)
  const tangent = Math.sign(b.vy * nx - b.vx * ny) * Math.sqrt(Math.max(0, speed ** 2 - outgoing ** 2))
  b.vx = outgoing * nx - tangent * ny
  b.vy = outgoing * ny + tangent * nx
  // A near-horizontal bank can otherwise orbit between the walls for minutes.
  if (Math.abs(b.vy) < .22 * speed) {
    b.vy = (ny < 0 ? -1 : 1) * .22 * speed
    b.vx = Math.sign(b.vx) * Math.sqrt(speed ** 2 - b.vy ** 2)
  }
}
