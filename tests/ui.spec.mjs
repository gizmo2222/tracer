// Phase 6 UI review: layout on small phones, contrast in every theme, touch-target size,
// keyboard use of the overlays, screen-reader state and the Lines guide width.
import { test, expect } from './fixtures.mjs';
import { loadApp, strokePoints, densify, mouseStroke } from './helpers.mjs';

const CONTROLS = '#topbar button, #topbar #letter-display, #bottombar button';

// Bounding boxes of every bar control, plus the progress bar and stars
const boxes = page => page.evaluate(sel => {
  const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  return {
    vw: innerWidth,
    controls: [...document.querySelectorAll(sel)].map(el => ({ id: el.id || el.className, ...box(el) })),
    progress: box(document.getElementById('progress-bg')),
    stars: box(document.getElementById('stars-display')),
  };
}, CONTROLS);

const overlaps = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

for (const width of [320, 375]) {
  test(`at ${width}px wide every control is on screen and nothing overlaps`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 640 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await loadApp(page, { stars: 4 });
    const b = await boxes(page);
    for (const c of b.controls) {
      expect(c.l, c.id).toBeGreaterThanOrEqual(0);
      expect(c.r, c.id).toBeLessThanOrEqual(b.vw);
    }
    for (let i = 0; i < b.controls.length; i++)
      for (let j = i + 1; j < b.controls.length; j++)
        expect(overlaps(b.controls[i], b.controls[j]), `${b.controls[i].id} / ${b.controls[j].id}`).toBe(false);
    for (const c of b.controls) expect(overlaps(b.stars, c), `stars / ${c.id}`).toBe(false);
    expect(b.progress.w).toBeGreaterThan(width / 2);
    await ctx.close();
  });
}

// Backlog B13: the picker fits a small phone
test('at 320px wide the bar has no overlap, and the picker fits the screen', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await loadApp(page, { stars: 4 });
  const b = await boxes(page);
  for (const c of b.controls) {
    expect(c.l, c.id).toBeGreaterThanOrEqual(0);
    expect(c.r, c.id).toBeLessThanOrEqual(b.vw);
  }
  for (let i = 0; i < b.controls.length; i++)
    for (let j = i + 1; j < b.controls.length; j++)
      expect(overlaps(b.controls[i], b.controls[j]), `${b.controls[i].id} / ${b.controls[j].id}`).toBe(false);
  const fits = await page.evaluate(() => { const d = document.getElementById('letter-display'); return d.scrollWidth <= d.clientWidth; });
  expect(fits).toBe(true);
  await page.click('#letter-display');
  for (const sel of ['#grid-title', '.letter-pick-btn >> nth=0', '#promise', '#grid-close-btn']) {
    const r = await page.locator(sel).boundingBox();
    expect(r.y, sel).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height, sel).toBeLessThanOrEqual(568);
    expect(r.x + r.width, sel).toBeLessThanOrEqual(320);
  }
  await ctx.close();
});

test('every bar control is at least 44 px square', async ({ page }) => {
  await loadApp(page);
  for (const c of (await boxes(page)).controls) {
    expect(c.w, c.id).toBeGreaterThanOrEqual(43.5);
    expect(c.h, c.id).toBeGreaterThanOrEqual(43.5);
  }
});

// Phase 10: on Linux CI the 🎨 glyph is narrower and the theme button came out 43 px wide. The 44 px floor
// must not depend on the font, so a narrow glyph in every control still gives 44 px.
test('bar controls stay 44 px wide with a narrow glyph', async ({ page }) => {
  await loadApp(page);
  await page.evaluate(sel => document.querySelectorAll(sel).forEach(el => { el.textContent = 'i'; }), CONTROLS);
  for (const c of (await boxes(page)).controls) expect(c.w, c.id).toBeGreaterThanOrEqual(43.5);
});

for (const theme of ['Night', 'Paper', 'Chalk', 'Candy']) {
  test(`${theme}: bar text has at least 4.5:1 contrast`, async ({ page }) => {
    await loadApp(page, { theme });
    const worst = await page.evaluate(sel => {
      const parse = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
      const lum = ({ r, g, b }) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0.5) return c; } return { r: 0, g: 0, b: 0 }; };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      const els = [...document.querySelectorAll(sel + ', #app-title')];
      return Math.min(...els.map(el => ratio(parse(getComputedStyle(el).color), bgOf(el))));
    }, CONTROLS);
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });
}

test('the Lines button takes its colour from the theme', async ({ page }) => {
  await loadApp(page, { theme: 'Paper' });
  const [btn, blue] = await page.evaluate(() => [
    getComputedStyle(document.getElementById('mode-btn')).color,
    getComputedStyle(document.documentElement).getPropertyValue('--blue').trim(),
  ]);
  expect(blue).toBe('#0d4f9e');
  expect(btn).toBe('rgb(13, 79, 158)');
});

test('Settings: set tiles then theme swatches, all buttons: Tab, Enter, and Escape closes with focus back', async ({ page }) => {
  await loadApp(page);
  await page.focus('#settings-btn');
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings-overlay')).toHaveClass(/open/);
  await expect(page.locator('.set-tile.selected')).toBeFocused();
  await expect(page.locator('.set-tile[data-set="numbers"]')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('.set-tile[data-set="shapes"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.set-tile[data-set="animals"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.theme-swatch[data-theme="Night"]')).toBeFocused();
  await expect(page.locator('.theme-swatch[data-theme="Night"]')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('.theme-swatch[data-theme="Paper"]')).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => activeThemeName)).toBe('Paper');
  await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
  await expect(page.locator('#settings-btn')).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.locator('.theme-swatch[data-theme="Paper"]')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings-overlay')).not.toHaveClass(/open/);
  await expect(page.locator('#settings-btn')).toBeFocused();
});

test('the number picker is a dialog: focus goes to the current number, Escape closes it', async ({ page }) => {
  await loadApp(page, { digit: 3 });
  await expect(page.locator('#grid-overlay')).toHaveAttribute('role', 'dialog');
  await expect(page.locator('#letter-display')).toHaveAttribute('aria-label', 'Number 3: pick a number');
  await page.focus('#letter-display');
  await page.keyboard.press('Enter');
  await expect(page.locator('.letter-pick-btn.active')).toBeFocused();
  await expect(page.locator('.letter-pick-btn.active')).toHaveText('3');
  await expect(page.locator('.letter-pick-btn.active')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  await expect(page.locator('#letter-display')).toBeFocused();
  await page.keyboard.press('Escape');   // nothing open: no error, focus stays
  await expect(page.locator('#letter-display')).toBeFocused();
});

test('the progress bar reports how much is done', async ({ page }) => {
  await loadApp(page, { digit: 1 });
  const bar = page.locator('#progress-bg');
  await expect(bar).toHaveAttribute('role', 'progressbar');
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  const [first] = await strokePoints(page);
  await mouseStroke(page, densify(first.slice(0, Math.ceil(first.length / 2))));
  const now = Number(await bar.getAttribute('aria-valuenow'));
  expect(now).toBeGreaterThan(0);
  expect(now).toBeLessThan(100);
});

test('the Lines guide is drawn at about half the ink width, not the 4 px floor', async ({ page }) => {
  await loadApp(page);
  const widths = await page.evaluate(() => {
    const seen = [];
    const orig = guideCtx.stroke.bind(guideCtx);
    guideCtx.stroke = p => { if (guideCtx.getLineDash().length) seen.push(guideCtx.lineWidth / dpr); return orig(p); };
    drawLineGuide();
    guideCtx.stroke = orig;
    return seen;
  });
  expect(widths.length).toBeGreaterThan(0);
  expect(Math.min(...widths)).toBeGreaterThan(6);
  expect(Math.max(...widths)).toBeLessThan(15);   // still thinner than the ink
});

test('reduced motion turns off the confetti and pulses', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await loadApp(page);
  await page.evaluate(() => celebrate());
  const [made, shown, pulse] = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.confetti-piece')];
    const dot = document.querySelector('.start-pulse');
    return [all.length, all.filter(e => getComputedStyle(e).display !== 'none').length,
            dot ? getComputedStyle(dot).animationName : 'none'];
  });
  expect(made).toBeGreaterThan(0);
  expect(shown).toBe(0);
  expect(pulse).toBe('none');
  await ctx.close();
});

// Backlog B12 (research R6): the page says plainly that it is free and sends nothing, and keeps that promise
test('the number picker states the promise, readable and on screen on a small phone', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await loadApp(page, { theme: 'Paper' });
  await page.click('#letter-display');
  const p = page.locator('#promise');
  await expect(p).toBeVisible();
  await expect(p).toContainText('free');
  await expect(p).toContainText('No ads, nothing to buy, no account');
  await expect(p).toContainText('Nothing you do here is sent anywhere');
  const r = await p.evaluate(el => {
    const b = el.getBoundingClientRect(), c = document.getElementById('grid-close-btn').getBoundingClientRect();
    return { top: b.top, bottom: b.bottom, closeBottom: c.bottom, color: getComputedStyle(el).color };
  });
  expect(r.top).toBeGreaterThanOrEqual(0);
  expect(r.closeBottom).toBeLessThanOrEqual(568);
  expect(r.color).toBe('rgb(216, 216, 216)');        // light grey on the 88% black backdrop: about 13:1
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /free.*no ads.*sent anywhere/);
  await ctx.close();
});

test('nothing is fetched beyond the page itself, and the CSP forbids any connection', async ({ page }) => {
  const urls = [];
  page.on('request', r => urls.push(r.url()));
  await loadApp(page);
  await mouseStroke(page, [[100, 100], [200, 200]]);
  await page.click('#next-btn');
  expect(urls.filter(u => !u.startsWith('file:') && !u.startsWith('data:'))).toEqual([]);
  const csp = await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content');
  expect(csp).toMatch(/default-src 'none'/);
  expect(csp).not.toMatch(/connect-src|frame-src|child-src/);
});

test('the mode button name contains its visible text, in both modes', async ({ page }) => {
  await loadApp(page);
  for (let i = 0; i < 2; i++) {
    const visible = (await page.locator('#mode-btn').textContent()).trim();
    const name = await page.locator('#mode-btn').getAttribute('aria-label');
    expect(name.toLowerCase()).toContain(visible.toLowerCase());
    await page.click('#mode-btn');
  }
});

for (const [btn, overlay] of [['#letter-display', '#grid-overlay'], ['#settings-btn', '#settings-overlay']]) {
  test(`Tab and Shift+Tab stay inside the open dialog ${overlay}`, async ({ page }) => {
    await loadApp(page);
    await page.focus(btn);
    await page.keyboard.press('Enter');
    await expect(page.locator(overlay)).toHaveClass(/open/);
    const inside = () => page.evaluate(sel => document.querySelector(sel).contains(document.activeElement), overlay);
    const count = await page.locator(`${overlay} button`).count();
    for (let i = 0; i < count + 3; i++) {
      await page.keyboard.press('Tab');
      expect(await inside()).toBe(true);
    }
    for (let i = 0; i < count + 3; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await inside()).toBe(true);
    }
  });
}

test('the viewport allows pinch zoom', async ({ page }) => {
  await loadApp(page);
  const content = await page.locator('meta[name="viewport"]').getAttribute('content');
  expect(content).not.toMatch(/user-scalable\s*=\s*(no|0)/);
  expect(content).not.toMatch(/maximum-scale/);
});
