# Rebound Reactor playtest

Check [M7 replayability](https://github.com/Kodade/rebound-reactor/issues/19) in the public [v0.5.0 build](../README.md#play-the-release-build). Normal Campaign must match the [v0.4.0 release](https://github.com/Kodade/rebound-reactor/releases/tag/v0.4.0). See the [M6 guide](https://github.com/Kodade/rebound-reactor/blob/v0.4.0/docs/PLAYTEST.md) for earlier checks.

## Automated checks

With Node.js 24 and npm, run from the repository root

```sh
npm ci
scripts/accept.sh
```

Acceptance runs type checks and Node tests, verifies the Stock Campaign victory score of 363,450 and plays two full Endless cycles in the simulation. It then builds the game and checks the output for the worker, controls and instruments.

[The route generator](../tests/route.mjs) steers toward the lowest descending ball, dodges laser warnings and picks upgrades from the available offers. It records held directions and durations in 120 Hz ticks. [The replay test](../tests/replay.test.mjs) compares two runs through ten stages, nine choices and both boss fights. Compare the full Stock route with v0.4.0, including turns, ticks, choices and scores. Expect 363,450 at victory.

For focused M7 checks, run `node --test tests/modes.test.mjs tests/records.test.mjs`. These cover three Endless cycles, pressure and life caps, draft resets, counters, six scores and storage failures.

## Production replay in Chrome

This optional check uses installed Chrome and an existing Playwright installation. Start `npm run preview` after acceptance. In a second terminal, replace the module path and URL below with the absolute path to Playwright's entry point and the local URL printed by Vite.

```sh
node tests/playthrough.mjs /absolute/path/to/playwright/index.mjs http://localhost:4173
```

[The browser script](../tests/playthrough.mjs) advances a controlled clock at 320 × 640, 360 × 800 and 1280 × 720. It sends arrow keys and numbered picks to the built game and compares the displayed stage, score, lives and upgrades with the generated route. It checks focus loss, explicit resume, restart, settings, layout and victory.

After victory it retries, waits for service worker control, switches the browser context offline and reloads. It checks the worker served the page and Best survived. It also tests a touch serve at phone width, Barge with Net and Pierce, deliberate misses, game over and retry.

Still offline, the script checks starting lives on all three Endless difficulties and opens Records during Hard play to verify explicit resume. It plays Normal Endless through wave 11, checks the new loadout and score after wave 10 and looks for **Second shift**. After another reload it checks the Normal Campaign default, separate Best scores, the achievement and furthest wave. Expect `passed, Endless wave 11` for each viewport and exit status zero.

## M7 manual checks

Use a fresh profile at 320 × 568, 360 × 800 and 1280 × 720. Repeat with reduced effects. Check keyboard focus, mouse and touch, including scrolling to the last achievement and closing each dialog.

- [ ] Start on Normal Campaign with Stock. Open Run setup (M), change options and cancel. Confirm nothing changed. Apply Easy, Normal and Hard in turn. Check 4, 3 and 2 lives and 85%, 100% and 115% speed. Verify setup and paddle choice lock after launch, even after a miss.
- [ ] Score in all six combinations. Open Records (R) during flight. Verify the matching Best, one run per first launch and frozen play until explicit Resume. Check Retry and Restart run keep setup and paddle but reset score, combo and upgrades.
- [ ] In Endless, compare each quota with Campaign (+1 from wave 1). Clear both bosses twice. Compare waves 11 and 21 with wave 1. Rows and their drops shift down one position in cycle 2 and two in cycle 3, wrapping to the top. Only cycle 2 of these three mirrors left to right. Expect +5 then +10 percentage points of base speed and +1 then +2 core HP.
- [ ] At each cycle boundary check three offers. Pick one and confirm it replaces the previous set. Keep the full score. Carry surviving lives up to the starting count, then add one if you chose Reserve. In a later cycle, max out Servo drive, Drill bit, Twin launch, Hot fuse and Coolant. Check the next draft offers Long rail, Reserve and a third Hot fuse. Confirm only defeat ends Endless and Campaign wins stay unchanged.
- [ ] Check achievement progress and earned notices outside play for the first clear, wave 11 and a Hard Campaign win. Check the Hard win increments both win counters. Verify awards persist without repeat announcements on retry.
- [ ] Reload offline on the same origin. Expect Normal Campaign, saved paddle, scores and stats. Test a v0.4.0 Best and equipment save, unknown data in both records slots and blocked writes in disposable profiles. Check old Best applies only to Normal Campaign, unknown data survives and session progress survives retry.

## M6 equipment regression checks

Use the production build at 360 × 800 and 1280 × 720 in a fresh browser profile. Repeat with Reduce effects.

- [ ] Open **Choose paddle** or press P. Check Stock is selected and three locked paddles show their goals. Play Stock through ten stages with nine upgrade picks. Expect only Wide, Slow and Split. Compare with the v0.4.0 route above.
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

1. Start with `npm run dev`, open the printed URL and select Stock on Normal Campaign. Move before launching. Compare center catches with banks off both ends using keys, mouse and touch. Drag below the paddle on a phone.
2. Check that Brick quota starts at zero and rises only on destruction. Damage a steel brick, then finish it. Trigger a chain reaction and watch the combo climb. Meet the quota and watch Core HP count down with each core hit. Check ball visibility during blasts and deflections off rotating tips. The ball should pass through dotted violet gates even as they charge and bounce off solid gates.
3. Catch Wide and Slow together. Pause and check both timers freeze. Switch away while steering, return and confirm play waits for Resume with no stuck input. Open and close How to play during flight and repeat.
4. Catch Split with one ball in play. Let one ball escape, then lose the last one. Only the second miss should cost a life and clear the combo and timed powers. Confirm damage and score survive.
5. Choose an upgrade by keyboard and another by touch at the next clear. Check the loadout and the effect on later launches. On a boss stage, clear the stripe with the whole paddle hub at ignition. Then let the hub touch the stripe as the next shot fires. Only the second shot should cost a life and reset the combo.
6. Try mute and reduced effects independently. Check warnings remain visible. Test Restart run from pause and Retry after defeat. Expect stage one, three lives, zero score, the selected paddle, no upgrades and the previous Best.

## Evidence

The M4 integration run passed Node 24 acceptance and the scripted Chrome 159 replay at both viewport sizes, including offline reload. Repeat both checks after gameplay tuning. The controlled clock and emulated touch input cannot establish real-time performance or physical device feel.

Record hands-on results separately with the revision, device, browser, resolution, input, settings, frame pacing and steps to reproduce any failure. No physical device results are recorded here for M4.
