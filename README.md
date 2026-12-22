# Number Tracer

A number-tracing app for young children: the digits 0 to 9, and a second set of shapes (circle, square, triangle, star). One HTML file, no build step, no server code. Works with a finger on a phone or tablet, or with a mouse.

It is a sibling of [letter-tracer](../letter-tracer) and runs on the same engine (stroke detection, the two modes, scoring, themes), with the letters, the case button and word mode taken out.

Live at **[metacrystal.com/number-tracer.html](https://metacrystal.com/number-tracer.html)**.

Every number is free. No ads, nothing to buy, no account, and nothing you do is sent anywhere: settings are kept in the browser's localStorage on the device, and the page's Content-Security-Policy blocks every connection. The number picker says so in one line.

## How it plays

Pick a number (tap the big number at the top, or use ◀ ▶), then trace it. What to trace is chosen in **⚙ Settings** (a big tile per set, above the colour themes), or with the **123** button at the top, which steps to the next set (the shapes, where it shows ○△) and round again; each set keeps its place. A star and confetti mean the number was traced well, and a **ten frame** (two rows of five boxes) shows that many dots, so the child can count them: 3 shows three dots, 0 shows an empty frame. After a shape the frame counts its corners (a square 4, a triangle 3, the star's 5 points, and none for the circle). The message fades after a moment; the ten frame stays until the child taps anywhere, starts tracing again or moves to another number.

**Lines mode** (default) teaches the strokes:

- The stroke to trace now is highlighted. A pulsing dot marks where it starts (numbered when the number has more than one stroke, as 4 and 5 do) and an arrow shows which way to go.
- A stroke only counts when it's traced from its start in the right direction. Starting at the wrong end, or jumping into the middle, does nothing.
- A closed loop (the 0, and the 8) has no wrong end, so it starts wherever the finger first meets it, going the right way round (anticlockwise for the 0), and finishes after one lap. The start dot moves there.
- When a stroke is done, the next one lights up. Finishing the last stroke finishes the number.

**Blocks mode** shows a solid number to colour in: the same strokes as Lines mode, drawn thick, with a brush as wide as the number. One pass along the number colours it in, in any order or direction. The number is done when about 80% of it is coloured.

**Staying on the line matters.** Ink on the number is drawn in the theme's "on" colour, ink off it in the "miss" colour. The star is judged when the finger lifts. If the number is finished but less than 70% of the ink landed on it, there's no star: the app says "Stay on the line!" (or another nudge) and gives a fresh number. Scribbling over the whole screen never earns a star.

## Controls

| Control | What it does |
|---|---|
| ⚙ | Settings: what to trace (Numbers, Shapes) and the colour theme (Night, Paper, Chalk, Candy). A tap on a tile or a swatch applies it and closes Settings |
| **123** / **○△** | The next set (numbers, shapes, then numbers again) |
| ◀ ▶, or tap the number | Change number (wraps from 9 to 0) or shape (wraps from the star to the circle) |
| **− / +** | Make the number smaller or bigger (the drawing scales with it). Each size is a share of the screen's tighter side, measured on the digits themselves, so on a narrow phone a number uses most of the width |
| **Lines / Blocks** | Switch mode |
| **Clear** | Start the number again |

The theme, mode, size, set, each set's place and the star count are saved in the browser (localStorage key `numbertracer:v1`: `set` and `pos`, such as `{ "numbers": 7, "shapes": 2 }`) and come back next visit. Settings saved before the sets came in (`shapes`, `digit`, `shape`) are still read. If letter-tracer (same site) has saved settings, its stars are added here once (`lettersMerged` records it), and on a first visit its theme, mode and size are taken too; its own key is left as it is. Rotating a tablet or resizing the window keeps what's been drawn.

### Sets

Every set is one entry in `SETS`, in the order the **123** button steps through them and Settings shows their tiles: its name, what one item is called, its items in picker order, their paths, the box the set is fitted by, the mark on its button and tile, each item's spoken name, and (optionally) what the ten frame counts after a star. The engine reads the current set from there only, so a new set (letters next, animals later) is a new entry and its paths.

## Tuning

The constants at the top of the script (the same values as letter-tracer):

| Constant | Default | Meaning |
|---|---|---|
| `ACCURACY_MIN` | 0.70 | Share of the ink that must be on the letter for a star (a fat Blocks letter fills up to 60% of its box) |
| `BLOCK_WIDTH` | 16 | Blocks mode: the solid number's thickness in the 0-100 square, and the brush's width there |
| `BLOCK_REACH` | 0.6 | Blocks mode: how far the brush counts, as a share of `BLOCK_WIDTH` (a little over half, for wobble) |
| `STROKE_DONE` | 0.85 | Lines mode: share of a stroke to trace, in order, to finish it |
| `COVER_THRESHOLD` | 0.80 | Blocks mode: share of the letter to colour in |
| `BUCKETS_PER_LETTER` | 25 | Blocks mode: coverage buckets across the letter's size |
| `ORDER_SLACK` | 3 | Lines mode: how far ahead of the finger a point may still count (absorbs wobble) |
| `DETECT_RADIUS` | 25 | How close (CSS px) to the line counts as on it, at most |
| `DETECT_SHARE` | 0.09 | ...and at most this share of the letter's size, so small letters stay strict |
| `DETECT_MIN` | 12 | ...but never under this (CSS px) |

"Letter" in the code and this table means the number on screen: the engine's names are kept from letter-tracer so changes can be carried between the two.

## Number shapes and stroke order

Each number is an SVG path in a 0–100 square (`PATHS_DG`), drawn by hand. Each `M` starts a new stroke, and the strokes are traced in the order and direction they're written, so **the path data is the stroke order**. To change how a number is taught, reorder its sub-paths or reverse a stroke's points; `tests/digits.spec.mjs` pins each stroke's start point, so change its `STARTS` table and the table below with it.

**Style:** vertical print manuscript ("ball-and-stick"), the style letter-tracer's letters follow (its stroke order was checked against Handwriting Without Tears, Zaner-Bloser, Little Wandle and Neuhaus). For the numerals the stroke order follows the **Handwriting Without Tears** (Learning Without Tears) numeral chart. Every number starts at the top.

Source [HWT]: Jan Z. Olsen, *Letter Formation Charts*, Handwriting Without Tears, 2008, numeral page, reprinted with permission in a Dearborn Public Schools copy: <https://iblog.dearbornschools.org/philpor/wp-content/uploads/sites/12/2010/09/Letter-Formation-Charts.pdf>. Only the chart's text was read, not its arrow pictures, so a direction the text leaves out is marked below.

| Number | Strokes here | Source |
|---|---|---|
| 0 | One stroke: top centre, anticlockwise all the way round | [HWT]: starts at the top centre. The direction is not in HWT's text; anticlockwise is from [OT Toolbox](https://www.theottoolbox.com/how-to-teach-number-formation/) (every number starts at the top; zero goes anticlockwise) |
| 1 | One stroke: a straight line down from the top | [HWT]: "a big line down" (no flag) |
| 2 | One stroke: upper left, curve over the top, slant to the bottom left, then along the bottom | [HWT]: a big curve, stop in the corner, then along the bottom |
| 3 | One stroke: upper left, a curve to the middle, a second curve to the bottom | [HWT]: a little curve to the middle, another to the bottom corner |
| 4 | Two strokes: a little line down to the middle and across; then a big line down on the right | [HWT]: little line down to the middle, across, then a big line down (an open-top 4) |
| 5 | Two strokes: a little line down and round the belly; the flat hat on top last | [HWT]: little line down, curve around, little line on top last |
| 6 | One stroke: from the top, a big curve down the left, then curl up into the loop | [HWT]: goes down, then curls up |
| 7 | One stroke: across the top, then slant down | [HWT]: a little line across the top, then slide down |
| 8 | One stroke: top centre, an S down to the bottom, then back up to the start | [HWT]: starts at the top centre, begins with an S, then back up |
| 9 | One stroke: upper right, a small circle anticlockwise back to the start, then a big line down | [HWT]: a little curve, back up to the corner, then a big line down (circle direction not in the text) |

Second source [ZB]: Zaner-Bloser's *Manuscript Letter and Numeral Formations* table in its free practice package (<https://media.zaner-bloser.com/handwriting/pdfs/ZB_HW_Manuscript_Practice_Package.pdf>), read as text, 2026-12-17. Its stroke words agree with the strokes here for 1, 2, 3, 4 (open, two strokes), 5 (hat last), 6 (curve down, then up and round), 7 and 9 (circle back, then straight down). The text gives no start points, its 0 entry could not be extracted, and its 8 came out garbled, so the 0's direction, the 8, and where the 6 and 9 start rest on HWT and the OT Toolbox alone. No arrow picture from either scheme was read. Blocks mode draws the same paths thick, so it shows the open-top 4 that HWT uses, as Lines mode does.

## Shapes and stroke order

The shapes are paths in the same 0–100 square (`PATHS_SH`, listed in picker order by `SHAPES`), under the same rule: each `M` is one stroke, in the direction it is drawn. `tests/shapes.spec.mjs` pins each shape's start point (`SHAPE_STARTS`), so change it and the table below together. The top bar and the picker draw each shape from its own path, so what the child picks is what they trace.

**The scheme: every shape starts at the top and goes down the left side first (anticlockwise), in one stroke without lifting.** Why this one:

- It is the rule the numbers already teach. HWT starts every numeral at the top, and the 0 goes anticlockwise from the top centre; a circle traced the same way is the 0 and the letter O again, so nothing new has to be learned and nothing the child knows is contradicted.
- "Down the left first" gives one rule for all four shapes instead of four to remember, and it is the direction of the circle, the shape children learn first.
- One stroke each keeps the start dot and arrow simple: there is one place to start and one way to go. Lifting between sides (the square as two L shapes, say) is also taught, but it adds stroke numbers a 3- or 4-year-old has to follow.
- Each shape is a closed loop, so, like the 0 and 8 (N12), a lap may start wherever the finger first meets it, as long as it goes the same way round. Only the direction is enforced; the dot at the top is where to start, not the only place.

| Shape | Stroke here | Source / reason |
|---|---|---|
| circle | Top centre, anticlockwise all the way round | Same as the 0 (README table above) and HWT's O |
| square | Top left corner: down, across the bottom, up, across the top back to the start | An NHS children's therapy service's pre-writing guidance gives the cue "down, across, up, across" for a square (found in a 2026-12-21 web search among NHS pre-writing pages such as [Somerset NHS FT](https://www.somersetft.nhs.uk/children-and-young-peoples-therapy-service/pre-writing-activities/); the summary was read, not the page); starting top left is HWT's "start at the top" |
| triangle | Top point: slide down to the bottom left, across, back up to the top | No source found that names a start corner or order (a 2026-12-21 search of OT pre-writing pages found none); chosen to match the circle's top start and anticlockwise turn |
| star | Top point: down to the bottom left, up to the right arm, across to the left arm, down to the bottom right, back up to the top (a five-pointed star in one line) | The one-line star from its top point is the common way it is taught (a DIY.org drawing guide, [how to draw stars](https://www.diy.org/challenges/how-to-draw-stars), seen in the same search's summary: top, lower right, upper left, upper right, lower left, top); that order goes down to the right first, and this is its mirror, so that the star too goes down the left first like the other three |

Age: one NHS pre-writing guide (same search) puts the square at about 4½ and the triangle around 5, after the circle, so the shapes are in that order in the picker and the star (the hardest) last. No arrow picture from any scheme was read; the shapes join N5's hands-on check.

## Content-Security-Policy

`index.html` carries a CSP meta tag that allows only its one inline script, named by SHA-256 hash, and forbids inline event handlers (buttons are wired with `addEventListener` in `init`). Any edit to the script changes the hash, and the browser then blocks the whole script. After editing the script, update the hash:

```powershell
node tools/csp-hash.mjs --fix
```

Without `--fix` it only checks and exits 1 on a mismatch (a test does the same).

## Tests

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

```powershell
npm test
```

## Deploy

The repo is `gizmo2222/number-tracer`. `.github/workflows/test.yml` runs `npm test` on every push and pull request; it deploys nothing, so the repo holds no deploy secret.

`tools/deploy.ps1` uploads `index.html` to `metacrystal.com/number-tracer.html` over SFTP with the SSH login already set up for the metacrystal.com site (the `metacrystal-dh` host in `$HOME\.ssh\config`). It deploys only a clean `main` that matches `origin/main`, pins the server's host keys from `.github/known_hosts`, and then checks that the live page matches `index.html`. Push `main`, wait for the Test run to pass, then:

```powershell
powershell -ExecutionPolicy Bypass -File tools\deploy.ps1
```

`-WhatIf` runs the checks and shows the upload without doing it.

## Licence

MIT: see [LICENSE](LICENSE).
