# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the number on screen
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-446 | All CSS: layout, bars, overlays, ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 466-524 | Top bar, two stacked canvases, bottom bar, picker / celebration (with `#count-frame`) / theme overlays |
| config | index.html | `DIGITS` | 528-540 | Tuning constants (thresholds, radii, messages, storage key) |
| numbers | index.html | `PATHS_DG` | 549-560 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| numbers | index.html | `DIGIT_BOX` | 563-563 | The digits' common bounding box in the 0-100 square, which `letterTransform` fits to the canvas |
| themes | index.html | `THEMES` | 566-607 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 613-623 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 625-629 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 631-654 | Builds the swatches in the theme overlay |
| controls | index.html | `openOverlay` | 664-670 | Opens an overlay (picker, themes) and moves focus in; `closeOverlay` puts it back; Escape closes both |
| state | index.html | `digitIndex` | 691-718 | Global state: number, mode, size, stars, strokes, block buckets, ink log |
| prefs | index.html | `loadPrefs` | 723-733 | Reads and validates saved settings from localStorage |
| prefs | index.html | `savePrefs` | 735-742 | Saves settings; ignores storage errors |
| setup | index.html | `guideCanvas` | 745-749 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 752-795 | Start-up: prefs, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `pickRandom` | 804-806 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 813-828 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 831-848 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 851-853 | The number on screen, as a string |
| geometry | index.html | `hitRadius` | 860-863 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 867-872 | Scale and offset from the 0-100 square to canvas px: the digits' box fills the size step's share of the canvas's tighter side, centred |
| geometry | index.html | `toLetterSpace` | 874-877 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 879-882 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 887-911 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 914-918 | The number at the top and its label |
| render | index.html | `resetCoverage` | 920-925 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 927-936 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 938-941 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 944-973 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 975-1008 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1013-1037 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1120-1179 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1040-1070 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1067-1069 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1072-1080 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1083-1085 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1087-1100 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1103-1107 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1109-1111 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1181-1209 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1116-1118 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1212-1222 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1224-1227 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1230-1233 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1237-1240 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1250-1257 | Starts a finger stroke and a new ink-log entry; puts a ten frame away |
| input | index.html | `contDraw` | 1259-1263 | Continues the stroke |
| input | index.html | `endDraw` | 1267-1272 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1274-1304 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1307-1325 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1328-1335 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1340-1352 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1359-1368 | Star, confetti, a message and the ten frame; the number stays (the child moves on) |
| feedback | index.html | `fadeMessage` | 1371-1373 | 1.8 s after a star: the message fades, the ten frame stays |
| feedback | index.html | `dismissCount` | 1376-1380 | A tap anywhere (pointerdown) or a new trace puts the ten frame away |
| feedback | index.html | `showCount` | 1383-1394 | Counting: fills the ten frame with as many dots as the number |
| feedback | index.html | `tryAgain` | 1397-1404 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1406-1411 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1413-1436 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1441-1457 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1460-1465 | Lines / Blocks |
| controls | index.html | `prevLetter` | 1469-1473 | Previous / next number (wraps round 0-9) |
| controls | index.html | `adjustSize` | 1480-1485 | Number size step |
| controls | index.html | `pickLetter` | 1487-1492 | Choose a number from the picker |
| controls | index.html | `buildLetterGrid` | 1495-1504 | Builds the ten picker buttons |
| controls | index.html | `openGrid` | 1506-1512 | Opens the picker with the current number marked |
