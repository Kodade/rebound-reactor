// Set game.left/right for held keys. action launches, pauses, resumes or retries.
// All positions are CENTERS in field pixels. All timers are ticks at 120 Hz.
export const width = 800, height = 640, step = 1 / 120, finalStage = 10
export const ballRadius = 9, pickupRadius = 15
export type Point = { x: number, y: number }
export type Rect = Point & { w: number, h: number }
export type Ball = Point & { vx: number, vy: number }
export type PickupKind = 'wide' | 'slow' | 'split' | 'net' | 'pierce'
export type Pickup = Point & { kind: PickupKind }
export type Brick = Rect & {
  kind: 'glass' | 'steel' | 'armor' | 'explosive'
  hp: number, maxHp: number, drop?: PickupKind
}
export type Core = Rect & { hp: number, maxHp: number, exposed: boolean }
export type Laser = {
  x: number, w: number, warning: number, active: number
  pattern?: 'lock' | 'echo' | 'fork' | 'grid' | 'duet' | 'canon' | 'ribs' | 'maw'
  lanes?: number[] // simultaneous centers, including x
  duration?: number
  followup?: boolean // second pulse of a paired attack
}

export function laserTouchesHub(laser: Pick<Laser, 'x' | 'w' | 'lanes'>, hubX: number): boolean {
  // Allow for rounding when decimal centers straddle a contact edge.
  const reach = laser.w / 2 + 12 + Number.EPSILON * width
  return (laser.lanes ?? [laser.x]).some(x => Math.abs(hubX - x) <= reach)
}

export type Cue = Point & {
  kind: 'return' | 'target' | 'miss' | 'pickup' | 'blast' | 'expose' | 'core' | 'warning' | 'laser'
  combo: number, pickup?: PickupKind, pattern?: Laser['pattern']
  material?: Brick['kind'], destroyed?: boolean, hardware?: boolean
}
export const rigs = {
  stock: { label: 'Stock', description: '144 px rail, standard speed.', unlock: 0, width: 144, speed: 1 },
  barge: { label: 'Barge', description: '180 px rail, 15% faster balls.', unlock: 1, width: 180, speed: 1.15 },
  dart: { label: 'Dart', description: '120 px rail, 15% slower balls.', unlock: 5, width: 120, speed: .85 },
  forge: { label: 'Forge', description: '108 px rail, +1 direct damage.', unlock: 10, width: 108, speed: 1 },
} as const
export type Rig = keyof typeof rigs

export const upgrades = {
  rail: { label: 'Long rail', description: 'Add 24 px to paddle width.' },
  drive: { label: 'Servo drive', description: 'Move 25% faster and pull in nearby drops.' },
  drill: { label: 'Drill bit', description: 'Deal +1 damage to plated bricks and cores.' },
  twin: { label: 'Twin launch', description: 'Serve two balls after every launch.' },
  fuse: { label: 'Hot fuse', description: 'Extend blast radius by 40 px.' },
  repair: { label: 'Reserve', description: 'Gain one extra life.' },
  coolant: { label: 'Coolant', description: 'Reduce ball speed by 10%.' },
}
export type Upgrade = keyof typeof upgrades
export type Phase = 'ready' | 'playing' | 'upgrade' | 'won' | 'lost'
export type Mode = 'campaign' | 'endless' | 'undertow'
export type Difficulty = 'easy' | 'normal' | 'hard'
export interface Game {
  mode: Mode
  difficulty: Difficulty
  wave: number // absolute, while stage indexes the ten machines
  rig: Rig
  started: boolean
  net: boolean
  pierce: number
  stage: number
  name: string
  boss: boolean
  phase: Phase
  paused: boolean
  left: boolean
  right: boolean
  lives: number
  score: number
  combo: number
  ticks: number
  wide: number
  slow: number
  missTicks: number
  paddle: Rect
  balls: Ball[]
  bricks: Brick[] // live only
  core: Core
  remaining: number // number of bricks still needed to expose core
  required: number // initial quota
  pickups: Pickup[]
  laser: Laser | null
  nextAttack: number
  outerBank: boolean // next Leviathan volley
  upgrades: Upgrade[] // acquired, repeats stack
  choices: Upgrade[] // three during upgrade phase
}
