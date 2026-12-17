// Backlog rows N6 and N19 (docs/BACKLOG.md), and guards for the two mutants the first full mutation
// run left alive (N10: M52, M60).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, strokePoints, densify } from './helpers.mjs';

const T0 = new Date('2026-01-01T00:00:00Z');
async function loadPaused(page, prefs) {
  await page.clock.install({ time: T0 });
  await loadApp(page, prefs);
  await page.clock.pauseAt(new Date(T0.getTime() + 60_000));
}

const shown = page => page.evaluate(() => ({
  overlay: document.getElementById('celebration-overlay').classList.contains('active'),
  faded: document.getElementById('celebration-msg').classList.contains('faded'),
  frame: !document.getElementById('count-frame').hidden,
}));

// A canvas corner, well off any number, in client px
const corner = page => page.evaluate(() => {
  const r = drawCanvas.getBoundingClientRect();
  return [r.left + 8, r.top + 8];
});

test('N6: after a star the message fades but the ten frame stays until a tap', async ({ page }) => {
  await loadPaused(page, { digit: 9 });
  await traceLetter(page);
  expect((await state(page)).celebrated).toBe(true);
  expect(await shown(page)).toEqual({ overlay: true, faded: false, frame: true });
  await page.clock.runFor(1900);
  expect(await shown(page)).toEqual({ overlay: true, faded: true, frame: true });
  await page.clock.runFor(20_000);   // long enough to count nine dots, and then some
  expect(await shown(page)).toEqual({ overlay: true, faded: true, frame: true });
  const [x, y] = await corner(page);
  await page.mouse.click(x, y);
  expect(await shown(page)).toMatchObject({ overlay: false, frame: false });
});

test('N6: a tap before the message fades puts both away, and the fade timer does not come back', async ({ page }) => {
  await loadPaused(page, { digit: 3 });
  await traceLetter(page);
  const [x, y] = await corner(page);
  await page.mouse.click(x, y);
  expect(await shown(page)).toMatchObject({ overlay: false, frame: false });
  await page.clock.runFor(2000);
  expect(await shown(page)).toMatchObject({ overlay: false, frame: false });
});

test('N6: starting a new trace by touch puts the ten frame away', async ({ page }) => {
  await loadApp(page, { digit: 2 });
  await traceLetter(page);
  expect((await shown(page)).frame).toBe(true);
  // A synthetic touch fires no pointerdown, so this reaches startDraw's own dismissCount
  await page.evaluate(() => {
    const r = drawCanvas.getBoundingClientRect();
    const t = new Touch({ identifier: 1, target: drawCanvas, clientX: r.left + 10, clientY: r.top + 10 });
    drawCanvas.dispatchEvent(new TouchEvent('touchstart', {
      changedTouches: [t], touches: [t], targetTouches: [t], bubbles: true, cancelable: true,
    }));
  });
  expect(await shown(page)).toMatchObject({ overlay: false, frame: false });
});

test('N19: DIGIT_BOX is the digits\' common bounding box', async ({ page }) => {
  await loadApp(page);
  const box = await page.evaluate(() => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    document.body.appendChild(svg);
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const d of Object.values(PATHS_DG)) {
      const el = document.createElementNS(ns, 'path');
      el.setAttribute('d', d);
      svg.appendChild(el);
      const r = el.getBBox();
      b = [Math.min(b[0], r.x), Math.min(b[1], r.y), Math.max(b[2], r.x + r.width), Math.max(b[3], r.y + r.height)];
    }
    svg.remove();
    return { measured: b.map(v => Math.round(v)), declared: DIGIT_BOX };
  });
  expect(box.declared).toEqual(box.measured);
});

test('N19: on a portrait phone the 0 uses most of the width at the default size', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadApp(page, { digit: 0 });
  const share = await page.evaluate(() => {
    const { scale } = letterTransform();
    return (DIGIT_BOX[2] - DIGIT_BOX[0]) * scale / guideCanvas.width;
  });
  expect(share).toBeGreaterThan(0.55);   // it was 0.45 when the whole square was fitted
});

for (const [w, h] of [[390, 844], [844, 390], [1024, 768], [768, 1024], [320, 568]]) {
  test(`N19: at ${w}x${h}, the largest Blocks number stays on the canvas`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await loadApp(page, { lineMode: false, size: 6 });
    const r = await page.evaluate(() => {
      const { ox, oy, scale } = letterTransform();
      const pad = BLOCK_WIDTH / 2;
      const [x0, y0, x1, y1] = DIGIT_BOX;
      return {
        left: ox + (x0 - pad) * scale, top: oy + (y0 - pad) * scale,
        right: ox + (x1 + pad) * scale, bottom: oy + (y1 + pad) * scale,
        W: guideCanvas.width, H: guideCanvas.height, lines: isLineMode,
      };
    });
    expect(r.lines).toBe(false);
    expect(r.left).toBeGreaterThanOrEqual(0);
    expect(r.top).toBeGreaterThanOrEqual(0);
    expect(r.right).toBeLessThanOrEqual(r.W);
    expect(r.bottom).toBeLessThanOrEqual(r.H);
  });
}

// M60: removing `isDrawing` from updateProgress's guard would star mid-stroke
test('a number traced to the end with the finger still down earns no star until it lifts', async ({ page }) => {
  await loadApp(page, { digit: 1 });
  const pts = densify((await strokePoints(page))[0]);
  await page.mouse.move(...pts[0]);
  await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(...p);
  expect(await page.evaluate(() => isComplete())).toBe(true);
  expect((await state(page)).celebrated).toBe(false);
  await page.mouse.up();
  expect((await state(page)).celebrated).toBe(true);
});

// M52: a rescale replays the ink with the new reach; it may finish the number but earns no star
test('ink that a smaller size turns into a finished number earns no star', async ({ page }) => {
  await loadApp(page, { digit: 1, size: 6 });
  const found = await page.evaluate(() => {
    for (let yEnd = 60; yEnd <= 94; yEnd++) {
      sizeStepIndex = SIZE_STEPS.length - 1;
      renderLetter();
      startDraw(fromLetterSpace([50, 5]));
      for (let y = 6; y <= yEnd; y++) contDraw(fromLetterSpace([50, y]));
      endDraw();
      if (isComplete() || celebrated || retryTimer) continue;
      adjustSize(-(SIZE_STEPS.length - 1));
      if (isComplete()) return { yEnd, celebrated, accuracy: accuracy() };
    }
    return null;
  });
  expect(found, 'some trace length finishes the 1 only at the smallest size').not.toBeNull();
  expect(found.accuracy).toBeGreaterThanOrEqual(await page.evaluate(() => ACCURACY_MIN));
  expect(found.celebrated).toBe(false);
});
