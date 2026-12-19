![Rebound Reactor — a white ball ricochets off a cyan shield around the reactor core](assets/brand/repo-header.png)

# Rebound Reactor

Defend a circular reactor with a rotating shield and turn each ricochet into a chain reaction.

**Single-player** · TypeScript · Vite · Canvas 2D · [MIT](LICENSE)

**M2 · Combos and pickups are playable locally.** Clear three diamonds before you lose three lives. No public build is available yet.

## Play

Select **Play**, then **Launch**. The ball starts toward six o’clock. Keep the cyan arc under the ball as it reaches the rim. A center catch returns through the core. Catch closer to either end to steer. Each diamond stays cleared after a miss. Consecutive diamonds score 100, 200 and 300 points.

Bank toward the lower right to collect cyan rings. **W** extends the shield by 60% for eight seconds. **S** slows all balls to 65% speed for five seconds. **+** adds a second ball. Each ring works once per run. Timers overlap and count only during flight.

Each escaping ball costs a life. Keep a ball in play to preserve the combo. Lose the last ball to reset the multiplier. Zero lives ends the run even if another ball remains.

- Rotate with ← / → or A / D, move the mouse, or drag around the chamber.
- Space activates Launch, Pause, Resume or Retry during play. Escape or leaving the window pauses. Resume explicitly to continue.
- Mute and Reduce effects are independent. Reduced effects starts on when the system requests reduced motion. Reloading resets the run and settings.

See the [playtest steps and evidence](docs/PLAYTEST.md) for a winning route and the [design guide](DESIGN.md) for artwork and controls.

## Run locally

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Roadmap

- **M1** · First chamber (playable)
- **M2** · Combo and pickups (playable)
- **M3** · Ten-stage run (planned)

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/rebound-reactor/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Keep each ball’s position and velocity, shield angle, active targets and score in a fixed-step simulation. Store angles in radians. Test a swept crossing of the rim so a fast ball cannot tunnel through the shield. Apply one result per crossing.

Planned browser home — `rebound.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
