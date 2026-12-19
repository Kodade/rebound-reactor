# Rebound Reactor build plan

[Game design](../README.md) · [Milestones](https://github.com/Kodade/rebound-reactor/milestones) · [Contributor guide](../AGENTS.md)

## First decision to test

A single energy ball is easy to track until a split sends one fragment toward the shield and the other toward a gap. Move early to save both, or sacrifice a life to keep a scoring streak alive.

Start with **first chamber**. Launch, rotate, bank a ball into three targets, lose a life on a miss and restart after win or loss. Test keyboard and touch. Use simple geometry until the central interaction is convincing. Collect a reproducible playtest before adding content.

## Delivery order

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 | Scaffold and acceptance checks | — | Launch the project and run scripts/accept.sh from a clean checkout. |
| M1 | First chamber | M0 | Launch, rotate, bank a ball into three targets, lose a life on a miss and restart after win or loss. Test keyboard and touch. |
| M2 | Combo and pickups | M1 | Demonstrate a combo reset, overlapping timed effects and a multiball loss that consumes the correct number of lives. |
| M3 | Ten-stage run | M2 | Complete nine escalating patterns and a moving boss. Save a local best, reload offline and verify mute and reduced effects on a phone-sized screen. |

Use one issue and PR per gameplay milestone. Parallelize independent work inside a milestone after agreeing on shared data and ownership. Update the checklist and README as features become playable.

## Implementation

TypeScript · Vite · Canvas 2D

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Keep ball position and velocity, shield angle, active targets and score in a fixed-step simulation. Store angles in radians. Test a swept crossing of the rim so a fast ball cannot tunnel through the shield. Apply one result per crossing.

Save versioned records locally. Verify empty, corrupt and older saves without overwriting recoverable data. Pause safely on lost focus. Use original assets and maintain [credits](../CREDITS.md).

## Acceptance

Run `scripts/accept.sh` in CI and locally. M0 checks project integrity. Expand coverage alongside each feature.

**M1 regression cases** — Cover a hit spanning 0°/360°, an uncovered miss, a high-speed return and a retry with no leftover input or combo.

**Playtest** — Left/right or A/D to rotate, pointer or touch to aim around the rim. Space launches a ball. Pause on focus loss and resume explicitly. Try a fresh start, pause and resume, failure and immediate retry. Record what felt controllable, what failed and the precise steps to reproduce it. Check frame pacing on real hardware before expanding visual effects.

Planned browser home — `rebound.kodade.com`. Serve a static build and cache local assets for offline play. Release packaging, public deployment and DNS are separate decisions.
