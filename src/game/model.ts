// chamber.ts re-exports everything here plus:
// chamber(stage = 1): Game, tick(game: Game): Cue[], action(game: Game): void,
// pause(game: Game): void, restart(game: Game): void, aim(game: Game, x: number): void,
// chooseUpgrade(game: Game, index: number): void (zero based, enters next ready stage).
// Set game.left/right for held keys. action launches, pauses, resumes or retries.
// All positions are CENTERS in field pixels. All timers are ticks at 120 Hz.
export const width = 800, height = 640, step = 1 / 120, finalStage = 10
export const ballRadius = 9, pickupRadius = 15
export type Point = { x: number, y: number }
export type Rect = Point & { w: number, h: number }
export type Ball = Point & { vx: number, vy: number }
export type PickupKind = 'wide' | 'slow' | 'split'
export type Pickup = Point & { kind: PickupKind }
export type Brick = Rect & {
  kind: 'glass' | 'steel' | 'armor' | 'explosive'
  hp: number, maxHp: number, drop?: PickupKind
}
export type Core = Rect & { hp: number, maxHp: number, exposed: boolean }
export type Laser = { x: number, w: number, warning: number, active: number } // full height
export type Cue = Point & {
  kind: 'return' | 'target' | 'miss' | 'pickup' | 'blast' | 'expose' | 'core' | 'warning' | 'laser'
  combo: number, pickup?: PickupKind
  material?: Brick['kind'], destroyed?: boolean, hardware?: boolean
}
export const upgrades = {
  rail: { label: 'Long rail', description: 'Add 24 px to paddle width.' },
  drive: { label: 'Servo drive', description: 'Move 25% faster and pull in nearby drops.' },
  drill: { label: 'Drill bit', description: 'Deal +1 damage to plated bricks and cores.' },
  twin: { label: 'Twin launch', description: 'Serve two balls after every launch.' },
  fuse: { label: 'Hot fuse', description: 'Extend blast radius by 40 px.' },
  repair: { label: 'Reserve', description: 'Gain one extra life.' },
  coolant: { label: 'Coolant', description: 'Reduce ball speed by 10% for the run.' },
}
export type Upgrade = keyof typeof upgrades
export type Phase = 'ready' | 'playing' | 'upgrade' | 'won' | 'lost'
export interface Game {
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
  upgrades: Upgrade[] // acquired, repeats stack
  choices: Upgrade[] // three during upgrade phase
}
