# Tracer

A tracing app for young children: capital letters, small letters, the digits 0 to 9, shapes (circle, square, triangle, star) and animals (fish, cat, dog, pig, rabbit, duck, owl, turtle), with a trace-your-own-word mode on the letters. One HTML file, no build step, no server code. Works with a finger on a phone or tablet, or with a mouse.

Tracer is letter-tracer and number-tracer merged into one app (N22, [docs/MERGE.md](docs/MERGE.md)): this repo was number-tracer, and [letter-tracer](../letter-tracer)'s letters, word mode and stroke order were brought into its engine.

Live at **[metacrystal.com/tracer.html](https://metacrystal.com/tracer.html)**. A new visitor starts on capitals; `?set=upper`, `lower`, `numbers`, `shapes` or `animals` opens a set (also `letters`, `capitals`, `small` and `digits`), wins over the saved one and leaves word mode, and a bad value is ignored. The old pages, `number-tracer.html` and `letter-tracer.html`, are small redirects (`redirects/`) to `tracer.html?set=numbers` and `?set=upper`; a `?set=` of their own is kept, and with script off they refresh to the same place and show a plain link.

Everything here is free. No ads, nothing to buy, no account, and nothing you do is sent anywhere: settings are kept in the browser's localStorage on the device, and the page's Content-Security-Policy blocks every connection. The picker says so in one line.

## How it plays

Pick a letter, number, shape or animal (tap the big one at the top, or use ◀ ▶), then trace it. What to trace is chosen in **⚙ Settings** (a big tile per set, above the colour themes: ABC Capitals, abc Small letters, 123 Numbers, Shapes, Animals), or with the set button at the top, which steps to the next set in that order and round again; each set keeps its place. Letters and animals have no ten frame: a star and confetti only. A star and confetti mean the number was traced well, and a **ten frame** (two rows of five boxes) shows that many dots, so the child can count them: 3 shows three dots, 0 shows an empty frame. After a shape the frame counts its corners (a square 4, a triangle 3, the star's 5 points, and none for the circle). The message fades after a moment; the ten frame stays until the child taps anywhere, starts tracing again or moves to another number.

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
| ⚙ | Settings: what to trace (Capitals, Small letters, Numbers, Shapes, Animals: five tiles in one row, narrower on a phone held upright) and the colour theme (Night, Paper, Chalk, Candy). A tap on a tile or a swatch applies it and closes Settings |
| **ABC** / **abc** / **123** / **○△** / fish and cat | The next set (capitals, small letters, numbers, shapes, animals, then capitals again) |
| ◀ ▶, or tap the item | Change letter (wraps from Z to A), number (from 9 to 0), shape (from the star to the circle) or animal (from the turtle to the fish) |
| **Trace it** (in the picker of a letter set) | Type your child's name or a word (letters only, up to 12) and they trace it letter by letter, capitals and small letters as typed: each letter puts its own set on screen. ◀ ▶ move within the word, a star moves on to the next letter, and the last one says "You wrote ...!". Picking a single letter, or another set (set button or Settings), leaves the word but keeps it; an empty box forgets it |
| **− / +** | Make the number smaller or bigger (the drawing scales with it). Each size is a share of the screen's tighter side, measured on the digits themselves, so on a narrow phone a number uses most of the width |
| **Lines / Blocks** | Switch mode |
| **Clear** | Start the number again |

The theme, mode, size, set, each set's place, the word and the star count are saved in the browser (localStorage key `numbertracer:v1`, kept from before the rename: `set` and `pos`, such as `{ "upper": 4, "lower": 4, "numbers": 7, "shapes": 2, "animals": 0 }`, and `word`, `wordPos`, `wordOn`) and come back next visit. Settings saved before the sets came in (`shapes`, `digit`, `shape`) are still read. If letter-tracer (same site) has saved settings, they are read once and its own key is left as it is: its stars are added here (`lettersMerged`), and its places land in their sets (`placesMerged`): its one letter in both letter sets, and its word. On a first visit here its theme, mode, size, set (capitals, small letters or numbers), number and word mode are taken too. Rotating a tablet or resizing the window keeps what's been drawn.

### Sets

Every set is one entry in `SETS`, in the order the **123** button steps through them and Settings shows their tiles: its name, what one item is called, its items in picker order, their paths, the box the set is fitted by, the mark on its button and tile, each item's spoken name, and (optionally) what the ten frame counts after a star. The engine reads the current set from there only, so a new set is a new entry and its paths. `words: true` offers word mode in a set's picker (the two letter sets).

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
| `OFF_INK_WIDTH` | 0.45 | Ink off the letter is this share of the full width, so it differs by more than colour |
| `HANDOVER_MOVE` | 12 | A stroke that has moved less (CSS px) when a second touch lands hands over to it; the touch that moves first draws (a resting palm) |
| `PALM_RADIUS` | 30 | A contact wider than this (CSS px, where the device reports it) is a palm and is ignored |
| `WORD_MIN_PX` | 18 | Word mode: the smallest the word at the top is drawn (CSS px); a longer word shows the letters round the current one |

"Letter" in the code and this table means the number on screen: the engine's names are kept from letter-tracer (archived since N22).

## Letter shapes and stroke order

Each letter is an SVG path in a 0–100 square (`PATHS_UC` for capitals, `PATHS_LC` for small letters), drawn by hand and brought across from letter-tracer unchanged. Each `M` starts a new stroke, and the strokes are traced in the order and direction they're written, so **the path data is the stroke order**. Small letters keep their place on the writing lines: the x-height sits about y 28–82, ascenders reach y 5 and descenders y 97, and the set is fitted by its common box (`LC_BOX`), so an a is shorter than a b. `tests/letters.spec.mjs` pins every letter's stroke start points (`LETTER_STARTS`), so a change to a letter's strokes changes that table and this section together.

**Style:** vertical print manuscript ("ball-and-stick"). The order is the one every school scheme read agrees on (Little Wandle, Handwriting Without Tears, Zaner-Bloser, Neuhaus): start at the top, straight strokes go down, the round part comes before the stick, dots last.

**Changed 6 Dec 2026 (letter-tracer's B11):** 13 letters were changed to that order: E F I M N T Y start with the stem or from the top (no stroke goes up an arm), d and q draw the round part before the stick, i and j put the dot last, and u ends with a down stroke. G is unchanged: schemes differ on its bar. letter-tracer's visitors with settings saved before then (its `shapes` revision below `SHAPES_VERSION`) see a one-time note above the canvas, dated, until they press OK (`strokeNote` in the saved settings here); new visitors never see it. The per-letter evidence, scheme by scheme, is in [docs/research/letter-stroke-order.md](docs/research/letter-stroke-order.md) (letter-tracer's check C1).

| Letters | Strokes here |
|---|---|
| E F | Stem down first, then the bars from the stem, top to bottom |
| I | Stem down, then the top bar, then the bottom bar |
| M N | Stem down, then from the top again: M down to the middle and up and down the right side; N the slant down and up the right side |
| T | Stem down, then the bar across the top |
| Y | Left arm down to the middle, then the right arm down and on down the stem |
| d q | The round part (from the upper right, anticlockwise) before the stick down |
| i j | The stick down, then the dot last |
| u | Down, round and up the right side, then down the right side again |
| y | Left arm down, then the right arm down through the middle and the tail |
| C G O Q S, a c g o s | From the top (the upper right, or the top centre for O and o), round anticlockwise first; Q's tail after its O |
| e | Across the middle bar first, then up and round anticlockwise |

The other letters start at the top and draw the stem (or A's left slant) before the strokes that join it; each one's start points are in `LETTER_STARTS`.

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

## Animals and strokes

The animals (N23) are outlines drawn by hand for this app in the same 0–100 square (`PATHS_AN`, listed in picker order by `ANIMALS`): no source or handwriting scheme is behind them. Each `M` is one stroke. The outline comes first, then the face and markings, so the child sees the animal take shape before the small dots. Heads face the front; the fish, duck and turtle are seen from the side. `tests/animals.spec.mjs` pins each stroke's start point (`ANIMAL_STARTS`), so change it and the table below together. Blocks mode draws the paths 16 units thick, so features are kept about 20 units apart; look at both modes after a change.

| Animal | Strokes | In order |
|---|---|---|
| fish | 2 | Body and tail, from the nose; the eye |
| cat | 4 | Head and ears, from the top of the head; left eye, right eye, nose |
| dog | 4 | Head and hanging ears, from the top; left eye, right eye, nose |
| pig | 4 | Head and ears, from the top; the snout; left eye, right eye |
| rabbit | 4 | Head and long ears, from between the ears; left eye, right eye, nose |
| duck | 3 | Head, bill, body and tail, from the top of the head; the eye; the wing |
| owl | 4 | Head, ear tufts and body, from the top; left eye ring, right eye ring, beak |
| turtle | 3 | Shell and legs, from the top of the shell; the head; the mark on the shell |

The outline is one long stroke, longer than any letter's, and the eyes are very short ones; how a young child manages both is part of N5's hands-on check.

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

The repo is `gizmo2222/tracer` (renamed from `gizmo2222/number-tracer` on 2026-12-22; GitHub redirects the old name). `.github/workflows/test.yml` runs `npm test` on every push and pull request; it deploys nothing, so the repo holds no deploy secret.

`tools/deploy.ps1` uploads `index.html` to `metacrystal.com/tracer.html`, and the two redirects in `redirects/` to `number-tracer.html` and `letter-tracer.html` beside it, over SFTP with the SSH login already set up for the metacrystal.com site (the `metacrystal-dh` host in `$HOME\.ssh\config`). It deploys only a clean `main` that matches `origin/main`, pins the server's host keys from `.github/known_hosts`, and then checks that each live page matches its file. Push `main`, wait for the Test run to pass, then:

```powershell
powershell -ExecutionPolicy Bypass -File tools\deploy.ps1
```

`-WhatIf` runs the checks and shows the upload without doing it.

## Licence

MIT: see [LICENSE](LICENSE).
