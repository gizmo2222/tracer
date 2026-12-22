// The letter sets (N22 step 2, from letter-tracer): capitals and small letters each trace to a star in
// Lines and Blocks, start each stroke where the README's letter sources say (13 of them in the order
// letter-tracer's B11 brought in), and letter-tracer's saved places land in the right sets.
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, saved, strokePoints, densify, mouseStroke, seed, LETTER_KEY } from './helpers.mjs';

const display = page => page.locator('#letter-display');

// Where each stroke starts, in the 0-100 square, in writing order. Pinned on purpose: a change to
// PATHS_UC or PATHS_LC's stroke order must change this table and the README's letters section together.
// B11 (letter-tracer, 2026-12-06) set the order of E F I M N T Y d i j q u y: stems first, bowls before
// their stem, dots last.
const LETTER_STARTS = {
  A: [[50, 5], [50, 5], [22, 62]],
  B: [[20, 5], [20, 5], [20, 50]],
  C: [[85, 18]],
  D: [[20, 5], [20, 5]],
  E: [[20, 5], [20, 5], [20, 50], [20, 95]],   // B11
  F: [[20, 5], [20, 5], [20, 50]],             // B11
  G: [[85, 18]],
  H: [[20, 5], [80, 5], [20, 50]],
  I: [[50, 5], [35, 5], [35, 95]],             // B11
  J: [[72, 5]],
  K: [[20, 5], [20, 50], [20, 50]],
  L: [[20, 5]],
  M: [[12, 5], [12, 5]],                       // B11
  N: [[20, 5], [20, 5]],                       // B11
  O: [[50, 5]],
  P: [[20, 5], [20, 5]],
  Q: [[50, 5], [63, 73]],
  R: [[20, 5], [20, 5], [48, 50]],
  S: [[82, 18]],
  T: [[50, 5], [8, 5]],                        // B11
  U: [[20, 5]],
  V: [[8, 5]],
  W: [[5, 5]],
  X: [[8, 5], [92, 5]],
  Y: [[8, 5], [92, 5]],                        // B11
  Z: [[8, 5]],
  a: [[78, 30], [78, 18]],
  b: [[22, 5], [22, 55]],
  c: [[80, 35]],
  d: [[78, 30], [78, 5]],                      // B11
  e: [[18, 48]],
  f: [[72, 8], [32, 40]],
  g: [[78, 28]],
  h: [[20, 5], [20, 48]],
  i: [[50, 27], [50, 8]],                      // B11
  j: [[60, 27], [60, 8]],                      // B11
  k: [[20, 5], [20, 48], [42, 40]],
  l: [[50, 5]],
  m: [[15, 28], [15, 50], [58, 50]],
  n: [[20, 28], [20, 50]],
  o: [[50, 18]],
  p: [[20, 28], [20, 52]],
  q: [[80, 30], [80, 18]],                     // B11
  r: [[20, 28], [20, 48]],
  s: [[78, 32]],
  t: [[50, 5], [28, 32]],
  u: [[20, 28], [80, 28]],                     // B11
  v: [[15, 28]],
  w: [[10, 28]],
  x: [[15, 20], [85, 20]],
  y: [[15, 28], [85, 28]],                     // B11
  z: [[15, 20]],
};
const B11 = 'EFIMNTYdijquy';

const subPaths = d => d.split('M').filter(Boolean).map(s => s.trim().split(/\s+/)
  .map(tok => tok.replace(/^[LQ]/, '').split(',').map(Number)));
const pathOf = (page, ch) => page.evaluate(c => (c === c.toUpperCase() ? PATHS_UC : PATHS_LC)[c], ch);

// Puts one letter on screen, in its own set
const showLetter = (page, ch) => page.evaluate(c => {
  chooseSet(c === c.toUpperCase() ? 'upper' : 'lower');
  setPos[currentSet] = ALPHABET.indexOf(c.toUpperCase());
  renderLetter();
}, ch);

// Every letter of a set, driven in the page through the same input path as a finger (startDraw,
// contDraw, endDraw), for speed. how: 'lines' traces each stroke in order; 'along' runs once along each
// stroke of the path in Blocks; 'colour' colours the solid letter in, row by row. Returns the letters
// that earned no star.
const everyLetter = (page, id, how) => page.evaluate(([id, how]) => {
  const stroke = pts => {
    startDraw({ x: pts[0][0], y: pts[0][1] });
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6));
      for (let j = 1; j <= n; j++) contDraw({ x: ax + (bx - ax) * j / n, y: ay + (by - ay) * j / n });
    }
    endDraw();
  };
  const along = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    document.body.appendChild(svg);
    const out = getPathStr().split(/(?=M)/).map(d => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('d', d);
      svg.appendChild(el);
      const L = el.getTotalLength(), pts = [];
      for (let t = 0; t <= L; t += 2) { const q = el.getPointAtLength(t), p = fromLetterSpace([q.x, q.y]); pts.push([p.x, p.y]); }
      return pts;
    });
    svg.remove();
    return out;
  };
  const rows = () => {
    const out = [];
    for (let cy = 0; cy < mapHeight / dpr; cy += 14) {
      const y = Math.round(cy * dpr);
      for (let x = 0; x < mapWidth;) {
        while (x < mapWidth && !solidAt(x, y)) x++;
        const a = x;
        while (x < mapWidth && solidAt(x, y)) x++;
        if (x > a) out.push([[a / dpr, cy], [(x - 1) / dpr, cy]]);
      }
    }
    return out;
  };
  chooseSet(id);
  isLineMode = how === 'lines';
  const missed = [];
  for (let i = 0; i < curSet().items.length; i++) {
    setPos[id] = i;
    renderLetter();
    const runs = how === 'lines' ? strokes.map(s => s.pts.map(([x, y]) => [x / dpr, y / dpr]))
               : how === 'along' ? along() : rows();
    runs.forEach(stroke);
    if (!celebrated) missed.push(getLetter());
  }
  return missed;
}, [id, how]);

for (const [id, name] of [['upper', 'capital'], ['lower', 'small letter']]) {
  test(`every ${name} starts its strokes where the README says, in writing order`, async ({ page }) => {
    await loadApp(page);
    const got = await page.evaluate(id => Object.fromEntries(SETS[id].items.map(k => [k,
      SETS[id].paths[k].split(/(?=M)/).map(p => p.match(/^M\s*([\d.]+),([\d.]+)/).slice(1).map(Number))])), id);
    const want = Object.fromEntries(Object.entries(LETTER_STARTS).filter(([k]) => k in got));
    expect(Object.keys(want)).toHaveLength(26);
    expect(got).toEqual(want);
  });

  for (const how of ['lines', 'along', 'colour']) {
    const what = { lines: 'traced in order in Lines', along: 'traced once along its strokes in Blocks',
                   colour: 'coloured in, row by row, in Blocks' }[how];
    test(`every ${name}, ${what}, earns a star`, async ({ page }) => {
      await loadApp(page, { set: id });
      expect(await everyLetter(page, id, how)).toEqual([]);
      expect((await state(page)).totalStars).toBe(26);
    });
  }
}

test('A traced in order with the mouse earns a star; traced backwards it does not advance', async ({ page }) => {
  await loadApp(page, { set: 'upper' });
  await expect(display(page)).toHaveText('A');
  await expect(display(page)).toHaveAttribute('aria-label', 'Letter A: pick a letter');
  await traceLetter(page, { reverse: true });
  expect(await state(page)).toMatchObject({ letter: 'A', currentStroke: 0, celebrated: false });
  await page.click('#clear-btn');
  await traceLetter(page);
  expect(await state(page)).toMatchObject({ letter: 'A', strokeCount: 3, celebrated: true, totalStars: 1 });
  await expect(page.locator('#count-frame')).toBeHidden();   // the letter sets have no ten frame
});

test('a small letter traced with the mouse earns a star, and the labels say letter', async ({ page }) => {
  await loadApp(page, { set: 'lower', pos: { lower: 3 } });
  await expect(display(page)).toHaveText('d');
  await expect(page.locator('#next-btn')).toHaveAttribute('aria-label', 'Next letter');
  await expect(page.locator('#progress-bg')).toHaveAttribute('aria-label', 'How much of the letter is done');
  await traceLetter(page);
  expect(await state(page)).toMatchObject({ letter: 'd', strokeCount: 2, celebrated: true });
});

test('O and o are closed loops: one lap from anywhere on them, going their way round, earns a star', async ({ page }) => {
  for (const ch of 'Oo') {
    await loadApp(page);
    await showLetter(page, ch);
    const lap = await page.evaluate(() => {
      const r = drawCanvas.getBoundingClientRect();
      const ring = strokes[0].base.slice(0, -1).map(([x, y]) => [r.left + x / dpr, r.top + y / dpr]);
      const k = Math.floor(ring.length * 0.4);
      return ring.slice(k).concat(ring.slice(0, k), [ring[k]]);
    });
    await mouseStroke(page, densify(lap));
    expect(await state(page), ch).toMatchObject({ letter: ch, celebrated: true });
  }
});

test.describe('B11 stroke order', () => {
  test('dots come last, straight strokes go top to bottom, and u ends going down', async ({ page }) => {
    await loadApp(page);
    for (const ch of 'ij') {
      const subs = subPaths(await pathOf(page, ch));
      const dot = subs[subs.length - 1];
      expect(dot[dot.length - 1][1], `${ch} dot is short and high`).toBeLessThan(20);
    }
    for (const ch of 'EFIMTYdijqy') {
      for (const s of subPaths(await pathOf(page, ch))) {
        if (s.length === 2) expect(s[1][1], `${ch} ${JSON.stringify(s)}`).toBeGreaterThanOrEqual(s[0][1]);
      }
    }
    const u = subPaths(await pathOf(page, 'u'));
    expect(u[u.length - 1]).toEqual([[80, 28], [80, 82]]);
    expect([...B11].every(ch => ch in LETTER_STARTS)).toBe(true);
  });

  test('the old order does not count: T bar first leaves the stem to do', async ({ page }) => {
    await loadApp(page);
    await showLetter(page, 'T');
    const [stem, bar] = await strokePoints(page);
    await mouseStroke(page, densify(bar));
    expect((await state(page)).currentStroke).toBe(0);
    await mouseStroke(page, densify(stem));
    await mouseStroke(page, densify(bar));
    expect((await state(page)).celebrated).toBe(true);
  });

  test('a new visitor sees no note, and their first save marks it as already known', async ({ page }) => {
    await loadApp(page);
    await expect(page.locator('#shapes-note')).toBeHidden();
    await page.locator('#mode-btn').click();
    expect((await saved(page)).strokeNote).toBe(1);
  });

  test('a letter-tracer visitor from before B11 sees the dated note once; OK hides it for good', async ({ page }) => {
    await seed(page, null, { upper: false, letter: 8 });
    const note = page.locator('#shapes-note');
    await expect(note).toBeVisible();
    await expect(note).toContainText('6 Dec 2026');
    await expect(note).toContainText('E F I M N T Y d i j q u y');
    // The note sits above the canvas, not over it, and leaves the letter playable
    const before = await page.evaluate(() => document.getElementById('canvas-wrap').clientHeight);
    const noteBox = await note.boundingBox();
    const wrapBox = await page.locator('#canvas-wrap').boundingBox();
    expect(noteBox.y + noteBox.height).toBeLessThanOrEqual(wrapBox.y + 1);
    await traceLetter(page);
    expect(await state(page)).toMatchObject({ set: 'lower', letter: 'i', celebrated: true });
    expect((await saved(page)).strokeNote).toBe(0);   // playing saves settings without marking the note seen
    const ink = (await state(page)).inkLog;

    await page.locator('#shapes-ok-btn').click();
    await expect(note).toBeHidden();
    expect((await saved(page)).strokeNote).toBe(1);
    // Its room goes back to the canvas, and the ink survives the resize
    const after = await page.evaluate(() => [document.getElementById('canvas-wrap').clientHeight, guideCanvas.height / dpr]);
    expect(after[0]).toBeGreaterThan(before);
    expect(after[1]).toBe(after[0]);
    expect((await state(page)).inkLog).toBe(ink);

    const again = await page.context().newPage();
    await loadApp(again);
    await expect(again.locator('#shapes-note')).toBeHidden();
  });

  for (const [name, mine, lt, shown] of [
    ['letter-tracer at the old revision',         null,              { shapes: 0 },   true],
    ['letter-tracer at the new revision',         null,              { shapes: 1 },   false],
    ['no letter-tracer key',                      { stars: 2 },      null,            false],
    ['our own saved older revision',              { strokeNote: 0 }, null,            true],
    ['unreadable letter-tracer settings',         null,              'not json',      false],
  ]) {
    test(`with ${name} the note is ${shown ? 'shown' : 'hidden'}`, async ({ page }) => {
      await seed(page, mine, lt);
      if (shown) await expect(page.locator('#shapes-note')).toBeVisible();
      else       await expect(page.locator('#shapes-note')).toBeHidden();
    });
  }
});

test.describe('picker', () => {
  test('capitals: 26 letters, seven a row, the current one marked; small letters show small', async ({ page }) => {
    await loadApp(page, { set: 'upper', pos: { upper: 4, lower: 2 } });
    await display(page).click();
    await expect(page.locator('#grid-title')).toHaveText('PICK A LETTER');
    const btns = page.locator('.letter-pick-btn');
    await expect(btns).toHaveText([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
    const tops = await btns.evaluateAll(bs => bs.map(b => Math.round(b.getBoundingClientRect().top)));
    expect(tops.filter(t => t === tops[0])).toHaveLength(7);
    await expect(page.locator('.letter-pick-btn.active')).toHaveText('E');
    await expect(page.locator('.letter-pick-btn.active')).toBeFocused();
    await expect(page.locator('#word-row')).toBeVisible();
    await btns.nth(10).click();
    expect(await state(page)).toMatchObject({ set: 'upper', letter: 'K', lowerIndex: 2 });

    await page.click('#set-btn');
    await display(page).click();
    await expect(btns).toHaveText([...'abcdefghijklmnopqrstuvwxyz']);
    await expect(page.locator('.letter-pick-btn.active')).toHaveText('c');
  });

  test('the word box label is light on the dark backdrop in every theme, Paper included', async ({ page }) => {
    await loadApp(page, { set: 'lower', theme: 'Paper' });
    await display(page).click();
    const rgb = await page.locator('#word-row label').evaluate(l => getComputedStyle(l).color.match(/\d+/g).map(Number));
    const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    expect(lum).toBeGreaterThan(0.7);
  });

  test('the word box is offered on the letter sets only', async ({ page }) => {
    await loadApp(page, { set: 'numbers' });
    for (const [id, shown] of [['numbers', false], ['shapes', false], ['upper', true], ['lower', true]]) {
      await page.evaluate(i => chooseSet(i), id);
      await display(page).click();
      if (shown) await expect(page.locator('#word-row'), id).toBeVisible();
      else       await expect(page.locator('#word-row'), id).toBeHidden();
      await page.keyboard.press('Escape');
    }
  });
});

test.describe('letter-tracer\'s places', () => {
  test('on a first visit its set, letter, number and word land in their sets', async ({ page }) => {
    await seed(page, null, { stars: 3, upper: false, letter: 6, digits: false, digit: 8,
                             word: 'Sam', wordPos: 1, wordOn: false, shapes: 1 });
    expect(await state(page)).toMatchObject({ set: 'lower', letter: 'g', upperIndex: 6, lowerIndex: 6, digitIndex: 8, totalStars: 3 });
    expect(await page.evaluate(() => ({ word, wordPos, wordOn }))).toEqual({ word: 'Sam', wordPos: 1, wordOn: false });
    expect(await saved(page)).toMatchObject({ set: 'lower', pos: { upper: 6, lower: 6, numbers: 8 },
      word: 'Sam', wordPos: 1, lettersMerged: true, placesMerged: true });
  });

  test('on a first visit word mode comes too, on the letter of the word it was at', async ({ page }) => {
    await seed(page, null, { word: 'Bo', wordPos: 1, wordOn: true, letter: 1 });
    expect(await state(page)).toMatchObject({ set: 'lower', letter: 'o' });
    await expect(page.locator('#letter-display .cur')).toHaveText('o');
  });

  test('letter-tracer on its numbers set comes back on the numbers', async ({ page }) => {
    await seed(page, null, { digits: true, digit: 3, letter: 2 });
    expect(await state(page)).toMatchObject({ set: 'numbers', letter: '3', upperIndex: 2 });
  });

  test('a returning visitor keeps their set and number; only the letters and the word come across', async ({ page }) => {
    await seed(page, { set: 'shapes', pos: { numbers: 5, shapes: 2 }, stars: 1 },
                     { stars: 4, upper: false, letter: 9, digits: true, digit: 1, word: 'Ann', wordOn: true });
    expect(await state(page)).toMatchObject({ set: 'shapes', letter: 'triangle', digitIndex: 5, upperIndex: 9, lowerIndex: 9, totalStars: 5 });
    expect(await page.evaluate(() => ({ word, wordOn }))).toEqual({ word: 'Ann', wordOn: false });
  });

  test('a word already typed here is kept over letter-tracer\'s', async ({ page }) => {
    await seed(page, { word: 'Zed', wordPos: 2 }, { word: 'Ann', wordPos: 1, letter: 3 });
    expect(await page.evaluate(() => ({ word, wordPos }))).toEqual({ word: 'Zed', wordPos: 2 });
    expect((await state(page)).upperIndex).toBe(3);
  });

  test('after step 1 merged the stars, the places come once and the stars are not added again', async ({ page }) => {
    await seed(page, { set: 'numbers', stars: 7, lettersMerged: true }, { stars: 4, letter: 12 });
    expect(await state(page)).toMatchObject({ set: 'numbers', totalStars: 7, upperIndex: 12 });
    expect(await saved(page)).toMatchObject({ placesMerged: true, lettersMerged: true });
    // Later letter-tracer play does not move this app's letters again
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ stars: 9, letter: 20 })), LETTER_KEY);
    await page.reload();
    await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
    expect(await state(page)).toMatchObject({ totalStars: 7, upperIndex: 12 });
  });

  for (const [name, lt] of [
    ['a letter past Z',        { letter: 26, word: 'Sam1' }],
    ['a letter that is text',  { letter: '3', shapes: 'x' }],
    ['a set flag of the wrong type', { digits: 'yes', upper: 0, digit: 12 }],
  ]) {
    test(`letter-tracer places with ${name} fall back safely`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await seed(page, null, lt);
      expect(await state(page)).toMatchObject({ set: 'upper', upperIndex: 0, lowerIndex: 0, digitIndex: 0 });
      expect(await page.evaluate(() => word)).toBe('');
      expect(errors).toEqual([]);
    });
  }
});
