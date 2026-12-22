# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the number on screen
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-476 | All CSS: layout, bars, overlays, ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 478-536 | Top bar, two stacked canvases, bottom bar, picker / celebration (with `#count-frame`) / theme overlays |
| config | index.html | `DIGITS` | 541-553 | Tuning constants (thresholds, radii, messages, storage key) |
| numbers | index.html | `PATHS_DG` | 562-573 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 576-576 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| shapes | index.html | `PATHS_SH` | 583-588 | Shape paths (circle, square, triangle, star), 0-100 space; one closed stroke each, from the top, anticlockwise |
| shapes | index.html | `SHAPES` | 591-596 | The shapes in picker order: name, spoken label, and what the ten frame counts (corners, points) |
| shapes | index.html | `SHAPE_BOX` | 598-598 | The shapes' common bounding box, fitted to the canvas instead of `DIGIT_BOX` when the set is shapes |
| themes | index.html | `THEMES` | 601-642 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 648-658 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 660-664 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 666-689 | Builds the swatches in the theme overlay |
| controls | index.html | `openOverlay` | 699-705 | Opens an overlay (picker, themes) and moves focus in; `closeOverlay` puts it back; Escape closes both |
| state | index.html | `digitIndex` | 726-753 | Global state: number, set (`isShapes`, `shapeIndex`), mode, size, stars, strokes, block buckets, ink log |
| prefs | index.html | `loadPrefs` | 760-772 | Reads and validates saved settings from localStorage |
| prefs | index.html | `savePrefs` | 774-782 | Saves settings; ignores storage errors |
| setup | index.html | `guideCanvas` | 785-789 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 792-836 | Start-up: prefs, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `pickRandom` | 845-847 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 854-882 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 885-902 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 906-908 | The number on screen as a string, or the shape's name |
| geometry | index.html | `shapeIcon` | 911-921 | A small SVG of a shape drawn from its path, for the top bar, picker and set button |
| geometry | index.html | `itemNoun` | 928-930 | 'number' or 'shape', for labels |
| geometry | index.html | `letterBox` | 933-935 | The set's common box: `DIGIT_BOX` or `SHAPE_BOX` |
| geometry | index.html | `hitRadius` | 938-941 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 946-951 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 953-956 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 958-961 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 966-990 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 993-1000 | The number at the top and its label |
| render | index.html | `resetCoverage` | 1002-1007 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 1009-1018 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 1020-1023 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 1026-1055 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 1057-1090 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1095-1119 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1202-1261 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1122-1152 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1149-1151 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1154-1162 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1165-1167 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1169-1182 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1185-1189 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1191-1193 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1263-1291 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1198-1200 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1294-1304 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1306-1309 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1312-1315 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1319-1322 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1332-1339 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1341-1345 | Continues the stroke |
| input | index.html | `endDraw` | 1349-1354 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1356-1386 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1389-1407 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1410-1417 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1422-1434 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1441-1451 | Star, confetti, a message and the ten frame; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 1454-1456 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 1459-1463 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 1467-1478 | Counting: fills the ten frame with as many dots as the number, or a shape's corners |
| feedback | index.html | `tryAgain` | 1481-1488 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1490-1495 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1497-1520 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1525-1541 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1544-1549 | Lines / Blocks |
| controls | index.html | `toggleSet` | 1554-1559 | Numbers / shapes (the set button); each set keeps its place |
| controls | index.html | `prevLetter` | 1561-1566 | Previous / next number (wraps round 0-9) |
| controls | index.html | `adjustSize` | 1574-1579 | Number size step |
| controls | index.html | `pickLetter` | 1581-1587 | Choose a number from the picker |
| controls | index.html | `buildLetterGrid` | 1590-1599 | Builds the ten picker buttons (the shapes use the first four) |
| controls | index.html | `openGrid` | 1602-1615 | Opens the picker with the current number marked |
