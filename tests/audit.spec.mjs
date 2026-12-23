// The 2026-12-23 audit's rows (N24-N39, docs/AUDIT-2026-12-23.md): one check each that a browser can make.
// What only a real phone or tablet can confirm stays in docs/BACKLOG.md.
import { test, expect } from './fixtures.mjs';
import { loadApp, strokePoints, densify } from './helpers.mjs';

// Fires a synthetic touch event; each touch is [identifier, clientX, clientY, radius?]
const touch = (page, type, changed, touches) => page.evaluate(([type, changed, touches]) => {
  const mk = ([id, x, y, r = 0]) => new Touch({ identifier: id, target: drawCanvas, clientX: x, clientY: y, radiusX: r, radiusY: r });
  drawCanvas.dispatchEvent(new TouchEvent(type, {
    changedTouches: changed.map(mk), touches: touches.map(mk), targetTouches: touches.map(mk),
    bubbles: true, cancelable: true,
  }));
}, [type, changed, touches]);

// A corner of the canvas, off every number: where a resting palm lands
const corner = page => page.evaluate(() => {
  const r = drawCanvas.getBoundingClientRect();
  return [r.right - 12, r.bottom - 12];
});

// WCAG contrast of two '#rrggbb' colours
function contrast(a, b) {
  const lum = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// An 'rgba(r,g,b,a)' laid over a '#rrggbb' background, as '#rrggbb'
function over(rgba, bg) {
  const [r, g, b, a] = rgba.match(/[\d.]+/g).map(Number);
  const base = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16));
  return '#' + [r, g, b].map((c, i) => Math.round(c * a + base[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
}

test('N24: on a landscape phone the letter picker scrolls, its title and Close both reachable', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await loadApp(page, { set: 'upper' });
  await page.evaluate(() => openGrid());
  const o = await page.evaluate(() => {
    const g = document.getElementById('grid-overlay');
    return { scrolls: g.scrollHeight > g.clientHeight, overflow: getComputedStyle(g).overflowY,
             titleTop: document.getElementById('grid-title').getBoundingClientRect().top };
  });
  expect(o).toMatchObject({ scrolls: true, overflow: 'auto' });
  expect(o.titleTop).toBeGreaterThanOrEqual(0);
  await page.locator('#grid-close-btn').scrollIntoViewIfNeeded();
  const close = await page.locator('#grid-close-btn').boundingBox();
  expect(close.y + close.height).toBeLessThanOrEqual(320);
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('N25: a palm resting before the finger lands hands the stroke to the finger', async ({ page }) => {
    await loadApp(page);
    const palm = await corner(page);
    const pts = densify((await strokePoints(page))[0]);
    await touch(page, 'touchstart', [[9, ...palm]], [[9, ...palm]]);
    await touch(page, 'touchstart', [[1, ...pts[0]]], [[9, ...palm], [1, ...pts[0]]]);
    for (const p of pts.slice(1)) await touch(page, 'touchmove', [[1, ...p]], [[9, ...palm], [1, ...p]]);
    await touch(page, 'touchend', [[1, ...pts.at(-1)]], [[9, ...palm]]);
    const s = await page.evaluate(() => ({ celebrated, strokes: inkLog.length, off: inkOff }));
    expect(s).toEqual({ celebrated: true, strokes: 1, off: 0 });
  });

  test('N25: a finger that pauses on the dot as a palm lands takes its stroke back when it moves', async ({ page }) => {
    await loadApp(page);
    const palm = await corner(page);
    const pts = densify((await strokePoints(page))[0], 3);
    await touch(page, 'touchstart', [[1, ...pts[0]]], [[1, ...pts[0]]]);
    await touch(page, 'touchmove', [[1, ...pts[1]]], [[1, ...pts[1]]]);
    await touch(page, 'touchstart', [[9, ...palm]], [[1, ...pts[1]], [9, ...palm]]);
    expect(await page.evaluate(() => touchId)).toBe(9);
    for (const p of pts.slice(2)) await touch(page, 'touchmove', [[1, ...p]], [[1, ...p], [9, ...palm]]);
    expect(await page.evaluate(() => touchId)).toBe(1);
    await touch(page, 'touchend', [[1, ...pts.at(-1)]], [[9, ...palm]]);
    const s = await page.evaluate(([x, y]) => {
      const r = drawCanvas.getBoundingClientRect(), [sx, sy] = toLetterSpace({ x: x - r.left, y: y - r.top });
      return { celebrated, strokes: inkLog.length, off: inkOff, gap: Math.hypot(inkLog[0][0][0] - sx, inkLog[0][0][1] - sy) };
    }, pts[0]);
    expect(s).toMatchObject({ celebrated: true, strokes: 1, off: 0 });
    expect(s.gap).toBeLessThan(0.01);   // the stroke still starts where the finger first touched
  });

  test('N25: a contact wider than PALM_RADIUS does not start a stroke', async ({ page }) => {
    await loadApp(page);
    const [[p0]] = await strokePoints(page);
    await touch(page, 'touchstart', [[3, ...p0, 40]], [[3, ...p0, 40]]);
    expect(await page.evaluate(() => ({ touchId, isDrawing, strokes: inkLog.length })))
      .toEqual({ touchId: null, isDrawing: false, strokes: 0 });
  });
});

test('N27 / N32: off-letter ink is thinner, and the Blocks brush has no blur', async ({ page }) => {
  await loadApp(page);
  const seen = await page.evaluate(() => {
    const out = [];
    const stroke = drawCtx.stroke.bind(drawCtx), fill = drawCtx.fill.bind(drawCtx);
    drawCtx.stroke = (...a) => { out.push({ lw: drawCtx.lineWidth, blur: drawCtx.shadowBlur }); stroke(...a); };
    drawCtx.fill   = (...a) => { out.push({ lw: drawCtx.lineWidth, blur: drawCtx.shadowBlur }); fill(...a); };
    const [x, y] = strokes[0].pts[0].map(v => v / dpr);
    paintSegment(x, y, x + 1, y);   // on the letter
    paintSegment(3, 3, 5, 3);       // off it, in a corner
    toggleMode();
    const [bx, by] = blockStartPoint().map(v => v / dpr);
    paintSegment(bx, by, bx + 1, by);
    return { out, full: STROKE_CSS * dpr, share: OFF_INK_WIDTH };
  });
  expect(seen.out[0].lw).toBeCloseTo(seen.full);
  expect(seen.out[1].lw).toBeCloseTo(seen.full * seen.share);
  expect(seen.out[0].blur).toBeGreaterThan(0);
  expect(seen.out.at(-1).blur).toBe(0);
});

test('N28 / N37 / N39: the picker\'s current item, the start dot\'s number and the guide pass contrast in every theme', async ({ page }) => {
  await loadApp(page);
  const themes = await page.evaluate(() => THEMES);
  for (const [name, t] of Object.entries(themes)) {
    const c = t.css;
    expect(contrast(c['--on-accent'], c['--accent']), `${name} picker`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c['--dot-text'], c['--dot']), `${name} start dot`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(over(t.guide, c['--bg']), c['--bg']), `${name} guide`).toBeGreaterThanOrEqual(3);
  }
  await page.evaluate(() => openGrid());
  const on = await page.evaluate(() => getComputedStyle(document.querySelector('.letter-pick-btn.active')).color);
  expect(on).toBe('rgb(13, 13, 31)');   // Night's --on-accent
});

test('N29: pinch zoom is allowed outside the canvas, which keeps touch-action none', async ({ page }) => {
  await loadApp(page);
  const ta = await page.evaluate(() => ({
    body: getComputedStyle(document.body).touchAction,
    wrap: getComputedStyle(document.getElementById('canvas-wrap')).touchAction,
  }));
  expect(ta).toEqual({ body: 'manipulation', wrap: 'none' });
});

test('N30: a stroke\'s samples are taken once, not on every render', async ({ page }) => {
  await loadApp(page);
  const made = await page.evaluate(() => {
    let n = 0;
    const orig = document.createElementNS.bind(document);
    document.createElementNS = (...a) => { n++; return orig(...a); };
    renderLetter(true);
    adjustSize(-1);
    document.createElementNS = orig;
    return n;
  });
  expect(made).toBe(0);
});

test('N31: Blocks keeps one offscreen canvas, holding only the number\'s square', async ({ page }) => {
  await loadApp(page, { lineMode: false });
  const r = await page.evaluate(() => {
    const first = blockCanvas;
    nextLetter();
    return { same: first === blockCanvas, map: pixelData.data.length, full: drawCanvas.width * drawCanvas.height * 4 };
  });
  expect(r.same).toBe(true);
  expect(r.map).toBeLessThan(r.full * 0.75);
});

test('N33: on a landscape phone each bar keeps to one row and the canvas keeps its height', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await loadApp(page);
  const h = await page.evaluate(() => ({
    bottom: document.getElementById('bottombar').getBoundingClientRect().height,
    wrap: document.getElementById('canvas-wrap').getBoundingClientRect().height,
  }));
  expect(h.bottom).toBeLessThan(60);
  expect(h.wrap).toBeGreaterThanOrEqual(200);
});

test('N34: on a 320 px phone the letter picker\'s buttons are at least 44 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await loadApp(page, { set: 'upper' });
  await page.evaluate(() => openGrid());
  const w = await page.evaluate(() =>
    Math.min(...[...document.querySelectorAll('.letter-pick-btn')].map(b => b.getBoundingClientRect().width)));
  expect(w).toBeGreaterThanOrEqual(44);
});

test('N35: ◀, the item and ▶ are at least 8 px apart', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadApp(page);
  const g = await page.evaluate(() => {
    const b = id => document.getElementById(id).getBoundingClientRect();
    return [b('letter-display').left - b('prev-btn').right, b('next-btn').left - b('letter-display').right];
  });
  for (const gap of g) expect(gap).toBeGreaterThanOrEqual(8);
});

test('N37 / N38: the start dot is hidden from screen readers, and the stars are said in words', async ({ page }) => {
  await loadApp(page, { stars: 3 });
  await expect(page.locator('#start-hint')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#stars-display [aria-hidden="true"]')).toHaveText('⭐⭐⭐');
  await expect(page.locator('#stars-display .sr-only')).toHaveText('3 stars');
});
