# Rebound Reactor

Demolish ten reactor chambers with a horizontal paddle, falling power-ups and run upgrades. Start with [the handoff](docs/HANDOFF.md) and verify the [milestone plan](docs/PLAN.md) against [M8 issue #22](https://github.com/Kodade/rebound-reactor/issues/22) and current source.

## Local workflow

Use Node.js 24 LTS and npm. Open the local URL printed by Vite.

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Architecture

Follow [DESIGN.md](DESIGN.md) for the approved art direction, existing assets, HUD and responsive layout.

`index.html` hosts the cabinet. `src/main.ts` handles input, instruments and the frame loop. `src/render.ts` draws the field using `src/art/`. Use cue metadata for visual feedback. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Simulate at 120 Hz in an 800 × 640 field with the origin at the upper left and y increasing downward. Use center coordinates and swept collisions. Resolve the earliest contact once and continue through the remaining time in the tick.

## Review

- Cover fast paddle returns, moving contacts, last-ball loss, boss attacks, upgrades and retry with no leftover input or combo. Compare Normal Stock Campaign with v0.5.0 and account for changes caused by boss dodges, test multiple Endless cycles and all six Best scores, and require explicit resume after focus loss.
- Test both boss phases at the walls with the widest paddle. Replay real inputs at 320 × 640, 360 × 800 and 1280 × 720.
- Extend `scripts/accept.sh` as behavior lands. Keep checks reproducible on a clean clone.
- Record actual devices, resolution, performance and playtest observations separately from automated results.
- Preserve single-player offline operation, local saves and MIT distribution. Keep runtime assets local and record their provenance.
- Work in this repository alone. Keep credentials, signing, hosting and releases out of gameplay changes.
