# Rebound Reactor playtest

Use this guide for [M4](https://github.com/Kodade/rebound-reactor/issues/10). The [v0.1.0 playtest](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md) preserves the circular game's routes and results.

## Automated checks

With Node.js 24 and npm, run from the repository root

```sh
npm ci
scripts/accept.sh
```

Acceptance runs type checks, Node tests and the production build, then checks the output for the worker, controls and instruments.

[The route generator](../tests/route.mjs) steers toward the lowest descending ball, dodges laser warnings and picks upgrades from the available offers. It records held directions and durations in 120 Hz ticks. [The replay test](../tests/replay.test.mjs) compares two runs through ten stages, nine choices and both boss fights. Regenerate the route with the current simulation whenever tuning changes.

## Production replay in Chrome

This optional check uses installed Chrome and an existing Playwright installation. Start `npm run preview` after acceptance. In a second terminal, replace the module path and URL below with the absolute path to Playwright's entry point and the local URL printed by Vite.

```sh
node tests/playthrough.mjs /absolute/path/to/playwright/index.mjs http://localhost:4173
```

[The browser script](../tests/playthrough.mjs) advances a controlled clock at 360 × 800 and 1280 × 720. It sends arrow keys and numbered picks to the built game and compares the displayed stage, score, lives and upgrades with the generated route. It checks focus loss, explicit resume, restart, settings, layout and victory.

After victory it retries, waits for service worker control, switches the browser context offline and reloads. It checks the worker served the page and Best survived. It also tests a touch serve at phone width, deliberate misses, game over and retry. Expect a passing line for each viewport and exit status zero.

## Manual checks

1. Start with `npm run dev` and open the printed URL. Move before launching. Compare center catches with banks off both ends using keys, mouse and touch. Drag below the paddle on a phone.
2. Check that Brick quota starts at zero and rises only on destruction. Damage a steel brick, then finish it. Trigger a chain reaction and watch the combo climb. Meet the quota and watch Core HP count down with each core hit. Check ball visibility during blasts and deflections off rotating tips. The ball should pass through dotted violet gates even as they charge and bounce off solid gates.
3. Catch Wide and Slow together. Pause and check both timers freeze. Switch away while steering, return and confirm play waits for Resume with no stuck input. Open and close How to play during flight and repeat.
4. Catch Split with one ball in play. Let one ball escape, then lose the last one. Only the second miss should cost a life and clear the combo and timed powers. Confirm damage and score survive.
5. Choose an upgrade by keyboard and another by touch at the next clear. Check the loadout and the effect on later launches. On a boss stage, clear the stripe with the whole paddle hub at ignition. Then let the hub touch the stripe as the next shot fires. Only the second shot should cost a life and reset the combo.
6. Try mute and reduced effects independently. Check warnings remain visible. Test Restart run from pause and Retry after defeat. Expect stage one, three lives, zero score, stock equipment and the previous Best.

## Evidence

The integration run passed Node 24 acceptance and the scripted Chrome 159 replay at both viewport sizes, including offline reload. Repeat both checks after gameplay tuning. The controlled clock and emulated touch input cannot establish real-time performance or physical device feel.

Record hands-on results separately with the revision, device, browser, resolution, input, settings, frame pacing and steps to reproduce any failure. No physical device results are recorded here for M4.
