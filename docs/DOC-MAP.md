# Doc map

One row per key symbol. Everything lives in `index.html`: CSS in `<style>`, markup in `<body>`, and one
classic `<script>`, so every function below is a global. "Letter" in a name means the number on screen
(names kept from letter-tracer). Check the ranges with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix`.

| Area | File | Symbol | Lines | What it does |
|---|---|---|---|---|
| styles | index.html | `style` | 9-446 | All CSS: layout, bars, overlays, ten frame, themes via CSS variables (incl. start dot, ten-frame cells, overlay headings), landscape-phone celebration, confetti |
| markup | index.html | `body` | 463-521 | Top bar, two stacked canvases, bottom bar, picker / celebration (with `#count-frame`) / theme overlays |
| config | index.html | `DIGITS` | 525-537 | Tuning constants (thresholds, radii, messages, storage key) |
| numbers | index.html | `PATHS_DG` | 546-557 | Number paths 0-9, 0-100 space; each `M` is one stroke, in writing order (HWT) |
| themes | index.html | `THEMES` | 560-601 | Colour sets for Night, Paper, Chalk, Candy |
| themes | index.html | `applyThemeVars` | 607-617 | Writes a theme's colours to CSS variables and `themeColors` |
| themes | index.html | `applyTheme` | 619-623 | Switches theme, saves, redraws keeping ink |
| themes | index.html | `buildThemeOptions` | 625-648 | Builds the swatches in the theme overlay |
| controls | index.html | `openOverlay` | 658-664 | Opens an overlay (picker, themes) and moves focus in; `closeOverlay` puts it back; Escape closes both |
| state | index.html | `digitIndex` | 685-712 | Global state: number, mode, size, stars, strokes, block buckets, ink log |
| prefs | index.html | `loadPrefs` | 717-727 | Reads and validates saved settings from localStorage |
| prefs | index.html | `savePrefs` | 729-736 | Saves settings; ignores storage errors |
| setup | index.html | `guideCanvas` | 739-743 | Canvas and context handles, capped device pixel ratio |
| setup | index.html | `init` | 746-788 | Start-up: prefs, theme, picker, listeners for resize, touch, mouse, keyboard |
| setup | index.html | `pickRandom` | 797-799 | A random item of a list (messages, confetti) |
| setup | index.html | `syncControls` | 806-821 | Sets button labels and states from the globals |
| setup | index.html | `resize` | 824-841 | Resizes canvases to the wrap, redraws keeping ink |
| geometry | index.html | `getLetter` | 844-846 | The number on screen, as a string |
| geometry | index.html | `hitRadius` | 853-856 | Finger reach in canvas px: a share of the number's size, between `DETECT_MIN` and `DETECT_RADIUS` |
| geometry | index.html | `letterTransform` | 859-863 | Scale and offset from the 0-100 square to canvas px |
| geometry | index.html | `toLetterSpace` | 865-868 | Canvas px to the 0-100 square |
| geometry | index.html | `fromLetterSpace` | 870-873 | The 0-100 square to canvas px |
| render | index.html | `renderLetter` | 878-902 | Clears and redraws the number, guide and (optionally) the logged ink; a fresh start also ends a stroke in progress and hides the message and ten frame |
| render | index.html | `updateLetterDisplay` | 905-909 | The number at the top and its label |
| render | index.html | `resetCoverage` | 911-916 | Resets stroke progress, buckets and on/off ink counts |
| render | index.html | `replayInk` | 918-927 | Redraws logged ink after a resize or theme change, without celebrating |
| render | index.html | `drawGuide` | 929-932 | Picks the line or block guide |
| lines mode | index.html | `buildStrokes` | 935-964 | Samples points along each sub-path with a hidden SVG path |
| lines mode | index.html | `drawLineGuide` | 966-999 | Draws strokes, highlights the current one, places the start dot |
| lines mode | index.html | `drawDirectionArrow` | 1004-1028 | Arrow showing which way the current stroke goes, 13 units past its start; returns its centre |
| lines mode | index.html | `markCoverageLine` | 1111-1170 | Advances the current stroke's frontier when the finger is near the next points, in order |
| blocks mode | index.html | `buildPixelMap` | 1031-1061 | Strokes the number's path `BLOCK_WIDTH` thick into a map and grid buckets for coverage |
| blocks mode | index.html | `blockWidth` | 1058-1060 | The solid number's thickness (and the Blocks brush width) in canvas px |
| blocks mode | index.html | `strokeBlock` | 1063-1071 | Strokes the number's path thick, round ends and joins |
| blocks mode | index.html | `solidAt` | 1074-1076 | Whether the solid number covers a canvas pixel |
| blocks mode | index.html | `drawBlockGuide` | 1078-1091 | Draws the solid number to colour in |
| blocks mode | index.html | `blockStartPoint` | 1094-1098 | Start dot where the number's first stroke starts |
| blocks mode | index.html | `toBucket` | 1100-1102 | Canvas px to a grid bucket key |
| blocks mode | index.html | `markCoverageBlock` | 1172-1200 | Marks buckets under the brush as covered |
| scoring | index.html | `markCoverage` | 1107-1109 | Dispatches to the line or block coverage |
| scoring | index.html | `getCoverage` | 1203-1213 | Share done: strokes traced, or buckets covered |
| scoring | index.html | `isComplete` | 1215-1218 | Whether the number counts as finished |
| scoring | index.html | `accuracy` | 1221-1224 | Share of ink length that landed on the number |
| input | index.html | `canvasPos` | 1228-1231 | A mouse event or a Touch to canvas CSS px |
| input | index.html | `startDraw` | 1241-1247 | Starts a finger stroke and a new ink-log entry |
| input | index.html | `contDraw` | 1249-1253 | Continues the stroke |
| input | index.html | `endDraw` | 1257-1262 | Ends the stroke; the star (or "try again") is judged here, on the finger lifting |
| input | index.html | `paintSegment` | 1264-1294 | Draws one segment on/off colour, counts ink on / off, marks coverage, updates progress |
| input | index.html | `onTouchStart` | 1297-1315 | Touch handlers (prevent scrolling) |
| feedback | index.html | `updateProgress` | 1318-1325 | Progress bar; celebrates when complete and accurate, but not mid-stroke |
| feedback | index.html | `showMessage` | 1330-1341 | Celebration or retry message overlay; hides the ten frame |
| feedback | index.html | `celebrate` | 1348-1357 | Star, confetti, a message and the ten frame; the number stays (the child moves on) |
| feedback | index.html | `showCount` | 1360-1371 | Counting: fills the ten frame with as many dots as the number |
| feedback | index.html | `tryAgain` | 1374-1381 | "Stay on the line" path: message, then a fresh number |
| feedback | index.html | `cancelRetry` | 1383-1388 | Cancels a pending retry timer |
| feedback | index.html | `spawnConfetti` | 1390-1413 | Confetti DOM pieces |
| feedback | index.html | `placeStartHintAt` | 1418-1434 | Positions the pulsing (numbered) start dot |
| controls | index.html | `toggleMode` | 1437-1442 | Lines / Blocks |
| controls | index.html | `prevLetter` | 1446-1450 | Previous / next number (wraps round 0-9) |
| controls | index.html | `adjustSize` | 1457-1462 | Number size step |
| controls | index.html | `pickLetter` | 1464-1469 | Choose a number from the picker |
| controls | index.html | `buildLetterGrid` | 1472-1481 | Builds the ten picker buttons |
| controls | index.html | `openGrid` | 1483-1489 | Opens the picker with the current number marked |
