# Tracer

A tracing app for young children: capital and small letters (with word mode), the digits 0 to 9,
shapes (circle, square, triangle, star; N9) and animals (eight outlines; N23), with a finger on a phone or tablet, or a mouse. It is Tracer,
letter-tracer and number-tracer merged into one app (N22, done 2026-12-22, `docs/MERGE.md`): the `SETS`
registry and Settings, letter-tracer's letters, B11 note and word mode, the rename and redirects; then
letter-tracer was archived and its open rows moved into N5.
One file, `index.html`: CSS, markup and one classic `<script>`. No build step, no dependencies, no server code.
How it plays, the tuning constants and the source for each digit's strokes are in `README.md`.

It began on a copy of letter-tracer's engine (stroke detection, Lines and Blocks modes, scoring, themes,
CSP); step 2 of N22 brought its letters and word mode back in. letter-tracer (`F:\dev\letter-tracer`,
`gizmo2222/letter-tracer`) is archived: a read-only source for history, with its deploy workflow disabled.
Never edit, commit in, push to or deploy that repo; its open work lives here now. The engine's names are kept
(`renderLetter`, `getLetter`, `letterTransform`, `.letter-pick-btn`): "letter" in the code means the item
on screen. Live at metacrystal.com/tracer.html; the old
pages `number-tracer.html` and `letter-tracer.html` are the redirects in `redirects/` (to `?set=numbers` and
`?set=upper`). The storage key stays `numbertracer:v1`.

## Run

Open `index.html` in a browser, or serve the folder:

```powershell
npx serve -l 5502 .
```

Then browse to http://localhost:5502. Check touch input with the browser's device emulation.

## Test

Playwright loads `index.html` from disk and drives it with mouse and synthetic touch events
(`tests/*.spec.mjs`; shared helpers in `tests/helpers.mjs`, and new specs import `test` from
`tests/fixtures.mjs`). `tests/digits.spec.mjs` traces each digit to a star in both modes and checks the
counting ten frame. The first time, install the dependencies and the browser:

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

Then run the suite (`npm run test:quiet` prints less):

```powershell
npm test
```

Coverage of the script:

```powershell
npm run coverage
```

The tools (mutation check, balance run, screenshots) are in `tools/README.md`.

Rules the tests hold you to: the README's tuning table is pinned to the constants (change both); each
digit's stroke start points are pinned in `tests/digits.spec.mjs` (`STARTS`), so a change to `PATHS_DG`
changes that table and the README's sources table together, and likewise `PATHS_SH` with
`SHAPE_STARTS` in `tests/shapes.spec.mjs` and the README's shapes table, `PATHS_AN` with `ANIMAL_STARTS` in
`tests/animals.spec.mjs` and the README's animals table, and `PATHS_UC` / `PATHS_LC` with
`LETTER_STARTS` in `tests/letters.spec.mjs` and the README's letters section; a line a mutant targets keeps its `find` text in
step (`tests/tools.spec.mjs` fails otherwise); the CSP meta in `index.html` names the script's SHA-256, so
after any edit to the script run `node tools/csp-hash.mjs --fix` (a test fails otherwise; for a redirect page,
add `--file redirects/<page>.html`). Specs written for numbers open it with `loadApp`, which adds
`?set=numbers` unless the prefs it seeds pick a set; `tests/tracer.spec.mjs` covers `?set=` and the redirects.

For look and feel, still check by hand in the browser: both modes, a resize, and a reload (settings are kept
in localStorage under `numbertracer:v1`).

## Deploy

Remote `gizmo2222/tracer` (renamed from `gizmo2222/number-tracer` on 2026-12-22; GitHub redirects the old name). `.github/workflows/test.yml` runs `npm test` on every push; it deploys nothing
and the repo holds no deploy secret. `tools/deploy.ps1` uploads `index.html` to
`metacrystal.com/tracer.html`, and the two redirects beside it under their old names, with the site's SSH login (`metacrystal-dh`), only from a clean `main` that
matches `origin/main`, then checks each live page. A deploy needs Nick's OK, and so does a push to `main`. The
metacrystal.com Projects and Steven pages link to it (repo `F:\dev\metacrystal-site`).

## How the code fits together

- Sets are data (N22, design in `docs/MERGE.md`): `SETS` has one entry per set (now `upper`, `lower`,
  `numbers`, `shapes` and `animals`), each with its items, paths, box, noun, mark, item names, optional ten-frame
  `count` and `words` (word mode in the picker; `traceWord`, `stepWord`, `applyWordLetter`).
  `currentSet` (a new visitor's is `upper`; `readSetParam` takes `?set=`, `SET_ALIASES`) and `setPos` (each
  set's place) pick the item; `getLetter`, `getPathStr`, `letterBox`,
  `itemNoun`, the picker, ◀ ▶ and `celebrate` read the set through `curSet()` with no per-set case. Settings
  (`openSettings`) shows a tile per set above the theme swatches; the set button cycles (`cycleSet`).
- Numbers live in a 0-100 square (`PATHS_DG`), shapes in the same square (`PATHS_SH`, picker order in
  `SHAPES`), animals too (`PATHS_AN`, `ANIMALS`); `letterTransform` fits the set's box (`DIGIT_BOX`, `SHAPE_BOX`, `AN_BOX`), not the whole square, to the
  canvas. Each `M` sub-path is one stroke, in writing order and
  direction (Handwriting Without Tears numerals), so the path data is the stroke order.
- Prefs (`loadPrefs`) read `set`, `pos` and the word, the keys of before N22 (`shapes`, `digit`, `shape`),
  and read `lettertracer:v1` once: its stars (`lettersMerged`) and its places (`mergeLetterPlaces`,
  `placesMerged`). Its B11 revision decides the one-time stroke-order note (`strokeNote` here).
- Two stacked canvases: `guide-canvas` (the number, guide, start dot) and `draw-canvas` (the child's ink).
- The child's ink is logged in the 0-100 square (`inkLog`) so resizes, rotation, size and theme changes
  redraw it with `replayInk` instead of losing it.
- The finger's reach, `hitRadius()`, is a share of the number's size (`DETECT_SHARE`, between `DETECT_MIN`
  and `DETECT_RADIUS` CSS px).
- Lines mode: `buildStrokes` samples points along each stroke; `markCoverageLine` advances the current
  stroke only when traced from its start, in order and heading the stroke's way. Blocks mode:
  `buildPixelMap` draws the number in the system font and splits it into `BUCKETS_PER_LETTER` buckets
  across; `markCoverageBlock` marks the ones the brush touches.
- `paintSegment` is the hub: it draws one segment, counts ink on / off, marks coverage and updates the
  progress bar. The star is judged when the finger lifts (`endDraw`): complete with accuracy at least
  `ACCURACY_MIN` calls `celebrate`, which also shows the ten frame (`showCount`; the message fades after 1.8 s, the frame
  stays until a tap or a new trace, `dismissCount`); complete but below it
  calls `tryAgain`.
- Touch input follows one finger by identifier. Overlays (picker, Settings) are dialogs that take focus and
  close on Escape.

## Areas

Line ranges for every key symbol are in [docs/DOC-MAP.md](docs/DOC-MAP.md). Check them after editing with
`& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | What | Doc-map rows |
|---|---|---|
| styles, markup | CSS and the HTML skeleton | `style`, `body` |
| config, numbers, sets, themes | Constants, number paths, the set registry, colour themes | `DIGITS`, `PATHS_DG`, `SETS`, `THEMES`, `applyTheme` |
| state, prefs, setup | Globals, localStorage, start-up and resize | `currentSet`, `loadPrefs`, `init`, `resize` |
| geometry, render | 0-100 square to canvas, redraws | `letterTransform`, `renderLetter`, `replayInk` |
| lines mode | Stroke order and direction | `buildStrokes`, `drawLineGuide`, `markCoverageLine` |
| blocks mode | Colour-in coverage | `buildPixelMap`, `markCoverageBlock` |
| scoring, input | Pointer handling, completion, accuracy | `paintSegment`, `getCoverage`, `accuracy` |
| feedback, controls | Messages, counting, confetti, buttons, picker, Settings | `celebrate`, `showCount`, `tryAgain`, `pickLetter`, `openSettings` |

## Ledger

`docs/BACKLOG.md` holds the open work (deploy, the live phone and tablet check, shapes, and what was
deferred). Read it first and update it last.
