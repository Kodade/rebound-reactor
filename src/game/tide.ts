import { step, type Ball, type Point, type Rect } from './model.ts'

type Jet = Rect & { direction: number }
type Piston = Point & { r: number }

// Keep the central approach and both wall banks clear throughout the stroke.
export function tide(stage: number, ticks: number) {
  const jets: Jet[] = [], pistons: Piston[] = []
  function jet(x: number, direction: number, y = 474) {
    jets.push({ x, y, w: 120, h: 72, direction })
  }
  function piston(x: number, y: number, phase = 0) {
    const stroke = 32 * Math.sin(2 * Math.PI * (ticks + phase) / 360)
    pistons.push({ x: x + stroke, y, r: 18 })
  }

  switch (stage) {
    case 1:
      jet(210, 1)
      jet(590, -1)
      break
    case 2:
      piston(190, 470)
      piston(610, 470, 180)
      break
    case 3:
      jet(220, 1)
      piston(590, 460)
      break
    case 4:
      piston(210, 490)
      jet(580, 1)
      break
    case 5:
      jet(190, -1, 460)
      piston(610, 488, 90)
      break
    case 6:
      piston(220, 452)
      piston(580, 496, 90)
      break
    case 7:
      jet(240, -1)
      piston(100, 464)
      piston(590, 488, 180)
      break
    case 8:
      jet(120, 1, 488)
      jet(680, -1, 460)
      piston(244, 456)
      piston(556, 492, 90)
      break
    case 9:
      piston(200, 488)
      piston(700, 452, 270)
      jet(560, 1)
      break
    case 10:
      jet(230, 1)
      jet(570, -1)
      piston(94, 482)
      piston(706, 482, 180)
      break
  }
  return { jets, pistons }
}

// Rotate toward the current at 1.5 radians/sec, preserving speed and vertical sign.
export function applyJets(ball: Ball, jets: Jet[]) {
  for (const jet of jets) {
    if (Math.abs(ball.x - jet.x) > jet.w / 2 || Math.abs(ball.y - jet.y) > jet.h / 2) continue
    // A piston can send the ball past the jet's limit. Cap only the turn downstream.
    const angle = jet.direction * Math.atan2(ball.vx, Math.abs(ball.vy))
    if (angle >= 1.3) return
    const bend = jet.direction * Math.min(1.3, angle + 1.5 * step)
    const speed = Math.hypot(ball.vx, ball.vy)
    ball.vx = speed * Math.sin(bend)
    ball.vy = (ball.vy < 0 ? -1 : 1) * speed * Math.cos(bend)
    return
  }
}
