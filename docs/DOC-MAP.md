# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the item on screen (a letter, number or shape)
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-599 | All CSS: layout, bars, word mode display, B11 note, overlays (picker with word row, Settings tiles), ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 607-681 | Top bar (⚙ Settings, the set button, ◀ item ▶), B11's one-time note, two stacked canvases, bottom bar, picker (with the word row) / celebration (with `#count-frame`) / Settings overlays |
| config | index.html | `DIGITS` | 685-702 | Tuning constants (`ALPHABET`, `DIGITS`, thresholds, radii, messages, storage keys, `SHAPES_VERSION`) |
| letters | index.html | `PATHS_UC` | 708-735 | Capital letter paths, 0-100 space; each `M` is one stroke, in school writing order (B11) |
| letters | index.html | `UC_BOX` | 737-737 | The capitals' common box, the upper set's `box` |
| letters | index.html | `PATHS_LC` | 740-767 | Small letter paths, same rules; x-height about y 28-82, ascenders y 5, descenders y 97 |
| letters | index.html | `LC_BOX` | 769-769 | The small letters' common box, the lower set's `box` |
| numbers | index.html | `PATHS_DG` | 775-786 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 789-789 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| shapes | index.html | `PATHS_SH` | 796-801 | Shape paths (circle, square, triangle, star), 0-100 space; one closed stroke each, from the top, anticlockwise |
| shapes | index.html | `SHAPES` | 804-809 | The shapes in picker order: name, spoken label, and what the ten frame counts (corners, points) |
| shapes | index.html | `SHAPE_BOX` | 811-811 | The shapes' common bounding box, the shapes set's `box` |
| animals | index.html | `PATHS_AN` | 819-828 | Animal outlines, 0-100 space; each `M` is one stroke: outline first, then face and markings |
| animals | index.html | `ANIMALS` | 830-839 | The animals in picker order: name and spoken label |
| animals | index.html | `AN_BOX` | 842-842 | The animals' common bounding box, the animals set's `box` |
| animals | index.html | `animalMark` | 844-844 | An animal's outline (its first stroke) as an icon, for the set button and tile |
| sets | index.html | `SETS` | 855-888 | The set registry: one entry per set (capitals, small letters, numbers, shapes, animals), in button and tile order: label, noun, items, paths, box, mark, color, item names, optional ten-frame `count`, `words` (word mode) |
| sets | index.html | `SET_IDS` | 889-889 | The sets' keys in `SETS` order |
| sets | index.html | `SET_ALIASES` | 891-891 | Other names `?set=` takes (`letters`, `capitals`, `small`, `digits`) |
| themes | index.html | `THEMES` | 894-935 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 941-951 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 953-957 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 959-982 | Builds the theme swatches in Settings; a tap applies and closes |
| settings | index.html | `buildSetOptions` | 985-1008 | Settings' "What to trace": one tile per set (mark over name, `aria-pressed`); a tap switches set and closes |
| settings | index.html | `openSettings` | 1010-1014 | Opens Settings (tiles, then swatches) with focus on the current set's tile; `closeSettings` |
| controls | index.html | `openOverlay` | 1019-1025 | Opens an overlay (picker, Settings) and moves focus in; `trapTab` keeps Tab inside; `closeOverlay` puts focus back; Escape closes both |
| state | index.html | `currentSet` | 1046-1085 | Global state: the set (`currentSet`), each set's place (`setPos`), `lettersMerged`, `placesMerged`, `shapesSeen` (B11 note), mode, size, stars, strokes, block buckets, ink log |
| state | index.html | `word` | 1053-1056 | Word mode state: the saved word, the place in it, on / off, the move-on timer |
| prefs | index.html | `loadPrefs` | 1098-1121 | Reads and validates saved settings: `set` and `pos`, or the keys of before N22 (`shapes`, `digit`, `shape`); then `mergeLetterTracer` until it has run |
| prefs | index.html | `mergeLetterTracer` | 1134-1149 | Adds `lettertracer:v1`'s stars once (records `lettersMerged`); on a first visit takes its look too; looks again next visit if it has no key |
| prefs | index.html | `mergeLetterPlaces` | 1154-1163 | letter-tracer's places, once: its letter in both letter sets, its word, its B11 revision; on a first visit its set and number too |
| prefs | index.html | `readSetParam` | 1168-1181 | `?set=` (or an alias) opens that set over the saved one and leaves word mode; a bad value is ignored; the parameter is then taken off the address |
| prefs | index.html | `readWord` | 1124-1129 | A saved word, its place and (optionally) whether word mode was on, each only if valid |
| prefs | index.html | `own` | 1089-1089 | Own-key test: storage is shared with the whole origin |
| prefs | index.html | `readLook` | 1092-1096 | Theme, mode and size from saved settings, each only if valid (ours, or letter-tracer's on a first visit) |
| prefs | index.html | `savePrefs` | 1183-1193 | Saves settings (`set`, `pos`, `lettersMerged` and the look); ignores storage errors |
| setup | index.html | `guideCanvas` | 1196-1200 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 1203-1253 | Start-up: prefs, `?set=`, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `dismissShapesNote` | 1256-1261 | B11's one-time stroke-order note: OK saves `strokeNote`, hides it, resizes the canvas |
| setup | index.html | `pickRandom` | 1270-1272 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 1279-1309 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 1312-1329 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 1337-1339 | The item on screen, a key of its set's paths ('0'-'9', 'circle') |
| geometry | index.html | `curSet` | 1333-1333 | The current set's entry in `SETS`; `itemIndex` is its place |
| geometry | index.html | `shapeIcon` | 1342-1352 | A small SVG drawn from a path, for the top bar, picker, set button and Settings tiles |
| geometry | index.html | `itemNoun` | 1359-1361 | The set's noun ('number', 'shape'), for labels |
| geometry | index.html | `aNoun` | 1363-1363 | The noun with its article ('a shape', 'an animal'), for the picker's title and label |
| geometry | index.html | `letterBox` | 1366-1368 | The set's `box`, fitted to the canvas |
| geometry | index.html | `hitRadius` | 1371-1374 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 1379-1384 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 1386-1389 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 1391-1394 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 1399-1424 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 1428-1451 | The item at the top (text, or drawn for a set with icons) and its label |
| render | index.html | `resetCoverage` | 1453-1458 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 1460-1469 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 1471-1474 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 1477-1506 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 1508-1541 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1546-1570 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1653-1712 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1573-1603 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1600-1602 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1605-1613 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1616-1618 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1620-1633 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1636-1640 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1642-1644 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1714-1742 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1649-1651 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1745-1755 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1757-1760 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1763-1766 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1770-1773 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1783-1790 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1792-1796 | Continues the stroke |
| input | index.html | `endDraw` | 1800-1805 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1807-1837 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1840-1858 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1861-1868 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1873-1885 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1892-1903 | Star, confetti, a message and the ten frame if the set has a `count`; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 1906-1908 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 1911-1915 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 1919-1930 | Counting: fills the ten frame with as many dots as the number, or a shape's corners |
| feedback | index.html | `tryAgain` | 1933-1940 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1942-1947 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1949-1972 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1977-1993 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1996-2001 | Lines / Blocks |
| controls | index.html | `chooseSet` | 2007-2013 | Switches to a set where it was left (Settings tiles, the set button) |
| controls | index.html | `nextSetId` | 2016-2018 | The set after the current one in `SETS` order, round again |
| controls | index.html | `cycleSet` | 2021-2021 | The set button: `chooseSet(nextSetId())` |
| controls | index.html | `prevLetter` | 2024-2030 | Previous / next item, wrapping round the current set |
| controls | index.html | `adjustSize` | 2039-2044 | Number size step |
| controls | index.html | `pickLetter` | 2046-2052 | Choose an item from the picker (the current set's place) |
| controls | index.html | `buildLetterGrid` | 2057-2074 | Builds the picker's buttons for the current set, the current one marked |
| controls | index.html | `openGrid` | 2076-2082 | Opens the picker, titled with the set's noun |
| word | index.html | `applyWordLetter` | 2088-2092 | The current letter of the word picks its set by case (upper / lower) and its place |
| word | index.html | `stepWord` | 2095-2101 | Moves along the word, wrapping (◀ ▶ and after a star) |
| word | index.html | `traceWord` | 2104-2113 | "Trace it": strips to A-Z / a-z, starts at letter 1; empty turns word mode off |
