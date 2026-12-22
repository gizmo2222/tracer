// The numbers 0-9: each traces to a star in Lines and Blocks mode, starts where the handwriting
// sources in README.md say, and a star shows a ten frame with that many dots (counting).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, saved, densify, mouseStroke, passAlong, colourIn, countFrame } from './helpers.mjs';

const display = page => page.locator('#letter-display');

// Where each stroke starts, in the 0-100 square, in writing order. Pinned on purpose: a change to
// PATHS_DG's stroke order must change this table and the README's sources table together.
const STARTS = {
  0: [[50, 5]],              // top, anticlockwise
  1: [[50, 5]],              // top, straight down
  2: [[18, 26]],             // upper left, over the top
  3: [[18, 16]],             // upper left, two bumps
  4: [[24, 5], [66, 5]],     // little line down and across, then the big line down
  5: [[28, 5], [28, 5]],     // down and round, hat last
  6: [[50, 5]],              // top, down, then curl up
  7: [[16, 5]],              // across, then down
  8: [[50, 5]],              // top centre, an S, then back up
  9: [[80, 30]],             // round, then down
};

for (let d = 0; d <= 9; d++) {
  test(`${d} traces to a star in Lines, and the star counts ${d} dot${d === 1 ? '' : 's'}`, async ({ page }) => {
    await loadApp(page, { digit: d });
    await expect(display(page)).toHaveText(String(d));
    const starts = await page.evaluate(() => PATHS_DG[getLetter()].split(/(?=M)/)
      .map(p => p.match(/^M\s*([\d.]+)[ ,]([\d.]+)/).slice(1).map(Number)));
    expect(starts, `stroke starts of ${d}`).toEqual(STARTS[d]);
    expect((await state(page)).strokeCount).toBe(STARTS[d].length);

    expect((await countFrame(page)).hidden).toBe(true);
    await traceLetter(page);
    expect(await state(page)).toMatchObject({ letter: String(d), celebrated: true, totalStars: 1 });
    const want = d === 0 ? 'No dots: zero' : `${d} dot${d === 1 ? '' : 's'}`;
    expect(await countFrame(page)).toEqual({ hidden: false, cells: 10, dots: d, label: want });
  });

  test(`${d} traced once along its strokes earns a star in Blocks`, async ({ page }) => {
    await loadApp(page, { digit: d, lineMode: false });
    for (const s of await passAlong(page)) await mouseStroke(page, densify(s, 8));
    expect(await state(page)).toMatchObject({ letter: String(d), isLineMode: false, celebrated: true, totalStars: 1 });
  });

  test(`${d} coloured in earns a star in Blocks`, async ({ page }) => {
    await loadApp(page, { digit: d, lineMode: false });
    await colourIn(page);
    expect(await state(page)).toMatchObject({ letter: String(d), isLineMode: false, celebrated: true, totalStars: 1 });
  });
}

test('a number traced backwards does not advance', async ({ page }) => {
  await loadApp(page, { digit: 2 });
  await traceLetter(page, { reverse: true });
  expect(await state(page)).toMatchObject({ letter: '2', currentStroke: 0, celebrated: false });
});

test('5 needs its hat last: the hat first does nothing', async ({ page }) => {
  await loadApp(page, { digit: 5 });
  const pts = await page.evaluate(() => {
    const r = drawCanvas.getBoundingClientRect();
    return strokes[1].pts.map(([x, y]) => [r.left + x / dpr, r.top + y / dpr]);
  });
  await mouseStroke(page, densify(pts));
  expect(await state(page)).toMatchObject({ currentStroke: 0, celebrated: false });
});

// A closed loop (0, 8) starts wherever the finger meets it, going the stroke's way: one lap from
// anywhere earns the star; the wrong way round does nothing.
const loopFrom = (page, at, reverse = false) => page.evaluate(([at, reverse]) => {
  const r = drawCanvas.getBoundingClientRect();
  const ring = strokes[0].base.slice(0, -1).map(([x, y]) => [r.left + x / dpr, r.top + y / dpr]);
  const k = Math.floor(ring.length * at);
  const lap = ring.slice(k).concat(ring.slice(0, k), [ring[k]]);
  return reverse ? lap.reverse() : lap;
}, [at, reverse]);

for (const d of [0, 8]) for (const at of [0.25, 0.5, 0.8]) {
  test(`${d} traced once round from ${at * 100}% of the way earns a star`, async ({ page }) => {
    await loadApp(page, { digit: d });
    await mouseStroke(page, densify(await loopFrom(page, at)));
    expect(await state(page)).toMatchObject({ letter: String(d), celebrated: true, totalStars: 1 });
  });
}

test('0 traced the wrong way round does nothing, wherever it starts', async ({ page }) => {
  await loadApp(page, { digit: 0 });
  await mouseStroke(page, densify(await loopFrom(page, 0.5, true)));
  const s = await state(page);
  expect(s).toMatchObject({ currentStroke: 0, celebrated: false });
  expect(s.coverage).toBeLessThan(0.1);
});

test('0: a touch that goes nowhere, then a lap from elsewhere, earns a star', async ({ page }) => {
  await loadApp(page, { digit: 0 });
  const [p] = await loopFrom(page, 0.6);
  await mouseStroke(page, [p, p]);
  await mouseStroke(page, densify(await loopFrom(page, 0.3)));
  expect(await state(page)).toMatchObject({ celebrated: true, totalStars: 1 });
});

test('a "try again" message hides the counting frame', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  const hidden = await page.evaluate(() => {
    showCount(4);
    showMessage('Stay on the line!', true);
    return document.getElementById('count-frame').hidden;
  });
  expect(hidden).toBe(true);
});

test('◀ ▶ wrap round 0-9 and save the number', async ({ page }) => {
  await loadApp(page, { digit: 9 });
  await page.click('#next-btn');
  expect(await state(page)).toMatchObject({ digitIndex: 0, letter: '0' });
  await page.click('#prev-btn');
  expect(await state(page)).toMatchObject({ digitIndex: 9, letter: '9' });
  await page.click('#prev-btn');
  expect((await state(page)).digitIndex).toBe(8);
  expect((await saved(page)).pos.numbers).toBe(8);
});

test('the picker shows the ten numbers in two rows and picks one', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  await display(page).click();
  await expect(page.locator('#grid-title')).toHaveText('PICK A NUMBER');
  const shown = page.locator('.letter-pick-btn:visible');
  await expect(shown).toHaveText(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
  const tops = await shown.evaluateAll(bs => [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))]);
  expect(tops).toHaveLength(2);
  await expect(page.locator('.letter-pick-btn.active')).toBeFocused();
  await expect(page.locator('.letter-pick-btn.active')).toHaveText('4');
  await expect(page.locator('.letter-pick-btn.active')).toHaveAttribute('aria-pressed', 'true');
  await shown.nth(6).click();
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  expect(await state(page)).toMatchObject({ digitIndex: 6, letter: '6' });
  await expect(display(page)).toHaveAttribute('aria-label', 'Number 6: pick a number');
});

test('a reload keeps the number', async ({ page }) => {
  await loadApp(page);
  for (let i = 0; i < 5; i++) await page.click('#next-btn');
  await page.reload();
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
  expect(await state(page)).toMatchObject({ digitIndex: 5, letter: '5' });
  await expect(display(page)).toHaveText('5');
});

const BAD = [
  ['a number past 9',            { digit: 10 }],
  ['a negative number',          { digit: -1 }],
  ['a fractional number',        { digit: 2.5 }],
  ['a number that is a string',  { digit: '4' }],
];
for (const [name, prefs] of BAD) {
  test(`stored prefs with ${name} fall back to 0`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await loadApp(page, prefs);
    expect((await state(page)).digitIndex).toBe(0);
    expect(errors).toEqual([]);
  });
}
