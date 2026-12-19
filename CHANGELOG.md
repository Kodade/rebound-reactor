# Changelog

## Unreleased

- [M9 Undertow](https://github.com/Kodade/rebound-reactor/issues/26) adds a second campaign to Run setup. Navigate directional jets and moving pistons through ten submerged chambers. Dodge the Siren’s mirrored shots and Leviathan’s shifting laser banks.
- Undertow tracks a separate Best on each difficulty. Both campaigns count toward paddle unlocks and win achievements. Normal Campaign remains the default.

## 0.6.0 · 2026-12-19

Download `rebound-reactor-v0.6.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.6.0) and serve it locally as the [v0.6.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.6.0/README.md#play-the-release-build) describes.

- [M8 boss phases](https://github.com/Kodade/rebound-reactor/issues/22) change both fights in Campaign and every Endless cycle. Once exposed, the Warden follows its aimed shot with a fresh lock and the Overlord switches from two simultaneous lanes to three.
- Boss machinery, countdowns and sound cues signal incoming attacks. Visual warnings remain readable with sound muted and effects reduced.
- Closing a dialog restores keyboard focus to the main action or first upgrade without stealing focus from the next control you select.

## 0.5.0 · 2026-12-19

Download `rebound-reactor-v0.5.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.5.0) and serve it locally as the [v0.5.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.5.0/README.md#play-the-release-build) describes. There is no hosted version.

- [M7](https://github.com/Kodade/rebound-reactor/issues/19) adds Easy and Hard alongside Normal. Campaign on Normal keeps the v0.4.0 rules.
- Endless repeats ten chambers until defeat. Carry score and surviving lives into tougher cycles with fresh upgrades.
- Records tracks six personal bests, lifetime stats and eight achievements locally. Existing Best counts toward Normal Campaign. Saved paddles carry over.

## 0.4.0 · 2026-12-19

Download `rebound-reactor-v0.4.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0) and serve it locally as the [v0.4.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.4.0/README.md#play-the-release-build) describes. There is no hosted version.

- [M6](https://github.com/Kodade/rebound-reactor/issues/16) adds Barge, Dart and Forge for clearing stages 1, 5 and 10. Choose before the first serve. Unlocks and selection save locally.
- Unlockable paddles can catch a single-use Net and six-second Pierce. Stock keeps its original drops and ten-stage route.

## 0.3.0 · 2026-12-19

Download `rebound-reactor-v0.3.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0) and serve it locally as the [v0.3.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.3.0/README.md#play-the-release-build) describes. There is no hosted version.

- [M5](https://github.com/Kodade/rebound-reactor/issues/13) gives each chamber its own industrial backdrop. Reactor lights track quota and damage, boss sensors signal laser charge, and catches and breaking materials have distinct effects. Gameplay stays the same as v0.2.0.

## 0.2.0 · 2026-12-19

Download `rebound-reactor-v0.2.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.2.0) and serve it locally as the [v0.2.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.2.0/README.md#play-the-release-build) describes. There is no hosted version.

- [M4](https://github.com/Kodade/rebound-reactor/issues/10) replaces the circular game with ten rectangular demolition chambers. Break through machinery, expose cores and dodge boss lasers.
- Catch falling power-ups, chain explosive hits and choose a run upgrade after each of the first nine stages. Losing the last active ball costs one life.
- A landscape cabinet places instruments beside the field. Phones get compact readouts and a drag strip below the paddle.

## 0.1.0 · 2026-12-19

First release. Download `rebound-reactor-v0.1.0-web.zip` from the [GitHub release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) and serve it locally as the [v0.1.0 README](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/README.md#play-the-release-build) describes. There is no hosted version.

- **Ten-stage run.** Nine escalating target patterns, then a boss with a rotating armor ring and a reverse-moving eye. Three lives, with score and lives carried between stages.
- **Shield play.** Rotate with the keyboard, mouse or touch. Where the ball meets the shield steers the return. A swept rim check stops fast balls from tunnelling through.
- **Combo scoring.** Consecutive targets score 100, 200, 300 and so on. Losing the last ball resets the combo.
- **Pickups.** Wide and Slow can overlap and their timers run only during flight. Split adds a second ball.
- **Local best.** A versioned record in local storage that leaves unrecognized data intact.
- **Offline play.** A service worker caches the static build after the first visit.
- **Comfort settings.** Mute and Reduce effects. Reduce effects follows the system reduced-motion setting. Pause on Escape or lost focus.
