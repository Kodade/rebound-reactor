import assert from 'node:assert/strict'
import { action, ballRadius, chamber, chooseUpgrade, tick, upgrades } from '../src/game/chamber.ts'

// Track the lowest descending ball. Lead slightly to catch it near paddle center.
function steer({ mode, stage, balls, paddle, laser }) {
  const ball = balls.filter(b => b.vy > 0 && b.y <= paddle.y - paddle.h / 2 - ballRadius)
    .sort((a, b) => b.y - a.y)[0]
  const lead = mode === 'undertow' && stage === 10 ? 0 : 1
  let x = ball ? ball.x + lead * ball.vx / 120 : paddle.x
  if (laser?.warning && laser.warning <= 16) {
    if (mode === 'undertow') {
      // Park in the nearest gap with room for a full keyboard step.
      const safe = [paddle.x, ...laser.lanes.flatMap(lane => [lane - 48, lane + 48])]
        .filter(target => target >= paddle.w / 2 && target <= 800 - paddle.w / 2 &&
          laser.lanes.every(lane => Math.abs(target - lane) >= 44))
      x = safe.sort((a, b) => Math.abs(a - paddle.x) - Math.abs(b - paddle.x))[0]
    } else {
      const lane = (laser.lanes ?? [laser.x]).find(center => Math.abs(x - center) < 48)
      if (lane !== undefined) x = lane + (lane < 400 ? 48 : -48)
    }
  }
  return Math.abs(x - paddle.x) < 4 ? 0 : Math.sign(x - paddle.x)
}

// Record held arrow directions and their durations in simulation ticks.
// Chrome only gets this input sequence and expected HUD values.
export function route(mode = 'campaign') {
  const game = chamber(1, 'stock', mode)
  const count = mode !== 'endless' ? 10 : 20
  const stages = []
  while (game.phase === 'ready' && stages.length < count) {
    action(game)
    const turns = []
    const attacks = []
    let dodges = 0
    for (let t = 0; game.phase === 'playing' && t < 120 * 180; t++) {
      const direction = steer(game)
      if (direction !== turns.at(-1)?.[0]) turns.push([direction, 0])
      turns.at(-1)[1]++
      game.left = direction < 0
      game.right = direction > 0
      const cues = tick(game)
      if (cues.some(cue => cue.kind === 'laser')) dodges++
      if (mode === 'undertow' && cues.some(cue => cue.kind === 'laser' || cue.kind === 'warning')) {
        const { pattern, followup, warning } = game.laser
        attacks.push({ tick: game.ticks, exposed: game.core.exposed, pattern, followup, warning })
      }
    }
    const { stage, score, ticks, choices } = game
    assert.equal(game.phase, mode !== 'endless' && stage === 10 ? 'won' : 'upgrade', 'stage ' + stage + ' tick ' + ticks)
    assert.equal(game.lives, 3 + game.upgrades.filter(key => key === 'repair').length)
    const pick = ['twin', 'drill', 'fuse', 'rail', 'drive', 'repair', 'coolant'].find(key => choices.includes(key))
    const index = choices.indexOf(pick)
    stages.push({ lives: game.lives, stage, score, ticks, turns, dodges, attacks, index, label: upgrades[pick]?.label })
    if (pick) {
      assert.equal(new Set(choices).size, 3)
      chooseUpgrade(game, index)
      if (stage === 10) {
        assert.deepEqual(game.upgrades, [pick])
        assert.equal(game.wave, stages.length + 1)
        assert.equal(game.score, score)
        assert.equal(game.lives, 3 + Number(pick === 'repair'))
      }
    }
  }
  assert.equal(stages.length, count)
  assert.equal(game.phase, mode !== 'endless' ? 'won' : 'ready')
  return stages
}
