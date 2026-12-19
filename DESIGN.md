# Rebound Reactor

![Rebound Reactor. A white ball rebounds from a cyan shield around a molten core.](assets/brand/repo-header.png)

Use this guide for the game, landing page and share images. The M0 scene is a development preview. Apply the chamber and HUD specifications when implementing M1.

## Art direction

The player should spot the ball first, the paddle second and the next target third. Give the ball the only solid white disc in the chamber. Use the cyan arc for the part the player controls. Keep amber for heat, stored charge and the path the ball just traveled.

Use the detailed machined metal and glass illustration on the title screen and in promotional art. During play, simplify the backdrop to dark concentric rings. A bright vent that could be mistaken for a target belongs outside the playfield.

## Identity

- [Mark](assets/brand/mark.svg) — A forward-leaning R inside a broken ring. The amber segment sits at the point of impact. Keep the break at lower right. Leave at least one ring stroke of space around the mark.
- [Wordmark](assets/brand/wordmark.svg) — Custom outlined lettering with a 12° forward lean and clipped corners. Stack ivory REBOUND above cyan REACTOR. Preserve the proportions. Use it at 160 CSS pixels wide or larger on a dark field. For tighter spaces, use the mark and a plain text name.
- [Chamber illustration](assets/brand/chamber.png) — Keep the core and the white ball visible. Put artwork beside text or use its quiet left edge. On narrow screens, separate the title and artwork.
- Three slanted amber bars under the title represent energy in reserve. In play, use filled and outlined bars plus a numeric count. The game rules determine the actual count.

| Surface | File | Use |
| --- | --- | --- |
| Repository | [Header](assets/brand/repo-header.png) | 1600 × 500 at full README width |
| Link preview | [Social card](public/rebound-reactor-social.png) | 1200 × 630 for Open Graph and large social cards |
| Browser tab | [SVG](public/icons/favicon.svg) · [16](public/icons/icon-16.png) · [32](public/icons/icon-32.png) | Rounded tile with a heavier ring in the small PNGs |
| Home screen | [180](public/icons/icon-180.png) · [192](public/icons/icon-192.png) · [512](public/icons/icon-512.png) · [1024](public/icons/icon-1024.png) | Square opaque artwork. Let the operating system mask it. |
| Controls | [SVG symbols](public/icons/controls.svg) | play, pause, restart, sound, muted, expand, close |

## Color

| Token | Hex | Purpose | Contrast on glass |
| --- | --- | --- | --- |
| Glass | `#031019` | Page, cabinet and icon ground | — |
| Panel | `#0B202D` | HUD backing and pause dialog | — |
| Edge | `#537681` | Interactive outlines, empty lives and ring ticks | 3.9∶1 |
| Mist | `#A7BFC9` | Captions, hints and inactive labels | 10.0∶1 |
| Ivory | `#F6FBF6` | Ball, headline and score | 18.4∶1 |
| Shield | `#39F2E1` | Paddle, focus ring, links and primary action | 13.7∶1 |
| Heat | `#FF9F32` | Core, trail, combo and remaining lives | 9.4∶1 |
| Fault | `#FF7268` | Lost life and error text with a distinct symbol | 7.2∶1 |

Contrast values use opaque sRGB fills. Use glass text on cyan buttons. Reserve edge for shapes. Composite labels on solid panels, away from moving art.

## Type and spacing

| Role | Proposed family and fallback | Size / line height |
| --- | --- | --- |
| Section titles and primary actions | Barlow Semi Condensed 700, system-ui, sans-serif | 28 / 32 and 18 / 24 px |
| Body, controls and help | Inter 400 or 600, system-ui, sans-serif | 16 / 24 px |
| Score, combo, stage and timers | Roboto Mono 700, ui-monospace, monospace | 24 / 28 px, compact 18 / 24 px |
| Arcade imprint | Barlow 700, system-ui, sans-serif | 12 / 16 px uppercase with 0.2em tracking |

Use tabular numerals and reserve enough width for growing scores. Use relative units for live web text. The title artwork needs no font. The proposed UI fonts are not bundled. Use fallbacks until local font files and their license notices are in place. No runtime font requests.

Space on a 4 px grid. Use 8 px between an icon and its label, 16 px inside controls, 24 px between HUD groups and 48 px between web sections. Use a single 6 px corner cut on large primary actions. Keep body text upright.

## Chamber and HUD

Scale the square canvas by its shorter available dimension. Let D be the visible outer diameter of the chamber, including its shield. Keep 6% of D clear outside the rim for effects. Treat these sizes as art targets. Keep collision and scoring rules in the simulation.

| Element | Starting specification |
| --- | --- |
| Rim | Thin slate circle, 36 short ticks, every third tick longer. Leave a gap under the live shield. |
| Shield | Cyan glass arc, 3% of D thick, rounded ends and a pale inner edge. Match the actual collision span. |
| Ball | Ivory disc, 3.5% of D wide, at least 9 CSS px. Add a dark separation stroke over bright surfaces. |
| Core | Amber disc 11% of D across, surrounded by two dim segmented rings. Keep its halo inside 20% of D. |
| Targets | Clipped diamonds with a center notch. Fill when charged and break into outward slivers on a hit. |
| Trail | Fade the last 90 ms of travel, capped at 15% of D. Never draw a predicted path. |

Place the score at top left, stage at top center and lives at top right. Keep pause and sound outside the aiming region. Anchor the combo beside the score so it never covers the ball. At narrow widths put utility controls in a second row. On pause, freeze play, show Resume first and restore focus when returning.

**Feedback** — A return gets a 70 ms highlight at contact and up to six short sparks. Raise pitch with the combo. A miss empties one life bar and displays a short text cue. Reduced motion removes shake, sparks, long trails and zoom. Provide separate mute and effects controls. Never flash the full screen.

## Web page

1. **Entry** — Use a single dark cabinet surface, the Ködade Arcade imprint, the wordmark and one primary action. Use “Play” only once the game is playable. Until then show the development status and a source link.
2. **Desktop** — Center a column up to 1200 px wide with 32 px gutters. Use the left 44% for the title and controls and the right side for chamber art. On play, replace the hero with the centered live arena.
3. **Phone** — Below 720 px, stack the wordmark, chamber and action with 16 px gutters. Respect safe areas and dynamic viewport height. Reserve touch gestures for the play surface so the rest of the page scrolls normally.
4. **Below the game** — Show keyboard, pointer and touch instructions, local save behavior, source, credits and MIT license. Keep text within 65 characters per line where practical.
5. **Interaction** — Use semantic buttons, 24 px symbols and at least 48 × 48 px hit areas. Give icon buttons accessible action names. Add a 2 px cyan focus outline with a 3 px dark gap. On hover brighten the surface, on press inset it by 1 px. Keep transitions under 150 ms.

## Visual checks

Check the icon at 16 and 32 px, the card at a small feed size and the header on a narrow README. Playtest the first chamber at 360 × 800 and 1280 × 720 with keyboard and touch, muted audio and reduced motion. Confirm the ball stays visible against every surface and that pause and restart work with keyboard focus. These gameplay checks belong to M1.
