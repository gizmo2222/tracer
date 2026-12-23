// Regression tests for the phase 2 bug hunt (docs/overhaul-findings.md, P2-n).
import { test, expect } from './fixtures.mjs';
import { loadApp, strokePoints, densify, mouseStroke, traceLetter, state, toClient } from './helpers.mjs';

async function strokeInLetterSpace(page, from, to) {
  const a = await toClient(page, from), b = await toClient(page, to);
  await mouseStroke(page, densify([a, b], 4));
}

// Fires a synthetic touch event; each touch is [identifier, clientX, clientY]
const touch = (page, type, changed, touches) => page.evaluate(([type, changed, touches]) => {
  const mk = ([id, x, y]) => new Touch({ identifier: id, target: drawCanvas, clientX: x, clientY: y });
  drawCanvas.dispatchEvent(new TouchEvent(type, {
    changedTouches: changed.map(mk), touches: touches.map(mk), targetTouches: touches.map(mk),
    bubbles: true, cancelable: true,
  }));
}, [type, changed, touches]);

test('P2-1: rescaling kept ink never awards a star by itself', async ({ page }) => {
  // Blocks mode: the brush and the buckets scale with the number, as Lines mode's reach and samples
  // do, so the same ink covers the same share at any size.
  await loadApp(page, { digit: 0, lineMode: false });
  // Colour the top half of the solid 0 in, row by row: under the 0.8 needed, at any size
  const rows = await page.evaluate(gap => {
    const r = drawCanvas.getBoundingClientRect(), out = [];
    for (let cy = blockGeom.box[1] / dpr; cy < (blockGeom.box[1] + blockGeom.size / 2) / dpr; cy += gap) {
      const y = Math.round(cy * dpr);
      for (let x = 0; x < mapWidth;) {
        while (x < mapWidth && !solidAt(x, y)) x++;
        const a = x;
        while (x < mapWidth && solidAt(x, y)) x++;
        if (x > a) out.push([[r.left + a / dpr, r.top + cy], [r.left + (x - 1) / dpr, r.top + cy]]);
      }
    }
    return out;
  }, 20);
  for (const row of rows) await mouseStroke(page, densify(row, 12));
  expect(await page.evaluate(() => isLineMode)).toBe(false);
  expect(await page.evaluate(() => isComplete())).toBe(false);
  const before = await page.evaluate(() => getCoverage());
  expect(before).toBeGreaterThan(0.3);
  for (let i = 0; i < 4; i++) await page.evaluate(() => adjustSize(-1));
  expect(await page.evaluate(() => isComplete())).toBe(false);
  expect(Math.abs(await page.evaluate(() => getCoverage()) - before)).toBeLessThan(0.1);
  const s = await state(page);
  expect(s.celebrated).toBe(false);
  expect(s.totalStars).toBe(0);
});

test('P2-2 / N26: a resize mid-stroke ends the stroke unjudged and keeps its ink', async ({ page }) => {
  // Superseded by N26: moves between the resize and the debounced redraw landed in the wrong place
  // and could give "try again", so the stroke now ends at the first resize event
  await loadApp(page);
  const [s0] = await strokePoints(page);
  const pts = densify(s0).slice(0, 15);
  await page.mouse.move(...pts[0]);
  await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(...p);
  const before = await page.evaluate(() => inkLog[0].length);
  await page.setViewportSize({ width: 760, height: 900 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));   // the resize event has fired
  for (let i = 0; i < 10; i++) await page.mouse.move(200 + i * 30, 700);   // inside the 120 ms debounce
  await page.waitForTimeout(400);
  await page.mouse.up();
  const s = await page.evaluate(() => ({ isDrawing, strokes: inkLog.length, pts: inkLog[0].length, retry: !!retryTimer }));
  expect(s).toEqual({ isDrawing: false, strokes: 1, pts: before, retry: false });
});

test('P2-3: a device pixel ratio change re-sizes the canvas backing store', async ({ page }) => {
  await loadApp(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride',
    { width: 1024, height: 768, deviceScaleFactor: 2, mobile: false });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({
    backing: guideCanvas.width, css: document.getElementById('canvas-wrap').clientWidth,
  }));
  expect(r.backing).toBe(Math.round(r.css * 2));
});

// An open stroke (7); a closed loop like the 0 starts anywhere (digits.spec.mjs).
test('P2-4: a tap in the middle of a stroke does not start it', async ({ page }) => {
  await loadApp(page, { digit: 7 });
  const [s0] = await strokePoints(page);
  await page.mouse.click(...s0[3]);
  const f = await page.evaluate(() => strokes[0].frontier);
  expect(f).toBe(-1);
});

test.describe('large screen', () => {
  test.use({ viewport: { width: 2560, height: 1440 } });
  test('P2-5: ink right on the line counts as on the number', async ({ page }) => {
    await loadApp(page, { digit: 5, size: 6 });
    await traceLetter(page);
    const s = await state(page);
    expect(s.accuracy).toBeGreaterThan(0.95);
    expect(s.celebrated).toBe(true);
  });
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  test('ink is logged in letter space, so a redraw puts it back under the finger', async ({ page }) => {
    await loadApp(page);
    const [s0] = await strokePoints(page);
    const pts = densify(s0).slice(0, 10);
    await mouseStroke(page, pts);
    const r = await page.evaluate(() => {
      const b = drawCanvas.getBoundingClientRect();
      const log = inkLog[inkLog.length - 1];
      const p = fromLetterSpace(log[log.length - 1]);
      return [b.left + p.x, b.top + p.y];
    });
    const [ex, ey] = pts[pts.length - 1];
    expect(Math.hypot(r[0] - ex, r[1] - ey)).toBeLessThan(1.5);   // mouse events carry whole px
  });

  test('P2-6: one Blocks tap on 1 does not colour the whole number', async ({ page }) => {
    await loadApp(page, { lineMode: false, digit: 1 });
    const c = await page.evaluate(() => {
      const r = drawCanvas.getBoundingClientRect();
      const p = fromLetterSpace([50, 50]);   // the middle of the 1
      return [r.left + p.x, r.top + p.y];
    });
    await page.mouse.click(...c);
    const s = await state(page);
    expect(s.coverage).toBeLessThan(0.6);
    expect(s.celebrated).toBe(false);
  });
});

test('P2-7: the Blocks start dot sits on the number', async ({ page }) => {
  await loadApp(page, { lineMode: false });
  const misses = await page.evaluate(() => {
    const out = [];
    for (let d = 0; d <= 9; d++) {
      pickLetter(d);
      const r = drawCanvas.getBoundingClientRect();
      const dot = document.querySelector('#start-hint .start-pulse').getBoundingClientRect();
      const px = Math.round((dot.left + dot.width / 2 - r.left) * dpr);
      const py = Math.round((dot.top + dot.height / 2 - r.top) * dpr);
      if (!solidAt(px, py)) out.push(getLetter());
    }
    return out;
  });
  expect(misses).toEqual([]);
});

test('P2-8: the right line of 4 is part of the number', async ({ page }) => {
  await loadApp(page, { digit: 4 });
  await strokeInLetterSpace(page, [66, 40], [66, 80]);
  expect((await state(page)).accuracy).toBeGreaterThan(0.9);
});

test('P2-9: the right side of 9 is part of the number', async ({ page }) => {
  await loadApp(page, { digit: 9 });
  await strokeInLetterSpace(page, [80, 60], [80, 85]);
  expect((await state(page)).accuracy).toBeGreaterThan(0.9);
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('P2-10: a second finger does not take over or end the stroke', async ({ page }) => {
    await loadApp(page);
    const [s0] = await strokePoints(page);
    const pts = densify(s0);
    const palm = [900, 650];
    await touch(page, 'touchstart', [[1, ...pts[0]]], [[1, ...pts[0]]]);
    for (const p of pts.slice(1, 6)) await touch(page, 'touchmove', [[1, ...p]], [[1, ...p]]);
    await touch(page, 'touchstart', [[2, ...palm]], [[1, ...pts[5]], [2, ...palm]]);
    await touch(page, 'touchmove', [[2, palm[0] - 5, palm[1]]], [[2, palm[0] - 5, palm[1]], [1, ...pts[5]]]);
    await touch(page, 'touchend', [[2, ...palm]], [[1, ...pts[5]]]);
    const s = await page.evaluate(() => ({ isDrawing, strokes: inkLog.length, off: inkOff }));
    expect(s.isDrawing).toBe(true);
    expect(s.strokes).toBe(1);
    expect(s.off).toBe(0);
    await touch(page, 'touchend', [[1, ...pts[5]]], []);
    expect(await page.evaluate(() => isDrawing)).toBe(false);
  });

  test('P2-12: a cancelled touch ends the stroke', async ({ page }) => {
    await loadApp(page);
    const [s0] = await strokePoints(page);
    await touch(page, 'touchstart', [[1, ...s0[0]]], [[1, ...s0[0]]]);
    await touch(page, 'touchcancel', [[1, ...s0[0]]], []);
    expect(await page.evaluate(() => isDrawing)).toBe(false);
  });
});

test('P2-11: only the left button draws, and a lost mouseup stops the pen', async ({ page }) => {
  await loadApp(page);
  const [s0] = await strokePoints(page);
  await page.mouse.move(...s0[0]);
  await page.mouse.down({ button: 'right' });
  expect(await page.evaluate(() => ({ isDrawing, n: inkLog.length }))).toEqual({ isDrawing: false, n: 0 });
  await page.mouse.up({ button: 'right' });

  await page.mouse.down();
  // The button was released outside the window: the next move has no button held
  await page.evaluate(([x, y]) => drawCanvas.dispatchEvent(
    new MouseEvent('mousemove', { clientX: x, clientY: y, buttons: 0, bubbles: true })), s0[1]);
  expect(await page.evaluate(() => isDrawing)).toBe(false);
  await page.mouse.up();
});

test('P2-13: an old celebration timer does not hide a later message or confetti', async ({ page }) => {
  await loadApp(page);
  const r = await page.evaluate(async () => {
    const wait = ms => new Promise(res => setTimeout(res, ms));
    celebrate();
    await wait(1000);
    tryAgain();                       // its own timer hides it at 1000 + 1600
    await wait(1100);                 // t = 2100: the first celebration's 1800 ms hide has passed
    const msgShown = document.getElementById('celebration-overlay').classList.contains('active');
    cancelRetry();
    spawnConfetti();
    await wait(1500);
    spawnConfetti();                  // a second burst; the first one's wipe is due in 700 ms
    await wait(1000);
    const pieces = document.getElementById('confetti-container').children.length;
    return { msgShown, pieces };
  });
  expect(r.msgShown).toBe(true);
  expect(r.pieces).toBeGreaterThan(0);
});

// Guards for the fixes above: normal play still earns stars
test('every number, traced in order earns a star', async ({ page }) => {
  await loadApp(page);
  // Same scoring path as the mouse, driven in the page for speed
  const missed = await page.evaluate(() => {
    const out = [];
    for (let i = 0; i < 10; i++) {
      pickLetter(i);
      for (const s of strokes.map(s => s.pts.map(([x, y]) => [x / dpr, y / dpr]))) {
        startDraw({ x: s[0][0], y: s[0][1] });
        for (let k = 1; k < s.length; k++) {
          const [ax, ay] = s[k - 1], [bx, by] = s[k];
          const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6));
          for (let j = 1; j <= n; j++) contDraw({ x: ax + (bx - ax) * j / n, y: ay + (by - ay) * j / n });
        }
        endDraw();
      }
      if (!celebrated) out.push(getLetter());
    }
    return out;
  });
  expect(missed).toEqual([]);
});

test('colouring in a Blocks number earns a star', async ({ page }) => {
  await loadApp(page, { lineMode: false, digit: 0 });
  const rows = await page.evaluate(() => {
    const r = drawCanvas.getBoundingClientRect();
    const [, by0, , by1] = blockGeom.box;   // the 0-100 square, canvas px
    const y0 = r.top + by0 / dpr, y1 = r.top + by1 / dpr;
    // One stroke per run of solid pixels in each row, as a child colours in (phase 7: sweeping the whole
    // box, holes included, is a scribble and no longer stars)
    const out = [];
    for (let y = y0 + 10; y < y1; y += 30) {
      const py = Math.round((y - r.top) * dpr);
      for (let px = 0; px < mapWidth; px++) {
        if (!solidAt(px, py)) continue;
        const a = px;
        while (px < mapWidth && solidAt(px, py)) px++;
        out.push([[r.left + a / dpr, y], [r.left + (px - 1) / dpr, y]]);
      }
    }
    return out;
  });
  for (const row of rows) await mouseStroke(page, densify(row, 8));
  const s = await state(page);
  expect(s.celebrated).toBe(true);
});
