import { bevel, bolt, dark, disc, glow, line, rect, shade, stripes, turn, type Context } from './metal.ts'

const steel = ['#0d1924', '#476171', '#233947', '#08131d', '#1c3440']
const copper = ['#23171b', '#955335', '#522e24', '#1d1419', '#51291f']

function cylinder(c: Context, x: number, y: number, w: number, h: number, metal = steel) {
  rect(c, dark, x - 3, y, w + 6, h + 3)
  rect(c, shade(c, x, x + w, metal, true), x, y, w, h)
}

function collar(c: Context, x: number, y: number, w: number, h: number) {
  cylinder(c, x, y, w, h)
  rect(c, '#8099ac60', x, y, w, 2)
  rect(c, '#00091390', x, y + h - 5, w, 4)
  for (let i = 8; i < w; i += 18) bolt(c, x + i, y + h / 2)
}

function ignition(c: Context, light: string) {
  for (let i = 0; i < 4; i++) {
    const x = 25 + i * 32, end = x + 93, y = 362 - i * 34
    const coolant = i === 1
    const pipe = new Path2D()
    pipe.moveTo(x, 0)
    pipe.lineTo(x, y)
    pipe.bezierCurveTo(x, y + 103, end, y + 84, end, y + 185)
    pipe.lineTo(end, 650)
    c.save()
    for (const [j, color] of [dark, ...(coolant ? ['#09324a', '#126083', '#3289a0'] :
      ['#321a16', '#743719', '#b86832'])].entries()) {
      c.strokeStyle = color
      c.lineWidth = [35, 29, 17, 4][j]
      c.stroke(pipe)
      c.translate(-2, 1)
    }
    c.restore()
    for (const top of [y - 170, y - 41]) collar(c, x - 18, top, 36, 28)
    collar(c, end - 18, y + 186, 36, 32)
  }
  for (const y of [66, 301, 544]) {
    bevel(c, '#273947', -16, y, 62, 91, 12)
    bevel(c, dark, -20, y + 3, 62, 86, 11)
    for (let i = 0; i < 6; i++) rect(c, light + '75', 14, y + 19 + i * 10, 20, 4)
    glow(c, light + '39', 30, y + 45, 64)
  }
}

function stacks(c: Context, light: string) {
  glow(c, '#df79244a', 136, 279, 211)
  for (let i = 0; i < 14; i++) {
    glow(c, '#95817a29', 118 + Math.sin(i) * 29, 271 - i * 23, 60 + i * 6)
  }
  for (const [x, y, w] of [[192, 173, 50], [58, 288, 121]]) {
    cylinder(c, x, y, w, 640 - y)
    for (let j = 0; j < w; j += 11) rect(c, '#0208136b', x + j, y, 3, 640 - y)
    for (let top = y; top < 640; top += 117) {
      collar(c, x - 9, top, w + 18, 21)
      rect(c, '#0b0c14', x, top + 25, w, 14)
      for (let k = 3; k < w - 5; k += 10) rect(c, light + '91', x + k, top + 26, 5, 11)
    }
    rect(c, light + 'a0', x, y - 4, w, 4)
    glow(c, light + '66', x + w / 2, y, w)
  }
  for (let y = 0; y < 640; y += 77) line(c, '#152837', 10, 5, y, 60, y + 39, 5, y + 77)
  cylinder(c, 47, 0, 14, 640)
}

function press(c: Context, light: string) {
  for (const [x, y, w] of [[160, 186, 76], [23, 322, 120]]) {
    cylinder(c, x, 0, w, y)
    cylinder(c, x + 23, y, w - 46, 176, ['#10232f', '#769193', '#263e47', '#0c1822', '#344e56'])
    for (const top of [y - 102, y - 33, y + 147]) collar(c, x - 4, top, w + 8, 32)
    for (let j = 0; j < 3; j++) rect(c, light + '78', x, y + j * 6, w, 2)
    glow(c, light + '30', x + w / 2, y, w)
    for (const top of [y + 180, y + 280]) {
      bevel(c, shade(c, top, top + 54, steel), x - 19, top, w + 38, 54, 10)
      stripes(c, x - 10, top + 16, w + 20, 20, '#815932')
    }
  }
}

function exchanger(c: Context, light: string) {
  for (const x of [18, 118, 218]) {
    cylinder(c, x + 26, 0, 44, 640)
    for (let y = -48; y < 640; y += 134) {
      rect(c, light + '75', x + 39, y, 8, 134)
      for (let i = 0; i < 8; i++) {
        const top = y + i * 14
        line(c, dark, 10, x, top, x + 89, top + 29)
        line(c, '#35465e', 6, x, top - 2, x + 89, top + 27)
        line(c, '#65708b', 1, x, top - 5, x + 89, top + 24)
      }
      collar(c, x + 20, y + 119, 56, 15)
      glow(c, light + '28', x + 43, y + 109, 75)
    }
  }
}

function warden(c: Context, light: string) {
  c.save()
  c.translate(400, 268)
  for (const [r, color] of [[385, dark], [376, '#334554'], [348, dark], [329, '#253644'], [273, dark], [260, '#11202b']] as const) {
    disc(c, color, 0, 0, r)
  }
  for (let i = 0; i < 32; i++) {
    c.rotate(turn / 32)
    bolt(c, 362, 0, 5)
    if (i % 4) {
      rect(c, dark, 276, -3, 55, 6)
      continue
    }
    bevel(c, dark, 206, -37, 186, 74, 16)
    cylinder(c, 212, -23, 164, 46)
    bevel(c, '#344653', 268, -34, 81, 68, 11)
    stripes(c, 274, -10, 68, 20, '#774633')
    rect(c, light + '83', 356, -20, 5, 40)
    glow(c, light + '40', 358, 0, 69)
  }
  c.restore()
}

function conveyor(c: Context, light: string) {
  for (const y of [96, 328, 560]) {
    c.save()
    c.translate(76, y)
    c.rotate(-.53)
    for (const r of [84, 52, 33, 21]) disc(c, r === 52 || r === 21 ? dark : '#283947', 0, 0, r)
    for (let j = 0; j < 12; j++) {
      c.rotate(turn / 12)
      bevel(c, dark, 57, -10, 17, 20)
      bolt(c, 40, 0, 4)
    }
    c.save()
    for (let j = 0; j < 11; j++) {
      c.rotate(turn / 22)
      bevel(c, shade(c, 78, 98, steel), -10, 78, 21, 20)
    }
    c.restore()
    for (const side of [-1, 1]) {
      for (let x = 0; x < 325; x += 25) {
        c.globalAlpha = Math.min(1, (325 - x) / 190)
        rect(c, dark, x, side * 88 - 12, 25, 24)
        bevel(c, shade(c, side * 88 - 10, side * 88 + 10, steel), x, side * 88 - 10, 22, 20)
        rect(c, light + '67', x, side * 88 - 4, 5, 9)
      }
    }
    c.restore()
  }
}

function flux(c: Context, light: string) {
  for (const [x, y] of [[149, 81], [20, 251]]) {
    cylinder(c, x + 30, 0, 62, 640)
    collar(c, x, y - 42, 122, 38)
    cylinder(c, x + 8, y, 106, 276, copper)
    for (let j = 0; j < 12; j++) {
      const top = y + j * 23
      rect(c, light + '92', x + 8, top, 106, 4)
      bevel(c, shade(c, x, x + 122, copper, true), x, top + 4, 122, 17, 7)
      rect(c, '#e9986047', x + 9, top + 5, 97, 2)
    }
    collar(c, x, y + 276, 122, 46)
    glow(c, light + '42', x + 90, y + 130, 137)
  }
}

function furnace(c: Context) {
  glow(c, '#ff5a104b', 120, 427, 290)
  for (let j = 0; j < 3; j++) {
    const x = 33 + j * 63, y = 325 - j * 59
    cylinder(c, x, 0, 54, y, copper)
    for (let k = 0; k < 7; k++) collar(c, x - 2, y - k * 43, 58, 30)
    const chute = [x + 27, y + 30, x + 27, y + 116, x + 145, y + 234, x + 145, 640]
    for (const [w, color] of [[59, '#4a2e27'], [50, dark], [33, '#662918'], [19, '#a34319']] as const) {
      line(c, color, w, ...chute)
    }
    glow(c, '#ff7b1687', x + 28, y + 38, 103)
  }
  for (let i = 0; i < 5; i++) line(c, '#130f15', 12, 0, 462 + i * 27, 299, 761 + i * 27)
}

function gear(c: Context, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 150, r / 150)
  for (let i = 0; i < 20; i++) {
    c.rotate(turn / 20)
    bevel(c, '#344450', 130, -14, 38, 28, 5)
    rect(c, '#794429', 162, -10, 4, 20)
  }
  disc(c, shade(c, -142, 142, steel), 0, 0, 142)
  disc(c, '#152430', 0, 0, 132)
  disc(c, dark, 0, 0, 103)
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8)
    rect(c, '#233541', 0, -14, 105, 28)
    bolt(c, 118, 0, 6)
  }
  disc(c, '#42515c', 0, 0, 52)
  disc(c, dark, 0, 0, 42)
  disc(c, shade(c, -29, 29, steel), 0, 0, 29)
  c.restore()
}

function interlock(c: Context) {
  gear(c, 129, 98, 156)
  gear(c, 205, 341, 85)
  gear(c, 27, 524, 156)
  gear(c, 295, 538, 99)
}

function overlord(c: Context, light: string) {
  for (let i = 0; i < 4; i++) {
    const x = i * 71, y = 534 - i * 58
    bevel(c, shade(c, x, x + 86, steel, true), x, -30, 83, y + 30, 28)
    bevel(c, dark, x + 8, 12, 62, y - 39, 19)
    for (let j = 0; j < 21; j++) {
      const top = y - 76 - j * 20
      rect(c, '#202838', x + 13, top, 51, 16)
      for (let k = 0; k < 6; k++) {
        if ((k * 7 + i + j * 3) % 11 < 4) rect(c, '#af5363', x + 16 + k * 8, top + 4, 4, 3)
      }
    }
    line(c, dark, 32, x, y - 170, x + 66, y - 104, x + 66, y + 18, 320, y + 272 - x)
    line(c, '#592235', 9, x, y - 170, x + 66, y - 104, x + 66, y + 18)
    glow(c, light + '50', x + 61, y - 101, 117)
  }
  for (let j = 0; j < 3; j++) {
    const y = 480 + j * 32
    line(c, '#384458', 24, 0, y, 174, y + 79, 292, y + 79)
    line(c, dark, 19, 0, y + 2, 174, y + 81, 292, y + 81)
  }
}

// Side assemblies are reflected by the bay. The vault door spans the entire field.
export const scenery = [ignition, stacks, press, exchanger, warden, conveyor, flux, furnace, interlock, overlord]
