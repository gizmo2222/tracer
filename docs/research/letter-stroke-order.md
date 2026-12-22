# Letter stroke order: the evidence (copied from letter-tracer)

Copied on 2026-12-22 (N22 step 2) from letter-tracer's `docs/research/check.md`, section C1, unchanged
below this note, so the evidence stays with the letters once letter-tracer is archived. Source labels
(S7, S19, S20, S21) are entries in letter-tracer's `docs/research/log.md` (repo `gizmo2222/letter-tracer`).
Line numbers in the table are letter-tracer's `index.html` of 2026-12-05, before the fix; the paths
here are `PATHS_UC` and `PATHS_LC` in `index.html`, and `tests/letters.spec.mjs` pins their start points.

## C1. Stroke-order fixes (14 of 52 letters differ from Little Wandle)

**Verdict: weakened, but only a little.** 13 of the 14 hold up as bugs: every scheme read agrees the app is wrong on E F I M N T Y d i j q u y. G is a style choice, not a bug (schemes disagree on which way its bar goes). The lift-only letters are false alarms.
**Status here:** exists as a bug (the path data is the stroke order; nothing overrides it).
**Value:** 3. **Size:** S (13 path strings in `PATHS_UC`/`PATHS_LC`, then `node tools/csp-hash.mjs --fix`, the suite and a balance run). The note says tests and mutants pin the path data. They do not: no test, tool or mutant in `tools/mutants.json` contains a path string or reads `PATHS_*` by name, and `tests/scenarios.mjs` only sets `letterIndex`.

### How the schemes were read
- **LW** = Little Wandle capital and lowercase rhymes, full text extracted (S19 school copy). Verified for all 52 letters.
- **HWT** = 2008 HWT charts (S7). For capitals, the chart text gives only the stroke types *in order* (for example T "Big line, Little line"). The lowercase cues are garbled but readable for d, i, j and q. The HWT sample workbook confirms F as "BIG LINE + LITTLE LINE + LITTLE LINE" and E built big line first.
- **ZB** = Zaner-Bloser Practice Masters samples (S21, plus the K and grade 2 samples). Only a, A, c, d, D, e, E, f, F, O have step text. A full ZB list for G I M N T Y was **not reached** (tesd.net PDF 404, schoolinsites 400, Wisconsin verbal-path PDF DNS failure).
- **Neu** = Neuhaus continuous-stroke print, lowercase only (S20, full list, but it leaves out d).
- **lp** = letterpaths print data (C2), as a cross-check only. It is not a school scheme.

### Per-letter table (app line, what it draws, what each scheme says, class)
| Letter | App (index.html line) | LW | HWT | ZB | Neu / lp | Class |
|---|---|---|---|---|---|---|
| E | 491: one stroke top bar R-to-L from top right, down, bottom bar; then middle bar | "From the top, down, back to the top. Across, back", then middle, then bottom | Big line first, then 3 little lines | "Pull down straight. Lift. Slide right" x3 | lp: stem first, bars L-to-R | **Bug** (all 4 start with the stem at top left) |
| F | 492: top bar R-to-L from top right, down; middle bar | "From the top, down, back to the top. Across, back", middle | Big line, little, little | "Pull down straight. Lift. Slide right..." | lp: stem first | **Bug** |
| G | 493: C curve, up, bar R-to-L, one stroke | curl, "carry on up, then straight down. Lift up and across" (adds a spur; bar direction unstated) | Big curve, little line, little line (no direction) | not reached | lp: bar L-to-R; dynamilis (third-party US manuscript): bar to the left; a Wisconsin verbal path (snippet only) says "slide in" | **Style.** US sources pull the bar inward (R-to-L, as the app does); LW and lp go L-to-R |
| I | 495: top bar, stem, bottom bar (serifs, bars first) | "From the top to the bottom and stop" (plain) | Big line, little line, little line (stem first) | not reached | lp: stem first, then 2 bars | **Bug in order** (stem first in every scheme). Serifs or no serifs is a style choice |
| J | 496: down and hook, no bar | down, curl left, no bar | Big line, Turn, Little line (top bar) | J listed among ZB slide-line letters (has a bar) | lp: hook then top bar | Style (bar or no bar). The app matches LW |
| K | 497: stem; arm from middle UP to top right; leg | "down, up to the middle. Diagonally up, back and diagonally down" | Big, little, little | not reached | Neu "Down, slant in, out" (lowercase); lp: arm in from top right | Style (arm direction: LW = app; HWT, Neu, lp go in from the top right) |
| M | 499: one stroke from bottom left UP | "From the top, down, back to the top. Diagonally down, diagonally up. Straight down" | 4 Big lines (direction not in text) | not reached | **lp starts at the bottom, like the app** | **Bug for print** (LW explicit; HWT's capitals start at the top). The one dissenter is lp, whose print is derived from continuous cursive |
| N | 500: from bottom left UP, diagonal down, up | "From the top, down, back to the top. Diagonally down, then straight up" | 3 Big lines | not reached | **lp starts at the bottom** | **Bug for print** (first stroke only; same caveat as M) |
| T | 506: bar first, then stem | "down and stop. Lift up and from the left, make a line across the top" | Big line, Little line (stem first) | not reached | lp: stem first, then bar | **Bug** |
| Y | 511: left arm down, right arm UP (one V stroke), then stem | left arm to middle; space; "From the top diagonally left to the middle"; down | Little line, Big line (right arm drawn down from top right) | not reached | lp: 2 strokes, both down from the top | **Bug** (no scheme draws the right arm upward) |
| A B R | 487/488/504 | fewer lifts | HWT 3 strokes, same as the app | ZB A same as the app | - | False alarm (lifts only) |
| V W | 508/509 | same as the app | HWT big lines (lifted) | - | - | False alarm (lifts only) |
| d | 520: STEM first, then bowl | "Round the duck's body, up to its head and down" | "Magic c, up like a helicopter, back down" | "Circle back all the way around; push up straight. Pull down straight." | lp: bowl first (Neu leaves d out) | **Bug** |
| i | 525: DOT first, then stem | "Down ... then draw a dot" | "Dots for you!" after the down stroke | - | Neu "Down, dot"; lp: stroke then dot mark | **Bug** |
| j | 526: DOT first | "All the way down ... Dot on its head" | dot last | - | Neu "Down, hook, dot"; lp: dot last | **Bug** |
| q | 533: STEM first, then bowl | "Round the queen's face, up ..., down" | Magic c first | - | Neu "Around, up, down"; lp: bowl then down | **Bug** |
| u | 537: down, curve, UP, ends at top right (no last down) | "Down and around ..., stop at the top and down to the bottom" | down, turn, up, down (garbled but readable) | - | Neu "Down, curve up, down" | **Bug** (missing the final down stroke) |
| y | 541: left arm down, right arm UP, lift, separate tail from the bottom of the V | curly u-shape: "Down and round the yo-yo, then follow the string" | two slide-downs | - | Neu "Slant right, slant left"; lp: one stroke from top left | **Bug** (no scheme lifts at the bottom of the V or draws the right arm upward). Straight or curly is a style choice |
| b k m n p r h | 518-534: arch or bowl restarts partway up the stem | one continuous stroke | HWT retraces ("dive down, swim up and over") | ZB "push up" retrace | - | False alarm (the lift replaces a retrace). k's arm direction is a style choice, as for K |
| all others | - | same | same | same where read | - | No difference |

**Every scheme read says these are wrong (fix regardless of style):** E, F, I (order), T, Y, d, i, j, q, u, y, plus M and N for any print style (only lp, a cursive-derived source, starts them at the bottom). That is 13 letters.
**Differ only between schemes (style):** G bar direction and LW's spur, I serifs, J bar, K and k arm direction, y straight or curly, lift counts on A B R V W b h k m n p r.
**False alarms in the note:** G as a "bug". The note's claim that tests and mutants pin the path data.

Fix notes from the code. `markCoverageLine` (1077-1117) takes start and heading from each `M` sub-path, so a fix is only path text. For u, add a separate last stroke `M80,28 L80,82`: a retrace inside one sub-path would put two runs of samples on the same line. For y, use `M15,28 L50,68 M85,28 L50,68 L36,90 Q26,97 15,97`. For i and j, put the dot sub-path last.

**Evidence kept:** S19 https://files.schudio.com/brookfields-primary-school/files/documents/classes/little-wandle-handwriting-formation.reception.pdf ; S7 https://iblog.dearbornschools.org/philpor/wp-content/uploads/sites/12/2010/09/Letter-Formation-Charts.pdf ; S21 https://www.zaner-bloser.com/sites/default/files/image/samples/HW_1_NA_PM_WM.pdf ; https://www.zaner-bloser.com/sites/default/files/image/samples/HW_K_NA_PM_WM.pdf ; S20 https://education.wm.edu/centers/ttac/documents/webinars/languageinstructionsupportdocs/Lesson%207/manuscriptlowercaseletterstokeformationchart.pdf ; https://www.exodusbooks.com/Samples/Hwt/26100sample.pdf ; https://github.com/RobinL/letterpaths (print data folder) ; https://dynamilis.pages.dev/handwriting/manuscript/g (third party, G only).
**What held / broke:** The per-letter observations of the app are exact; every path was re-read. G breaks, because the US sources pull the bar inward as the app does. M and N are slightly weaker than "every scheme": HWT's text gives stroke types without directions, ZB was not reached, and lp disagrees. The note's "u ENDS going up" and "y V then separate tail" are confirmed.
**Pages re-opened:** LW sheet, HWT chart, ZB grade 1, K and grade 2 samples, Neuhaus, HWT sample workbook, letterpaths. **Did not open:** tesd.net ZB stroke PDF (404), schoolinsites ZB PDF (400), Wisconsin verbal-path PDF (DNS), legacyd7.lwtears.com Print pack (connection refused), sonlight HWT teacher PDF (404), rcsdk12 HWT workbook (404). D'Nealian per-letter: not reached.

