![Rebound Reactor — a white ball rebounds from a cyan paddle toward steel and glass bricks beneath a reactor](assets/brand/repo-header.png)

# Rebound Reactor

Break through ten industrial chambers, dodge boss lasers and build a better paddle between stages.

**Single-player** · TypeScript · Vite · Canvas 2D · [MIT](LICENSE)

**On main** · [M6 equipment](https://github.com/Kodade/rebound-reactor/issues/16) is unreleased. [Run locally](#run-locally) to unlock paddles and try two new drops.

**Latest release** is [v0.3.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0), with [M5 visual polish](https://github.com/Kodade/rebound-reactor/issues/13). [Play the release build](#play-the-release-build). The ten chambers have new industrial backdrops, animated reactors and distinct impact effects. The rules and controls are unchanged from [v0.2.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.2.0), which introduced [M4 reactor demolition](https://github.com/Kodade/rebound-reactor/issues/10).

The [v0.1.0 GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) contains the earlier circular game. Its [playtest guide](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md) covers that version.

## Play

Position the cyan paddle and select **Launch**. A center catch helps aim toward a target. Catch near either end to bank sharply in that direction.

**Brick quota** starts at zero and rises only when you destroy a brick. Glass breaks in one hit, steel and armor take more, and explosive bricks damage their neighbors. Meet the quota to clear the remaining bricks and expose the reactor. Hit it to bring **Core HP** down to zero.

Watch for moving rows and rotating tips that deflect the ball. Dotted violet gates are open. They charge inward before turning solid and blocking the ball.

On stages 5 and 10, the boss marks a firing lane at your position. Move the whole paddle hub clear of the stripe before the laser fires. Even touching the edge at ignition costs a life. Destroy the tenth core to win.

| Action | Controls |
| --- | --- |
| Move before or after launch | Use ← / → or A / D. Click, tap or drag to aim before launch. During play, move the mouse across the field or drag horizontally. On phones, drag on the strip below the paddle. |
| Launch, pause, resume or retry | Use the main button or press Space or Enter with the field focused. |
| Pause and restart | Escape pauses play. Choose **Restart run** from pause to start over. |
| Choose an upgrade | Press 1, 2 or 3, tap a choice, or use Tab and Enter. |

Opening **How to play** or leaving the window pauses active play. Resume explicitly. **Mute sound** and **Reduce effects** work independently. Reduced effects follows the system motion preference at startup.

### Choose a paddle on main

Before the first launch, open **Choose paddle** or press **P**. Click or tap an unlocked paddle, or use Tab and Enter. Check the selected name before serving. New unlocks become available next run. Losing a life or clearing a stage keeps your paddle.

| Paddle | Unlock | Starting rail and effect |
| --- | --- | --- |
| Stock | Default | 144 px, standard speed |
| Barge | Clear stage 1 | 180 px, 15% faster balls |
| Dart | Defeat the Warden on stage 5 | 120 px, 15% slower balls |
| Forge | Defeat the Overlord on stage 10 | 108 px, +1 damage on direct hits to bricks and cores |

### Catches and lives

Catch falling drops with the paddle. **Wide** (arrows) extends it, **Slow** (clock) slows every ball and **Split** (three dots) adds a ball, up to four. Wide and Slow can overlap. Their timers freeze on pause.

Barge, Dart and Forge also get two drops that can work together. Both clear on life loss or stage clear.

- **Net** (green mesh) returns one missed ball, even during Split. It holds one charge and cannot stop a laser.
- **Pierce** (orange arrow) lets every ball destroy bricks without bouncing for six seconds of play. Another catch resets the timer to six seconds. Walls, machinery and exposed cores still deflect balls.

Each damaging hit raises the combo, including chain reactions. A brick hit earns 50 times the new combo and a core hit earns 200 times it. Keep one ball in play to hold the streak.

Start with three lives. Losing the last ball in play or taking a laser hit costs one life. The combo, drops and temporary powers clear. Score, damage and run upgrades stay. Launch again if you have lives left. At zero lives the run ends.

### Between stages

After each of the first nine cores, choose one of three offers and launch again. Score and lives carry over. Each stage starts with a fresh combo and no temporary powers.

| Upgrade | Effect |
| --- | --- |
| Long rail | Widen the paddle. |
| Servo drive | Move faster with keys and catch nearby drops from farther away. |
| Drill bit | Deal extra damage to plated bricks and cores. |
| Twin launch | Serve two balls on every launch. |
| Hot fuse | Reach more bricks with each blast. |
| Reserve | Gain one life immediately. |
| Coolant | Slow the balls for the rest of the run. |

Retry starts a fresh run without upgrades. On main, you keep your unlocks and selected paddle. Reloading also resets settings.

## Play the release build

Download `rebound-reactor-v0.3.0-web.zip` from the [v0.3.0 GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0). With Python 3 installed, run these commands from your download folder.

```sh
unzip rebound-reactor-v0.3.0-web.zip
cd rebound-reactor-v0.3.0
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. There is no hosted version.

## Run locally

Use Node.js 24 LTS and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `scripts/accept.sh` in another terminal for type checks, tests and a production build. See the [playtest guide](docs/PLAYTEST.md) for the Chrome replay.

## Offline play and Best

Run `npm run build` and then `npm run preview`. Open the printed localhost URL, wait for the service worker to activate, then disconnect and reload the same URL normally. The development server skips worker registration. Clearing site data removes the cache and records.

**Best** updates during play. The browser saves it per origin under `rebound-reactor.best` in local storage. The game preserves unfamiliar records and can use a spare `.v1` slot. If neither slot is writable, improvements last for this page session. On main, the highest stage cleared and selected paddle use a separate record, `rebound-reactor.equipment`, with the same fallback rules. Reloading offline keeps saved equipment on the same origin. Runs stay on the device. No account, telemetry or game server is required.

## Contributing and license

Read the [project instructions](AGENTS.md), [design guide](DESIGN.md), [build plan](docs/PLAN.md) and [handoff](docs/HANDOFF.md). Include a repeatable test and playtest notes in gameplay PRs. See the [changelog](CHANGELOG.md) for version history.

Original project code and assets use the [MIT license](LICENSE). Document asset sources and redistribution terms in [credits](CREDITS.md).
