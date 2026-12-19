# Rebound Reactor build plan

## [M9 · Undertow](https://github.com/Kodade/rebound-reactor/issues/26)

On main. The latest download is [v0.6.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.6.0). Compare both original routes and existing saves against that build.

- Offer Undertow in Run setup from the first visit. Keep Normal Campaign as default and Endless on its original route.
- Give [ten submerged chambers](../README.md#navigate-undertow) distinct layouts and scenery. Introduce jets, then pistons, then both. Keep a clear approach to the core.
- Switch Siren from Duet to Canon and Leviathan from Ribs to Maw on exposure. Preserve pending warnings and give each follow-up its own countdown and reachable escape.
- Support all four paddles, three difficulties and nine drafts. Share unlocks and campaign achievements. Keep three Undertow Best scores separate from the six existing scores.
- Follow [M9 checks](PLAYTEST.md#m9-undertow-checks) and get an independent review before merge.

## Earlier releases

[M7 · Replayability](https://github.com/Kodade/rebound-reactor/issues/19) is in the public [v0.5.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.5.0). [M6 · Progression and unlockable paddles](https://github.com/Kodade/rebound-reactor/issues/16) shipped in [v0.4.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0). [M5 · Visual polish](https://github.com/Kodade/rebound-reactor/issues/13) shipped in [v0.3.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0). The earlier [v0.2.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.2.0) introduced [M4 reactor demolition](https://github.com/Kodade/rebound-reactor/issues/10). M0–M3 are preserved in the [v0.1.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) and its [playtest notes](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md).

## [M8 · Distinct Warden and Overlord boss phases](https://github.com/Kodade/rebound-reactor/issues/22)

Included in [v0.6.0](../README.md#play-the-release-build). Use [v0.5.0](https://github.com/Kodade/rebound-reactor/tree/v0.5.0) as the gameplay reference and follow the [boss checks](PLAYTEST.md#m8-boss-checks).

- Switch from Lock to Echo and Fork to Grid on core exposure. Finish pending attacks as marked. Give each new target its own warning and test simultaneous lanes once at ignition.
- Keep a reachable gap for the widest paddle at either wall. Show phase, attack, lanes and time remaining with sound muted and effects reduced.
- Verify both fights in Campaign and successive Endless cycles, all difficulties and nine Campaign drafts. Preserve ordinary chambers, controls, equipment, scoring, records and offline play.

## [M7 · Replayability](https://github.com/Kodade/rebound-reactor/issues/19)

Released in [v0.5.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.5.0). Normal Campaign matches [v0.4.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0). See the [playtest checklist](PLAYTEST.md#m7-manual-checks).

- Preserve Normal Campaign through nine drafts and both bosses. Verify Easy and Hard, pre-launch setup, retries and all four paddles.
- Play Endless through waves 11 and 21. Check that rows shift down with wraparound and even cycles mirror the layout. Verify higher quotas, capped speed and core HP, score carryover and the life cap before Reserve. Keep three distinct offers even when a third Hot fuse is needed.
- Verify six Best scores, personal stats and achievement progress across retries and offline reloads. Preserve prior saves and session play with blocked storage.
- Check keyboard, pointer and touch on narrow phones, 360 × 800 and 1280 × 720. Require explicit resume and readable feedback with reduced effects.

## [M6 · Progression and unlockable paddles](https://github.com/Kodade/rebound-reactor/issues/16)

Released in [v0.4.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0). Stock matches [v0.3.0](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0).

- Start on Stock. Show goals, new unlocks and the selected paddle. Offer Barge, Dart and Forge after clears 1, 5 and 10. Allow keyboard, mouse and touch selection only before the first serve.
- Keep equipment across retries and offline reloads. Preserve Best and unknown saves. Support session play without storage.
- Add Net and Pierce to all three alternatives. Verify catches, repeat drops, laser damage and cleanup. Preserve Stock’s replay and all nine upgrade choices.
- Run automated physics, progression and save checks. Replay both viewport sizes and record hands-on checks separately.

## M5 acceptance

- Give all ten chambers distinct industrial scenery. Animate reactor light with quota, exposure and damage. Make paddle catches and material breaks easy to distinguish.
- Keep white balls, moving hazards and boss warnings readable with either effects setting. Check pause and retry at 360 × 800 and 1280 × 720.
- Replay both sizes and compare production frame pacing with v0.2.0. Preserve its rules, timing, progression, layouts, controls, accessibility, offline play and records.

## M4 regression checks

| Area | Verify |
| --- | --- |
| Demolition | Steer a horizontal paddle through ten distinct stages. Break layered materials, chain explosions, navigate moving machinery and destroy each exposed core. |
| Bosses | Dodge marked laser attacks on stages 5 and 10. Confirm a direct hit costs one life. |
| Run | Catch Wide, Slow and Split. Preserve combo while a ball survives. Choose one of three upgrades at each of nine transitions. Retry without run upgrades. |
| Cabinet | Check the landscape panels and compact phone layout with keyboard, mouse and touch. Verify help, mute, reduced effects and explicit resume. |
| Local play | Reload the production build offline. Preserve Best and leave unfamiliar records intact. |

## Implementation and review

Keep the 120 Hz simulation independent of the Canvas renderer. Use swept contacts in the 800 × 640 field and test moving surfaces, simultaneous hits and misses. Follow the [project instructions](../AGENTS.md) and [design guide](../DESIGN.md). Bundle runtime assets locally and maintain [credits](../CREDITS.md) and [MIT licensing](../LICENSE).

Run [acceptance](../scripts/accept.sh) locally and in CI. Use the [playtest guide](PLAYTEST.md) to compare the production build with the simulation and record manual observations separately. Review the full diff against [issue #26](https://github.com/Kodade/rebound-reactor/issues/26). Keep distribution separate from gameplay changes.
