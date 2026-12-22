# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the number on screen
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-524 | All CSS: layout, bars, overlays, ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 526-588 | Top bar (⚙ Settings, the set button, ◀ number ▶), two stacked canvases, bottom bar, picker / celebration (with `#count-frame`) / Settings overlays |
| config | index.html | `DIGITS` | 592-604 | Tuning constants (thresholds, radii, messages, storage key) |
| numbers | index.html | `PATHS_DG` | 614-625 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 628-628 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| shapes | index.html | `PATHS_SH` | 635-640 | Shape paths (circle, square, triangle, star), 0-100 space; one closed stroke each, from the top, anticlockwise |
| shapes | index.html | `SHAPES` | 643-648 | The shapes in picker order: name, spoken label, and what the ten frame counts (corners, points) |
| shapes | index.html | `SHAPE_BOX` | 650-650 | The shapes' common bounding box, the shapes set's `box` |
| sets | index.html | `SETS` | 660-675 | The set registry: one entry per set (numbers, shapes), in button and tile order: label, noun, items, paths, box, mark, color, item names, optional ten-frame `count` |
| sets | index.html | `SET_IDS` | 676-676 | The sets' keys in `SETS` order |
| themes | index.html | `THEMES` | 679-720 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 726-736 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 738-742 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 744-767 | Builds the theme swatches in Settings; a tap applies and closes |
| settings | index.html | `buildSetOptions` | 770-793 | Settings' "What to trace": one tile per set (mark over name, `aria-pressed`); a tap switches set and closes |
| settings | index.html | `openSettings` | 795-799 | Opens Settings (tiles, then swatches) with focus on the current set's tile; `closeSettings` |
| controls | index.html | `openOverlay` | 804-810 | Opens an overlay (picker, Settings) and moves focus in; `trapTab` keeps Tab inside; `closeOverlay` puts focus back; Escape closes both |
| state | index.html | `currentSet` | 831-862 | Global state: the set (`currentSet`), each set's place (`setPos`), `lettersMerged`, mode, size, stars, strokes, block buckets, ink log |
| prefs | index.html | `loadPrefs` | 875-894 | Reads and validates saved settings: `set` and `pos`, or the keys of before N22 (`shapes`, `digit`, `shape`); then `mergeLetterTracer` until it has run |
| prefs | index.html | `mergeLetterTracer` | 899-908 | Adds `lettertracer:v1`'s stars once (records `lettersMerged`); on a first visit takes its look too; looks again next visit if it has no key |
| prefs | index.html | `own` | 866-866 | Own-key test: storage is shared with the whole origin |
| prefs | index.html | `readLook` | 869-873 | Theme, mode and size from saved settings, each only if valid (ours, or letter-tracer's on a first visit) |
| prefs | index.html | `savePrefs` | 910-919 | Saves settings (`set`, `pos`, `lettersMerged` and the look); ignores storage errors |
| setup | index.html | `guideCanvas` | 922-926 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 929-973 | Start-up: prefs, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `pickRandom` | 981-983 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 990-1020 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 1023-1040 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 1048-1050 | The item on screen, a key of its set's paths ('0'-'9', 'circle') |
| geometry | index.html | `curSet` | 1044-1044 | The current set's entry in `SETS`; `itemIndex` is its place |
| geometry | index.html | `shapeIcon` | 1053-1063 | A small SVG drawn from a path, for the top bar, picker, set button and Settings tiles |
| geometry | index.html | `itemNoun` | 1070-1072 | The set's noun ('number', 'shape'), for labels |
| geometry | index.html | `letterBox` | 1075-1077 | The set's `box`, fitted to the canvas |
| geometry | index.html | `hitRadius` | 1080-1083 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 1088-1093 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 1095-1098 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 1100-1103 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 1108-1132 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 1135-1142 | The item at the top (text, or drawn for a set with icons) and its label |
| render | index.html | `resetCoverage` | 1144-1149 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 1151-1160 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 1162-1165 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 1168-1197 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 1199-1232 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1237-1261 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1344-1403 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1264-1294 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1291-1293 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1296-1304 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1307-1309 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1311-1324 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1327-1331 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1333-1335 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1405-1433 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1340-1342 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1436-1446 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1448-1451 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1454-1457 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1461-1464 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1474-1481 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1483-1487 | Continues the stroke |
| input | index.html | `endDraw` | 1491-1496 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1498-1528 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1531-1549 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1552-1559 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1564-1576 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1583-1593 | Star, confetti, a message and the ten frame if the set has a `count`; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 1595-1597 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 1600-1604 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 1608-1619 | Counting: fills the ten frame with as many dots as the number, or a shape's corners |
| feedback | index.html | `tryAgain` | 1622-1629 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1631-1636 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1638-1661 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1666-1682 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1685-1690 | Lines / Blocks |
| controls | index.html | `chooseSet` | 1695-1700 | Switches to a set where it was left (Settings tiles, the set button) |
| controls | index.html | `nextSetId` | 1703-1705 | The set after the current one in `SETS` order, round again |
| controls | index.html | `cycleSet` | 1708-1708 | The set button: `chooseSet(nextSetId())` |
| controls | index.html | `prevLetter` | 1711-1716 | Previous / next item, wrapping round the current set |
| controls | index.html | `adjustSize` | 1724-1729 | Number size step |
| controls | index.html | `pickLetter` | 1731-1737 | Choose an item from the picker (the current set's place) |
| controls | index.html | `buildLetterGrid` | 1741-1757 | Builds the picker's buttons for the current set, the current one marked |
| controls | index.html | `openGrid` | 1759-1763 | Opens the picker, titled with the set's noun |
