import type { Brick, Game, Rect } from '../game/model.ts'
import { bevel, bolt, cyan, dark, disc, glow, heat, line, rect, shade, stripes, turn, type Context } from './metal.ts'

const glassColors = ['#37bcff', '#49dac4', '#55df9b', '#ae90ff', '#729aff',
  '#45cbef', '#33d3e6', '#f289cf', '#ffa553', '#a68aff']

// Cache each material and damage state at double resolution.
export function casting(b: Brick, stage: number) {
  const sprite = document.createElement('canvas')
  const { w, h, kind } = b
  sprite.width = (w + 4) * 2
  sprite.height = (h + 8) * 2
  const c = sprite.getContext('2d')!
  c.scale(2, 2)
  c.translate(2, 2)
  bevel(c, '#00040bb5', -1, 3, w + 2, h + 2, 6)
  if (kind === 'explosive') {
    bevel(c, '#ff7041', 1, 1, w - 2, h - 2, 8)
    bevel(c, shade(c, 2, h - 2, ['#7d191a', '#ff9360', '#ff3d1f', '#c21919', '#500d14']), 3, 2, w - 6, h - 4, 6)
    for (const x of [6, w - 15]) {
      bevel(c, dark, x, 0, 9, h, 2)
      rect(c, shade(c, 1, h, ['#ffc665', '#854023', '#422023', '#dc5722']), x + 2, 1, 5, h - 2)
      for (let y = 7; y < h; y += 7) rect(c, dark, x + 2, y, 5, 3)
    }
    c.translate(w / 2, h / 2)
    line(c, '#ffe07b', 2, -11, 8, 0, -10, 11, 8, -12, 8)
    c.fillStyle = '#32121a'
    c.fill()
    rect(c, '#ffec91', -1.5, -4, 3, 6)
    rect(c, '#ffec91', -1.5, 4, 3, 2)
    return sprite
  }
  const glass = kind === 'glass', armor = kind === 'armor'
  const tint = glass ? glassColors[stage - 1] : armor ? '#ffb236' : '#c2d4dc'
  bevel(c, tint, 0, 0, w, h, 6)
  bevel(c, shade(c, 1, h, ['#ffffffac', '#ffffff00', '#07101c77', '#001122da']), 0, 0, w, h, 6)
  bevel(c, '#03121bbf', 3, 4, w - 6, h - 8)
  bevel(c, tint, 4, 5, w - 8, h - 11)
  bevel(c, shade(c, 5, h - 6, ['#10243840', '#ffffff30', '#0b172c66', '#142d4c40']), 4, 5, w - 8, h - 11)
  if (glass) {
    line(c, '#ffffff38', 10, 24, 5, 12, h - 6)
    line(c, '#ffffff38', 3, 33, 5, 21, h - 6)
    rect(c, '#ffffff9a', 8, 5, w - 16, 1)
    rect(c, tint, 9, h - 9, w - 18, 2)
    rect(c, '#ffffff70', 9, h - 9, w - 18, 1)
  } else {
    for (const x of [9, w - 9]) for (const y of [10, h - 12]) bolt(c, x, y)
    bevel(c, dark, 15, 8, w - 30, h - 18, 3)
    if (armor) stripes(c, 16, 11, w - 32, 9, tint)
    else for (let i = 0; i < 3; i++) rect(c, '#6d8797', 19, 10 + i * 4, w - 38, 2)
  }
  if (b.hp < b.maxHp) {
    line(c, dark, 2.5, 17, 0, 25, 10, 21, 16, 32, 20, 28, h)
    line(c, dark, 1.5, 25, 10, 14, 13, 9, 20)
    if (b.hp === 1) line(c, dark, 2.5, 32, 20, 39, 15, 45, 18, w, 8)
  }
  return sprite
}

export function reactor(c: Context, game: Game, time: number) {
  const { x, y, w, h, hp, maxHp, exposed } = game.core
  const half = w / 2, top = -h / 2, boss = game.boss
  const accent = boss ? '#ff3e49' : heat
  c.save()
  c.translate(x, y)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 3; i++) {
      const cable = [half - 15, -8 + i * 11, half + 25 + i * 13, -8 + i * 11, half + 68 + i * 13, -51 + i * 11, half + 68 + i * 13, -100]
      line(c, dark, 12, ...cable)
      line(c, '#293d4b', 8, ...cable)
      line(c, accent + '77', 2, ...cable)
    }
    c.restore()
  }
  bevel(c, '#00050be0', -half - 2, top, w + 4, h + 6, 16)
  bevel(c, shade(c, top, -top, ['#bdcbd4', '#405b70', '#182732', '#70899c', '#18222d']), -half, top, w, h, 14)
  bevel(c, dark, -half + 5, top + 5, w - 10, h - 10, 11)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const span = half - 47
    bevel(c, shade(c, -32, 34, ['#637988', '#243544', '#101a25']), 39, -33, span, 66, 5)
    if (!boss) {
      stripes(c, 41, 17, span - 4, 9, '#df9537')
      for (let i = 0; i < 5; i++) {
        rect(c, dark, 42, -20 + i * 7, span - 6, 6)
        rect(c, i < 5 * hp / maxHp ? accent : '#50232c', 44, -19 + i * 7, span - 10, 3)
      }
    }
    bolt(c, half - 17, -27, 3)
    if (boss) {
      // Articulated sensor pods with one indicator per remaining core hit.
      disc(c, '#020811', 62, -3, 19)
      disc(c, shade(c, -20, 14, ['#cf9384', '#50313c', '#983028']), 62, -3, 16)
      disc(c, dark, 62, -3, 13)
      disc(c, accent, 62, -3, 9)
      disc(c, '#ffcd6b', 62, -3, 5)
      glow(c, '#ff3427aa', 62, -3, 25)
      for (let i = 0; i < maxHp; i++) rect(c, i < hp ? '#ffad53' : '#361c27', 43 + i * 44 / maxHp, 17, 44 / maxHp - 1.5, 8)
      line(c, '#070d15', 14, 21, -38, 46, -24, half - 3, -36)
      line(c, accent, 5, 21, -38, 46, -24, half - 3, -36)
      for (let i = 0; i < 3; i++) bevel(c, '#a4b4b9', 46 + i * 11, 29, 8, 13, 3)
    }
    c.restore()
  }
  disc(c, '#0c141e', 0, 0, 43)
  disc(c, shade(c, -40, 40, ['#f5d496', '#89644e', '#27394b', '#abb8bb']), 0, 0, 40)
  disc(c, dark, 0, 0, 35)
  c.save()
  c.rotate(exposed ? time * 1.8 : time * .25)
  for (let i = 0; i < 12; i++) {
    c.rotate(turn / 12)
    rect(c, exposed ? '#ffdc62' : '#875336', -5, -34, 10, 4)
    if (!exposed) line(c, '#566774', 6, -8, -28, 11, -13)
  }
  c.restore()
  glow(c, exposed ? '#ff5600ef' : '#ff630053', 0, 0, exposed ? 83 : 33)
  const r = exposed ? 25 + 2 * Math.sin(time * 8) : 16
  disc(c, '#ff6111', 0, 0, r)
  disc(c, '#ffc940', 0, 0, r * .8)
  if (exposed) {
    disc(c, '#fff4a1', 0, 0, r * .54)
    glow(c, '#ffd153b0', 0, 0, 43)
  } else {
    line(c, dark, 3, -5, 0, -5, -7, 0, -10, 5, -7, 5, 0)
    bevel(c, dark, -8, -2, 16, 11, 2)
    rect(c, heat, -1, 1, 2, 5)
  }
  c.restore()
}

export function rail(c: Context, paddle: Rect, wide: boolean) {
  const { x, y, w, h } = paddle
  c.save()
  c.translate(x - w / 2, y - h / 2)
  bevel(c, dark, -2, -2, w + 4, h + 5, 8)
  bevel(c, shade(c, 0, h, ['#dcffff', cyan, '#0ba5a8', '#085067', cyan]), 0, 0, w, h, 7)
  bevel(c, '#041e31', 15, 5, w - 30, h - 8, 4)
  rect(c, '#affff9', 6, 0, w - 12, 2)
  for (const side of [-1, 1]) {
    c.save()
    if (side < 0) { c.translate(w, 0); c.scale(-1, 1) }
    for (let i = 20; i < w / 2 - 10; i += 7) line(c, wide ? heat : cyan, 4, i, h - 5, i + 3, 7)
    line(c, '#164456', 3, 9, 3, 4, h - 4)
    glow(c, '#11ffec66', 12, h / 2, 30)
    c.restore()
  }
  bevel(c, '#003348', w / 2 - 12, 2, 24, h - 2, 3)
  for (const side of [-1, 1]) rect(c, cyan, w / 2 + side * 11 - 1, 4, 2, h - 6)
  line(c, '#befeff', 3, w / 2 - 7, h - 5, w / 2, 6, w / 2 + 7, h - 5)
  c.restore()
}
