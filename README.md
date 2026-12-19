![Rebound Reactor — a white ball rebounds from a cyan paddle toward steel and glass bricks beneath a reactor](assets/brand/repo-header.png)

# Rebound Reactor

Dodge boss lasers and build a better paddle as you break through two ten-chamber reactor complexes.

**Single-player** · TypeScript · Vite · Canvas 2D · [MIT](LICENSE)

**On main** · [M9 Undertow](https://github.com/Kodade/rebound-reactor/issues/26) takes you underwater to face the Siren and Leviathan. [Run locally](#run-locally) to play it.

**Latest download** · **[v0.6.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.6.0)** introduces [two phases for each boss](https://github.com/Kodade/rebound-reactor/issues/22) in Campaign and Endless. Dodge the Warden’s follow-up shot and find a gap in the Overlord’s three-lane Grid. [Play the release build](#play-the-release-build).

[v0.5.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.5.0) added [M7 replayability](https://github.com/Kodade/rebound-reactor/issues/19) with three difficulties, Endless, six personal bests, lifetime stats and achievements. In v0.5.0, Campaign on Normal plays as it did in [v0.4.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0), which added [M6 equipment](https://github.com/Kodade/rebound-reactor/issues/16). [v0.3.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0) added [M5 visual polish](https://github.com/Kodade/rebound-reactor/issues/13) and [v0.2.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.2.0) introduced [M4 reactor demolition](https://github.com/Kodade/rebound-reactor/issues/10).

The [v0.1.0 GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) contains the earlier circular game. Its [playtest guide](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md) covers that version.

## Play

Before the first launch, open **Run setup** (**M**), choose a mode and difficulty, then select **Apply settings**. The default is **Campaign** on **Normal**. **Undertow** is available from your first run. Destroy the tenth core to win either campaign. **Endless** repeats the original Campaign chambers until you run out of lives.

| Difficulty | Starting lives | Ball speed before paddle and upgrades |
| --- | --- | --- |
| Easy | 4 | 85% |
| Normal | 3 | 100% |
| Hard | 2 | 115% |

Position the cyan paddle and select **Launch**. A center catch helps aim toward a target. Catch near either end to bank sharply in that direction.

**Brick quota** starts at zero and rises only when you destroy a brick. Glass breaks in one hit, steel and armor take more, and explosive bricks damage their neighbors. Meet the quota to clear the remaining bricks and expose the reactor. Hit it to bring **Core HP** down to zero.

Watch for moving rows and rotating tips that deflect the ball. Dotted violet gates are open. They charge inward before turning solid and blocking the ball.

| Action | Controls |
| --- | --- |
| Move before or after launch | Use ← / → or A / D. Click, tap or drag to aim before launch. During play, move the mouse across the field or drag horizontally. On phones, drag on the strip below the paddle. |
| Launch, pause, resume or retry | Use the main button or press Space or Enter with the field focused. |
| Pause and restart | Escape pauses play. Choose **Restart run** from pause to start over. |
| Choose an upgrade | Press 1, 2 or 3, tap a choice, or use Tab and Enter. |

Opening **Records** (**R**), opening **How to play** or leaving the window pauses active play. Resume explicitly. **Mute sound** and **Reduce effects** work independently. Reduced effects follows the system motion preference at startup.

### Navigate Undertow

Jets bend the ball in the arrow direction as it passes through. Moving piston bumpers bounce it on contact. Aim up the open middle for a direct shot or bank along a wall to avoid the machinery.

| Stage | Chamber | What to watch |
| --- | --- | --- |
| 1 | Floodgate | Two jets bend shots inward. |
| 2 | Intake pipes | Two pistons slide toward each other and apart. |
| 3 | Ballast tanks | The left jet bends shots right. Watch the piston on that side. |
| 4 | Diving bell | The right jet pushes toward the wall. Watch the low left piston. |
| 5 | Siren | A leftward jet and a right piston flank the approach. |
| 6 | Rift vent | The right piston sits lower than the left. |
| 7 | Anchor well | The jet bends shots toward the left piston. |
| 8 | Sluice locks | Outer jets feed shots toward two inner pistons. |
| 9 | Pressure hull | A rightward jet leads toward the high right piston. |
| 10 | Leviathan | Inward jets sit between two wall-side pistons. |

### Dodge boss lasers

In every mode, move the hub at the center of your paddle into a clear gap before the countdown ends. Look for a check mark on the hub. The rail can cross a stripe. If any part of the hub touches a stripe when it fires, you lose one life, even with Net. Once it fires, you can cross the beam safely.

Exposing the core starts Phase II. A warning already on screen keeps its lanes and countdown. Campaign and Endless share these two bosses.

| Boss | Phase I · Break bricks | Phase II · Hit the core |
| --- | --- | --- |
| Warden · 5 | **Lock** marks your hub. Move to either side. | **Echo 1** aims like Lock. **Echo 2** marks your new position after the first pulse. Dodge again on the fresh countdown. |
| Overlord · 10 | **Fork** marks your hub and a second lane. Both fire together. | **Grid** fires three lanes at once. Near a wall, steer into the first gap toward the middle. |

In Undertow the Siren guards stage 5 and Leviathan guards stage 10.

| Boss | Phase I · Break bricks | Phase II · Hit the core |
| --- | --- | --- |
| Siren | **Duet** marks a pair of mirrored lanes. Near the middle, move outside the pair. | Dodge **Canon 1**. **Canon 2** targets your new position with a fresh pair. |
| Leviathan | **Ribs** alternates banks of four and five stripes. Find the nearest gap. | **Maw 2** covers the gaps left by **Maw 1**. Move toward a stripe that just fired. |

### Choose a paddle

Before the first launch, open **Choose paddle** or press **P**. Click or tap an unlocked paddle, or use Tab and Enter. Check the selected name before serving. Earn unlocks in any mode on any difficulty and equip them next run. Losing a life or clearing a stage keeps your paddle.

| Paddle | Unlock | Starting rail and effect |
| --- | --- | --- |
| Stock | Default | 144 px, standard speed |
| Barge | Clear stage 1 | 180 px, 15% faster balls |
| Dart | Clear stage 5 | 120 px, 15% slower balls |
| Forge | Clear stage 10 | 108 px, +1 damage on direct hits to bricks and cores |

### Catches and lives

Catch falling drops with the paddle. **Wide** (arrows) extends it, **Slow** (clock) slows every ball and **Split** (three dots) adds a ball, up to four. Wide and Slow can overlap. Their timers freeze on pause.

Barge, Dart and Forge also get two drops that can work together. Both clear on life loss or stage clear.

- **Net** (green mesh) returns one missed ball, even during Split. It holds one charge and cannot stop a laser.
- **Pierce** (orange arrow) lets every ball destroy bricks without bouncing for six seconds of play. Another catch resets the timer to six seconds. Walls, machinery and exposed cores still deflect balls.

Each damaging hit raises the combo, including chain reactions. A brick hit earns 50 times the new combo and a core hit earns 200 times it. Keep one ball in play to hold the streak.

Losing the last ball in play or taking a laser hit costs one life. The combo, drops and temporary powers clear. Score, damage and run upgrades stay. Launch again if you have lives left. At zero lives the run ends.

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
| Coolant | Slow the balls until the run or cycle ends. |

### Endless cycles

Every wave requires one more brick than its Campaign stage. Wave 11 starts cycle 2, wave 21 starts cycle 3 and so on. Each cycle shifts the brick rows down one position from the previous cycle, wrapping the bottom row to the top. Even cycles also mirror the layout left to right. Drops travel with their bricks. Each completed cycle adds 5 percentage points to ball speed and 1 HP to each core, up to +25 points and +5 HP.

After each tenth wave, choose from three fresh offers. Your pick replaces all previous upgrades. Keep your score and surviving lives up to the difficulty’s starting count. Reserve adds its life after that cap. If upgrade limits leave only two choices later in a cycle, a third level of Hot fuse fills the last slot.

**Retry** and **Restart run** reset score, lives and upgrades while keeping mode, difficulty and paddle. Reloading returns to Normal Campaign with your saved paddle.

## Play the release build

Download `rebound-reactor-v0.6.0-web.zip` from the [v0.6.0 GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.6.0). With Python 3 installed, run these commands from your download folder.

```sh
unzip rebound-reactor-v0.6.0-web.zip
cd rebound-reactor-v0.6.0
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

## Records and offline play

Open **Records** (**R**) to see nine Best scores (one per mode and difficulty), runs started, wins across both campaigns including Hard wins, chambers cleared, bricks broken, drops caught, highest combo and furthest Endless wave. Only the first launch counts as a new run.

Check progress toward eight achievements here. Clear your first chamber, reach a 20-hit combo, catch 25 drops, break 500 bricks, win either campaign, win either on Hard, reach Endless wave 11 or clear 50 chambers. New awards appear on pause, between stages or at run end.

Run `npm run build` and then `npm run preview`. Open the printed localhost URL, wait for the service worker to activate, then disconnect and reload the same URL normally. The development server skips worker registration. Clearing site data removes the cache and records.

**Best** updates during play. Undertow starts with three separate scores and leaves the six Campaign and Endless scores intact. Only Normal Campaign honors the existing `rebound-reactor.best`. On the same origin, the browser stores stats and Campaign and Endless scores in `rebound-reactor.records`, Undertow scores in `rebound-reactor.records.undertow`, and paddle unlocks and selection in `rebound-reactor.equipment`. Each save preserves unknown data and can use a spare `.v1` slot. If storage is blocked or full, progress lasts for the page session. No account, telemetry or game server is required.

## Contributing and license

Read the [project instructions](AGENTS.md), [design guide](DESIGN.md), [build plan](docs/PLAN.md) and [handoff](docs/HANDOFF.md). Include a repeatable test and playtest notes in gameplay PRs. See the [changelog](CHANGELOG.md) for version history.

Original project code and assets use the [MIT license](LICENSE). Document asset sources and redistribution terms in [credits](CREDITS.md).
