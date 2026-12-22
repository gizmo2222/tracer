// Shared helpers: load the app from disk and drive it like a child would.
import { pathToFileURL } from 'node:url';
import path from 'node:path';

export const APP_URL = pathToFileURL(path.resolve('index.html')).href;
export const STORE_KEY = 'numbertracer:v1';
export const LETTER_KEY = 'lettertracer:v1';   // letter-tracer's settings, which the app reads once

// A new visitor starts on capitals (step 3 of N22). Most specs were written for numbers, so loadApp opens
// numbers with ?set= unless the prefs it seeds choose a set themselves (word mode picks by the word).
const choosesSet = prefs => prefs !== null && typeof prefs === 'object' && ['set', 'shapes', 'wordOn'].some(k => k in prefs);

// Opens the app. prefs (optional) are written to localStorage before the script runs.
export async function loadApp(page, prefs) {
  if (prefs !== undefined) {
    await page.addInitScript(([k, v]) => {
      if (!sessionStorage.getItem('__seeded')) {
        localStorage.setItem(k, v);
        sessionStorage.setItem('__seeded', '1');
      }
    }, [STORE_KEY, typeof prefs === 'string' ? prefs : JSON.stringify(prefs)]);
  }
  await page.goto(choosesSet(prefs) ? APP_URL : APP_URL + '?set=numbers');
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
}

// Seeds both apps' saved settings (null leaves a key out) before the page's script runs, once per test
export async function seed(page, mine, letters) {
  await page.addInitScript(([k, v, lk, lv]) => {
    if (sessionStorage.getItem('__seeded')) return;
    if (v !== null) localStorage.setItem(k, v);
    if (lv !== null) localStorage.setItem(lk, lv);
    sessionStorage.setItem('__seeded', '1');
  }, [STORE_KEY, mine === null ? null : JSON.stringify(mine), LETTER_KEY,
      letters === null ? null : (typeof letters === 'string' ? letters : JSON.stringify(letters))]);
  await page.goto(APP_URL);
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
}

// Canvas-px stroke points of the current number, in viewport (client) CSS px.
export async function strokePoints(page) {
  return page.evaluate(() => {
    const r = drawCanvas.getBoundingClientRect();
    return strokes.map(s => s.pts.map(([x, y]) => [r.left + x / dpr, r.top + y / dpr]));
  });
}

// Densify a polyline so no step is longer than `step` CSS px.
export function densify(pts, step = 6) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
  }
  return out;
}

// Draw one finger stroke with the mouse along client-px points.
export async function mouseStroke(page, pts) {
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y);
  await page.mouse.up();
}

// Trace every stroke of the current Lines-mode number, in order, with the mouse.
export async function traceLetter(page, { reverse = false } = {}) {
  const all = await strokePoints(page);
  for (const s of all) await mouseStroke(page, densify(reverse ? [...s].reverse() : s));
}

export const state = page => page.evaluate(() => ({
  letter: getLetter(), currentStroke, strokeCount: strokes.length, celebrated,
  totalStars, retrying: !!retryTimer, coverage: getCoverage(), accuracy: accuracy(),
  inkOn, inkOff, inkLog: inkLog.length, isLineMode, sizeStepIndex,
  // The set and each set's place (digitIndex, shapeIndex, isShapes: the names before the SETS registry)
  set: currentSet, digitIndex: setPos.numbers, shapeIndex: setPos.shapes, isShapes: currentSet === 'shapes',
  upperIndex: setPos.upper, lowerIndex: setPos.lower,
}));

// Letter space (the number's 0-100 square) to client CSS px
export const toClient = (page, pt) => page.evaluate(([lx, ly]) => {
  const r = drawCanvas.getBoundingClientRect();
  const p = fromLetterSpace([lx, ly]);
  return [r.left + p.x, r.top + p.y];
}, pt);

// A zigzag of ink in the top-left corner of the canvas, well off any number
export async function scribbleOffLetter(page, passes = 30) {
  const r = await page.evaluate(() => { const b = drawCanvas.getBoundingClientRect(); return [b.left, b.top]; });
  const pts = [];
  for (let i = 0; i < passes; i++) pts.push([r[0] + 10 + (i % 2) * 120, r[1] + 10 + i * 2]);
  await mouseStroke(page, densify(pts, 8));
}

// The saved settings, parsed
export const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), STORE_KEY);

// Blocks mode: each stroke of the number's path, sampled every 2 units, in client px (one pass along it)
export const passAlong = page => page.evaluate(() => {
  const r = drawCanvas.getBoundingClientRect();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  document.body.appendChild(svg);
  const out = getPathStr().split(/(?=M)/).map(d => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    svg.appendChild(el);
    const L = el.getTotalLength(), pts = [];
    for (let t = 0; t <= L; t += 2) { const q = el.getPointAtLength(t), p = fromLetterSpace([q.x, q.y]); pts.push([r.left + p.x, r.top + p.y]); }
    return pts;
  });
  svg.remove();
  return out;
});

// Blocks mode: colours the solid number in row by row with the mouse, `gap` CSS px apart
export async function colourIn(page, gap = 14) {
  const rows = await page.evaluate(g => {
    const r = drawCanvas.getBoundingClientRect(), out = [];
    for (let cy = 0; cy < mapHeight / dpr; cy += g) {
      const y = Math.round(cy * dpr);
      for (let x = 0; x < mapWidth;) {
        while (x < mapWidth && !solidAt(x, y)) x++;
        const a = x;
        while (x < mapWidth && solidAt(x, y)) x++;
        if (x > a) out.push([[r.left + a / dpr, r.top + cy], [r.left + (x - 1) / dpr, r.top + cy]]);
      }
    }
    return out;
  }, gap);
  for (const run of rows) await mouseStroke(page, densify(run, 12));
}

// The ten frame as the page shows it: hidden or not, dots filled, label
export const countFrame = page => page.evaluate(() => {
  const f = document.getElementById('count-frame');
  return { hidden: f.hidden, cells: f.querySelectorAll('.count-cell').length,
           dots: f.querySelectorAll('.count-cell.dot').length, label: f.getAttribute('aria-label') };
});
