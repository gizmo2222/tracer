// Step 3 of N22: the app is Tracer, ?set= opens a set, and the old pages (number-tracer.html,
// letter-tracer.html) are small redirects to tracer.html with their set chosen.
import { test, expect } from './fixtures.mjs';
import { state, saved, APP_URL, STORE_KEY } from './helpers.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scriptHash, metaHash } from '../tools/csp-hash.mjs';

const ready = page => page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);

// Opens the app at a query, with saved settings (optional) written before the script runs
async function openAt(page, query, prefs) {
  if (prefs !== undefined) {
    await page.addInitScript(([k, v]) => {
      if (!sessionStorage.getItem('__seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('__seeded', '1'); }
    }, [STORE_KEY, JSON.stringify(prefs)]);
  }
  await page.goto(APP_URL + query);
  await ready(page);
}

test('the app is called Tracer', async ({ page }) => {
  await openAt(page, '');
  await expect(page).toHaveTitle('Tracer');
  await expect(page.locator('#app-title')).toHaveText('TRACER');
  expect(await page.getAttribute('meta[name="description"]', 'content')).toMatch(/letters.*numbers.*shapes/);
});

test('a new visitor starts on capitals, and nothing is saved just for opening the page', async ({ page }) => {
  await openAt(page, '');
  expect((await state(page)).set).toBe('upper');
  expect(await page.evaluate(() => getLetter())).toBe('A');
  expect(await saved(page)).toBeNull();
});

for (const [query, set] of [
  ['?set=upper', 'upper'], ['?set=lower', 'lower'], ['?set=numbers', 'numbers'], ['?set=shapes', 'shapes'], ['?set=animals', 'animals'],
  ['?set=digits', 'numbers'], ['?set=letters', 'upper'], ['?set=capitals', 'upper'], ['?set=small', 'lower'],
  ['?set=Numbers', 'numbers'], ['?x=1&set=shapes#top', 'shapes'],
]) {
  test(`${query} opens ${set}`, async ({ page }) => {
    await openAt(page, query);
    expect((await state(page)).set).toBe(set);
  });
}

test('?set= wins over the saved set, keeps each set\'s place and leaves word mode', async ({ page }) => {
  await openAt(page, '?set=numbers', { set: 'upper', pos: { numbers: 4, upper: 2 }, word: 'Sam', wordOn: true });
  expect(await page.evaluate(() => ({ set: currentSet, letter: getLetter(), wordOn, word }))).toEqual(
    { set: 'numbers', letter: '4', wordOn: false, word: 'Sam' });
});

for (const bad of ['', 'toString', '__proto__', 'plants', '1']) {
  test(`a bad ?set= (${JSON.stringify(bad)}) is ignored: the saved set stays`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await openAt(page, '?set=' + encodeURIComponent(bad), { set: 'shapes' });
    expect((await state(page)).set).toBe('shapes');
    expect(errors).toEqual([]);
  });
}

test('after a switch, a reload keeps the child\'s own choice (the parameter is spent)', async ({ page }) => {
  await openAt(page, '?set=numbers');
  await page.click('#set-btn');                    // numbers -> shapes
  expect((await state(page)).set).toBe('shapes');
  // On a served page the parameter is taken off the address; a file: page may keep it, so reload bare
  await page.goto(APP_URL);
  await ready(page);
  expect((await state(page)).set).toBe('shapes');
});

// The redirect pages, served from a folder with the app beside them as tracer.html, as deploy.ps1 lays out
const REDIRECTS = [['number-tracer.html', 'numbers'], ['letter-tracer.html', 'upper']];
let site;
test.beforeAll(() => {
  site = fs.mkdtempSync(path.join(os.tmpdir(), 'nt-site-'));
  fs.copyFileSync('index.html', path.join(site, 'tracer.html'));
  for (const [f] of REDIRECTS) fs.copyFileSync(path.join('redirects', f), path.join(site, f));
});
test.afterAll(() => fs.rmSync(site, { recursive: true, force: true }));
const at = (f, q = '') => pathToFileURL(path.join(site, f)).href + q;

for (const [file, set] of REDIRECTS) {
  test(`redirects/${file} is well-formed: one script under its CSP hash, a plain link and a no-script refresh`, () => {
    const html = fs.readFileSync(path.join('redirects', file), 'utf8');
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html.match(/<script>/g)).toHaveLength(1);
    expect(metaHash(html)).toBe(scriptHash(html));
    expect(html).toMatch(/default-src 'none'/);
    expect(html).toContain(`<a href="tracer.html?set=${set}">`);
    expect(html).toContain(`<noscript><meta http-equiv="refresh" content="0; url=tracer.html?set=${set}"></noscript>`);
    expect(html).toContain('<meta name="robots" content="noindex">');
  });

  test(`${file} opens tracer.html on ${set}, with no CSP error`, async ({ page }) => {
    const csp = [];
    page.on('console', m => { if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.goto(at(file));
    await page.waitForURL(/tracer\.html/);
    await ready(page);
    expect(new URL(page.url()).pathname).toMatch(/\/tracer\.html$/);
    expect((await state(page)).set).toBe(set);
    expect(csp).toEqual([]);
  });

  test(`${file} keeps a ?set= and the rest of the query`, async ({ page }) => {
    await page.goto(at(file, '?set=shapes&from=site#x'));
    await page.waitForURL(/tracer\.html/);
    await ready(page);
    expect((await state(page)).set).toBe('shapes');
    const u = new URL(page.url());
    expect(u.searchParams.get('from')).toBe('site');
    expect(u.hash).toBe('#x');
  });

  test(`${file} with script off still reaches tracer.html on ${set}`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await ctx.newPage();
      await page.goto(at(file));
      await page.waitForURL(u => /tracer\.html\?set=/.test(u.href));
      expect(new URL(page.url()).searchParams.get('set')).toBe(set);
    } finally { await ctx.close(); }
  });
}
