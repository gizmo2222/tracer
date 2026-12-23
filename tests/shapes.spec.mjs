// The shapes set (N9): circle, square, triangle and star. Each traces to a star in Lines and Blocks
// mode, starts where README.md's shapes table says and goes anticlockwise, and a star's ten frame
// counts its corners (a star's points). The set button switches between numbers and shapes (more in\n// sets.spec.mjs). Most tests here load the saved settings of before N22 ({ shapes, shape, digit }).
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, saved, densify, mouseStroke, passAlong, colourIn, countFrame } from './helpers.mjs';

const display = page => page.locator('#letter-display');

// Each shape's stroke starts in the 0-100 square. Pinned on purpose: a change to PATHS_SH must change
// this table and README.md's shapes table together.
const SHAPE_STARTS = {
  circle:   [[50, 5]],     // top, anticlockwise (as the 0 and an O)
  square:   [[10, 10]],    // top left corner: down, across, up, across
  triangle: [[50, 5]],     // top: down to the left, across, back up
  star:     [[50, 7.5]],   // top: down to the left foot, up to the right arm, across, down, back up
};
// name, label, the ten frame's dots and its label
const SHAPES_SEEN = [
  ['circle',   'Circle',   0, 'No corners: zero'],
  ['square',   'Square',   4, '4 corners'],
  ['triangle', 'Triangle', 3, '3 corners'],
  ['star',     'Star',     5, '5 points'],
];
// The shapes drawn in an element (top bar, picker button, set button), as the path names they draw
const iconsIn = (page, sel) => page.locator(sel).evaluateAll(els => els.map(el =>
  [...el.querySelectorAll('svg.shape-icon path')].map(p => Object.keys(PATHS_SH).find(k => PATHS_SH[k] === p.getAttribute('d'))).join('+')));

// One lap of the closed shape from `at` of the way round, in client px (reverse: the wrong way round)
const lapFrom = (page, at, reverse = false) => page.evaluate(([at, reverse]) => {
  const r = drawCanvas.getBoundingClientRect();
  const ring = strokes[0].base.slice(0, -1).map(([x, y]) => [r.left + x / dpr, r.top + y / dpr]);
  const k = Math.floor(ring.length * at);
  const lap = ring.slice(k).concat(ring.slice(0, k), [ring[k]]);
  return reverse ? lap.reverse() : lap;
}, [at, reverse]);

SHAPES_SEEN.forEach(([name, label, dots, frameLabel], i) => {
  test(`${name} traces to a star in Lines, and the star counts ${frameLabel.toLowerCase()}`, async ({ page }) => {
    await loadApp(page, { shapes: true, shape: i });
    expect(await iconsIn(page, '#letter-display')).toEqual([name]);
    await expect(display(page)).toHaveAttribute('aria-label', `${label}: pick a shape`);
    const starts = await page.evaluate(() => getPathStr().split(/(?=M)/)
      .map(p => p.match(/^M\s*([\d.]+)[ ,]([\d.]+)/).slice(1).map(Number)));
    expect(starts, `stroke starts of the ${name}`).toEqual(SHAPE_STARTS[name]);
    const s0 = await state(page);
    expect(s0).toMatchObject({ isShapes: true, shapeIndex: i, strokeCount: 1 });
    expect(await page.evaluate(() => strokes[0].closed)).toBe(true);

    await traceLetter(page);
    expect(await state(page)).toMatchObject({ letter: name, celebrated: true, totalStars: 1 });
    expect(await countFrame(page)).toEqual({ hidden: false, cells: 10, dots, label: frameLabel });
  });

  test(`${name} goes anticlockwise: the wrong way round does nothing`, async ({ page }) => {
    await loadApp(page, { shapes: true, shape: i });
    await mouseStroke(page, densify(await lapFrom(page, 0, true)));
    const s = await state(page);
    expect(s).toMatchObject({ currentStroke: 0, celebrated: false });
    expect(s.coverage).toBeLessThan(0.1);
  });

  test(`${name}: one lap from halfway round earns a star`, async ({ page }) => {
    await loadApp(page, { shapes: true, shape: i });
    await mouseStroke(page, densify(await lapFrom(page, 0.5)));
    expect(await state(page)).toMatchObject({ celebrated: true, totalStars: 1 });
  });

  test(`${name} traced once along its stroke earns a star in Blocks`, async ({ page }) => {
    await loadApp(page, { shapes: true, shape: i, lineMode: false });
    for (const s of await passAlong(page)) await mouseStroke(page, densify(s, 8));
    expect(await state(page)).toMatchObject({ letter: name, isLineMode: false, celebrated: true, totalStars: 1 });
    expect((await countFrame(page)).dots).toBe(dots);
  });

  test(`${name} coloured in earns a star in Blocks`, async ({ page }) => {
    await loadApp(page, { shapes: true, shape: i, lineMode: false });
    await colourIn(page);
    expect(await state(page)).toMatchObject({ letter: name, isLineMode: false, celebrated: true, totalStars: 1 });
  });
});

test('a scribble over a shape gets "try again", not a star', async ({ page }) => {
  // About 30 s alone; it ran out at 60 s once when the machine was busy, so it gets three times as long
  test.slow();
  await loadApp(page, { shapes: true, shape: 1 });
  const ring = await lapFrom(page, 0);
  // The lap, with a long detour off the square after each side
  const pts = [];
  ring.forEach((p, k) => { pts.push(p); if (k % 4 === 0) pts.push([p[0] + 150, p[1] + 150], p); });
  await mouseStroke(page, densify(pts));
  expect(await state(page)).toMatchObject({ celebrated: false, retrying: true });
});

test('SHAPE_BOX is the shapes\' common bounding box', async ({ page }) => {
  await loadApp(page);
  const box = await page.evaluate(() => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    document.body.appendChild(svg);
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const d of Object.values(PATHS_SH)) {
      const el = document.createElementNS(ns, 'path');
      el.setAttribute('d', d);
      svg.appendChild(el);
      const r = el.getBBox();
      b = [Math.min(b[0], r.x), Math.min(b[1], r.y), Math.max(b[2], r.x + r.width), Math.max(b[3], r.y + r.height)];
    }
    svg.remove();
    return { measured: b.map(v => Math.round(v)), declared: SHAPE_BOX,
             names: SHAPES.map(s => s.name), paths: Object.keys(PATHS_SH) };
  });
  expect(box.declared).toEqual(box.measured);
  expect(box.names).toEqual(box.paths);
});

for (const [w, h] of [[390, 844], [844, 390], [768, 1024], [320, 568]]) {
  test(`at ${w}x${h}, the largest Blocks shape stays on the canvas`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await loadApp(page, { shapes: true, lineMode: false, size: 6 });
    const r = await page.evaluate(() => {
      const { ox, oy, scale } = letterTransform();
      const pad = BLOCK_WIDTH / 2;
      const [x0, y0, x1, y1] = SHAPE_BOX;
      return { left: ox + (x0 - pad) * scale, top: oy + (y0 - pad) * scale,
               right: ox + (x1 + pad) * scale, bottom: oy + (y1 + pad) * scale,
               W: guideCanvas.width, H: guideCanvas.height };
    });
    expect(r.left).toBeGreaterThanOrEqual(0);
    expect(r.top).toBeGreaterThanOrEqual(0);
    expect(r.right).toBeLessThanOrEqual(r.W);
    expect(r.bottom).toBeLessThanOrEqual(r.H);
  });
}

test('the set button switches numbers and shapes, each keeping its place, and saves the set', async ({ page }) => {
  await loadApp(page, { digit: 7, shape: 2 });
  const btn = page.locator('#set-btn');
  await expect(btn).toHaveText('123');
  await expect(btn).toHaveAttribute('aria-label', '123 numbers: switch to shapes');
  await expect(page.locator('#prev-btn')).toHaveAttribute('aria-label', 'Previous number');

  await btn.click();
  expect(await state(page)).toMatchObject({ isShapes: true, shapeIndex: 2, letter: 'triangle', digitIndex: 7 });
  expect(await iconsIn(page, '#set-btn')).toEqual(['circle+triangle']);
  await expect(btn).toHaveAttribute('aria-label', 'Shapes: switch to animals');
  await expect(page.locator('#next-btn')).toHaveAttribute('aria-label', 'Next shape');
  await expect(page.locator('#mode-btn')).toHaveAttribute('aria-label', 'Lines: switch to block shapes');
  await expect(page.locator('#size-up-btn')).toHaveAttribute('aria-label', 'Bigger shape');
  expect(await saved(page)).toMatchObject({ set: 'shapes', pos: { numbers: 7, shapes: 2 } });

  await page.reload();
  await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
  expect(await state(page)).toMatchObject({ isShapes: true, shapeIndex: 2, letter: 'triangle' });

  // On round the animals, capitals and small letters, back to the same number
  for (let i = 0; i < 4; i++) await btn.click();
  expect(await state(page)).toMatchObject({ isShapes: false, digitIndex: 7, letter: '7' });
  await expect(page.locator('#progress-bg')).toHaveAttribute('aria-label', 'How much of the number is done');
});

test('switching set mid-trace starts the new set clean', async ({ page }) => {
  await loadApp(page, { digit: 0 });
  const half = (await lapFrom(page, 0)).slice(0, 20);
  await mouseStroke(page, densify(half));
  expect((await state(page)).coverage).toBeGreaterThan(0);
  await page.click('#set-btn');
  expect(await state(page)).toMatchObject({ isShapes: true, inkLog: 0, coverage: 0, celebrated: false });
});

test('◀ ▶ wrap round the four shapes and save the shape', async ({ page }) => {
  await loadApp(page, { shapes: true, shape: 3 });
  await page.click('#next-btn');
  expect(await state(page)).toMatchObject({ shapeIndex: 0, letter: 'circle', digitIndex: 0 });
  await page.click('#prev-btn');
  expect(await state(page)).toMatchObject({ shapeIndex: 3, letter: 'star' });
  await page.click('#prev-btn');
  expect((await state(page)).shapeIndex).toBe(2);
  expect((await saved(page)).pos.shapes).toBe(2);
});

test('the picker shows the four shapes in one row and picks one; back on numbers it shows ten', async ({ page }) => {
  await loadApp(page, { shapes: true, shape: 1 });
  await display(page).click();
  await expect(page.locator('#grid-title')).toHaveText('PICK A SHAPE');
  const shown = page.locator('.letter-pick-btn:visible');
  expect(await iconsIn(page, '.letter-pick-btn:visible')).toEqual(['circle', 'square', 'triangle', 'star']);
  const names = await shown.evaluateAll(bs => bs.map(b => b.getAttribute('aria-label')));
  expect(names).toEqual(['Circle', 'Square', 'Triangle', 'Star']);
  const tops = await shown.evaluateAll(bs => [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))]);
  expect(tops).toHaveLength(1);
  await expect(page.locator('.letter-pick-btn.active')).toBeFocused();
  await expect(page.locator('.letter-pick-btn.active')).toHaveAttribute('aria-label', 'Square');
  await shown.nth(3).click();
  await expect(page.locator('#grid-overlay')).not.toHaveClass(/open/);
  expect(await state(page)).toMatchObject({ isShapes: true, shapeIndex: 3, letter: 'star' });

  for (let i = 0; i < 4; i++) await page.click('#set-btn');   // animals, capitals, small letters, numbers
  await display(page).click();
  await expect(page.locator('#grid-title')).toHaveText('PICK A NUMBER');
  await expect(page.locator('.letter-pick-btn:visible')).toHaveText(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
  expect(await page.locator('.letter-pick-btn[aria-label]').count()).toBe(0);
  expect(await page.locator('#letter-grid svg').count()).toBe(0);
  await expect(page.locator('#set-btn')).toHaveText('123');
});

test('on a 320 px phone the set button fits the top bar beside the number and arrows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await loadApp(page, { shapes: true });
  const r = await page.evaluate(() => {
    const box = id => document.getElementById(id).getBoundingClientRect();
    const bar = document.getElementById('topbar');
    return { set: box('set-btn'), next: box('next-btn'), overflow: bar.scrollWidth > bar.clientWidth };
  });
  expect(r.overflow).toBe(false);
  expect(r.set.height).toBeGreaterThanOrEqual(44);
  expect(r.next.right).toBeLessThanOrEqual(320);
  expect(r.set.right).toBeLessThanOrEqual(r.next.left);
});

const BAD = [
  ['a shape past the star',   { shapes: true, shape: 4 }],
  ['a negative shape',        { shapes: true, shape: -1 }],
  ['a shape that is a string', { shapes: true, shape: '2' }],
  ['a set that is a string',  { shapes: 'yes', shape: 2 }],
];
for (const [name, prefs] of BAD) {
  test(`stored prefs with ${name} fall back safely`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await loadApp(page, prefs);
    const s = await state(page);
    expect(s.isShapes).toBe(prefs.shapes === true);
    expect(s.shapeIndex).toBe(prefs.shape === 2 ? 2 : 0);
    expect(errors).toEqual([]);
  });
}
