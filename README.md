![Rebound Reactor — a white ball ricochets off a cyan shield around the reactor core](assets/brand/repo-header.png)

# Rebound Reactor

Defend a circular reactor with a rotating shield and turn each ricochet into a chain reaction.

**Single-player** · TypeScript · Vite · Canvas 2D · [MIT](LICENSE)

> **Development status — M0**
> The starter scene and automated checks are ready. Gameplay below is the design for upcoming milestones. There is no published build yet.

A single energy ball is easy to track until a split sends one fragment toward the shield and the other toward a gap. Move early to save both, or sacrifice a life to keep a scoring streak alive.

## How a session plays

1. Rotate a short shield around the rim. The angle of contact determines the return path.
2. Bank the ball through charged targets. Consecutive hits build a multiplier. Let a ball escape and the reactor loses a life.
3. Pick up a longer shield, a temporary slowdown or a second ball. Clear the chamber before the last life burns out.
4. Face a moving boss chamber every tenth stage. Introduce a new obstacle pattern in the following set.

## Feel and controls

The [design guide](DESIGN.md) covers the game, landing page, typography and [share image](public/rebound-reactor-social.png).

Aim for a black-glass cabinet with a cyan shield, a hot amber core and short light trails. Give every successful return a distinct note. Pitch rises with the combo. Keep flashes and shake optional.

**Proposed controls** — Left/right or A/D to rotate, pointer or touch to aim around the rim. Space launches a ball. Pause on focus loss and resume explicitly.

## Run the scaffold

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## First playable build

Launch, rotate, bank a ball into three targets, lose a life on a miss and restart after win or loss. Test keyboard and touch.

## Roadmap

- **M1** · First chamber
- **M2** · Combo and pickups
- **M3** · Ten-stage run

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/rebound-reactor/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Keep ball position and velocity, shield angle, active targets and score in a fixed-step simulation. Store angles in radians. Test a swept crossing of the rim so a fast ball cannot tunnel through the shield. Apply one result per crossing.

Planned browser home — `rebound.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
