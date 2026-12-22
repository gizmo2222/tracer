// Regression tests for the 2026-12-17 review (docs/BACKLOG.md, N14-N17).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, strokePoints, densify } from './helpers.mjs';

// Fires a synthetic touch event; each touch is [identifier, clientX, clientY]
const touch = (page, type, changed, touches) => page.evaluate(([type, changed, touches]) => {
  const mk = ([id, x, y]) => new Touch({ identifier: id, target: drawCanvas, clientX: x, clientY: y });
  drawCanvas.dispatchEvent(new TouchEvent(type, {
    changedTouches: changed.map(mk), touches: touches.map(mk), targetTouches: touches.map(mk),
    bubbles: true, cancelable: true,
  }));
}, [type, changed, touches]);

const shown = page => page.evaluate(() => ({
  message: document.getElementById('celebration-overlay').classList.contains('active'),
  frame: !document.getElementById('count-frame').hidden,
}));

test('N14: ▶ right after a star hides the message and the ten frame', async ({ page }) => {
  await loadApp(page, { digit: 3 });
  await traceLetter(page);
  expect((await state(page)).celebrated).toBe(true);
  expect(await shown(page)).toEqual({ message: true, frame: true });
  await page.click('#next-btn');
  expect(await shown(page)).toEqual({ message: false, frame: false });
  await page.waitForTimeout(1900);   // the old message timer must not fire into the new number
  expect(await shown(page)).toEqual({ message: false, frame: false });
});

test('N14: Clear right after a star hides them too', async ({ page }) => {
  await loadApp(page, { digit: 1 });
  await traceLetter(page);
  await page.click('#clear-btn');
  expect(await shown(page)).toEqual({ message: false, frame: false });
});

test('N16: the direction arrow sits near each stroke\'s start, clear of the dot, in every digit', async ({ page }) => {
  await loadApp(page, { digit: 0 });
  const far = await page.evaluate(() => {
    const out = [];
    for (let d = 0; d <= 9; d++) {
      setPos.numbers = d;
      renderLetter();
      strokes.forEach((s, i) => {
        const [cx, cy] = drawDirectionArrow(s.pts, 4 * dpr);
        const a = toLetterSpace({ x: cx / dpr, y: cy / dpr });
        const b = toLetterSpace({ x: s.pts[0][0] / dpr, y: s.pts[0][1] / dpr });
        out.push({ d, i, dist: Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 10) / 10 });
      });
    }
    return out;
  });
  expect(far.length).toBeGreaterThan(10);
  for (const f of far) {
    expect(f.dist, `digit ${f.d} stroke ${f.i + 1}`).toBeLessThanOrEqual(20);
    expect(f.dist, `digit ${f.d} stroke ${f.i + 1}`).toBeGreaterThanOrEqual(6);
  }
});

test('N17: Clear by keyboard mid-stroke ends the stroke; later moves do not throw', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await loadApp(page, { digit: 1 });
  const pts = densify((await strokePoints(page))[0]);
  await touch(page, 'touchstart', [[7, ...pts[0]]], [[7, ...pts[0]]]);
  for (const p of pts.slice(1, 6)) await touch(page, 'touchmove', [[7, ...p]], [[7, ...p]]);
  await page.focus('#clear-btn');
  await page.keyboard.press('Enter');
  for (const p of pts.slice(6, 12)) await touch(page, 'touchmove', [[7, ...p]], [[7, ...p]]);
  await touch(page, 'touchend', [[7, ...pts[11]]], []);
  expect(errors).toEqual([]);
  expect(await state(page)).toMatchObject({ inkLog: 0, celebrated: false, retrying: false });

  // The next touch draws as normal and can still earn the star
  await touch(page, 'touchstart', [[8, ...pts[0]]], [[8, ...pts[0]]]);
  for (const p of pts.slice(1)) await touch(page, 'touchmove', [[8, ...p]], [[8, ...p]]);
  await touch(page, 'touchend', [[8, ...pts.at(-1)]], []);
  expect(errors).toEqual([]);
  expect(await state(page)).toMatchObject({ inkLog: 1, celebrated: true, totalStars: 1 });
});
