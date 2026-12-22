import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, mouseStroke } from './helpers.mjs';

test('loads with defaults and no console errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await loadApp(page);
  const s = await state(page);
  expect(s.letter).toBe('0');
  expect(s.strokeCount).toBe(1);
  expect(errors).toEqual([]);
});

// Backlog B10: no inline handlers, and a Content-Security-Policy that the page obeys
test('no CSP violation on load or from the buttons, no on* attributes, and inline script is blocked', async ({ page }) => {
  const msgs = [];
  page.on('console', m => msgs.push(m.text()));
  await loadApp(page);
  for (const id of ['next-btn', 'prev-btn', 'size-up-btn', 'size-down-btn', 'mode-btn', 'mode-btn', 'clear-btn']) {
    await page.click('#' + id);
  }
  await page.click('#letter-display');
  await page.click('#grid-close-btn');
  await page.click('#settings-btn');
  await page.click('#settings-close-btn');
  await page.click('#letter-display');
  await page.mouse.click(5, 5);                       // the backdrop closes the picker
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  expect(msgs.filter(t => /Content.Security.Policy/i.test(t))).toEqual([]);
  const withOn = await page.evaluate(() => [...document.querySelectorAll('*')]
    .filter(el => [...el.attributes].some(a => /^on/i.test(a.name))).map(el => el.tagName));
  expect(withOn).toEqual([]);
  // The meta is in effect: an injected inline script does not run
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.__injected = true';
    document.body.appendChild(s);
  });
  expect(await page.evaluate(() => window.__injected)).toBeUndefined();
});

test('tracing 4 in order earns a star', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  await traceLetter(page);
  const s = await state(page);
  expect(s.celebrated).toBe(true);
  expect(s.totalStars).toBe(1);
});

test('tracing 7 backwards does not advance', async ({ page }) => {
  await loadApp(page, { digit: 7 });
  await traceLetter(page, { reverse: true });
  const s = await state(page);
  expect(s.currentStroke).toBe(0);
  expect(s.celebrated).toBe(false);
});

test('stars are saved across a reload', async ({ page }) => {
  await loadApp(page, { stars: 4, digit: 2 });
  const s = await state(page);
  expect(s.totalStars).toBe(4);
  expect(s.letter).toBe('2');
});
