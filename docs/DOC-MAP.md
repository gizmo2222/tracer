# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the item on screen (a letter, number or shape)
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-599 | All CSS: layout, bars, word mode display, B11 note, overlays (picker with word row, Settings tiles), ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 631-705 | Top bar (⚙ Settings, the set button, ◀ item ▶), B11's one-time note, two stacked canvases, bottom bar, picker (with the word row) / celebration (with `#count-frame`) / Settings overlays |
| config | index.html | `DIGITS` | 709-726 | Tuning constants (`ALPHABET`, `DIGITS`, thresholds, radii, messages, storage keys, `SHAPES_VERSION`) |
| letters | index.html | `PATHS_UC` | 736-763 | Capital letter paths, 0-100 space; each `M` is one stroke, in school writing order (B11) |
| letters | index.html | `UC_BOX` | 765-765 | The capitals' common box, the upper set's `box` |
| letters | index.html | `PATHS_LC` | 768-795 | Small letter paths, same rules; x-height about y 28-82, ascenders y 5, descenders y 97 |
| letters | index.html | `LC_BOX` | 797-797 | The small letters' common box, the lower set's `box` |
| numbers | index.html | `PATHS_DG` | 803-814 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 817-817 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| shapes | index.html | `PATHS_SH` | 824-829 | Shape paths (circle, square, triangle, star), 0-100 space; one closed stroke each, from the top, anticlockwise |
| shapes | index.html | `SHAPES` | 832-837 | The shapes in picker order: name, spoken label, and what the ten frame counts (corners, points) |
| shapes | index.html | `SHAPE_BOX` | 839-839 | The shapes' common bounding box, the shapes set's `box` |
| animals | index.html | `PATHS_AN` | 847-856 | Animal outlines, 0-100 space; each `M` is one stroke: outline first, then face and markings |
| animals | index.html | `ANIMALS` | 858-867 | The animals in picker order: name and spoken label |
| animals | index.html | `AN_BOX` | 870-870 | The animals' common bounding box, the animals set's `box` |
| animals | index.html | `animalMark` | 872-872 | An animal's outline (its first stroke) as an icon, for the set button and tile |
| sets | index.html | `SETS` | 883-916 | The set registry: one entry per set (capitals, small letters, numbers, shapes, animals), in button and tile order: label, noun, items, paths, box, mark, color, item names, optional ten-frame `count`, `words` (word mode) |
| sets | index.html | `SET_IDS` | 917-917 | The sets' keys in `SETS` order |
| sets | index.html | `SET_ALIASES` | 919-919 | Other names `?set=` takes (`letters`, `capitals`, `small`, `digits`) |
| themes | index.html | `THEMES` | 922-967 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 973-983 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 985-989 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 991-1014 | Builds the theme swatches in Settings; a tap applies and closes |
| settings | index.html | `buildSetOptions` | 1017-1040 | Settings' "What to trace": one tile per set (mark over name, `aria-pressed`); a tap switches set and closes |
| settings | index.html | `openSettings` | 1042-1046 | Opens Settings (tiles, then swatches) with focus on the current set's tile; `closeSettings` |
| controls | index.html | `openOverlay` | 1051-1057 | Opens an overlay (picker, Settings) and moves focus in; `trapTab` keeps Tab inside; `closeOverlay` puts focus back; Escape closes both |
| state | index.html | `currentSet` | 1078-1117 | Global state: the set (`currentSet`), each set's place (`setPos`), `lettersMerged`, `placesMerged`, `shapesSeen` (B11 note), mode, size, stars, strokes, block buckets, ink log |
| state | index.html | `word` | 1085-1088 | Word mode state: the saved word, the place in it, on / off, the move-on timer |
| prefs | index.html | `loadPrefs` | 1132-1155 | Reads and validates saved settings: `set` and `pos`, or the keys of before N22 (`shapes`, `digit`, `shape`); then `mergeLetterTracer` until it has run |
| prefs | index.html | `mergeLetterTracer` | 1168-1183 | Adds `lettertracer:v1`'s stars once (records `lettersMerged`); on a first visit takes its look too; looks again next visit if it has no key |
| prefs | index.html | `mergeLetterPlaces` | 1188-1197 | letter-tracer's places, once: its letter in both letter sets, its word, its B11 revision; on a first visit its set and number too |
| prefs | index.html | `readSetParam` | 1202-1215 | `?set=` (or an alias) opens that set over the saved one and leaves word mode; a bad value is ignored; the parameter is then taken off the address |
| prefs | index.html | `readWord` | 1158-1163 | A saved word, its place and (optionally) whether word mode was on, each only if valid |
| prefs | index.html | `own` | 1123-1123 | Own-key test: storage is shared with the whole origin |
| prefs | index.html | `readLook` | 1126-1130 | Theme, mode and size from saved settings, each only if valid (ours, or letter-tracer's on a first visit) |
| prefs | index.html | `savePrefs` | 1217-1227 | Saves settings (`set`, `pos`, `lettersMerged` and the look); ignores storage errors |
| setup | index.html | `guideCanvas` | 1230-1234 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 1237-1290 | Start-up: prefs, `?set=`, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `dismissShapesNote` | 1293-1298 | B11's one-time stroke-order note: OK saves `strokeNote`, hides it, resizes the canvas |
| setup | index.html | `pickRandom` | 1307-1309 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 1316-1351 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 1354-1371 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 1374-1376 | The item on screen, a key of its set's paths ('0'-'9', 'circle') |
| geometry | index.html | `curSet` | 1370-1370 | The current set's entry in `SETS`; `itemIndex` is its place |
| geometry | index.html | `shapeIcon` | 1379-1389 | A small SVG drawn from a path, for the top bar, picker, set button and Settings tiles |
| geometry | index.html | `itemNoun` | 1396-1398 | The set's noun ('number', 'shape'), for labels |
| geometry | index.html | `aNoun` | 1400-1400 | The noun with its article ('a shape', 'an animal'), for the picker's title and label |
| geometry | index.html | `letterBox` | 1403-1405 | The set's `box`, fitted to the canvas |
| geometry | index.html | `hitRadius` | 1408-1411 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 1416-1421 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 1423-1426 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 1428-1431 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 1436-1461 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 1465-1488 | The item at the top (text, or drawn for a set with icons) and its label |
| render | index.html | `showWordPart` | 1491-1502 | Word mode: shows part of the word round the current letter, with … where it goes on (N36) |
| render | index.html | `resetCoverage` | 1503-1508 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 1510-1519 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 1521-1524 | Picks the line or block guide |
| lines mode | index.html | `sampleStrokes` | 1531-1553 | Samples each stroke once in the 0-100 square into `strokeSamples` (N30) |
| lines mode | index.html | `buildStrokes` | 1555-1570 | Each sub-path's cached samples, scaled to the canvas |
| lines mode | index.html | `drawLineGuide` | 1572-1605 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1610-1634 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1731-1790 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1637-1673 | Strokes the number's path `BLOCK_WIDTH` thick into a map of its square (one kept canvas, N31) and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1676-1678 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1681-1689 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1692-1696 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1698-1711 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1714-1718 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1720-1722 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1792-1820 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1727-1729 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1823-1833 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1835-1838 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1841-1844 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1848-1851 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `isPalm` | 1861-1861 | A contact wider than `PALM_RADIUS` (N25) |
| input | index.html | `dropStroke` | 1864-1868 | Drops the current stroke's ink (a palm's dot) and redraws without it (N25) |
| input | index.html | `startDraw` | 1875-1883 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1885-1890 | Continues the stroke |
| input | index.html | `endDraw` | 1894-1899 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1901-1935 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1938-1950 | Touch handlers (prevent scrolling); a resting palm hands the stroke to the finger that moves (N25) |
| feedback | index.html | `updateProgress` | 1986-1996 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 2001-2013 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 2020-2031 | Star, confetti, a message and the ten frame if the set has a `count`; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 2034-2036 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 2039-2043 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 2047-2058 | Counting: fills the ten frame with as many dots as the number, or a shape's corners |
| feedback | index.html | `tryAgain` | 2061-2068 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 2070-2075 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 2077-2100 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 2105-2121 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 2124-2129 | Lines / Blocks |
| controls | index.html | `chooseSet` | 2135-2141 | Switches to a set where it was left (Settings tiles, the set button) |
| controls | index.html | `nextSetId` | 2144-2146 | The set after the current one in `SETS` order, round again |
| controls | index.html | `cycleSet` | 2149-2149 | The set button: `chooseSet(nextSetId())` |
| controls | index.html | `prevLetter` | 2152-2158 | Previous / next item, wrapping round the current set |
| controls | index.html | `adjustSize` | 2167-2172 | Number size step |
| controls | index.html | `pickLetter` | 2174-2180 | Choose an item from the picker (the current set's place) |
| controls | index.html | `buildLetterGrid` | 2185-2202 | Builds the picker's buttons for the current set, the current one marked |
| controls | index.html | `openGrid` | 2204-2210 | Opens the picker, titled with the set's noun |
| word | index.html | `applyWordLetter` | 2216-2220 | The current letter of the word picks its set by case (upper / lower) and its place |
| word | index.html | `stepWord` | 2223-2229 | Moves along the word, wrapping (◀ ▶ and after a star) |
| word | index.html | `traceWord` | 2232-2241 | "Trace it": strips to A-Z / a-z, starts at letter 1; empty turns word mode off |
