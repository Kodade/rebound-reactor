import { undertow } from './undertow.ts'
import type { Brick, Game, Mode, PickupKind, Rig } from './model.ts'

// Eleven columns on a 64 px pitch. Empty channels let shots bank behind armor.
const machines = [
  ['Ignition', [
    '...ggggg...',
    '..gsxxxsg..',
    '.ggsgggsgg.',
    '...gxgxg...',
  ]],
  ['Twin stacks', [
    '.ss.....ss.',
    '.gxg...gxg.',
    '.gsg...gsg.',
    '.gxgggggxg.',
    '..ssgxgss..',
  ]],
  ['Piston press', [
    '..sssssss..',
    '...ggxgg...',
    '....sas....',
    '.ggxxgxxgg.',
    '.sgggggggs.',
    '.a.......a.',
  ]],
  ['Heat exchanger', [
    'gg..sss..gg',
    '.xg..a..gx.',
    '..sg.s.gs..',
    '...gsxsg...',
    '..gs...sg..',
    '.ag.....ga.',
  ]],
  ['The Warden', [
    'a..ggsgg..a',
    'sg..gxg..gs',
    'sxssgggssxs',
    '.gsgsssgsg.',
    '..a.gsg.a..',
    '....sgs....',
  ]],
  ['Conveyor', [
    '...gxg..sxg',
    '..gs...gs..',
    '.gxg..gxg..',
    '.s...gs...s',
    'xg..gxg..gx',
    '...gs...gs.',
    '..ag...ag..',
  ]],
  ['Flux coils', [
    '..gs...sg..',
    '.gxgg.ggxg.',
    '.s..aga..s.',
    '.a..sxs..a.',
    '.s..aga..s.',
    '.gxgg.ggxg.',
    '..gs...sg..',
  ]],
  ['Blast furnace', [
    'a....s....a',
    'sg..gxg..gs',
    '.xg.sas.gx.',
    '.gs.gag.sg.',
    '..sgsasgs..',
    '...gsssg...',
    '....asa....',
  ]],
  ['Interlock', [
    'ssgx...xgss',
    '...sg.gs...',
    'g..gsgsg..g',
    'xg..sas..gx',
    '.sg.gxg.gs.',
    '..as...sa..',
    '..agsssga..',
  ]],
  ['Overlord', [
    'a..ssass..a',
    'sg..gxg..gs',
    'gxg..s..gxg',
    '.ssggaggss.',
    '.agsgagsga.',
    '...xgsgx...',
    '..a..s..a..',
  ]],
] as const

const materials = {
  g: ['glass', 1], s: ['steel', 2], a: ['armor', 3], x: ['explosive', 1],
} as const

export function machine(stage: number, rig: Rig = 'stock', mode: Mode = 'campaign') {
  const [name, rows] = (mode === 'undertow' ? undertow : machines)[stage - 1]
  const bricks: Brick[] = []
  rows.forEach((row, r) => [...row].forEach((cell, c) => {
    if (cell === '.') return
    const [kind, hp] = materials[cell as keyof typeof materials]
    bricks.push({ x: 80 + c * 64, y: 152 + r * 39, w: 59, h: 33, kind, hp, maxHp: hp })
  }))
  const drops: PickupKind[] = ['wide', 'slow', 'split']
  if (rig !== 'stock') drops.unshift('net', 'pierce')
  for (let i = bricks.length - 2, n = stage - 1; i >= 0; i -= 5) {
    bricks[i].drop = drops[n++ % drops.length]
  }
  const boss = stage % 5 === 0
  const hp = stage === 10 ? 8 : stage === 5 ? 5 : stage >= 8 ? 4 : stage >= 4 ? 2 : 1
  const required = Math.ceil(bricks.length * (boss ? .6 : stage >= 4 ? .55 : .46))
  return { name, bricks, required, remaining: required, boss,
    core: { x: 400, y: 76, w: boss ? 186 : 158, h: 84, hp, maxHp: hp, exposed: false } }
}

export function coreOffset(game: Game, ticks: number) {
  return game.stage < 3 ? 0 : (game.boss ? 152 : 72) * Math.sin(ticks * (.007 + game.stage * .0004))
}

// Relative displacement over this tick for the moving rails and core.
export function travelX(game: Game, y: number) {
  if (game.stage < 3) return 0
  if (y === game.core.y) return coreOffset(game, game.ticks) - coreOffset(game, game.ticks - 1)
  const row = (y - 152) / 39
  const amplitude = row % 2 ? -34 : 34
  const rate = .009 + game.stage * .0004
  return amplitude * (Math.sin(game.ticks * rate) - Math.sin((game.ticks - 1) * rate))
}
