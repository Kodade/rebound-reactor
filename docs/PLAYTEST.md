# Rebound Reactor playtest

Check [M6 equipment](https://github.com/Kodade/rebound-reactor/issues/16) in the public [v0.4.0 build](../README.md#play-the-release-build). Stock must match the [v0.3.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.3.0). See the earlier [M5 guide](https://github.com/Kodade/rebound-reactor/blob/v0.3.0/docs/PLAYTEST.md) and [v0.1.0 playtest](https://github.com/Kodade/rebound-reactor/blob/v0.1.0/docs/PLAYTEST.md) for historical routes and results.

## Automated checks

With Node.js 24 and npm, run from the repository root

```sh
npm ci
scripts/accept.sh
```

Acceptance runs type checks, Node tests and the production build, then checks the output for the worker, controls and instruments.

[The route generator](../tests/route.mjs) steers toward the lowest descending ball, dodges laser warnings and picks upgrades from the available offers. It records held directions and durations in 120 Hz ticks. [The replay test](../tests/replay.test.mjs) compares two runs through ten stages, nine choices and both boss fights. Compare the Stock trace against v0.3.0 so changes to the simulation cannot silently redefine the reference.

## Production replay in Chrome

This optional check uses installed Chrome and an existing Playwright installation. Start `npm run preview` after acceptance. In a second terminal, replace the module path and URL below with the absolute path to Playwright's entry point and the local URL printed by Vite.

```sh
node tests/playthrough.mjs /absolute/path/to/playwright/index.mjs http://localhost:4173
```

[The browser script](../tests/playthrough.mjs) advances a controlled clock at 360 × 800 and 1280 × 720. It sends arrow keys and numbered picks to the built game and compares the displayed stage, score, lives and upgrades with the generated route. It checks focus loss, explicit resume, restart, settings, layout and victory.

After victory it retries, waits for service worker control, switches the browser context offline and reloads. It checks the worker served the page and Best survived. It also tests a touch serve at phone width, deliberate misses, game over and retry. Expect a passing line for each viewport and exit status zero.

## M6 manual checks

Use the production build at 360 × 800 and 1280 × 720 in a fresh browser profile. Repeat with Reduce effects.

- [ ] Open **Choose paddle** or press P. Check Stock is selected and three locked paddles show their goals. Play Stock through ten stages with nine upgrade picks. Expect only Wide, Slow and Split. Compare the scripted route with v0.3.0 (363,450 at victory).
- [ ] Check Barge appears as newly earned after stage 1, Dart after the Warden (5) and Forge after the Overlord (10). Try P during play, after losing a life and between stages. The paddle must stay fixed.
- [ ] Retry. Select Barge with Tab and Enter, Dart by mouse and Forge by touch on separate runs. Check the name and rail before launch. Compare Barge’s wider catches and faster balls, Dart’s narrower catches and slower balls, and Forge’s narrowest rail and extra damage on steel and cores.
- [ ] With each alternative, catch green Net and orange Pierce. Check the net below the paddle, ball rims and status. Two Nets still return just one miss. Let a laser hit with Net armed and verify life loss.
- [ ] Catch Pierce again and check the timer returns to six seconds. Switch away and back. Time must stay frozen until Resume. Cut through armor without rebounding and bounce off walls, hardware and cores. Check both powers clear on life loss and stage clear.
- [ ] Restart, retry and reload offline under service worker control. Confirm unlocks, selection and Best survive. In disposable profiles, try a prior Best alone, unfamiliar equipment data in both save slots and blocked storage. Keep unknown records intact and verify session unlocks still work on retry.

## M5 visual checks

Use the production build at 360 × 800 and 1280 × 720.

- [ ] Check all ten backdrops. Track white balls past moving rows, violet gates and rotating tips during a chain reaction. Keep the catch zone clear.
- [ ] Compare glass shards, steel chips, armor fragments and blast rings. Catch near each paddle end and check that the cyan wave starts at contact. Catch Wide and check the amber rail markings.
- [ ] Watch the reactor ring fill with Brick quota, then drain with Core HP. On stages 5 and 10, check that sensor charge follows the red lane countdown and the paddle hub stays visible.
- [ ] Pause during a warning and confirm it freezes until Resume. Retry and check for leftover trails, debris or warnings.
- [ ] Repeat with Reduce effects. Expect still turbines, no shake, trails or bursts, and readable damage, moving hazards and laser warnings.

Compare real-time frame intervals during the same busy sequence in both builds. Use the same device, browser, viewport and effects setting. Record stalls separately from the controlled replay.

## Stock gameplay checks

1. Start with `npm run dev`, open the printed URL and select Stock. Move before launching. Compare center catches with banks off both ends using keys, mouse and touch. Drag below the paddle on a phone.
2. Check that Brick quota starts at zero and rises only on destruction. Damage a steel brick, then finish it. Trigger a chain reaction and watch the combo climb. Meet the quota and watch Core HP count down with each core hit. Check ball visibility during blasts and deflections off rotating tips. The ball should pass through dotted violet gates even as they charge and bounce off solid gates.
3. Catch Wide and Slow together. Pause and check both timers freeze. Switch away while steering, return and confirm play waits for Resume with no stuck input. Open and close How to play during flight and repeat.
4. Catch Split with one ball in play. Let one ball escape, then lose the last one. Only the second miss should cost a life and clear the combo and timed powers. Confirm damage and score survive.
5. Choose an upgrade by keyboard and another by touch at the next clear. Check the loadout and the effect on later launches. On a boss stage, clear the stripe with the whole paddle hub at ignition. Then let the hub touch the stripe as the next shot fires. Only the second shot should cost a life and reset the combo.
6. Try mute and reduced effects independently. Check warnings remain visible. Test Restart run from pause and Retry after defeat. Expect stage one, three lives, zero score, the selected paddle, no upgrades and the previous Best.

## Evidence

The M4 integration run passed Node 24 acceptance and the scripted Chrome 159 replay at both viewport sizes, including offline reload. Repeat both checks after gameplay tuning. The controlled clock and emulated touch input cannot establish real-time performance or physical device feel.

Record hands-on results separately with the revision, device, browser, resolution, input, settings, frame pacing and steps to reproduce any failure. No physical device results are recorded here for M4.
