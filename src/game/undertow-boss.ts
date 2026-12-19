import { width, type Game, type Laser } from './model.ts'

export function undertowWarning(g: Game, followup: boolean): Laser {
  const siren = g.stage === 5
  const exposed = g.core.exposed
  const pattern = siren ? (exposed ? 'canon' : 'duet') : (exposed ? 'maw' : 'ribs')
  const duration = exposed ? 144 : 180
  let lanes: number[]
  if (siren) {
    // Keep both voices visible even on a dead-center lock. The hub still overlaps.
    const x = g.paddle.x <= width / 2 ? Math.min(g.paddle.x, 376) : Math.max(g.paddle.x, 424)
    lanes = [x, width - x]
  } else {
    // Each bank strikes the previous bank's gaps. Maw chains two banks.
    lanes = g.outerBank ? [80, 240, 400, 560, 720] : [160, 320, 480, 640]
    g.outerBank = !g.outerBank
  }
  if (!followup) g.nextAttack = g.ticks + (siren ? 900 : 720)
  return { x: lanes[0], w: 42, warning: duration, active: 0, pattern, lanes, duration, followup }
}
