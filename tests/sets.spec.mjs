// The SETS registry (N22 step 1): every set is one entry, the engine reads the current set from it,
// Settings shows one tile per set, the top-bar set button cycles through them in SETS order, and the
// saved settings keep the set and each set's place, reading the keys of before N22 and letter-tracer's
// stars (once).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, saved, countFrame, strokePoints, densify, mouseStroke, seed, LETTER_KEY } from './helpers.mjs';

const reload = async page => {
  await page.reload();
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
};

test.describe('registry', () => {
  test('each set is complete: label, noun, items with paths, a box, a mark and item names', async ({ page }) => {
    await loadApp(page);
    const sets = await page.evaluate(() => SET_IDS.map(id => {
      const s = SETS[id];
      return {
        id, label: s.label, noun: s.noun, n: s.items.length,
        missing: s.items.filter(k => typeof s.paths[k] !== 'string'),
        box: Array.isArray(s.box) && s.box.length === 4,
        mark: s.mark().length > 0,
        names: s.items.map((_, i) => s.itemLabel(i)).filter(x => typeof x === 'string' && x).length,
        count: typeof s.count,
      };
    }));
    expect(sets.map(s => s.id)).toEqual(['upper', 'lower', 'numbers', 'shapes', 'animals']);
    expect(sets).toEqual([
      { id: 'upper',   label: 'Capitals', noun: 'letter', n: 26, missing: [], box: true, mark: true, names: 26, count: 'undefined' },
      { id: 'lower',   label: 'Small letters', noun: 'letter', n: 26, missing: [], box: true, mark: true, names: 26, count: 'undefined' },
      { id: 'numbers', label: 'Numbers', noun: 'number', n: 10, missing: [], box: true, mark: true, names: 10, count: 'function' },
      { id: 'shapes',  label: 'Shapes',  noun: 'shape',  n: 4,  missing: [], box: true, mark: true, names: 4,  count: 'function' },
      { id: 'animals', label: 'Animals', noun: 'animal', n: 8,  missing: [], box: true, mark: true, names: 8,  count: 'undefined' },
    ]);
  });

  test('the engine reads the current set: item, path, box, noun and the ten frame', async ({ page }) => {
    await loadApp(page);
    const got = await page.evaluate(() => SET_IDS.map(id => {
      currentSet = id; setPos[id] = 1;
      const s = SETS[id];
      return { letter: getLetter() === s.items[1], path: getPathStr() === s.paths[s.items[1]],
               box: letterBox() === s.box, noun: itemNoun() === s.noun };
    }));
    for (const g of got) expect(g).toEqual({ letter: true, path: true, box: true, noun: true });
  });

  test('a set without count earns its star but shows no ten frame', async ({ page }) => {
    await loadApp(page, { digit: 3 });
    await page.evaluate(() => { delete SETS.numbers.count; });
    await traceLetter(page);
    expect(await state(page)).toMatchObject({ letter: '3', celebrated: true, totalStars: 1 });
    expect((await countFrame(page)).hidden).toBe(true);
  });
});

test.describe('Settings', () => {
  test('⚙ opens Settings: one tile per set in SETS order, the current one marked, every control 44 px or more', async ({ page }) => {
    await loadApp(page, { set: 'shapes' });
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.locator('#settings-overlay')).toHaveClass(/open/);
    await expect(page.locator('#set-title')).toHaveText('What to trace');
    const tiles = page.locator('.set-tile');
    await expect(tiles).toHaveCount(5);
    expect(await tiles.evaluateAll(ts => ts.map(t => t.dataset.set))).toEqual(['upper', 'lower', 'numbers', 'shapes', 'animals']);
    expect(await tiles.evaluateAll(ts => ts.map(t => t.getAttribute('aria-label'))))
      .toEqual(['ABC Capitals', 'abc Small letters', '123 Numbers', 'Shapes', 'Animals']);
    await expect(page.locator('.set-tile.selected')).toHaveAttribute('data-set', 'shapes');
    await expect(page.locator('.set-tile[data-set="shapes"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.set-tile[data-set="numbers"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.set-tile.selected')).toBeFocused();
    // The tiles sit above the theme swatches
    const order = await page.evaluate(() => {
      const top = sel => document.querySelector(sel).getBoundingClientRect().top;
      return top('#set-options') < top('#theme-options');
    });
    expect(order).toBe(true);
    const small = await page.locator('#settings-overlay button').evaluateAll(bs => bs
      .map(b => { const r = b.getBoundingClientRect(); return { id: b.id || b.dataset.set || b.dataset.theme, w: r.width, h: r.height }; })
      .filter(r => r.w < 44 || r.h < 44));
    expect(small).toEqual([]);
  });

  test('a tile switches the set where it was left, closes Settings, gives focus back and saves', async ({ page }) => {
    await loadApp(page, { set: 'numbers', pos: { numbers: 6, shapes: 3 } });
    await page.focus('#settings-btn');
    await page.keyboard.press('Enter');
    await page.locator('.set-tile[data-set="shapes"]').click();
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
    await expect(page.locator('#settings-btn')).toBeFocused();
    expect(await state(page)).toMatchObject({ set: 'shapes', letter: 'star', digitIndex: 6 });
    expect(await saved(page)).toMatchObject({ set: 'shapes', pos: { numbers: 6, shapes: 3 } });
    await expect(page.locator('#set-btn')).toHaveAttribute('aria-label', 'Shapes: switch to animals');
  });

  test('the current set\'s tile closes Settings and keeps the ink', async ({ page }) => {
    await loadApp(page);
    const [first] = await strokePoints(page);
    await mouseStroke(page, densify(first.slice(0, 10)));
    const before = (await state(page)).inkLog;
    expect(before).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.locator('.set-tile[data-set="numbers"]').click();
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
    expect((await state(page)).inkLog).toBe(before);
  });

  for (const [w, h] of [[667, 375], [320, 568], [375, 667]]) {
    test(`at ${w}x${h} all of Settings, Done included, fits on the screen, the five tiles in one row`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await loadApp(page);
      await page.getByRole('button', { name: 'Settings' }).click();
      const r = await page.evaluate(() => {
        const ov = document.getElementById('settings-overlay');
        const done = document.getElementById('settings-close-btn').getBoundingClientRect();
        const tiles = [...document.querySelectorAll('.set-tile')].map(t => {
          const b = t.getBoundingClientRect(), n = t.querySelector('.set-name');
          return { top: Math.round(b.top), w: b.width, right: b.right, nameFits: n.scrollWidth <= n.clientWidth };
        });
        return { scrolls: ov.scrollHeight > ov.clientHeight, bottom: done.bottom, H: innerHeight, W: innerWidth, tiles };
      });
      expect(r.scrolls).toBe(false);
      expect(r.bottom).toBeLessThanOrEqual(r.H);
      expect(new Set(r.tiles.map(t => t.top)).size).toBe(1);
      for (const t of r.tiles) {
        expect(t.w).toBeGreaterThanOrEqual(56);
        expect(t.right).toBeLessThanOrEqual(r.W);
        expect(t.nameFits).toBe(true);
      }
    });
  }

  test('Escape and the backdrop close Settings without changing the set', async ({ page }) => {
    await loadApp(page);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.mouse.click(3, 3);
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
    expect((await state(page)).set).toBe('numbers');
  });
});

test('the set button cycles through every set in SETS order, each keeping its place', async ({ page }) => {
  await loadApp(page, { pos: { upper: 2, lower: 5, numbers: 4, shapes: 1, animals: 6 } });
  const btn = page.locator('#set-btn');
  const ids = await page.evaluate(() => SET_IDS);
  const seen = [];
  for (let i = 0; i <= ids.length; i++) {
    seen.push((await state(page)).set);
    await btn.click();
  }
  expect(ids).toEqual(['upper', 'lower', 'numbers', 'shapes', 'animals']);
  expect(seen).toEqual(['numbers', 'shapes', 'animals', 'upper', 'lower', 'numbers']);
  // One more lap: each set still where it was
  expect(await state(page)).toMatchObject({ set: 'shapes', letter: 'square', digitIndex: 4 });
  await btn.click();
  expect(await state(page)).toMatchObject({ set: 'animals', letter: 'owl' });
  await expect(btn).toHaveAttribute('aria-label', 'Animals: switch to capitals');
  await btn.click();
  expect(await state(page)).toMatchObject({ set: 'upper', letter: 'C' });
  await expect(btn).toHaveText('ABC');
  await expect(btn).toHaveAttribute('aria-label', 'ABC capitals: switch to small letters');
  await btn.click();
  expect(await state(page)).toMatchObject({ set: 'lower', letter: 'f' });
  await expect(btn).toHaveText('abc');
  await btn.click();
  expect(await state(page)).toMatchObject({ set: 'numbers', letter: '4' });
  await expect(btn).toHaveText('123');
  await expect(btn).toHaveCSS('color', await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--orange').trim()
      .replace(/^#(..)(..)(..)$/, (_, r, g, b) => `rgb(${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)})`)));
});

test.describe('saved settings', () => {
  test('the keys of before N22 are read and saved again as set and pos', async ({ page }) => {
    await loadApp(page, { shapes: true, shape: 2, digit: 7, stars: 4 });
    expect(await state(page)).toMatchObject({ set: 'shapes', letter: 'triangle', digitIndex: 7, totalStars: 4 });
    await page.click('#next-btn');
    const s = await saved(page);
    expect(s).toMatchObject({ set: 'shapes', pos: { numbers: 7, shapes: 3 }, stars: 4 });
    for (const old of ['shapes', 'shape', 'digit']) expect(s).not.toHaveProperty(old);
  });

  test('set and pos win over the old keys', async ({ page }) => {
    await loadApp(page, { set: 'numbers', pos: { numbers: 2, shapes: 0 }, shapes: true, digit: 9 });
    expect(await state(page)).toMatchObject({ set: 'numbers', letter: '2' });
  });

  // A bad saved set falls back to the default for a new visitor, capitals (step 3 of N22)
  const BAD = [
    ['a set that is not one',     { set: 'toString', pos: { numbers: 3 } },        'upper',   3, 0],
    ['a set that is a number',    { set: 1 },                                        'upper',   0, 0],
    ['pos that is not an object', { set: 'shapes', pos: 'x', digit: 5, shape: 1 },   'shapes',  0, 0],
    ['pos past the last item',    { set: 'shapes', pos: { numbers: 10, shapes: 4 } }, 'shapes',  0, 0],
    ['pos negative or a string',  { pos: { numbers: -1, shapes: '2' } },             'numbers', 0, 0],
    ['pos inherited keys only',   { pos: { constructor: 3 } },                       'numbers', 0, 0],
    ['a value that is not an object', 5,                                              'numbers', 0, 0],
  ];
  for (const [name, prefs, set, digit, shape] of BAD) {
    test(`stored prefs with ${name} fall back safely`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await loadApp(page, prefs);
      expect(await state(page)).toMatchObject({ set, digitIndex: digit, shapeIndex: shape });
      expect(errors).toEqual([]);
    });
  }
});

test.describe('letter-tracer\'s settings', () => {
  test('its stars are added once, and the merge is recorded', async ({ page }) => {
    await seed(page, { stars: 3, theme: 'Chalk' }, { stars: 5, theme: 'Paper', upper: true, letter: 4 });
    expect((await state(page)).totalStars).toBe(8);
    expect(await page.evaluate(() => activeThemeName)).toBe('Chalk');   // not a first visit: ours stays
    expect(await saved(page)).toMatchObject({ stars: 8, lettersMerged: true, theme: 'Chalk' });
    await reload(page);
    expect((await state(page)).totalStars).toBe(8);
    // letter-tracer's own key is left as it is
    expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).stars, LETTER_KEY)).toBe(5);
  });

  test('on a first visit its theme, mode and size are taken too', async ({ page }) => {
    await seed(page, null, { stars: 2, theme: 'Candy', lineMode: false, size: 1 });
    expect(await state(page)).toMatchObject({ totalStars: 2, isLineMode: false, sizeStepIndex: 1 });
    expect(await page.evaluate(() => activeThemeName)).toBe('Candy');
    expect(await saved(page)).toMatchObject({ lettersMerged: true, theme: 'Candy', lineMode: false, size: 1 });
  });

  test('with no letter-tracer key nothing is merged, and a key that turns up later is', async ({ page }) => {
    await seed(page, { stars: 1 }, null);
    expect((await state(page)).totalStars).toBe(1);
    await page.click('#next-btn');
    expect((await saved(page)).lettersMerged).toBe(false);
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ stars: 6 })), LETTER_KEY);
    await reload(page);
    expect((await state(page)).totalStars).toBe(7);
    expect((await saved(page)).lettersMerged).toBe(true);
  });

  for (const [name, lt] of [['broken JSON', '{stars'], ['stars that are not a count', { stars: -4, theme: 'toString' }]]) {
    test(`letter-tracer settings with ${name} add nothing and break nothing`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await seed(page, { stars: 2 }, lt);
      expect((await state(page)).totalStars).toBe(2);
      expect(await page.evaluate(() => activeThemeName)).toBe('Night');
      expect(errors).toEqual([]);
    });
  }
});
