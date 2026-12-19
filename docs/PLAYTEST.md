# Rebound Reactor playtest

Test [M9 Undertow](https://github.com/Kodade/rebound-reactor/issues/26) from main. Use the [v0.6.0 download](../README.md#play-the-release-build) and [tagged guide](https://github.com/Kodade/rebound-reactor/blob/v0.6.0/docs/PLAYTEST.md) for comparison.

## Automated checks

With Node.js 24 and npm, run from the repository root

```sh
npm ci
scripts/accept.sh
```

Acceptance runs type checks and Node tests, verifies the Stock Campaign victory score of 363,450 and plays two full Endless cycles in the simulation. It then builds the game and checks the output for the worker, controls and instruments.

[The route generator](../tests/route.mjs) steers toward the lowest descending ball, dodges laser warnings and picks upgrades from the available offers. It records held directions and durations in 120 Hz ticks. [The replay test](../tests/replay.test.mjs) compares two runs through ten stages, nine choices and both boss fights. Compare Normal Stock turns, ticks, choices and scores with v0.6.0. Investigate any divergence. Keep the score checks and use only legal inputs.

For a focused Undertow run use `node --test tests/undertow-replay.test.mjs`. Compare the two Stock runs through all ten chambers.

For focused M7 checks, run `node --test tests/modes.test.mjs tests/records.test.mjs`. These cover three Endless cycles, pressure and life caps, draft resets, counters, six scores and storage failures.

## Production replay in Chrome

The production replay uses installed Chrome and an existing Playwright installation. Start `npm run preview` after acceptance. In a second terminal, replace the module path and URL below with the absolute path to Playwright's entry point and the local URL printed by Vite.

```sh
node tests/playthrough.mjs /absolute/path/to/playwright/index.mjs http://localhost:4173
```

[The browser script](../tests/playthrough.mjs) advances a controlled clock at 320 × 640, 360 × 800 and 1280 × 720. It sends arrow keys and numbered picks to the built game and compares the displayed stage, score, lives and upgrades with the generated route. It checks focus loss, explicit resume, restart, settings, layout and victory.

After victory it retries, waits for service worker control, switches the browser context offline and reloads. It checks the worker served the page and Best survived. It also tests a touch serve at phone width, Barge with Net and Pierce, deliberate misses, game over and retry.

Still offline, the script checks starting lives on all three Endless difficulties and opens Records during Hard play to verify explicit resume. It plays Normal Endless through wave 11, checks the new loadout and score after wave 10 and looks for **Second shift**. After another reload it checks the Normal Campaign default, separate Best scores, the achievement and furthest wave. The Undertow replay then scores on Easy and Hard, completes Normal with nine picks, retries and reloads offline to check the default mode and separate scores. Require exit status zero and inspect the reported routes for each viewport.

## M9 Undertow checks

Use the production build at 320 × 640, 360 × 800 and 1280 × 720. At each size complete Undertow and Campaign and play Endless into wave 11. Compare Campaign and Endless with v0.6.0. Record exactly which stages, attacks and input methods the replay covers. Exercise missing cases by hand.

- [ ] **Setup** · Start fresh on Normal Campaign with Stock. Cancel a switch to Undertow, then apply it. Expect Floodgate and its own Best. Switch back and forth before serving. Check scenery, layout and Best change immediately. Check all four paddles and Easy, Normal and Hard across runs.
- [ ] **Phones** · On both phone sizes tap to aim, launch and steer on the drag strip. Reach both walls without scrolling. Read the stage, quota, lives and attack timer. Reach all three upgrade buttons and scroll Records to the last entry. Repeat with keyboard and mouse at desktop size.
- [ ] **Machinery** · Send balls through both Floodgate jets. Check the bend against the arrows. Hit each moving piston in Intake pipes and watch for a single clean rebound. From Ballast tanks onward compare the [stage guide](../README.md#navigate-undertow) with play. Try the open center and both wall banks. Switch to Campaign and Endless and check for stray currents or bumpers.
- [ ] **Drafts** · After clears 1 through 9 check three distinct offers. Alternate number keys, clicks and taps. Verify each pick on the next serve. Score and remaining lives carry over. Combo resets and temporary drops clear. Lose a life and verify the loadout survives.
- [ ] **Siren** · At stage 5 check mirrored Duet lanes, including a center lock. Expose the core during Duet. Keep the marked lanes and deadline. After Canon 1, check Canon 2 aims at the new hub position and gives a fresh countdown.
- [ ] **Leviathan** · At stage 10 watch Ribs alternate four and five lanes. Expose during Ribs and check the pending shot holds. Dodge Maw 1 and move again as Maw 2 covers the previous gaps.
- [ ] **Escapes** · For both bosses and phases start against each wall with Barge, three Long rails and Wide. Reach a check mark before ignition with keys and again by touch. Confirm rail overlap is safe and hub contact costs one life. Listen for distinct warnings. Repeat muted with reduced effects and check the stripes, hub and countdown remain readable.
- [ ] **Pause** · Open Records or switch away mid-stroke and between volleys. Check the piston, ball and countdown freeze until explicit Resume. Restart during a warning and retry after defeat. Expect no delayed shot or held movement.
- [ ] **Finish** · Destroy Leviathan and check **Undertow cleared** with no tenth draft. Check unlocks after clears 1, 5 and 10. Verify a Hard victory increments both win counters and leaves Endless progress alone. Retry into Floodgate with the same paddle and difficulty, starting lives, zero score and no upgrades. Switch back to Campaign before launch.
- [ ] **Prior records** · In a disposable profile record six distinct v0.6.0 scores, equipment, stats and awards. Serve main on the same origin and verify the updated build controls the page. Confirm all six scores survive and Undertow starts empty. Score separately on each Undertow difficulty and check only the matching Best changes. Reload offline and verify all nine, saved paddle, unlocks and awards. Expect Normal Campaign selected. Play Undertow offline and repeat retry with storage blocked in a fresh profile.

## M8 boss checks

Run the production replay at all three sizes above. Also play at normal speed with keys and touch. Record which attacks actually fired. A fast clear can skip a pattern. Check Campaign stages 5 and 10 and Endless waves 5, 10, 15 and 20.

- [ ] **Dialog focus** · Close Records before launch and check focus returns to Launch. Repeat during an upgrade draft and check the first choice receives focus. Immediately press Tab after closing and verify focus stays on the next control.
- [ ] **Warden** · Move after Lock marks the hub. Expose the core and dodge Echo 1. Stay off the original stripe until Echo 2 marks your new position, then move again. Each shot gets a full countdown.
- [ ] **Overlord** · Check two simultaneous Fork stripes, then three closer Grid stripes after exposure. Start at the center and both walls with Barge, three Long rails and Wide. Move the hub into a gap using keys, then repeat on the drag strip. Rail overlap is safe.
- [ ] **Exposure** · Finish the quota during Lock or Fork. Phase II and Core HP should appear immediately. The old lanes and deadline must hold. Expect 1.5 seconds for Phase I warnings and 1.2 seconds for each new Phase II warning.
- [ ] **Readability** · Track a white ball across each stripe. Check the hub mark, attack name and seconds remaining. Listen for distinct warnings and firing sounds. Repeat muted and with reduced effects separately and together.
- [ ] **Pause and cleanup** · Pause mid-countdown, during the flash and before Echo 2. Switch away and return. Check that time stays frozen until Resume. Lose a life, restart from pause, retry after defeat and clear a boss during a warning. Check for stray beams, delayed shots or damage after each transition, including victory and the next Endless cycle.

Use simulation tests for exact boundaries. For a 42 px stripe and a 12 px hub radius, a center distance of 33 px hits. Anything farther misses. Check every lane, overlapping lanes and a last-ball miss on the firing tick. Expect at most one life lost per tick. Net cannot block a laser. Crossing during the remaining 24-tick flash must be safe.

## M7 manual checks

Use a fresh profile at 320 × 568, 360 × 800 and 1280 × 720. Repeat with reduced effects. Check keyboard focus, mouse and touch, including scrolling to the last achievement and closing each dialog.

- [ ] Start on Normal Campaign with Stock. Open Run setup (M), change options and cancel. Confirm nothing changed. Apply Easy, Normal and Hard in turn. Check 4, 3 and 2 lives and 85%, 100% and 115% speed. Verify setup and paddle choice lock after launch, even after a miss.
- [ ] Score in all six Campaign and Endless combinations. Open Records (R) during flight. Verify the matching Best, one run per first launch and frozen play until explicit Resume. Check Retry and Restart run keep setup and paddle but reset score, combo and upgrades.
- [ ] In Endless, compare each quota with Campaign (+1 from wave 1). Clear both bosses twice. Compare waves 11 and 21 with wave 1. Rows and their drops shift down one position in cycle 2 and two in cycle 3, wrapping to the top. Only cycle 2 of these three mirrors left to right. Expect +5 then +10 percentage points of base speed and +1 then +2 core HP.
- [ ] At each cycle boundary check three offers. Pick one and confirm it replaces the previous set. Keep the full score. Carry surviving lives up to the starting count, then add one if you chose Reserve. In a later cycle, max out Servo drive, Drill bit, Twin launch, Hot fuse and Coolant. Check the next draft offers Long rail, Reserve and a third Hot fuse. Confirm only defeat ends Endless and Campaign wins stay unchanged.
- [ ] Check achievement progress and earned notices outside play for the first clear, wave 11 and a Hard Campaign win. Check the Hard win increments both win counters. Verify awards persist without repeat announcements on retry.
- [ ] Reload offline on the same origin. Expect Normal Campaign, saved paddle, scores and stats. Test a v0.4.0 Best and equipment save, unknown data in both records slots and blocked writes in disposable profiles. Check old Best applies only to Normal Campaign, unknown data survives and session progress survives retry.

## M6 equipment regression checks

Use the production build at 360 × 800 and 1280 × 720 in a fresh browser profile. Repeat with Reduce effects.

- [ ] Open **Choose paddle** or press P. Check Stock is selected and three locked paddles show their goals. Play Stock through ten stages with nine upgrade picks. Expect only Wide, Slow and Split. Compare with the Normal Stock route above.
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
