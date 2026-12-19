# Rebound Reactor

![Rebound Reactor demolition scene with a cyan paddle and white ball](assets/brand/repo-header.png)

## Art direction

Make the white ball easy to track through a blast. Draw it last, with a dark outline and short amber trail. Keep the cyan paddle distinct from the steel deck. Use recessed gantries, vents and stage numbers to give each bay depth without competing with the targets.

## Identity

- [Mark](assets/brand/mark.svg) — A forward-leaning R inside a broken ring. The amber segment sits at the point of impact. Keep the break at lower right. Leave at least one ring stroke of space around the mark.
- [Wordmark](assets/brand/wordmark.svg) — Custom outlined lettering with a 12° forward lean and clipped corners. Stack ivory REBOUND above cyan REACTOR. Preserve the proportions. Use it at 160 CSS pixels wide or larger on a dark field. For tighter spaces, use the mark and a plain text name.
- Use the demolition scene for the repository and link previews. Keep the reactor, breakable structure, paddle and ball in frame. See [credits](CREDITS.md) for provenance.

| Surface | File | Use |
| --- | --- | --- |
| Repository | [Header](assets/brand/repo-header.png) | 1600 × 500 at full README width |
| Link preview | [Social card](public/rebound-reactor-social.png) | 1200 × 630 for Open Graph and large social cards |
| Browser tab | [SVG](public/icons/favicon.svg) · [16](public/icons/icon-16.png) · [32](public/icons/icon-32.png) | Rounded tile with a heavier ring in the small PNGs |
| Home screen | [180](public/icons/icon-180.png) · [192](public/icons/icon-192.png) · [512](public/icons/icon-512.png) · [1024](public/icons/icon-1024.png) | Square opaque artwork. Let the operating system mask it. |
| Controls | [SVG symbols](public/icons/controls.svg) | play, pause, restart, sound, muted, expand, close |

## Cabinet and instruments

Center a 16∶9 landscape cabinet. Give each instrument panel 16% of the width and the central bay 68%. Fit the 800 × 640 field inside that bay at 5∶4. Scale both axes together and map pointer positions back to field coordinates.

- **Left** — Wordmark, Ködade Arcade imprint, Score, Best, lives, combo, drop timers, ball count and run upgrades.
- **Right** — Stage number and name, objective gauge, status, main action, help, sound and effects. Count Brick quota up from zero to the target on destruction only. On exposure, switch to Core HP and count down to zero.
- **Center** — Keep instruments clear of the ball. Use the field for pause, upgrade choices and end states when play stops.

On narrow screens, place stage, scores, lives, combo and objective above the field. Put a drag strip directly below the paddle so a thumb can steer without obscuring the catch. Stack powers, upgrades and actions below it. Respect safe areas and dynamic viewport height.

Keep mode, difficulty and the matching Best visible. In Endless, show the absolute wave and cycle alongside the chamber identity. Show Campaign, Undertow and Endless in Run setup with Campaign selected by default. Offer Run setup and paddle selection before the first launch. Keep Records scrollable on narrow phones, with text for goals, progress and earned status. Announce achievements on pause, between stages or at run end so the ball stays clear.

## Chamber and reactor

Give each chamber a distinct silhouette, from the Warden’s vault door to interlocking gears. Dim the center and catch zone. Cache the active bay at canvas resolution and rebuild it on mode, stage or size changes. Cache each reactor housing by model and each brick face by material, size and damage. Draw all scenery locally in Canvas 2D.

Fill the amber ring around the turning turbine as Brick quota rises. On exposure, replace the lock with a hot core and drain the ring with Core HP. The Warden’s round ports and Overlord’s slanted sensors light red as the laser charges.

### Undertow

Frame the submerged machinery with dark water and industrial structures. Keep scenery behind the brick faces and the center approach clear. Show the full jet area with directional arrows that read when still. Align each round bumper with its moving contact surface. Keep piston travel visible with reduced effects.

Use paired acoustic horns to echo the Siren’s mirrored lanes. Open Leviathan’s plated jaws to reveal two rows of illuminated teeth. Signal exposure independently of the active warning. Give each boss a distinct warning sound and keep the second Canon or Maw countdown visible with sound off.

## Materials and feedback

Give glass, steel, armor and explosive cells distinct faces. Show damage as plating breaks. Align moving parts with their collision shapes. Keep the white ball the brightest moving object.

Use material and destruction cues to show glass shards, steel chips, heavier armor fragments and explosive rings. Mark returns from violet hardware separately from cyan waves at the paddle contact point. Tint pickup waves by drop type. Keep these effects independent of collision timing and scoring.

Use cyan arrows for Wide, a violet clock for Slow and three dark dots on gold for Split. Distinguish cyan paddles by rail shape and show the selected name. Pair the green mesh and orange arrow with Net charge and Pierce time. Keep the net below the paddle and the orange rim around piercing balls visible with reduced effects.

Show open violet gates as dotted lines, charging from both ends before closing solid. Highlight the rotating tips that deflect balls.

### Boss warnings

Show the phase and incoming attack outside the ball path. Mark every locked lane with striped edges and chevrons. Show a cross on the hub in danger and a check when clear. Leave the safe gaps open. The entire 24 px hub must clear the stripes at ignition. Keep the hub and white balls visible through the flash.

Extend the Warden’s pistons to reveal a second charge bank on exposure. Show a fresh lock for Echo 2. Spread the Overlord’s paired blades into a trident for Phase II. Drive charge indicators from the current warning so exposure never shifts a target or skips countdown time. Distinguish warnings and ignition by sound. Keep phase, pattern and timing legible with sound muted and effects reduced.

## Color and type

Use dark glass `#031019`, slate edges `#537681`, muted labels `#ADC8D2` and ivory text `#F6FBF6`. Cyan `#39F2E1` marks controls and focus. Amber `#FFAE43` signals heat and stored energy. Reserve solid white discs for balls.

Use local system fonts. Keep real text behind seven-segment Score and Best displays. Allow space for longer scores and repeated upgrades. Use named buttons, visible keyboard focus and text alongside color changes. Keep Mute sound independent of Reduce effects. With Reduce effects enabled, stop decorative motion, shake, trails and bursts. Keep quota, damage, gate motion and laser charge tied to game state.

## Visual checks

Follow the [playtest guide](docs/PLAYTEST.md) at 320 × 568, 320 × 640, 360 × 800 and 1280 × 720. Check ball visibility over bright machinery, the laser warning, touch clearance, keyboard focus and all three upgrade buttons. Inspect the header at narrow widths, the share card at feed size and the icon at 16 and 32 px.
