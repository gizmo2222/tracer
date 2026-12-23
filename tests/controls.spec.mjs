// Buttons, overlays and saved settings (phase 3: tests for paths no earlier test reached).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, strokePoints, densify, mouseStroke, saved } from './helpers.mjs';

// Draws the first stroke of the current Lines letter, so there is ink to keep or clear
async function drawFirstStroke(page) {
  const [first] = await strokePoints(page);
  await mouseStroke(page, densify(first));
}

const inkPixels = page => page.evaluate(() => {
  const d = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height).data;
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
  return n;
});

test.describe('number arrows', () => {
  test('previous wraps from 0 to 9 and next wraps back, saving the number', async ({ page }) => {
    await loadApp(page);
    await page.getByRole('button', { name: 'Previous number' }).click();
    expect((await state(page)).letter).toBe('9');
    expect((await saved(page)).pos.numbers).toBe(9);
    await expect(page.locator('#letter-display')).toHaveText('9');
    await page.getByRole('button', { name: 'Next number' }).click();
    expect((await state(page)).letter).toBe('0');
    expect((await saved(page)).pos.numbers).toBe(0);
    await page.getByRole('button', { name: 'Next number' }).click();
    expect((await state(page)).letter).toBe('1');
  });

  test('moving to another number drops the ink and the star', async ({ page }) => {
    await loadApp(page);
    await traceLetter(page);
    expect((await state(page)).celebrated).toBe(true);
    await page.getByRole('button', { name: 'Next number' }).click();
    const s = await state(page);
    expect(s).toMatchObject({ letter: '1', inkLog: 0, celebrated: false, currentStroke: 0, coverage: 0 });
    expect(await inkPixels(page)).toBe(0);
  });
});

test('the mode button switches to Blocks and back, and is saved', async ({ page }) => {
  await loadApp(page);
  const btn = page.locator('#mode-btn');
  await btn.click();
  await expect(btn).toHaveText('Blocks');
  const s = await state(page);
  expect(s.isLineMode).toBe(false);
  expect(await page.evaluate(() => letterBuckets.size)).toBeGreaterThan(20);
  expect((await saved(page)).lineMode).toBe(false);
  await page.reload();
  await page.waitForFunction(() => guideCanvas.width > 0);
  expect((await state(page)).isLineMode).toBe(false);
  await page.locator('#mode-btn').click();
  await expect(page.locator('#mode-btn')).toHaveText('Lines');
  expect((await state(page)).isLineMode).toBe(true);
});

test('size buttons stop at the ends and keep the ink', async ({ page }) => {
  await loadApp(page);
  await drawFirstStroke(page);
  const before = await state(page);
  const bigger = page.getByRole('button', { name: 'Bigger number' });
  const smaller = page.getByRole('button', { name: 'Smaller number' });

  await bigger.click();
  await bigger.click();
  await expect(bigger).toBeDisabled();
  await expect(smaller).toBeEnabled();
  const big = await state(page);
  expect(big.sizeStepIndex).toBe(6);
  expect(big.inkLog).toBe(before.inkLog);
  expect(big.currentStroke).toBe(before.currentStroke);   // the kept ink still finishes stroke 1
  expect((await saved(page)).size).toBe(6);

  for (let i = 0; i < 6; i++) await smaller.click();
  await expect(smaller).toBeDisabled();
  await expect(bigger).toBeEnabled();
  expect((await state(page)).sizeStepIndex).toBe(0);
  expect((await state(page)).inkLog).toBe(before.inkLog);
  // A call past the end is clamped
  await page.evaluate(() => adjustSize(-1));
  expect((await state(page)).sizeStepIndex).toBe(0);
});

test('Clear wipes the ink and lets the number be earned again', async ({ page }) => {
  await loadApp(page);
  await traceLetter(page);
  expect((await state(page)).totalStars).toBe(1);
  expect(await inkPixels(page)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Clear' }).click();
  expect(await state(page)).toMatchObject({ inkLog: 0, coverage: 0, celebrated: false, currentStroke: 0 });
  expect(await inkPixels(page)).toBe(0);
  await traceLetter(page);
  expect((await state(page)).totalStars).toBe(2);
});

test.describe('number picker', () => {
  test('opens from the number, marks the current one, and picks a number', async ({ page }) => {
    await loadApp(page, { digit: 3 });
    const overlay = page.locator('#grid-overlay');
    await page.locator('#letter-display').click();
    await expect(overlay).toHaveClass(/open/);
    const btns = page.locator('.letter-pick-btn');
    await expect(btns).toHaveCount(10);
    await expect(btns.nth(3)).toHaveClass(/active/);
    await expect(page.locator('.letter-pick-btn.active')).toHaveCount(1);
    await btns.nth(7).click();
    await expect(overlay).not.toHaveClass(/open/);
    expect((await state(page)).letter).toBe('7');
    expect((await saved(page)).pos.numbers).toBe(7);
  });

  test('Enter and Space open it from the keyboard; other keys do not', async ({ page }) => {
    await loadApp(page);
    const overlay = page.locator('#grid-overlay');
    await page.locator('#letter-display').focus();
    await page.keyboard.press('a');
    await expect(overlay).not.toHaveClass(/open/);
    await page.keyboard.press('Enter');
    await expect(overlay).toHaveClass(/open/);
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(overlay).not.toHaveClass(/open/);
    await page.locator('#letter-display').focus();
    await page.keyboard.press(' ');
    await expect(overlay).toHaveClass(/open/);
  });

  test('a click on the backdrop closes it, a click on the heading does not', async ({ page }) => {
    await loadApp(page);
    const overlay = page.locator('#grid-overlay');
    await page.locator('#letter-display').click();
    await page.locator('#grid-overlay h2').click();
    await expect(overlay).toHaveClass(/open/);
    await page.mouse.click(3, 3);
    await expect(overlay).not.toHaveClass(/open/);
    expect((await state(page)).letter).toBe('0');
  });
});

test.describe('themes', () => {
  test('the overlay lists every theme and marks the current one', async ({ page }) => {
    await loadApp(page, { theme: 'Chalk' });
    await page.getByRole('button', { name: 'Settings' }).click();
    const overlay = page.locator('#settings-overlay');
    await expect(overlay).toHaveClass(/open/);
    const names = await page.evaluate(() => Object.keys(THEMES));
    await expect(page.locator('.theme-swatch')).toHaveCount(names.length);
    await expect(page.locator('.theme-swatch.selected')).toHaveCount(1);
    await expect(page.locator('.theme-swatch.selected')).toHaveAttribute('data-theme', 'Chalk');
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(overlay).not.toHaveClass(/open/);
  });

  test('picking a theme recolours the page, keeps the ink and is saved', async ({ page }) => {
    await loadApp(page);
    await drawFirstStroke(page);
    const before = await state(page);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.locator('.theme-swatch[data-theme="Paper"]').click();
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);

    const t = await page.evaluate(() => ({
      bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
      want: THEMES.Paper.css['--bg'], on: themeColors.on, wantOn: THEMES.Paper.on, active: activeThemeName,
    }));
    expect(t.bg).toBe(t.want);
    expect(t.on).toBe(t.wantOn);
    expect(t.active).toBe('Paper');
    expect((await saved(page)).theme).toBe('Paper');
    const after = await state(page);
    expect(after.inkLog).toBe(before.inkLog);
    expect(after.currentStroke).toBe(before.currentStroke);
    expect(await inkPixels(page)).toBeGreaterThan(0);

    // Reopened, the new theme is the selected one
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.locator('.theme-swatch.selected')).toHaveAttribute('data-theme', 'Paper');
  });

  test('a click on the backdrop closes it without changing the theme', async ({ page }) => {
    await loadApp(page);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.mouse.click(3, 3);
    await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
    expect(await page.evaluate(() => activeThemeName)).toBe('Night');
  });
});

test.describe('saved settings', () => {
  test('valid saved settings are all restored', async ({ page }) => {
    await loadApp(page, { theme: 'Candy', lineMode: false, size: 6, stars: 7, digit: 9 });
    const s = await state(page);
    expect(s).toMatchObject({ letter: '9', isLineMode: false, sizeStepIndex: 6, totalStars: 7 });
    expect(await page.evaluate(() => activeThemeName)).toBe('Candy');
    // Stars show as a row of up to five; the label gives the full count
    await expect(page.locator('#stars-display [aria-hidden="true"]')).toHaveText('⭐⭐');
    await expect(page.locator('#stars-display .sr-only')).toHaveText('7 stars');
    await expect(page.locator('#mode-btn')).toHaveText('Blocks');
    await expect(page.getByRole('button', { name: 'Bigger number' })).toBeDisabled();
  });

  test('out-of-range and wrong-type values fall back to the defaults', async ({ page }) => {
    await loadApp(page, { theme: 'Nope', lineMode: 0, size: 7, stars: -1, digit: 10 });
    const s = await state(page);
    expect(s).toMatchObject({ letter: '0', isLineMode: true, sizeStepIndex: 4, totalStars: 0 });
    expect(await page.evaluate(() => activeThemeName)).toBe('Night');
  });

  test('fractional numbers are ignored', async ({ page }) => {
    await loadApp(page, { size: 2.5, stars: 1.5, digit: 3.2 });
    const s = await state(page);
    expect(s).toMatchObject({ letter: '0', sizeStepIndex: 4, totalStars: 0 });
  });

  test('a full row of five stars shows five, not none', async ({ page }) => {
    await loadApp(page, { stars: 5 });
    await expect(page.locator('#stars-display [aria-hidden="true"]')).toHaveText('⭐⭐⭐⭐⭐');
    await expect(page.locator('#stars-display .sr-only')).toHaveText('5 stars');
  });

  test('the lowest valid values are accepted', async ({ page }) => {
    await loadApp(page, { size: 0, stars: 0, digit: 0, lineMode: true });
    expect(await state(page)).toMatchObject({ letter: '0', sizeStepIndex: 0, totalStars: 0 });
    await expect(page.locator('#stars-display .sr-only')).toHaveText('0 stars');
  });

  test('a corrupt saved value does not stop the app', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await loadApp(page, '{not json');
    expect((await state(page)).letter).toBe('0');
    await traceLetter(page);
    expect((await state(page)).celebrated).toBe(true);
    expect(errors).toEqual([]);
  });

  // P4-1: localStorage is shared by every page on the site's origin, so a saved theme may be any string
  test('a saved theme named after an Object property does not stop the app', async ({ page }) => {
    for (const theme of ['toString', '__proto__', 'constructor', 'hasOwnProperty']) {
      const errors = [];
      page.removeAllListeners('pageerror');
      page.on('pageerror', e => errors.push(e.message));
      await loadApp(page, { theme });
      expect(await page.evaluate(() => activeThemeName), theme).toBe('Night');
      await traceLetter(page);
      expect((await state(page)).celebrated, theme).toBe(true);
      expect(errors, theme).toEqual([]);
    }
  });

  test('blocked storage does not stop the app', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error('blocked'); };
      Storage.prototype.setItem = () => { throw new Error('blocked'); };
    });
    await loadApp(page);
    await traceLetter(page);
    expect((await state(page)).totalStars).toBe(1);
    await page.getByRole('button', { name: 'Next number' }).click();
    expect((await state(page)).letter).toBe('1');
    expect(errors).toEqual([]);
  });
});
