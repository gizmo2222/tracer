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
