# Rebound Reactor playtest

Run `npm ci` and `scripts/accept.sh` with Node 24. Start `npm run dev` and open the printed URL. The Node tests use fixed 1/120 second ticks. The browser timings below are approximate.

## M3 full run · 2026-12-19

[The keyboard trace](../tests/route.mjs) contains one list per stage. Start at Launch with the default shield. Each pair gives the tick after launch and the duration to hold Right, both at 120 ticks per second. Release between turns. For example, stage one turns at 1 and 3 seconds for 80 ticks each. At each clear choose Next stage, then Launch and count from zero again. The brief opening taps on later stages can also be set before Launch. Each tick turns 1.5° clockwise. Avoid moving the mouse over the canvas.

Run `npm test` for the simulation replay. To play the same trace in installed Chrome with an existing Playwright installation, build and start preview as in the README. In another terminal substitute the actual absolute module path and printed URL.

```sh
node tests/playthrough.mjs /path/to/playwright/index.mjs http://localhost:4173
```

Headless Chrome 159.0.8154.108 on the local production preview at 360 × 800 and 1280 × 720 cleared all ten stages with 22,000 points and three lives. The script drove buttons and keyboard events with a controlled animation clock. It checked explicit resume after synthetic blur in the boss fight, mute and reduced effects through retry, and an offline reload served by the worker with Best intact and settings reset. At phone size an emulated offline tap also collected Split, then pause and Restart run restored Launch with three lives and zero score. These checks establish a playable input sequence. Human difficulty, physical touchscreen accuracy, audible output and device frame pacing still need hands-on testing.

## First chamber route

1. Choose Play. Leave the shield at its starting angle, centered near 5:32 on a clock face. Launch. The first bank at six o’clock sends the ball through the lower left diamond.
2. After the catch, turn clockwise one third of a revolution. Put the shield center near 9:32 before the ball arrives at ten. Hold Right or D for about two thirds of a second, or drag to aim. Watch the short dark line at the center of the arc.
3. After the second catch, turn clockwise another third to 1:32 for the two o’clock contact. The ball crosses the upper diamond en route and the lower right diamond on its final leg. Expect Chamber clear, 0600, ×3 and three lives. All rings should remain available.
4. Choose Restart run. Check for 0000, three lives, all diamonds and a stationary ball. Launch and hold D immediately through the first crossing. Repeat for three serves. Expect one life lost each time, then Game over. Retry again.
5. During flight, switch windows and come back. Wait longer than a crossing. Check that Resume has focus and play stays frozen until activation. Repeat with sound muted and reduced effects enabled.

## M2 pickup route · 2026-12-19

1. Start fresh. Aim the dark shield mark just left of six, around 6:21. With the keyboard, tap Right while still on Launch. Line up the mark about two and a half ball diameters left of the stationary ball’s vertical centerline, then release and launch. The split window is tight. From the starting angle, 15–17 Right ticks (125–142 ms) collect + on the first bank. Aim for 16 ticks to reproduce the scores below. For touch, tap before launch at 43.2% of canvas width and 87.4% of its height, measured from the upper left. Leave the shield there.
2. The first bank threads W, the lower-right diamond, S and +. At about 2.85 seconds look for 0100, ×1, two balls and both countdowns. Pause, wait and resume. The two balls travel toward opposite sides of twelve.
3. Keep still. Around four seconds of flight the upper diamond has scored and the right ball has escaped. Expect 0300, ×2, two lives and one moving ball. By five seconds the second miss leaves one life, no combo and Launch. Timers hold between serves.
4. Launch without moving. The miss message should disappear immediately. Slow expires before the last diamond earns 100 for a 0400 clear. Wide is still active with 244 ticks left (just over two seconds, displayed as 3s). Restart run restores three rings, three diamonds, one stationary ball, 0000 and three lives.
5. To skip the split, aim closer to six (about 6:15, 14 Right ticks from the initial position). The ball takes W and S and passes left of +. The angle is sensitive. Use the shield mark to adjust before launching.

### Defend both balls

Replay the 16-tick opening from a fresh launch. Count from tick 0 at 120 Hz and release each key between turns.

1. Hold Right for 16 ticks at launch. Skip this turn if you already lined up the mark before launch.
2. At tick 252 (2.10 s), hold Left for 94 ticks (0.78 s). Catch the first ball near the top right.
3. At tick 462 (3.85 s), hold Left for 54 ticks (0.45 s). Catch the second ball on the left. Leave the shield there for a 0600 clear with ×3, three lives and both balls.

### Evidence and gaps

Headless Chrome 159.0.8154.108 with Playwright on the production build, muted, with a controlled animation clock. At 1280 × 720 the keyboard route used a 144 ms Right press after Launch. At 360 × 800 the touch route used an emulated tap at the position above with reduced effects. Both showed Wide 7s, Slow 5s and two balls before and after 1.5 seconds paused with Escape, then the scores, lives and retry state in steps 3–4. The original route also cleared at 0600 with three lives on both viewports using two 667 ms Right presses or taps at 9:32 and 1:32. These scripted checks do not establish human timing tolerance, audible pitch, physical touch behavior or hardware frame pacing.

The Node traces also cover the optional 14-tick route, effect expiry, swept contacts and same-tick outcomes. Within a tick the original ball resolves first. A win or zero lives stops processing. A new split starts moving next tick. Earlier M1 observations below retain their original scores and dimensions.

## M1 browser observations · 2026-12-19

T3 preview on Air, using scripted browser events on the Vite development build. These are CSS viewport sizes.

- 360 × 800, 328 px canvas. Inspected the entry and ready screens. A touch-type pointer down and two drag moves at about 1.5 and 3.45 seconds cleared the chamber with 0300 and three lives, muted and reduced. Retry restored Launch, 0000 and three lives. A synthetic window blur during flight kept Resume focused and score at zero through a 900 ms wait. Explicit resume allowed the route to finish.
- 1280 × 720, 560 px canvas. Space and two roughly 667 ms Right presses starting at 1.2 and 3.15 seconds reached 0300 with all lives. Holding D for 1.1 seconds per serve instead gave 2, 1, 0 lives. Space on Retry returned focus to Launch. A single 5.5 second sample during the keyboard route counted 317 animation callbacks with a 17.3 ms 95th percentile interval. This measures preview scheduling only.
- The initial offset makes the first bank hands-free. Turning too early takes the shield away from the first catch. The next two catches reward matching that offset, with about two seconds between catches.

## Launch and Resume after scrolling · 2026-12-19

Choose Play, scroll down to How to play and press Space. Pause with Escape, scroll down again and press Space to resume. Repeat with a swipe outside the canvas and tap Launch or Resume while the button is visible. For the keyboard check, park the mouse where the canvas will return. Expect the HUD, entire chamber and controls to appear immediately with canvas focus and no change in shield angle.

Headless Chrome 159 with Playwright on the production build, at 360 × 800 and 1280 × 720. Before the fix, scrolling to the bottom left only 8 px and 221 px of canvas visible respectively after either action. After the fix, all eight combinations of viewport, action and input passed. A 350 px wheel scroll or 345 px emulated touch scroll exposed the instructions. Both actions returned the canvas to y = 201–529 on phone and 86–646 on desktop. The rendered shield arc stayed at its starting angle. A separate full-bottom wheel check also kept the HUD, canvas and controls fully visible.

Physical touchscreen gestures, audible output, real app switching and sustained hardware performance remain unverified. No offline reload cache or persistent records in M1.
