import { height, laserTouchesHub, step, width, type Game, type Laser } from '../game/model.ts'
import { bevel, cyan, dark, glow, heat, line, rect, shade, type Context } from './metal.ts'

// Old single-shot warnings have no pattern, lane list or duration.
export function attack(laser: Laser) {
  const shot = { pattern: 'lock', lanes: [laser.x], duration: 180, followup: false, ...laser }
  return { ...shot, charge: 1 - shot.warning / shot.duration }
}

type Shot = ReturnType<typeof attack>

export function beams(c: Context, shot: Shot) {
  const { w, warning, charge } = shot
  // Tint the crown lightly so a direct lock never hides the core gauge.
  function column(paint: string | CanvasGradient, left: number, size: number) {
    c.globalAlpha = .3
    rect(c, paint, left, 0, size, 128)
    c.globalAlpha = 1
    rect(c, paint, left, 128, size, height - 128)
  }
  for (const x of shot.lanes) {
    const left = x - w / 2
    if (warning) {
      column('#ff203742', left, w)
      for (const edge of [left, left + w]) {
        column('#ff4956', edge - 2, 4)
        for (let y = 128; y < height; y += 24) line(c, '#ffcb73', 4, edge - 3, y + 10, edge + 3, y)
      }
      for (let y = 376; y < 580; y += 82) {
        line(c, '#4e081c', 11, x - 11, y, x, y + 10, x + 11, y)
        line(c, '#ff8263', 6, x - 11, y, x, y + 10, x + 11, y)
      }
      rect(c, '#ffce63', left, height - 10, w, 10)
      rect(c, '#ff253a', left, height - 10, w * charge, 10)
    } else {
      const flash = shade(c, left, left + w, ['#fc1637', '#ff8848', '#fff19c', '#ff8848', '#fc1637'], true)
      column(flash, left, w)
      glow(c, '#ff4935cc', x, 594, 88)
    }
  }
}

export function indicators(c: Context, game: Game, shot?: Shot) {
  c.save()
  c.textAlign = 'center'
  c.font = 'bold 27px system-ui'
  bevel(c, dark, 4, 0, 162, 34, 7)
  c.fillStyle = game.core.exposed ? '#ffca59' : '#d7edf5'
  c.fillText(game.core.exposed ? 'PHASE II' : 'PHASE I', 85, 27)
  if (shot) {
    const { x, y } = game.paddle
    const danger = shot.warning && laserTouchesHub(shot, x)
    // A spent pulse can be crossed safely even while the beam is still visible.
    if (shot.warning) {
      rect(c, dark, x - 14, y - 11, 28, 22)
      rect(c, danger ? '#ff3148' : cyan, x - 12, y - 9, 24, 18)
      if (danger) {
        for (const s of [-1, 1]) line(c, dark, 4, x - 6, y - s * 6, x + 6, y + s * 6)
      } else line(c, dark, 4, x - 8, y, x - 2, y + 5, x + 8, y - 5)
    }
    const paired = ['echo', 'canon', 'maw'].includes(shot.pattern)
    const name = shot.pattern.toUpperCase() + (paired ? (shot.followup ? ' 2' : ' 1') : '')
    const timer = shot.warning ? (Math.ceil(shot.warning * step * 10) / 10).toFixed(1) + 's' : 'FIRE'
    bevel(c, '#360918', width - 220, 0, 216, 34, 7)
    c.fillStyle = shot.warning ? '#fff1dd' : heat
    const label = name + '  ' + timer
    if (shot.pattern === 'canon') c.fillText(label, width - 112, 27, 204)
    else c.fillText(label, width - 112, 27)
  }
  c.restore()
}
