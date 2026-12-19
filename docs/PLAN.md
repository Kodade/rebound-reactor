# Rebound Reactor build plan

[M4 · Reactor demolition and run upgrades](https://github.com/Kodade/rebound-reactor/issues/10) replaces the circular game in current source. M0–M3 are preserved in the [v0.1.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.1.0) and its [playtest notes](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md).

## M4 acceptance

| Area | Verify |
| --- | --- |
| Demolition | Steer a horizontal paddle through ten distinct stages. Break layered materials, chain explosions, navigate moving machinery and destroy each exposed core. |
| Bosses | Dodge marked laser attacks on stages 5 and 10. Confirm a direct hit costs one life. |
| Run | Catch Wide, Slow and Split. Preserve combo while a ball survives. Choose one of three upgrades at each of nine transitions. Retry with a clean loadout. |
| Cabinet | Check the landscape panels and compact phone layout with keyboard, mouse and touch. Verify help, mute, reduced effects and explicit resume. |
| Local play | Reload the production build offline. Preserve Best and leave unfamiliar records intact. |

## Implementation and review

Keep the 120 Hz simulation independent of the Canvas renderer. Use swept contacts in the 800 × 640 field and test moving surfaces, simultaneous hits and misses. Follow the [project instructions](../AGENTS.md) and [design guide](../DESIGN.md). Bundle runtime assets locally and maintain [credits](../CREDITS.md) and [MIT licensing](../LICENSE).

Run [acceptance](../scripts/accept.sh) locally and in CI. Use the [playtest guide](PLAYTEST.md) to compare the production build with the simulation and record manual observations separately. Review the full diff against issue #10. Hosting and publication are outside M4.
