# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the item on screen (a letter, number or shape)
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-599 | All CSS: layout, bars, word mode display, B11 note, overlays (picker with word row, Settings tiles), ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 601-675 | Top bar (⚙ Settings, the set button, ◀ item ▶), B11's one-time note, two stacked canvases, bottom bar, picker (with the word row) / celebration (with `#count-frame`) / Settings overlays |
| config | index.html | `DIGITS` | 679-696 | Tuning constants (`ALPHABET`, `DIGITS`, thresholds, radii, messages, storage keys, `SHAPES_VERSION`) |
| letters | index.html | `PATHS_UC` | 702-729 | Capital letter paths, 0-100 space; each `M` is one stroke, in school writing order (B11) |
| letters | index.html | `UC_BOX` | 731-731 | The capitals' common box, the upper set's `box` |
| letters | index.html | `PATHS_LC` | 734-761 | Small letter paths, same rules; x-height about y 28-82, ascenders y 5, descenders y 97 |
| letters | index.html | `LC_BOX` | 763-763 | The small letters' common box, the lower set's `box` |
| numbers | index.html | `PATHS_DG` | 769-780 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 783-783 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| shapes | index.html | `PATHS_SH` | 790-795 | Shape paths (circle, square, triangle, star), 0-100 space; one closed stroke each, from the top, anticlockwise |
| shapes | index.html | `SHAPES` | 798-803 | The shapes in picker order: name, spoken label, and what the ten frame counts (corners, points) |
| shapes | index.html | `SHAPE_BOX` | 805-805 | The shapes' common bounding box, the shapes set's `box` |
| sets | index.html | `SETS` | 816-843 | The set registry: one entry per set (capitals, small letters, numbers, shapes), in button and tile order: label, noun, items, paths, box, mark, color, item names, optional ten-frame `count`, `words` (word mode) |
| sets | index.html | `SET_IDS` | 844-844 | The sets' keys in `SETS` order |
| sets | index.html | `SET_ALIASES` | 846-846 | Other names `?set=` takes (`letters`, `capitals`, `small`, `digits`) |
| themes | index.html | `THEMES` | 849-890 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 896-906 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 908-912 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 914-937 | Builds the theme swatches in Settings; a tap applies and closes |
| settings | index.html | `buildSetOptions` | 940-963 | Settings' "What to trace": one tile per set (mark over name, `aria-pressed`); a tap switches set and closes |
| settings | index.html | `openSettings` | 965-969 | Opens Settings (tiles, then swatches) with focus on the current set's tile; `closeSettings` |
| controls | index.html | `openOverlay` | 974-980 | Opens an overlay (picker, Settings) and moves focus in; `trapTab` keeps Tab inside; `closeOverlay` puts focus back; Escape closes both |
| state | index.html | `currentSet` | 1001-1040 | Global state: the set (`currentSet`), each set's place (`setPos`), `lettersMerged`, `placesMerged`, `shapesSeen` (B11 note), mode, size, stars, strokes, block buckets, ink log |
| state | index.html | `word` | 1008-1011 | Word mode state: the saved word, the place in it, on / off, the move-on timer |
| prefs | index.html | `loadPrefs` | 1053-1076 | Reads and validates saved settings: `set` and `pos`, or the keys of before N22 (`shapes`, `digit`, `shape`); then `mergeLetterTracer` until it has run |
| prefs | index.html | `mergeLetterTracer` | 1089-1104 | Adds `lettertracer:v1`'s stars once (records `lettersMerged`); on a first visit takes its look too; looks again next visit if it has no key |
| prefs | index.html | `mergeLetterPlaces` | 1109-1118 | letter-tracer's places, once: its letter in both letter sets, its word, its B11 revision; on a first visit its set and number too |
| prefs | index.html | `readSetParam` | 1123-1136 | `?set=` (or an alias) opens that set over the saved one and leaves word mode; a bad value is ignored; the parameter is then taken off the address |
| prefs | index.html | `readWord` | 1079-1084 | A saved word, its place and (optionally) whether word mode was on, each only if valid |
| prefs | index.html | `own` | 1044-1044 | Own-key test: storage is shared with the whole origin |
| prefs | index.html | `readLook` | 1047-1051 | Theme, mode and size from saved settings, each only if valid (ours, or letter-tracer's on a first visit) |
| prefs | index.html | `savePrefs` | 1138-1148 | Saves settings (`set`, `pos`, `lettersMerged` and the look); ignores storage errors |
| setup | index.html | `guideCanvas` | 1151-1155 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 1158-1208 | Start-up: prefs, `?set=`, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `dismissShapesNote` | 1211-1216 | B11's one-time stroke-order note: OK saves `strokeNote`, hides it, resizes the canvas |
| setup | index.html | `pickRandom` | 1225-1227 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 1234-1264 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 1267-1284 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 1292-1294 | The item on screen, a key of its set's paths ('0'-'9', 'circle') |
| geometry | index.html | `curSet` | 1288-1288 | The current set's entry in `SETS`; `itemIndex` is its place |
| geometry | index.html | `shapeIcon` | 1297-1307 | A small SVG drawn from a path, for the top bar, picker, set button and Settings tiles |
| geometry | index.html | `itemNoun` | 1314-1316 | The set's noun ('number', 'shape'), for labels |
| geometry | index.html | `letterBox` | 1319-1321 | The set's `box`, fitted to the canvas |
| geometry | index.html | `hitRadius` | 1324-1327 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 1332-1337 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 1339-1342 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 1344-1347 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 1352-1377 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 1381-1404 | The item at the top (text, or drawn for a set with icons) and its label |
| render | index.html | `resetCoverage` | 1406-1411 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 1413-1422 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 1424-1427 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 1430-1459 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 1461-1494 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1499-1523 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1606-1665 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1526-1556 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1553-1555 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1558-1566 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1569-1571 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1573-1586 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1589-1593 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1595-1597 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1667-1695 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1602-1604 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1698-1708 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1710-1713 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1716-1719 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1723-1726 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1736-1743 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1745-1749 | Continues the stroke |
| input | index.html | `endDraw` | 1753-1758 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1760-1790 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1793-1811 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1814-1821 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1826-1838 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1845-1856 | Star, confetti, a message and the ten frame if the set has a `count`; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 1859-1861 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 1864-1868 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 1872-1883 | Counting: fills the ten frame with as many dots as the number, or a shape's corners |
| feedback | index.html | `tryAgain` | 1886-1893 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1895-1900 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1902-1925 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1930-1946 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1949-1954 | Lines / Blocks |
| controls | index.html | `chooseSet` | 1960-1966 | Switches to a set where it was left (Settings tiles, the set button) |
| controls | index.html | `nextSetId` | 1969-1971 | The set after the current one in `SETS` order, round again |
| controls | index.html | `cycleSet` | 1974-1974 | The set button: `chooseSet(nextSetId())` |
| controls | index.html | `prevLetter` | 1977-1983 | Previous / next item, wrapping round the current set |
| controls | index.html | `adjustSize` | 1992-1997 | Number size step |
| controls | index.html | `pickLetter` | 1999-2005 | Choose an item from the picker (the current set's place) |
| controls | index.html | `buildLetterGrid` | 2010-2027 | Builds the picker's buttons for the current set, the current one marked |
| controls | index.html | `openGrid` | 2029-2035 | Opens the picker, titled with the set's noun |
| word | index.html | `applyWordLetter` | 2041-2045 | The current letter of the word picks its set by case (upper / lower) and its place |
| word | index.html | `stepWord` | 2048-2054 | Moves along the word, wrapping (◀ ▶ and after a star) |
| word | index.html | `traceWord` | 2057-2066 | "Trace it": strips to A-Z / a-z, starts at letter 1; empty turns word mode off |
