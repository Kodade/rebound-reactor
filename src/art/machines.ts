import type { Brick, Rect, Rig } from '../game/model.ts'
import { bevel, bolt, cyan, dark, glow, heat, line, rect, shade, stripes, type Context } from './metal.ts'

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

export { reactor } from './reactor.ts'

function stockRail(c: Context, w: number, h: number, wide: boolean) {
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
}

// Draw one wing from its outer tip toward the hub. The contact strip spans the full hitbox.
function wing(c: Context, rig: Exclude<Rig, 'stock'>, span: number, h: number, wide: boolean) {
  const mark = wide ? heat : cyan
  if (rig === 'barge') {
    // Box girders and square end clamps.
    rect(c, '#085067', 0, 0, span, h)
    rect(c, cyan, 0, h - 3, span, 3)
    rect(c, dark, 17, 5, span - 17, h - 9)
    for (let i = 21; i < span - 15; i += 13) rect(c, mark, i, 6, 8, h - 11)
    bevel(c, cyan, 0, 0, 15, h, 2)
    bolt(c, 7, 10, 3)
  } else if (rig === 'dart') {
    // Swept blades with outward thrust marks.
    line(c, cyan, 2, 2, 2, 23, h - 1, span, h - 1, span, 2, 2, 2)
    c.fillStyle = '#075066'
    c.fill()
    for (let i = 16; i < span - 15; i += 10) line(c, mark, 3, i + 6, 5, i, 9, i + 6, 14)
  } else {
    // Hammer heads around a hot slotted furnace.
    rect(c, '#09687a', 0, 0, span, h - 4)
    bevel(c, cyan, 0, 0, 17, h, 3)
    rect(c, wide ? heat : dark, 4, 5, 9, 10)
    rect(c, dark, 17, 4, span - 17, h - 4)
    for (let i = 20; i < span - 13; i += 7) {
      rect(c, heat, i, 5, 4, 11)
      rect(c, '#ffe085', i, 5, 4, 5)
    }
  }
  rect(c, cyan, 0, 0, span, 4)
  rect(c, '#affff9', 0, 0, span, 2)
  glow(c, '#11ffec66', 10, h / 2, 26)
}

export function rail(c: Context, paddle: Rect, wide: boolean, rig: Rig) {
  const { x, y, w, h } = paddle
  c.save()
  c.translate(x - w / 2, y - h / 2)
  if (rig === 'stock') stockRail(c, w, h, wide)
  else {
    wing(c, rig, w / 2, h, wide)
    c.save()
    c.translate(w, 0)
    c.scale(-1, 1)
    wing(c, rig, w / 2, h, wide)
    c.restore()
  }
  bevel(c, '#003348', w / 2 - 12, 2, 24, h - 2, 3)
  for (const side of [-1, 1]) rect(c, cyan, w / 2 + side * 11 - 1, 4, 2, h - 6)
  line(c, '#befeff', 3, w / 2 - 7, h - 5, w / 2, 6, w / 2 + 7, h - 5)
  c.restore()
}
