![Rebound Reactor — a white ball ricochets off a cyan shield around the reactor core](assets/brand/repo-header.png)

# Rebound Reactor

Defend a circular reactor with a rotating shield and turn each ricochet into a chain reaction.

**Single-player** · TypeScript · Vite · Canvas 2D · [MIT](LICENSE)

**v0.1.0 · Ten stages are playable.** Clear nine patterns and defeat the moving boss with three lives. Download the web build from the [v0.1.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0). There is no hosted version. See the [changelog](CHANGELOG.md).

## Play

Select **Play**, then **Launch**. The ball starts toward six o’clock. Keep the cyan arc under the ball as it reaches the rim. A center catch returns through the core. Catch closer to either end to steer. Each diamond stays cleared after a miss. Consecutive diamonds score 100, 200, 300 and so on. Each stage adds six units per second to the starting speed of 205.

After a clear, choose **Next stage**, then **Launch**. Score and remaining lives carry forward. Each chamber starts with one ball, fresh pickups and no combo. In stage ten, break six rotating armor plates. The ring speeds up with each hit. Aim inside its orbit for the eye moving in reverse. Hit it once to win. Choose **Restart run** while paused or between stages, or **Retry** after victory or defeat.

In stage one, bank toward the lower right to collect cyan rings. Later, look near the upper left, upper right and right rim. **W** extends the shield by 60% for eight seconds. **S** slows all balls to 65% speed for five seconds. **+** adds a second ball. Each ring works once per stage. Timers overlap and count only during flight.

Each escaping ball costs a life. Keep a ball in play to preserve the combo. Lose the last ball to reset the multiplier. Zero lives ends the run even if another ball remains.

- Rotate with ← / → or A / D, move the mouse, or drag around the chamber.
- Space activates Launch, Pause, Resume, Next stage or Retry during play. Escape or leaving the window pauses. Resume explicitly to continue.
- Mute and Reduce effects are independent. Reduced effects starts on when the system requests reduced motion. Reloading resets the run and settings.

**Best** updates as soon as the score improves. The browser stores a version 1 record in local storage under `rebound-reactor.best` for this origin. Unrecognized records stay intact. The game honors readable best values and uses a separate `.v1` slot if needed. If both slots are protected or storage is blocked or full, improvements last for this page session.

See the [playtest steps and evidence](docs/PLAYTEST.md) for a winning route and the [design guide](DESIGN.md) for artwork and controls.

## Play the release build

Download `rebound-reactor-v0.1.0-web.zip` from the [v0.1.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) and serve it locally. Python 3 is the only requirement.

```sh
unzip rebound-reactor-v0.1.0-web.zip
cd rebound-reactor-v0.1.0
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000/. Opening `index.html` directly from disk does not work. Once the page has loaded, the offline worker caches the game for that address.

## Run locally

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Offline play

While online, run `npm run build` and then `npm run preview`. Open the printed localhost URL in a browser with service workers enabled. Wait for the worker to activate and cache the build, then disconnect and reload that same URL. Use a normal reload. Clearing site data removes cached files and records. The development server does not register a worker.

## Roadmap

- **M1** · First chamber (playable)
- **M2** · Combo and pickups (playable)
- **M3** · Ten-stage run (playable)

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/rebound-reactor/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Keep each ball’s position and velocity, shield angle, active targets and score in a fixed-step simulation. Store angles in radians. Test a swept crossing of the rim so a fast ball cannot tunnel through the shield. Apply one result per crossing.

Planned browser home — `rebound.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
