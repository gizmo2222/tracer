// Word mode (letter-tracer's B13, ported in N22 step 2): trace your own name or word. A parent types it
// in the picker of a letter set, it is kept in localStorage, and the child traces it letter by letter
// with the case as typed: each letter puts its own set (capitals or small letters) on screen.
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, saved } from './helpers.mjs';

const wordState = page => page.evaluate(() => ({ word, wordPos, wordOn }));
const display = page => page.locator('#letter-display');

// Opens the picker, types into the word box and presses "Trace it"
async function enterWord(page, text) {
  await page.click('#letter-display');
  await page.fill('#word-input', text);
  await page.click('#word-btn');
}

// Loads the app with a fake clock, then stops time so timers fire only on runFor
const T0 = new Date('2026-01-01T00:00:00Z');
async function loadPaused(page, prefs) {
  await page.clock.install({ time: T0 });
  await loadApp(page, prefs);
  await page.clock.pauseAt(new Date(T0.getTime() + 60_000));
}

test('a typed word starts word mode at its first letter, shows the word and is saved', async ({ page }) => {
  await loadApp(page, { set: 'upper' });
  await enterWord(page, 'Sam');
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 0, wordOn: true });
  expect(await state(page)).toMatchObject({ letter: 'S', set: 'upper' });
  await expect(display(page)).toHaveText('Sam');
  await expect(display(page)).toHaveClass(/word/);
  await expect(page.locator('#letter-display .cur')).toHaveText('S');
  await expect(display(page)).toHaveAttribute('aria-label', 'Word Sam, letter 1 of 3: S. Pick a letter');
  await expect(page.locator('#set-btn')).toHaveText('ABC');
  expect(await saved(page)).toMatchObject({ word: 'Sam', wordPos: 0, wordOn: true });
});

test('the case is kept as typed and the arrows move within the word, wrapping', async ({ page }) => {
  await loadApp(page, { set: 'lower' });
  await page.click('#letter-display');
  await page.fill('#word-input', 'Sam');
  await page.press('#word-input', 'Enter');                  // Enter in the box is "Trace it"
  await page.click('#next-btn');
  expect(await state(page)).toMatchObject({ letter: 'a', set: 'lower' });
  await expect(page.locator('#letter-display .cur')).toHaveText('a');
  await expect(display(page)).toHaveAttribute('aria-label', 'Word Sam, letter 2 of 3: a. Pick a letter');
  await expect(page.locator('#set-btn')).toHaveText('abc');
  await page.click('#next-btn');
  expect((await state(page)).letter).toBe('m');
  await page.click('#next-btn');
  expect((await state(page)).letter).toBe('S');            // wraps to the first letter
  await page.click('#prev-btn');
  expect((await state(page)).letter).toBe('m');            // and back round to the last
  expect((await wordState(page)).wordPos).toBe(2);
  expect((await saved(page)).wordPos).toBe(2);
});

test.describe('with a fake clock', () => {
  test('a star moves on to the next letter; the last one says "You wrote" and goes back to the first', async ({ page }) => {
    await loadPaused(page, { word: 'Hi', wordOn: true });
    expect((await state(page)).letter).toBe('H');
    await traceLetter(page);
    expect((await state(page)).celebrated).toBe(true);
    expect(await page.evaluate(() => CELEB_MESSAGES)).toContain(await page.locator('#celebration-msg').textContent());
    await page.clock.runFor(1700);
    expect((await state(page)).letter).toBe('H');
    await page.clock.runFor(200);
    expect(await state(page)).toMatchObject({ letter: 'i', celebrated: false });
    expect((await wordState(page)).wordPos).toBe(1);

    await traceLetter(page);
    expect((await state(page)).totalStars).toBe(2);
    await expect(page.locator('#celebration-msg')).toHaveText('You wrote Hi!');
    await page.clock.runFor(1900);
    expect(await state(page)).toMatchObject({ letter: 'H', celebrated: false });
    expect(await wordState(page)).toEqual({ word: 'Hi', wordPos: 0, wordOn: true });
  });

  test('an arrow during the star message cancels the move, so the word does not skip a letter', async ({ page }) => {
    await loadPaused(page, { word: 'Hit', wordOn: true });
    await traceLetter(page);
    await page.click('#next-btn');
    expect((await state(page)).letter).toBe('i');
    await page.clock.runFor(2000);
    expect((await state(page)).letter).toBe('i');
  });

  test('out of word mode a star leaves the letter where it is', async ({ page }) => {
    await loadPaused(page, { word: 'Hi', wordOn: false, set: 'upper', pos: { upper: 7 } });
    await traceLetter(page);
    expect((await state(page)).celebrated).toBe(true);
    await page.clock.runFor(2000);
    expect(await state(page)).toMatchObject({ letter: 'H', celebrated: true });
  });
});

test('picking a letter leaves word mode but keeps the word; "Trace it" goes back to letter 1', async ({ page }) => {
  await loadApp(page, { word: 'Sam', wordPos: 2, wordOn: true });
  await expect(page.locator('#word-row')).toBeHidden();
  await page.click('#letter-display');
  await expect(page.locator('#word-row')).toBeVisible();
  await expect(page.locator('#word-input')).toHaveValue('Sam');
  await page.locator('.letter-pick-btn').nth(3).click();
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 2, wordOn: false });
  expect(await state(page)).toMatchObject({ set: 'lower', letter: 'd' });
  await expect(display(page)).not.toHaveClass(/word/);
  await page.click('#next-btn');
  expect((await state(page)).letter).toBe('e');             // ▶ steps the alphabet again
  expect(await saved(page)).toMatchObject({ word: 'Sam', wordOn: false });

  await page.click('#letter-display');
  await expect(page.locator('#word-input')).toHaveValue('Sam');
  await page.click('#word-btn');
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 0, wordOn: true });
  expect((await state(page)).letter).toBe('S');
});

test('a reload keeps the word, the place in it and word mode', async ({ page }) => {
  await loadApp(page, { set: 'upper' });
  await enterWord(page, 'Sam');
  await page.click('#next-btn');
  await page.reload();
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 1, wordOn: true });
  expect((await state(page)).letter).toBe('a');
  await expect(page.locator('#letter-display .cur')).toHaveText('a');
});

test('on a 320 px phone a 12-letter word shrinks to WORD_MIN_PX, then shows the letters round the current one (N36)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await loadApp(page, { word: 'Christabella', wordPos: 6, wordOn: true });
  const fit = await page.evaluate(() => {
    const d = document.getElementById('letter-display');
    return { fits: d.scrollWidth <= d.clientWidth, px: parseFloat(d.style.fontSize), min: WORD_MIN_PX, text: d.textContent };
  });
  expect(fit.fits).toBe(true);
  expect(fit.px).toBe(fit.min);
  expect(fit.text).toMatch(/^….*b.*…$/);   // a window of the word, cut at both ends
  await expect(page.locator('#letter-display .cur')).toHaveText('a');
  await expect(page.locator('#letter-display')).toHaveAttribute('aria-label', /Word Christabella, letter 7 of 12/);
});

const BAD = [
  ['a digit in the word',      { word: 'Sam1', wordPos: 0, wordOn: true },           { word: '', wordPos: 0, wordOn: false }],
  ['a space in the word',      { word: 'Sa m', wordOn: true },                       { word: '', wordPos: 0, wordOn: false }],
  ['more than 12 letters',     { word: 'Abcdefghijklm', wordOn: true },              { word: '', wordPos: 0, wordOn: false }],
  ['a word that is no string', { word: ['Sam'], wordOn: true },                      { word: '', wordPos: 0, wordOn: false }],
  ['an empty word',            { word: '', wordOn: true },                           { word: '', wordPos: 0, wordOn: false }],
  ['a place past the end',     { word: 'Sam', wordPos: 3, wordOn: true },            { word: 'Sam', wordPos: 0, wordOn: true }],
  ['a negative place',         { word: 'Sam', wordPos: -1, wordOn: true },           { word: 'Sam', wordPos: 0, wordOn: true }],
  ['a fractional place',       { word: 'Sam', wordPos: 1.5, wordOn: true },          { word: 'Sam', wordPos: 0, wordOn: true }],
  ['wordOn that is no boolean', { word: 'Sam', wordPos: 1, wordOn: 'yes' },          { word: 'Sam', wordPos: 1, wordOn: false }],
];
for (const [name, prefs, want] of BAD) {
  test(`stored prefs with ${name} fall back to defaults`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await loadApp(page, prefs);
    expect(await wordState(page)).toEqual(want);
    expect(errors).toEqual([]);
  });
}

test('only A-Z and a-z are kept, at most 12', async ({ page }) => {
  await loadApp(page, { set: 'upper' });
  await enterWord(page, ' Al-ex 2!é');
  expect((await wordState(page)).word).toBe('Alex');
  await page.click('#letter-display');
  await page.evaluate(() => { document.getElementById('word-input').value = 'abcdefghijklmnop'; });
  await page.click('#word-btn');
  expect((await wordState(page)).word).toBe('abcdefghijkl');
});

test('"Trace it" with nothing left after stripping turns word mode off and forgets the word', async ({ page }) => {
  await loadApp(page, { word: 'Sam', wordPos: 1, wordOn: true });
  await enterWord(page, ' 12 ');
  expect(await wordState(page)).toEqual({ word: '', wordPos: 0, wordOn: false });
  expect((await state(page)).letter).toBe('a');             // the letter that was up stays
  await expect(display(page)).toHaveText('a');
  expect(await saved(page)).toMatchObject({ word: '', wordOn: false });
});

test('typing in the word box changes nothing else, and Escape still closes the picker', async ({ page }) => {
  await loadApp(page, { set: 'upper' });
  await page.click('#letter-display');
  await page.click('#word-input');
  await page.keyboard.type('Bo b');
  expect(await state(page)).toMatchObject({ letter: 'A', set: 'upper', isLineMode: true });
  expect((await wordState(page)).wordOn).toBe(false);
  await page.keyboard.press('Escape');
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  expect((await wordState(page)).word).toBe('');             // closing does not trace the word
});

test('the set button or a Settings tile leaves word mode, keeping the word', async ({ page }) => {
  await loadApp(page, { word: 'Sam', wordPos: 1, wordOn: true });
  expect(await state(page)).toMatchObject({ set: 'lower', letter: 'a' });
  await page.click('#set-btn');
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 1, wordOn: false });
  expect((await state(page)).set).toBe('numbers');
  await expect(display(page)).not.toHaveClass(/word/);

  await page.click('#letter-display');
  await expect(page.locator('#word-row')).toBeHidden();      // no word box on the numbers
  await page.keyboard.press('Escape');
  await page.evaluate(() => { wordOn = true; applyWordLetter(); renderLetter(); });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.locator('.set-tile[data-set="shapes"]').click();
  expect(await wordState(page)).toEqual({ word: 'Sam', wordPos: 1, wordOn: false });
  expect(await saved(page)).toMatchObject({ set: 'shapes', word: 'Sam', wordOn: false });
});

test('at 320 px wide a 12-letter word fits the bar without overlap, and the picker fits the screen', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await loadApp(page, { stars: 4, word: 'WWWWWWWWWWWW', wordOn: true });
  const ids = ['settings-btn', 'set-btn', 'prev-btn', 'letter-display', 'next-btn'];
  const boxes = await page.evaluate(ids => ids.map(id => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { id, l: r.left, r: r.right, t: r.top, b: r.bottom };
  }), ids);
  for (const c of boxes) {
    expect(c.l, c.id).toBeGreaterThanOrEqual(0);
    expect(c.r, c.id).toBeLessThanOrEqual(320);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const overlap = a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
    expect(overlap, `${a.id} / ${b.id}`).toBe(false);
  }
  const fits = await page.evaluate(() => { const d = document.getElementById('letter-display'); return d.scrollWidth <= d.clientWidth; });
  expect(fits).toBe(true);
  await page.click('#letter-display');
  for (const sel of ['#grid-title', '.letter-pick-btn >> nth=0', '#word-input', '#word-btn', '#grid-close-btn']) {
    const r = await page.locator(sel).boundingBox();
    expect(r.y, sel).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height, sel).toBeLessThanOrEqual(568);
    expect(r.x + r.width, sel).toBeLessThanOrEqual(320);
  }
  await ctx.close();
});
