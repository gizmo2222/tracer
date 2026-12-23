// Scoring, feedback and the start hint (phase 3: paths no earlier test checked).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, strokePoints, densify, mouseStroke, scribbleOffLetter } from './helpers.mjs';

const overlay = page => page.locator('#celebration-overlay');
const message = page => page.locator('#celebration-msg');

// Loads the app with a fake clock, then stops time so timers fire only on runFor
const T0 = new Date('2026-01-01T00:00:00Z');
async function loadPaused(page, prefs) {
  await page.clock.install({ time: T0 });
  await loadApp(page, prefs);
  await page.clock.pauseAt(new Date(T0.getTime() + 60_000));
}

test.describe('with a fake clock', () => {

  test('a star shows a message and confetti, then both clear', async ({ page }) => {
    await loadPaused(page);
    await traceLetter(page);
    const s = await state(page);
    expect(s).toMatchObject({ celebrated: true, totalStars: 1 });
    await expect(overlay(page)).toHaveClass(/active/);
    await expect(message(page)).not.toHaveClass(/retry/);
    const text = await message(page).textContent();
    expect(await page.evaluate(() => CELEB_MESSAGES)).toContain(text);
    await expect(page.locator('.confetti-piece')).toHaveCount(55);
    await expect(page.locator('#stars-display [aria-hidden="true"]')).toHaveText('⭐');
    await expect(page.locator('#stars-display .sr-only')).toHaveText('1 star');

    await page.clock.runFor(1700);
    await expect(message(page)).not.toHaveClass(/faded/);
    await page.clock.runFor(200);
    // N6: the message fades at 1.8 s; the ten frame stays (tests/backlog.spec.mjs)
    await expect(message(page)).toHaveClass(/faded/);
    await expect(page.locator('#count-frame')).toBeVisible();
    await expect(page.locator('.confetti-piece')).toHaveCount(55);
    await page.clock.runFor(400);
    await expect(page.locator('.confetti-piece')).toHaveCount(0);
  });

  test('finishing the letter with most ink off it says try again, then starts over', async ({ page }) => {
    await loadPaused(page, { digit: 7 });   // a short one-stroke number: three mouse traces stay quick under load
    await scribbleOffLetter(page, 12);   // enough to sink a 7's accuracy below 0.6
    expect((await state(page)).currentStroke).toBe(0);   // scribbling does not trace
    await traceLetter(page);
    let s = await state(page);
    expect(s.accuracy).toBeLessThan(0.6);
    expect(s).toMatchObject({ celebrated: false, totalStars: 0, retrying: true });
    await expect(overlay(page)).toHaveClass(/active/);
    await expect(message(page)).toHaveClass(/retry/);
    expect(await page.evaluate(() => RETRY_MESSAGES)).toContain(await message(page).textContent());

    // Ink during the message is ignored
    const inkBefore = s.inkLog;
    await traceLetter(page);
    expect((await state(page)).inkLog).toBe(inkBefore);

    await page.clock.runFor(1500);
    expect((await state(page)).retrying).toBe(true);
    await page.clock.runFor(200);
    s = await state(page);
    expect(s).toMatchObject({ retrying: false, inkLog: 0, currentStroke: 0, coverage: 0, inkOn: 0, inkOff: 0 });
    await expect(overlay(page)).not.toHaveClass(/active/);

    // A clean trace now earns the star
    await traceLetter(page);
    expect(await state(page)).toMatchObject({ celebrated: true, totalStars: 1 });
  });

  test('changing number during the try-again message cancels it', async ({ page }) => {
    await loadPaused(page);
    await scribbleOffLetter(page, 40);
    await traceLetter(page);
    expect((await state(page)).retrying).toBe(true);
    await page.getByRole('button', { name: 'Next number' }).click();
    expect((await state(page)).retrying).toBe(false);
    await expect(overlay(page)).not.toHaveClass(/active/);
    await page.clock.runFor(2000);
    expect(await state(page)).toMatchObject({ letter: '1', retrying: false });
  });

  test('the Blocks start dot fades after three seconds; the Lines one stays', async ({ page }) => {
    await loadPaused(page, { lineMode: false });
    await page.getByRole('button', { name: 'Clear' }).click();   // places a fresh dot at the paused time
    await expect(page.locator('.start-pulse')).toHaveCount(1);
    await page.clock.runFor(2900);
    await expect(page.locator('.start-pulse')).toHaveCount(1);
    await page.clock.runFor(200);
    await expect(page.locator('.start-pulse')).toHaveCount(0);
    await page.locator('#mode-btn').click();
    await page.clock.runFor(5000);
    await expect(page.locator('.start-pulse')).toHaveCount(1);
  });
});

test('a number earns only one star however often it is traced', async ({ page }) => {
  await loadApp(page);
  await traceLetter(page);
  await traceLetter(page);
  expect((await state(page)).totalStars).toBe(1);
});

test('the start dot numbers each stroke and goes when the number is done', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  const dot = page.locator('.start-pulse');
  await expect(dot).toHaveText('1');
  const pts = await strokePoints(page);
  await mouseStroke(page, densify(pts[0]));
  await expect(dot).toHaveText('2');
  await mouseStroke(page, densify(pts[1]));
  await expect(dot).toHaveCount(0);
});

test('a one-stroke number has an unnumbered start dot', async ({ page }) => {
  await loadApp(page, { digit: 7 });
  expect((await state(page)).strokeCount).toBe(1);
  await expect(page.locator('.start-pulse')).toHaveCount(1);
  await expect(page.locator('.start-pulse')).toHaveText('');
});

test('strokes out of order do not count', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  const pts = await strokePoints(page);
  await mouseStroke(page, densify(pts[1]));
  const s = await state(page);
  expect(s.currentStroke).toBe(0);
  expect(s.celebrated).toBe(false);
});

test('the progress bar follows the strokes done in Lines mode', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  const width = () => page.evaluate(() => parseFloat(document.getElementById('progress-bar').style.width));
  expect(await width()).toBe(0);
  const pts = await strokePoints(page);
  await mouseStroke(page, densify(pts[0]));
  const s = await state(page);
  expect(s.coverage).toBeGreaterThan(0.2);
  expect(s.coverage).toBeLessThan(0.7);
  expect(await width()).toBeCloseTo(s.coverage * 100, 3);
});

test('the progress bar fills at the Blocks threshold, not at 100%', async ({ page }) => {
  await loadApp(page, { lineMode: false });
  const r = await page.evaluate(() => {
    const keys = [...letterBuckets];
    const need = Math.ceil(keys.length * COVER_THRESHOLD);
    const half = Math.floor(need / 2);
    keys.slice(0, half).forEach(k => coveredBuckets.add(k));
    updateProgress(false);
    const atHalf = parseFloat(document.getElementById('progress-bar').style.width);
    keys.slice(half, need).forEach(k => coveredBuckets.add(k));
    updateProgress(false);
    return { atHalf, expectHalf: half / keys.length / COVER_THRESHOLD * 100,
             full: parseFloat(document.getElementById('progress-bar').style.width) };
  });
  expect(r.atHalf).toBeCloseTo(r.expectHalf, 3);
  expect(r.full).toBe(100);
});

// The thresholds themselves, driven in the page so the boundaries are exact
test.describe('thresholds', () => {
  test('accuracy is the share of ink on the letter, and 1 with no ink', async ({ page }) => {
    await loadApp(page);
    expect(await page.evaluate(() => accuracy())).toBe(1);
    expect(await page.evaluate(() => { inkOn = 3; inkOff = 1; return accuracy(); })).toBe(0.75);
  });

  test('a finished letter with accuracy exactly at the minimum earns the star', async ({ page }) => {
    await loadApp(page);
    const at = await page.evaluate(() => {
      currentStroke = strokes.length;
      inkOn = ACCURACY_MIN * 100; inkOff = 100 - inkOn;
      updateProgress();
      return celebrated;
    });
    expect(at).toBe(true);
  });

  test('just under the minimum does not, and lifting the finger says try again', async ({ page }) => {
    await loadApp(page);
    const r = await page.evaluate(() => {
      currentStroke = strokes.length;
      inkOn = ACCURACY_MIN * 100 - 0.01; inkOff = 100 - inkOn;
      updateProgress();
      const c = celebrated;
      isDrawing = true; endDraw();
      return { c, retry: !!retryTimer };
    });
    expect(r).toEqual({ c: false, retry: true });
  });

  test('lifting the finger before the letter is finished says nothing', async ({ page }) => {
    await loadApp(page);
    const r = await page.evaluate(() => {
      currentStroke = strokes.length - 1;
      inkOn = 0; inkOff = 100;
      isDrawing = true; endDraw();
      return !!retryTimer;
    });
    expect(r).toBe(false);
  });

  test('Blocks completes at exactly the cover threshold, not one bucket before', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const r = await page.evaluate(() => {
      const keys = [...letterBuckets];
      const need = Math.ceil(keys.length * COVER_THRESHOLD - 1e-9);
      keys.slice(0, need - 1).forEach(k => coveredBuckets.add(k));
      const before = isComplete();
      coveredBuckets.add(keys[need - 1]);
      return { before, at: isComplete(), cov: getCoverage() };
    });
    expect(r.before).toBe(false);
    expect(r.at).toBe(true);
    expect(r.cov).toBeGreaterThanOrEqual(0.8);
  });

  test('Blocks coverage exactly equal to the cover threshold completes the letter', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const r = await page.evaluate(() => {
      // 8 of 10 buckets is exactly 0.8 as a double, so only >= (not >) counts it as done
      const keys = [...letterBuckets].slice(0, 10);
      letterBuckets = new Set(keys);
      coveredBuckets = new Set(keys.slice(0, 8));
      return { cov: getCoverage(), done: isComplete() };
    });
    expect(r.cov).toBe(0.8);
    expect(r.done).toBe(true);
  });

  test('Lines coverage counts finished strokes whole and the current one to its frontier', async ({ page }) => {
    await loadApp(page, { digit: 4 });
    const r = await page.evaluate(() => {
      currentStroke = 1;
      strokes[1].frontier = 4;
      const total = strokes.reduce((a, s) => a + s.pts.length, 0);
      return { got: getCoverage(), want: (strokes[0].pts.length + 5) / total };
    });
    expect(r.got).toBeCloseTo(r.want, 10);
  });

  test('a stroke starts only within reach of its first point, not its second', async ({ page }) => {
    await loadApp(page, { digit: 7 });   // an open stroke: a closed loop starts anywhere
    const r = await page.evaluate(() => {
      const [p0, p1] = strokes[0].pts;
      const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const R = hitRadius(), out = R + Math.min(1, d / 2);   // just out of reach of p0, in reach of p1
      const at = k => [p0[0] + (p1[0] - p0[0]) / d * k, p0[1] + (p1[1] - p0[1]) / d * k];
      const [x, y] = at(out);
      const nearP1 = Math.hypot(x - p1[0], y - p1[1]) <= R;
      markCoverageLine(x / dpr, y / dpr);
      const outside = strokes[0].frontier;
      const [ix, iy] = at(R - 0.5);
      markCoverageLine(ix / dpr, iy / dpr);
      return { nearP1, outside, inside: strokes[0].frontier };
    });
    expect(r.nearP1).toBe(true);
    expect(r.outside).toBe(-1);
    expect(r.inside).toBeGreaterThanOrEqual(0);
  });

  test('Blocks ink far from the letter colours nothing and counts as off', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const r = await page.evaluate(() => {
      const on = markCoverageBlock(5, 5);   // the canvas corner, well clear of the letter
      return { on, covered: coveredBuckets.size, coverage: getCoverage() };
    });
    expect(r).toEqual({ on: false, covered: 0, coverage: 0 });
    await scribbleOffLetter(page, 20);
    const s = await state(page);
    expect(s.coverage).toBe(0);
    expect(s.inkOn).toBe(0);
    expect(s.inkOff).toBeGreaterThan(0);
  });

  test('the Blocks brush colours the buckets its circle touches, not the square around it', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const r = await page.evaluate(() => {
      for (let b = 0; b < gridCols * gridRows; b++) letterBuckets.add(b);   // every bucket counts
      coveredBuckets.clear();
      const cx = drawCanvas.width / dpr / 2, cy = drawCanvas.height / dpr / 2;
      markCoverageBlock(cx, cy);
      const px = cx * dpr, py = cy * dpr, rad = blockWidth() * BLOCK_REACH;
      const cW = cellPx, cH = cellPx;
      const far = [...coveredBuckets].filter(b => {
        const bx = b % gridCols, by = Math.floor(b / gridCols);
        const nx = Math.max(bx * cW, Math.min(px, (bx + 1) * cW));
        const ny = Math.max(by * cH, Math.min(py, (by + 1) * cH));
        return Math.hypot(nx - px, ny - py) > rad;
      });
      const square = (2 * Math.ceil(rad / cW) + 1) * (2 * Math.ceil(rad / cH) + 1);
      return { far, covered: coveredBuckets.size, square };
    });
    expect(r.far).toEqual([]);
    expect(r.covered).toBeGreaterThan(0);
    expect(r.covered).toBeLessThan(r.square);
  });

  test('the Blocks start dot sits where the first stroke of the number starts', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const off = await page.evaluate(() => {
      const out = [];
      for (let d = 0; d <= 9; d++) {
        pickLetter(d);
        const [, x, y] = PATHS_DG[d].match(/M([\d.]+),([\d.]+)/);
        const want = fromLetterSpace([+x, +y]), [hx, hy] = blockStartPoint();
        out.push(Math.round(Math.hypot(hx / dpr - want.x, hy / dpr - want.y)));
      }
      return out;
    });
    expect(off).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  test('letter space and canvas px round-trip', async ({ page }) => {
    await loadApp(page);
    const r = await page.evaluate(() => {
      const p = fromLetterSpace([25, 75]);
      const back = toLetterSpace(p);
      const c = fromLetterSpace([50, 50]);
      return { back, c, w: drawCanvas.width / dpr, h: drawCanvas.height / dpr };
    });
    expect(r.back[0]).toBeCloseTo(25, 6);
    expect(r.back[1]).toBeCloseTo(75, 6);
    expect(r.c.x).toBeCloseTo(r.w / 2, 6);   // the letter is centred
    expect(r.c.y).toBeCloseTo(r.h / 2, 6);
  });
});

// The tuning constants are documented in README.md; tests that read them from the page would follow a
// changed value, so this pins the page to the documented table.
test('the tuning constants match the table in README.md', async ({ page }) => {
  const fs = await import('node:fs');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const documented = Object.fromEntries(
    [...readme.matchAll(/^\| `([A-Z_]+)` \| ([\d.]+) \|/gm)].map(m => [m[1], Number(m[2])]));
  expect(Object.keys(documented).sort()).toEqual(
    ['ACCURACY_MIN', 'BLOCK_REACH', 'BLOCK_WIDTH', 'BUCKETS_PER_LETTER', 'COVER_THRESHOLD', 'DETECT_MIN', 'DETECT_RADIUS', 'DETECT_SHARE',
     'HANDOVER_MOVE', 'OFF_INK_WIDTH', 'ORDER_SLACK', 'PALM_RADIUS', 'STROKE_DONE', 'WORD_MIN_PX']);
  await loadApp(page);
  const names = Object.keys(documented);
  const actual = await page.evaluate(n => Object.fromEntries(n.map(k => [k, eval(k)])), names);
  expect(actual).toEqual(documented);
});
