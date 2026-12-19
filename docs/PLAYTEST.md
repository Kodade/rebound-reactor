# First chamber playtest

Run `npm ci` and `scripts/accept.sh` with Node 24. Start `npm run dev` and open the printed URL. The Node tests use fixed 1/120 second ticks. The browser timings below are approximate.

## Repeatable route

1. Choose Play. Leave the shield at its starting angle, centered near 5:32 on a clock face. Launch. The first bank at six o’clock sends the ball through the lower left diamond.
2. After the catch, turn clockwise one third of a revolution. Put the shield center near 9:32 before the ball arrives at ten. Hold Right or D for about two thirds of a second, or drag to aim. Watch the short dark line at the center of the arc.
3. After the second catch, turn clockwise another third to 1:32 for the two o’clock contact. The ball crosses the upper diamond en route and the lower right diamond on its final leg. Expect Chamber clear, 0300 and three lives.
4. Retry. Check for 0000, three lives, all diamonds and a stationary ball. Launch and hold D immediately through the first crossing. Repeat for three serves. Expect one life lost each time, then Game over. Retry again.
5. During flight, switch windows and come back. Wait longer than a crossing. Check that Resume has focus and play stays frozen until activation. Repeat with sound muted and reduced effects enabled.

## Browser observations · 2026-12-19

T3 preview on Air, using scripted browser events on the Vite development build. These are CSS viewport sizes.

- 360 × 800, 328 px canvas. Inspected the entry and ready screens. A touch-type pointer down and two drag moves at about 1.5 and 3.45 seconds cleared the chamber with 0300 and three lives, muted and reduced. Retry restored Launch, 0000 and three lives. A synthetic window blur during flight kept Resume focused and score at zero through a 900 ms wait. Explicit resume allowed the route to finish.
- 1280 × 720, 560 px canvas. Space and two roughly 667 ms Right presses starting at 1.2 and 3.15 seconds reached 0300 with all lives. Holding D for 1.1 seconds per serve instead gave 2, 1, 0 lives. Space on Retry returned focus to Launch. A single 5.5 second sample during the keyboard route counted 317 animation callbacks with a 17.3 ms 95th percentile interval. This measures preview scheduling only.
- The initial offset makes the first bank hands-free. Turning too early takes the shield away from the first catch. The next two catches reward matching that offset, with about two seconds between catches.

## Launch and Resume after scrolling · 2026-12-19

Choose Play, scroll down to How to play and press Space. Pause with Escape, scroll down again and press Space to resume. Repeat with a swipe outside the canvas and tap Launch or Resume while the button is visible. For the keyboard check, park the mouse where the canvas will return. Expect the HUD, entire chamber and controls to appear immediately with canvas focus and no change in shield angle.

Headless Chrome 159 with Playwright on the production build, at 360 × 800 and 1280 × 720. Before the fix, scrolling to the bottom left only 8 px and 221 px of canvas visible respectively after either action. After the fix, all eight combinations of viewport, action and input passed. A 350 px wheel scroll or 345 px emulated touch scroll exposed the instructions. Both actions returned the canvas to y = 201–529 on phone and 86–646 on desktop. The rendered shield arc stayed at its starting angle. A separate full-bottom wheel check also kept the HUD, canvas and controls fully visible.

Physical touchscreen gestures, audible output, real app switching and sustained hardware performance remain unverified. No offline reload cache or persistent records in M1.
