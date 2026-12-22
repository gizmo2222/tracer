# Merge letter-tracer and number-tracer into one app (N22)

Nick, 2026-12-21: "merge letter and number tracer and just allow the tracing set to be chosen from the
settings, letters, numbers, shapes, animals, whatever we want to add. There's really no reason for them to
be separate." This reverses the 2026-12-16 decision that number-tracer is a sibling app and letter-tracer
is read-only from here. Status: approved by Nick on 2026-12-21 with the choices below. Nothing is built yet.

## Nick's choices (2026-12-21)

- Home: this repo (number-tracer), renamed. The app is **Tracer**: page metacrystal.com/tracer.html, repo
  `gizmo2222/tracer`.
- Choosing the set: in **Settings, plus a top-bar button** that cycles through the sets for a quick switch
  (point 3 below, amended).
- Old pages: `letter-tracer.html` and `number-tracer.html` redirect to the new page with their set
  preselected, the site's links are updated, and the letter-tracer repo is archived.

## Where things stand

- letter-tracer (`gizmo2222/letter-tracer`, metacrystal.com/letter-tracer.html, key `lettertracer:v1`):
  capitals, small letters and numbers as three sets on one cycling button, trace-your-own-word mode (B13),
  school stroke order on 13 letters (B11). No commit since number-tracer was copied from it on 2026-12-16.
  It deploys from GitHub Actions with SFTP secrets (its B4 and B8 are about those secrets).
- number-tracer (this repo, metacrystal.com/number-tracer.html, key `numbertracer:v1`): the same engine plus
  every fix since 2026-12-16: closed loops start anywhere (N12), Blocks drawn from the paths (N13), each set
  fitted to the screen (N19), accessibility (N20), the ten frame (N3, N6), HWT digits (N2), and shapes (N9).
  It deploys with `tools/deploy.ps1` over the site's SSH login, with no repo secret.

## Proposal

1. **One app, built in this repo.** Its engine already has every fix and a second set, so porting the
   letters (`PATHS_UC`, `PATHS_LC`, B11's stroke order) and word mode across is the smaller job. Porting six
   days of engine fixes back into letter-tracer would be bigger. Rename the repo and the app to Tracer
   (GitHub keeps a redirect from the old name).
2. **Sets are data.** One `SETS` registry replaces `isShapes` and the `DIGITS` / `SHAPES` special cases:

   ```js
   const SETS = {
     upper:   { label: 'ABC',  noun: 'letter', items: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], paths: PATHS_UC, box: UC_BOX },
     lower:   { label: 'abc',  noun: 'letter', items: [...'abcdefghijklmnopqrstuvwxyz'], paths: PATHS_LC, box: LC_BOX },
     numbers: { label: '123',  noun: 'number', items: [...'0123456789'], paths: PATHS_DG, box: DIGIT_BOX, count: i => [i, 'dot'] },
     shapes:  { label: 'Shapes', noun: 'shape', items: ['circle', ...], paths: PATHS_SH, box: SHAPE_BOX, count: i => [...] },
   };
   ```

   `getLetter`, `getPathStr`, `letterTransform`, the picker, ◀ ▶ and `celebrate` all read the current set.
   Adding animals later means adding one entry and its paths, with no engine change. `count` is optional:
   the ten frame shows only for sets that have one.
3. **The set is chosen in Settings.** The 🎨 button becomes ⚙ Settings, a dialog with "What to trace" (big
   tiles: ABC, abc, 123, shapes) above the theme swatches. The top-bar set button stays as well (Nick's
   choice): it cycles through the sets in `SETS` order and shows the current set's label, like N9's
   12 / ○△ button. Word mode stays in the picker of the two letter sets.
4. **Saved settings carry over.** A new key holds `set` and each set's own position. On the first visit it
   reads `lettertracer:v1` and `numbertracer:v1` (same origin, so both are readable): their stars are added
   together and the rest is taken from whichever exists. The old keys are left as they are.
5. **One page, old links still work.** The app is served at metacrystal.com/tracer.html. `letter-tracer.html` and
   `number-tracer.html` become one-line redirects to it with the set preselected (`?set=upper`,
   `?set=numbers`), so bookmarks and the site's links keep working. The metacrystal.com Projects and Steven
   pages then link to the new page. Deploy stays `tools/deploy.ps1`.
6. **letter-tracer is archived** on GitHub once the merged app is live (read-only, history kept). Its open
   rows move here: B2 joins N5's hands-on check, B6 (watch a child) joins N5's step 7, and B4 and B8 lapse
   because their secrets go away with its workflow.

## Risks

- Letters under this engine look different in Blocks (stroked paths rather than the system font, N13), and
  N19's fit changes their size. A balance run on the letters (`tools/balance.mjs`) and screenshots of every
  set are part of the build.
- Animals are a content job, not an engine job: a recognisable animal outline that a 4-year-old can trace in
  a few strokes has to be drawn by hand in the 0-100 square. It is its own backlog row (N23), after the merge.
- The test suites overlap. letter-tracer's word, letter and B11 specs come across; digit specs are taken
  from this repo.

## Plan (after approval)

| Step | What | Size |
|---|---|---|
| 1 | `SETS` registry, Settings dialog with the set tiles, prefs migration; numbers and shapes on it, all tests green | M |
| 2 | Port capitals, small letters, B11's stroke order and word mode, with their specs; balance run and screenshots | M |
| 3 | Rename, redirect pages, deploy, site links (Nick's OK for each push, deploy and rename) | S |
| 4 | Archive letter-tracer and move its open rows (Nick's OK) | S |

## Step 4: what was done (2026-12-22)

- letter-tracer's open rows (its `docs/BACKLOG.md`): B2 is in N5's step 12, B6 in N5's step 7; B4 and B8
  lapse with its deploy workflow. CLAUDE.md now calls letter-tracer an archived, read-only source.
- GitHub, each with Nick's OK: its deploy workflow disabled first, so no push could overwrite the
  letter-tracer.html redirect; a "moved to Tracer" README note pushed (ea71d70, no run started, the
  redirect unchanged); then `gh repo archive gizmo2222/letter-tracer`.

## Step 3: what was built (2026-12-22)

- **The name.** The page title, meta description, top-bar title, README and CLAUDE.md say Tracer; the
  test harness's package name is `tracer`. The storage key stays `numbertracer:v1` (renaming it would need
  one more one-time read and buys nothing a visitor sees).
- **Default set.** A new visitor on a bare tracer.html starts on capitals (`upper`), the first set in
  `SETS` order, as letter-tracer did. Specs written for numbers open it with `?set=numbers` (`loadApp`).
- **`?set=`** (`readSetParam`, after `loadPrefs`): `upper`, `lower`, `numbers`, `shapes`, any case, and
  the aliases `letters`, `capitals`, `small`, `digits` (letter-tracer's word for its numbers) in
  `SET_ALIASES`. It always wins over the saved set (the link says which set to open) and leaves word mode,
  as choosing a set does; each set keeps its place. A bad value is ignored. The parameter is then taken off
  the address (`history.replaceState`), so a reload keeps whatever the child picks next. Nick may prefer
  "only on a first visit": then a returning visitor from an old bookmark keeps their own set. It is a
  one-line change in `readSetParam`.
- **Redirects** (`redirects/number-tracer.html`, `redirects/letter-tracer.html`): one script under the
  page's own CSP hash sends the visitor to `tracer.html` with the rest of the query and the hash, adding
  `set=numbers` or `set=upper` when there is no `set`; with script off a `<noscript>` refresh goes to the
  same place and a plain link shows. `noindex`. `tests/tracer.spec.mjs` loads them beside a copy of the app.
- **Deploy.** `tools/deploy.ps1` uploads `index.html` as `tracer.html` and the two redirects under the old
  names in one SFTP batch, then checks each live file's SHA-256.
- **Site links** (`F:\dev\metacrystal-site`, branch `claude/tracer-links`): the Projects and Steven pages
  keep their two cards, now titled "Tracer: handwriting practice for letters / for numbers" and linking to
  `/tracer.html?set=upper` and `?set=numbers`; the screenshots are the old ones. One Tracer card with a new
  screenshot is a possible later change.
- **letter-tracer's own deploy.** Its GitHub Actions workflow uploads its `index.html` to
  `letter-tracer.html` on a push to its main, which would overwrite the redirect. Nothing may be pushed
  there before step 4 archives it.

## Step 2: what was built (2026-12-22)

- **Sets.** `upper` (Capitals, mark ABC) and `lower` (Small letters, mark abc) come first in `SETS`, so the
  set button and the Settings tiles go ABC, abc, 123, Shapes. Their paths are letter-tracer's `PATHS_UC` and
  `PATHS_LC` unchanged (B11's order included). Each set is fitted by its own common box (`UC_BOX`
  [5, 5, 95, 96], `LC_BOX` [10, 5, 90, 97]), so a small a sits on the line below the x-height, as in
  letter-tracer. The letters have no `count`, so no ten frame. The default set for a new visitor stayed
  `numbers` until step 3 (the page is still number-tracer.html; `?set=` will pick).
- **Word mode** (`word`, `wordPos`, `wordOn`, `traceWord`, `stepWord`, `applyWordLetter`) is offered in the
  picker of a set with `words: true`. Each letter of the word puts its own set on screen by its case.
  Choosing another set (the set button or a Settings tile) leaves word mode and keeps the word, as picking
  a single letter does. letter-tracer disabled its case button in word mode instead; here the set button
  stays a way out, since Settings can switch sets too.
- **B11 note.** `#shapes-note` shows to letter-tracer visitors whose saved `shapes` revision is below
  `SHAPES_VERSION` (they learned the old order); it is saved here as `strokeNote` (our own old key `shapes`
  was the pre-N22 numbers/shapes flag). New visitors and number-tracer's own never see it.
- **Settings tiles.** Four tiles in one row: 84 px wide, narrowing to share the width below 420 px (64 px
  at 320, 78 px at 375); names may take two lines. Settings fits without scrolling at 320x568, 375x667
  and 667x375 (tested). Below 360 px the top bar's gaps tighten so a 12-letter word fits between the arrows.
- **Prefs.** `placesMerged` records a second, one-time read of `lettertracer:v1` (step 1's `lettersMerged`
  stays for the stars, so a step-1 browser gets its places without its stars counted twice): its one
  `letter` lands in both letter sets, its word and place in it come across, and its B11 revision. On a
  first visit here its set (capitals, small letters or numbers from `upper` / `digits`), its number and
  whether word mode was on come too.
- **Tests and tools.** `tests/letters.spec.mjs` (every letter in Lines, along its strokes in Blocks and
  coloured in, in-page; `LETTER_STARTS` for all 52; B11; picker; letter-tracer's places) and
  `tests/word.spec.mjs` (letter-tracer's word spec, adapted). `tools/balance.mjs --letters upper|lower|all`.
  Mutants M68-M86 (M64 updated). The per-letter stroke-order evidence is copied to `docs/research/letter-stroke-order.md`.
- **Balance run** (2026-12-22, `node tools/balance.mjs --only phone,tablet --letters all`, sizes 0, 2, 4, 6,
  seed 1; 30,752 scenarios over 62 items): every rule holds (exact Lines trace, wobble up to 10 px, one pass
  along in Blocks with and without a 10 px wobble, colouring in up to 25 px gaps, half coloured never stars,
  reversed never finishes, screen and square scribbles never star). Letters only (416 runs each): Lines
  exact 100%, wobble 10 px 100%, wobble 25 px 85%, shifted 20 px 77%, need mean 0.82 (min 0.73); Blocks one
  pass 100%, with a 10 px wobble 100%, colouring in at 25 px gaps 100%, at 45 px 92%, 70% coloured 30%,
  overshooting each edge by 10 px 74%. The weakest at that overshoot are the thin letters J U i j l (38%),
  as the 1 was in N21 (Nick decided against changing it: one pass along already stars). The letters fit
  the screen by their own box (N19) and colour in through N13's stroked paths with no tuning change.
