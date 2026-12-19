# Rebound Reactor

Defend a circular reactor with a rotating shield and turn each ricochet into a chain reaction. M3 is playable locally with ten stages, a moving boss and a local best. Start with [the handoff](docs/HANDOFF.md) and verify the [milestone plan](docs/PLAN.md) against current issues and source.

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

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Keep ball position and velocity, shield angle, active targets and score in a fixed-step simulation. Store angles in radians. Test a swept crossing of the rim so a fast ball cannot tunnel through the shield. Apply one result per crossing.

## Review

- Cover a hit spanning 0°/360°, an uncovered miss, a high-speed return and a retry with no leftover input or combo.
- Extend `scripts/accept.sh` as behavior lands. Keep checks reproducible on a clean clone.
- Record actual devices, resolution, performance and playtest observations separately from automated results.
- Preserve single-player offline operation, local saves and MIT distribution. Keep runtime assets local and record their provenance.
- Work in this repository alone. Keep credentials, signing, hosting and releases out of gameplay changes.
