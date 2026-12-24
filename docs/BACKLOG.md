# Backlog

Open work for Tracer (number-tracer until N22), started 2026-12-16 as a sibling of letter-tracer (same
engine, digits 0-9 only). N22 merged letter-tracer in and archived it; its open rows B2 and B6 are now in
N5's checklist (source: letter-tracer's `docs/BACKLOG.md`). Rows N1-N3 are done at the start. Rows N24-N39 are the 2026-12-23 audit's findings, with severity
(P1 high to P3 polish); the evidence is in [AUDIT-2026-12-23.md](AUDIT-2026-12-23.md).

Size: S under an hour, M a session, L several sessions. Value: 3 high, 1 low. Status: todo,
needs-decision (Nick's call, settings or hands), done, blocked.

| id | item | source | size | value | status |
|---|---|---|---|---|---|
| N1 | Copy letter-tracer's engine, Playwright setup and tools; take out letters, the case button, word mode and the stroke-order note | start | M | 3 | done |
| N2 | Digits 0-9 in Handwriting Without Tears stroke order (1 plain line down, open-top 4, 5 hat last, 8 from the top centre), sourced in README.md | start | S | 3 | done |
| N3 | Counting: after a star, a ten frame with as many dots as the number | start | S | 2 | done |
| N4 | Deploy to metacrystal.com/number-tracer.html: `tools/deploy.ps1` with the site's SSH login (no repo secret), a test-only workflow; then link it from the site's Projects and Steven pages | start | S | 3 | done |
| N5 | Check it by hand on a real phone and a tablet: both modes, every set (letters, digits, shapes, animals), a resize, a rotation, a reload; with letter-tracer's B2 and B6 (N22 step 4) | start | S | 3 | needs-decision (Nick's hands: checklist below) |
| N6 | Watch a child trace a few numbers; check the ten frame shows long enough to count (it goes with the message after 1.8 s) and tune if not | N3 | S | 2 | done (the frame stays until a tap; watching a child is in N5's checklist) |
| N7 | Blocks mode draws digits in the system font (Arial Black), whose 4 is closed at the top while Lines teaches HWT's open 4; draw the Blocks digits from the paths instead, or accept the difference | N2 | M | 1 | done (N13) |
| N8 | Check the digit strokes against a second scheme: Zaner-Bloser's numeral pages (not in its public samples) and HWT's arrow pictures (only its text was read), mainly the direction of 0 and 9 and where 6 starts | N2 | S | 2 | needs-decision (ZB text agrees on 1-7 and 9, see README; the 0's direction, the 8 and the start points need ZB's numeral picture page read by eye: a 650 KB PDF download, Nick's OK) |
| N9 | Shapes (circle, square, triangle, star) as a second set, traced the same way | start (out of scope for now) | M | 2 | done (Nick, 2026-12-21: "build it"; the 12 / ○△ button, each shape one stroke from the top, anticlockwise) |
| N10 | Run the full mutation check once (`node tools/mutate.mjs --work $env:TEMP\nt-mutants-new`, about an hour) and record the result here | start | S | 1 | done (61 of 63 killed; tests added for the 2 survivors) |
| N11 | Add a licence (the repo has none, like letter-tracer) | start | S | 1 | done (MIT) |
| N12 | A closed loop (0, 8) starts wherever the finger meets it going the right way, not only at the top: Nick traced the 0 from elsewhere and needed two laps | Nick's live test | S | 3 | done |
| N13 | Blocks: one pass along the number finishes it. The number is its own path stroked `BLOCK_WIDTH` thick, and the brush there is as wide; balance rules hold one pass (and a 10 px wobble) to a star | Nick | M | 3 | done |
| N14 | After a star, tapping ▶, ◀, Clear or a picker number within 1.8 s leaves the message and ten frame over the new number (confirmed: 3 dots stayed after ▶); `renderLetter(false)` should clear `messageTimer` and hide the message | review 2026-12-17 | S | 3 | done |
| N15 | Landscape phone: the celebration covers the number and the ten frame runs onto the bottom bar (phone-land-celebrate in `tools/screens.mjs`) | review 2026-12-17 | S | 2 | done |
| N16 | The 8's direction arrow sits at 30% of the stroke, inside the lower loop at the crossing, far from the start; place it near the start (or at a fixed length along) | review 2026-12-17 | S | 2 | done |
| N17 | `renderLetter()` empties `inkLog` but leaves `isDrawing` true, so a keyboard press on Clear / ▶ / mode mid-stroke makes every later move throw until the finger lifts (code reading, not reproduced) | review 2026-12-17 | S | 2 | done |
| N18 | Theme contrast: Candy's start dot on pink dashes and Chalk's Blocks dot on the pale band are hard to see; Paper's empty ten-frame cells and overlay headings may be near invisible (code reading, not checked in a browser) | review 2026-12-17 | S | 2 | done |
| N19 | Lines numbers are small on a phone (the 0 fills about 45% of the width at the default size; Blocks looks bigger at the same setting) | review 2026-12-17 | S | 1 | done (digits fitted to the screen; the 0 fills about 62%) |
| N20 | Accessibility: the mode button's aria-label hides its visible Lines/Blocks text; dialogs have no focus trap; `user-scalable=no` blocks pinch zoom | review 2026-12-17 | S | 1 | done |
| N21 | Blocks: colouring the 1 in rows that overshoot each edge by 10 px stars only a third of the time (balance run); thin bands punish overshoot | balance 2026-12-17 | S | 1 | decided against (Nick: one pass along the 1 already stars) |
| N22 | Merge letter-tracer into this app: one app whose set (capitals, small letters, numbers, shapes, later more) is chosen in Settings; design in [MERGE.md](MERGE.md) | Nick 2026-12-21 | L | 3 | todo: step 1 done 2026-12-21, merged to main 2026-12-22 (e57cbef) (`SETS` registry, ⚙ Settings with set tiles, the set button cycles the sets, prefs `set`/`pos`, letter-tracer's stars merged once); step 2 done 2026-12-22, merged to main 2026-12-22 (11d8f45) (capitals and small letters as sets, B11's stroke order and its one-time note, word mode, letter-tracer's places merged once, four Settings tiles in one row on a phone; MERGE.md "Step 2"); step 3 built 2026-12-22 (the name Tracer, `?set=`, a new visitor on capitals, redirect pages, `deploy.ps1` uploads `tracer.html` and both redirects, site links on metacrystal-site branch `claude/tracer-links`; MERGE.md "Step 3"), merged and pushed 2026-12-22 (310162d, CI green), repo renamed `gizmo2222/tracer` 2026-12-22, deployed 2026-12-22 (240a47b; tracer.html, and number-tracer.html and letter-tracer.html as redirects, all checked live in a browser); site links on metacrystal-site branch `claude/tracer-links` (a831cfb) pushed 2026-12-22, live once Nick merges it into the site's main (a push there deploys the site); step 3 done; step 4 done 2026-12-22 (letter-tracer's B2 and B6 moved into N5's checklist, B4 and B8 lapse; its deploy workflow disabled and the repo archived, see Done); done |
| N23 | Animals as a set: outlines a young child can trace in a few strokes, drawn by hand in the 0-100 square | Nick 2026-12-21 | M | 2 | done 2026-12-23, 4f6c787 (fish, cat, dog, pig, rabbit, duck, owl, turtle; see Done; hands-on check in N5) |
| N24 | P1: the picker cannot scroll; on a landscape phone its title and Close are off screen, and at 568×320 (or 400% zoom) whole rows of letters too. Give `#grid-overlay` Settings' `safe center` + `overflow-y: auto` and a short-screen rule | audit 2026-12-23 | S | 3 | done 2026-12-23, 45729bc |
| N25 | P1: a palm that lands before the finger owns the stroke (`onTouchStart` keeps the first touch), so the finger draws nothing, even after the palm lifts; ignore large-radius touches and hand a barely-moved stroke to a new touch | audit 2026-12-23 | M | 3 | done 2026-12-23, 45729bc (still to check on a real tablet: how often palms land first, and whether iOS reports a contact radius) |
| N26 | P2: moves in the 120 ms before the debounced `resize`, then a lift, give "try again" and wipe the trace; end the stroke unjudged on the first `resize` event | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc (still to check on a real phone: a rotation mid-stroke) |
| N27 | P2: on and off ink differ by hue only (Paper green/red 1.1:1, Night 1.35:1), so a red-green colour-blind child sees no off-line feedback; give off-line ink a second cue (thinner, translucent, dashed) or a 3:1 gap | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc |
| N28 | P2: the picker's current item, white on `--accent`, fails 4.5:1 in Night (3.56), Candy (2.84) and Chalk (1.98); add a per-theme `--on-accent` or a darker active fill | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc |
| N29 | P2: `body { touch-action: none }` probably blocks pinch zoom on the whole page, undoing N20; take it off `body` (`#canvas-wrap` keeps `none`) | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc (still to check pinch zoom outside the canvas: N5 step 6) |
| N30 | P2: at 4× CPU throttle `renderLetter` takes 230-330 ms in Lines (every ◀ ▶, pick, Clear), `resize` 250-340 ms, `celebrate` 115-190 ms; cache each item's stroke samples in the 0-100 square | audit 2026-12-23 | M | 2 | done 2026-12-23, 45729bc (still to check timings on a budget tablet) |
| N31 | P2: Blocks makes a new full-size offscreen canvas and ImageData on every render (22 MB each on a 12.9" iPad); reuse one, or free it, to stay under Safari's canvas memory cap | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc (still to check rapid ▶ in Blocks on an iPad) |
| N32 | P2: tracing at 4× throttle drops to about 20-30 fps on a phone and lower on a big tablet; drop `shadowBlur` on the Blocks brush (a third of the frame time there) and write the progress bar once per frame | audit 2026-12-23 | S | 2 | done 2026-12-23, 45729bc (still to check frame rate on a budget tablet) |
| N33 | P2: landscape phones leave a small drawing area (390×844: canvas 264 px tall, letter 164 px; 568×320: 172 and 107 px, as the bottom bar wraps to two rows); keep one row or side columns when short | audit 2026-12-23 | M | 2 | done 2026-12-23, 45729bc |
| N34 | P3: picker letter buttons are 35 px wide on a 320 px phone (7 columns); use 6 under 360 px | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc |
| N35 | P3: ◀, the item and ▶ (and the set button) are 2-4 px apart, so a child's slip opens the picker or changes set, and ◀ ▶ clear the trace; widen the gaps where the bar has room | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc |
| N36 | P3: a 12-letter word shrinks to 7 px on a 320 px phone (11 px at 390 px), too small to see the current letter; show a window of the word or give it its own row | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc |
| N37 | P3: the start dot's stroke number is 3.56:1 in Night, and `#start-hint` is not `aria-hidden` (screen readers read a stray "1") | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc |
| N38 | P3: `#stars-display` is a live region whose text is ⭐ emoji, so its "N stars" label may not be what is announced; put hidden text inside | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc (still to check what VoiceOver and TalkBack say) |
| N39 | P3: Paper's Lines guide is 2.35:1 on the page (non-text 3:1); a deeper blue | audit 2026-12-23 | S | 1 | done 2026-12-23, 45729bc |

## Decisions (Nick, 2026-12-16)

- Commit, push to GitHub (`gizmo2222/number-tracer`, public like letter-tracer), deploy, and update the
  metacrystal.com pages that link to it.
- Deploy with the metacrystal.com site's existing login, not new secrets for this repo. GitHub secrets cannot
  be read back, so the site's `DEPLOY_KEY` cannot be copied: `tools/deploy.ps1` uploads from Nick's machine
  with the `metacrystal-dh` SSH host instead, and the workflow only runs the tests.

- A sibling app, not a mode inside letter-tracer; letter-tracer is read-only from here.
- One HTML file, no build step, no server code, finger or mouse: as letter-tracer.
- Shapes are out of scope for now (N9).

## Decisions (Nick, 2026-12-17)

- N6: after a star the message fades at 1.8 s, as before, but the ten frame stays until the child taps
  anywhere, starts a new trace or moves to another number.
- N11: MIT licence, copyright holder `gizmo2222` (the GitHub account).
- N19: fit the digits, not the whole 0-100 square, to the screen, so they grow on a portrait phone; the
  size buttons keep working.
- N21: leave Blocks scoring as it is. Scrubbing far past a thin 1 is not tracing it, and one pass along it
  already earns a star.
- N9: shapes stay out of scope until Nick asks for them.

## Decisions (Nick, 2026-12-21)

- N9: build the shapes set ("build it").
- N22: merge letter-tracer and number-tracer, with the set chosen in Settings ("there's really no reason
  for them to be separate"). This reverses the 2026-12-16 decision to keep a sibling app.
- N22 design (docs/MERGE.md): build it in this repo and rename it Tracer (metacrystal.com/tracer.html,
  `gizmo2222/tracer`); the set is chosen in Settings and also by a top-bar button; the old pages redirect
  with their set preselected; letter-tracer is archived once Tracer is live.
- N22 step 1 (built 2026-12-21): a tap on a Settings tile or swatch applies it and closes Settings, as the
  theme overlay did. The set button shows 123 for the numbers (was 12). letter-tracer's stars are added once;
  on a first visit its theme, mode and size are taken too. The storage key stays `numbertracer:v1` until step 3.

## N5 checklist (Nick, on a real phone and a tablet)

Open https://metacrystal.com/tracer.html?set=numbers after the deploy (the app is Tracer since N22 step 3).
On each device:

1. Lines mode: trace every number 0-9. Each one earns a star, and the ten frame shows the right number of
   dots. It stays until you tap, and a tap anywhere puts it away (N6).
2. On the phone, held upright, the numbers fill most of the width at the default size (N19). Try − down
   to the smallest and + up to the largest: nothing runs off the screen.
3. Blocks mode: colour in a few numbers, including 1, 4 and 8, in one pass each.
4. Trace half a number, then rotate the device. The ink stays on the number. Rotate back.
5. Change theme, mode, size and number, then reload. They come back as you left them.
6. Pinch to zoom on the top bar: the page zooms (N20). Pinching on the drawing area should not zoom it.
7. If you can, watch a child trace a few numbers. Note anything they get stuck on, and whether they count
   the dots before tapping on. Then a few letters in each mode (letter-tracer's B6): if Lines H or Blocks
   i, j or l frustrate, note it; the fix is tuning `DETECT_SHARE` or `STROKE_CSS`, then a rerun of
   `node tools/balance.mjs --letters all`.
8. Shapes (N9): tap the **12** button at the top. It turns into ○△ and shows a circle; tap it again and you
   are back on the same number. On a phone held upright the button, ◀, the shape and ▶ all fit on the top bar
   and are easy to hit with a finger.
9. In Lines, trace the circle, square, triangle and star, each from the pulsing dot at the top, going down
   the left side first. Each earns a star, and the ten frame shows 0, 4, 3 and 5 dots. Then trace the square
   starting halfway up its right side, still going the arrow's way round: that earns a star too. The wrong
   way round should colour nothing in.
10. The star in one line is the hardest: note whether a child can follow it, or loses the way at the
    crossings. Try Blocks on the star and the triangle too, and the shape picker (tap the shape at the top).

11. Letters (N22 step 2; on the deployed Tracer page once step 3 is live): tap ⚙. The five tiles (ABC
    Capitals, abc Small letters, 123 Numbers, Shapes, Animals) sit in one row on the phone held upright,
    every name readable, each easy to hit. Pick each tile once; then tap the set button at the top: it steps
    ABC, abc, 123, ○△, the fish and cat, and round again, each set where you left it.
12. Trace a few capitals and small letters in Lines (try E, M, d, i, j, g, y), each from the pulsing dot:
    each earns a star. Then a few in Blocks. Small letters sit on the line: a is shorter than b, and g's
    tail hangs below. Then do steps 4 and 5 on a capital and on a small letter too (letter-tracer's B2:
    both cases, both modes, a resize, a reload).
13. Word mode: on a letter set, tap the letter at the top, type your child's name in the box and tap
    **Trace it**. The name shows at the top with the current letter underlined, a star moves on to the next
    letter, and the last one says "You wrote ...!". ◀ ▶ move within the name. A long name (try 12 letters)
    still fits between the arrows on the phone. Tapping the set button leaves the name (it stays in the box).
14. If this phone or tablet used letter-tracer before: the letter and name it was on come back on the
    letter sets, its stars are added, and (only if it was used before 6 Dec 2026) a dated note about the
    new stroke order shows once above the letter until you tap OK.

15. The old addresses (N22 step 3): open https://metacrystal.com/number-tracer.html and
    https://metacrystal.com/letter-tracer.html. Each lands on https://metacrystal.com/tracer.html, on 123
    and on ABC. A bare https://metacrystal.com/tracer.html on a phone that never used either app starts on
    ABC; on one that did, it opens where it was left. A home-screen shortcut to an old page still works.

16. Animals (N23; on the deployed page): pick the Animals tile. In Lines, trace all eight (fish, cat, dog,
    pig, rabbit, duck, owl, turtle) from the pulsing dot; each earns a star. Colour a few in Blocks. Note any
    animal a child cannot name, and any short stroke (an eye, a nostril) that is too fiddly for a finger.

Report what failed and on which device; the row closes when every step passes.

## Done

- **N1-N3** (2026-12-16): built in one session. The engine is unchanged apart from removals and the ten frame
  (`showCount`); its names keep "letter". Digit strokes: HWT's *Letter Formation Charts* (2008), text only,
  per README.md's table; 0's direction from the OT Toolbox. Letter-tracer's flag 1, slanted 4, and 6 and 8
  starting upper right were changed to match HWT. Suite: 132 Playwright tests green (one per digit in each mode),
  100% of script lines covered; balance run (phone, sizes 0 and 6) breaks no rule. 62 mutants match; not yet run (N10).
- **N6, N10, N11, N19-N21** (2026-12-17): N20 by a worker (label in name, Tab trapped in dialogs, pinch
  zoom allowed). N6, N19 and the MIT licence after Nick's decisions above. N10: the full mutation run on
  `8cfccd0` killed 61 of 63 mutants; M52 (a rescale may star) and M60 (a star mid-stroke) survived, and
  `tests/backlog.spec.mjs` now kills both. Suite: 173 tests. Balance run after N19 (7,440 scenarios): every rule holds;
  overshooting the Blocks 1 by 10 px now stars 50% of the time (was a third).
- **N9** (2026-12-21, Nick's "build it"): a second set, circle, square, triangle and star (`PATHS_SH`), on the
  same engine. A **12** / ○△ button in the top bar switches sets (letter-tracer's case-button pattern), each
  set keeps its place, and the picker shows the four shapes drawn from their paths. Scheme (README "Shapes
  and stroke order"): one closed stroke each, from the top, down the left first (anticlockwise, as the 0);
  a lap may start anywhere going that way. After a star the ten frame counts corners (the star's points).
  Suite: 208 tests (35 new in `tests/shapes.spec.mjs`), script lines 100% covered. `tools/screens.mjs`
  traces each shape to a star by touch at phone and tablet size in both modes. The hands-on check is in N5.
- **N22** (2026-12-21 to 2026-12-22, Nick's choice): letter-tracer and number-tracer are one app, Tracer, at
  metacrystal.com/tracer.html; the old pages redirect with their set (steps 1-3: MERGE.md). Step 4: from
  letter-tracer's `docs/BACKLOG.md`, B2 (phone and tablet check) went into N5's step 12 and B6 (watch a
  child) into N5's step 7; B4 and B8 (its SFTP secrets) lapse with its deploy workflow. Its done rows stay
  in that repo's history. GitHub, each with Nick's OK on 2026-12-22: its deploy workflow disabled, a "moved
  to Tracer" README note pushed (ea71d70; no run started, letter-tracer.html still the redirect), the repo
  archived.
- **N23** (2026-12-23, 4f6c787): a fifth set, Animals: fish, cat, dog, pig, rabbit, duck, owl and turtle (`PATHS_AN`,
  two to four strokes each, README "Animals and strokes"), on the same engine, with no ten frame. Its tile
  makes five in Settings (they still fit a 320 px phone). `tests/animals.spec.mjs` traces each to a star in
  both modes, and each was looked at in the running app in both. Merged, pushed and deployed on 2026-12-23
  with Nick's OK (3c703d3; `tools/deploy.ps1` checked all three live pages).
- Audit 2026-12-23 (N24-N39): fixed in 45729bc, merged, pushed and deployed on 2026-12-23 with Nick's OK
  (3cfc64b; `tools/deploy.ps1` checked all three live pages). The rows' device checks are still open.
