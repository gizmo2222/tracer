// Screenshots every screen of the app at phone, tablet and desktop sizes, for the UI review.
//
//   node tools/screens.mjs --out <folder> [--only phone,tablet] [--states main,grid]
//
// Loads index.html from disk (no server) in Chromium and writes <viewport>-<state>.png into --out
// (created if missing; existing PNGs of the same name are overwritten, nothing else is touched).
// The shape states (circle, square-blocks, ...) trace the shape by touch first.
// Exits 1 on a page error, a bad argument, or a traced shape that earned no star.
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const VIEWPORTS = {
  'phone':      { width: 375,  height: 667,  touch: true,  dpr: 2 },
  'phone-land': { width: 667,  height: 375,  touch: true,  dpr: 2 },
  'phone-small':{ width: 320,  height: 568,  touch: true,  dpr: 2 },
  'tablet':     { width: 768,  height: 1024, touch: true,  dpr: 2 },
  'desktop':    { width: 1366, height: 768,  touch: false, dpr: 1 },
};

// Each state: saved prefs to start from, then an in-page step
const STATES = {
  'main':        { prefs: {} },
  'blocks':      { prefs: { lineMode: false } },
  'traced':      { prefs: { digit: 1 }, run: 'traceHalf' },
  'grid':        { prefs: {}, run: () => openGrid() },
  'settings':    { prefs: {}, run: () => openSettings() },
  'shapes-settings': { prefs: { set: 'shapes', theme: 'Paper' }, run: () => openSettings() },
  'celebrate':   { prefs: { stars: 3 }, run: () => celebrate() },
  'retry':       { prefs: {}, run: () => tryAgain() },
  'paper':       { prefs: { theme: 'Paper' } },
  'chalk':       { prefs: { theme: 'Chalk', lineMode: false } },
  'candy':       { prefs: { theme: 'Candy' } },
  'paper-celebrate': { prefs: { theme: 'Paper', digit: 7 }, run: () => celebrate() },
  'paper-grid':  { prefs: { theme: 'Paper' }, run: () => openGrid() },
  'size-min':    { prefs: { size: 0 } },
  'size-max':    { prefs: { size: 6, digit: 9 } },
  // Shapes (N9): the picker, then each shape traced once by touch to a star, in Lines and in Blocks
  'shapes-main': { prefs: { set: 'shapes', pos: { shapes: 3 } } },
  'shapes-grid': { prefs: { set: 'shapes' }, run: () => openGrid() },
  'circle':      { prefs: { set: 'shapes', pos: { shapes: 0 } }, run: 'traceTouch' },
  'square':      { prefs: { set: 'shapes', pos: { shapes: 1 } }, run: 'traceTouch' },
  'triangle':    { prefs: { set: 'shapes', pos: { shapes: 2 } }, run: 'traceTouch' },
  'star':        { prefs: { set: 'shapes', pos: { shapes: 3 } }, run: 'traceTouch' },
  'circle-blocks':   { prefs: { set: 'shapes', pos: { shapes: 0 }, lineMode: false }, run: 'traceTouch' },
  'square-blocks':   { prefs: { set: 'shapes', pos: { shapes: 1 }, lineMode: false }, run: 'traceTouch' },
  'triangle-blocks': { prefs: { set: 'shapes', pos: { shapes: 2 }, lineMode: false }, run: 'traceTouch' },
  'star-blocks':     { prefs: { set: 'shapes', pos: { shapes: 3 }, lineMode: false }, run: 'traceTouch' },
  // Letters (N22 step 2): both sets, their picker with the word box, word mode, B11's note, Settings
  'upper-main':  { prefs: { set: 'upper', pos: { upper: 6 } } },
  'lower-main':  { prefs: { set: 'lower', pos: { lower: 6 } } },
  'upper-grid':  { prefs: { set: 'upper' }, run: () => openGrid() },
  'lower-grid':  { prefs: { set: 'lower', theme: 'Paper' }, run: () => openGrid() },
  'word':        { prefs: { word: 'Sam', wordPos: 1, wordOn: true } },
  'word-long':   { prefs: { word: 'Christabella', wordPos: 3, wordOn: true } },
  'note':        { prefs: { set: 'upper', strokeNote: 0 } },
  'letters-settings': { prefs: { set: 'lower' }, run: () => openSettings() },
  'A':           { prefs: { set: 'upper' }, run: 'traceTouch' },
  'g':           { prefs: { set: 'lower', pos: { lower: 6 } }, run: 'traceTouch' },
  'A-blocks':    { prefs: { set: 'upper', lineMode: false }, run: 'traceTouch' },
  'g-blocks':    { prefs: { set: 'lower', pos: { lower: 6 }, lineMode: false }, run: 'traceTouch' },
  // Animals (N23): the picker, Settings with five tiles, then each animal traced once by touch (added below)
  'animals-grid': { prefs: { set: 'animals' }, run: () => openGrid() },
  'animals-settings': { prefs: { set: 'animals' }, run: () => openSettings() },
};
// Each animal traced to a star in Lines (an-fish) and in Blocks (an-fish-blocks)
['fish', 'cat', 'dog', 'pig', 'rabbit', 'duck', 'owl', 'turtle'].forEach((name, i) => {
  STATES['an-' + name] = { prefs: { set: 'animals', pos: { animals: i } }, run: 'traceTouch' };
  STATES['an-' + name + '-blocks'] = { prefs: { set: 'animals', pos: { animals: i }, lineMode: false }, run: 'traceTouch' };
});

// One finger traces every stroke of the path on screen, in order, with touch events (the app's own
// touch handlers), and reports whether that earned the star
function traceTouch() {
  const r = drawCanvas.getBoundingClientRect();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  document.body.appendChild(svg);
  for (const d of getPathStr().split(/(?=M)/)) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    svg.appendChild(el);
    const L = el.getTotalLength();
    const touch = (type, t) => {
      const q = el.getPointAtLength(Math.min(t, L)), p = fromLetterSpace([q.x, q.y]);
      const tt = new Touch({ identifier: 1, target: drawCanvas, clientX: r.left + p.x, clientY: r.top + p.y });
      drawCanvas.dispatchEvent(new TouchEvent(type, { changedTouches: [tt], touches: type === 'touchend' ? [] : [tt],
        targetTouches: type === 'touchend' ? [] : [tt], bubbles: true, cancelable: true }));
    };
    touch('touchstart', 0);
    for (let t = 2; t < L + 2; t += 2) touch('touchmove', t);
    touch('touchend', L);
  }
  svg.remove();
  return celebrated;
}

function args(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--') || i + 1 >= argv.length) throw new Error(`bad argument: ${a}`);
    out[a.slice(2)] = argv[++i];
  }
  if (!out.out) throw new Error('--out <folder> is required');
  return out;
}

function pick(all, list, what) {
  if (!list) return Object.keys(all);
  const names = list.split(',');
  for (const n of names) if (!all[n]) throw new Error(`unknown ${what}: ${n}`);
  return names;
}

async function main() {
  const a = args(process.argv);
  const vps = pick(VIEWPORTS, a.only, 'viewport');
  const sts = pick(STATES, a.states, 'state');
  fs.mkdirSync(a.out, { recursive: true });
  const url = pathToFileURL(path.resolve('index.html')).href;
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const v of vps) {
      const vp = VIEWPORTS[v];
      for (const s of sts) {
        const st = STATES[s];
        const ctx = await browser.newContext({
          viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr,
          hasTouch: vp.touch, isMobile: vp.touch,
        });
        await ctx.addInitScript(p => localStorage.setItem('numbertracer:v1', p), JSON.stringify(st.prefs));
        const page = await ctx.newPage();
        page.on('pageerror', e => errors.push(`${v}-${s}: ${e.message}`));
        await page.goto(url);
        await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
        if (st.run === 'traceHalf') {
          await page.evaluate(() => {
            const pts = strokes[0].pts, n = Math.floor(pts.length / 2);
            const r = drawCanvas.getBoundingClientRect();
            const at = ([x, y]) => ({ x: x / dpr, y: y / dpr, r });
            startDraw(at(pts[0]));
            for (let i = 1; i <= n; i++) contDraw(at(pts[i]));
            endDraw();
          });
        } else if (st.run === 'traceTouch') {
          if (!await page.evaluate(traceTouch)) errors.push(`${v}-${s}: the trace earned no star`);
        } else if (st.run) {
          await page.evaluate(st.run);
        }
        await page.waitForTimeout(st.run ? 650 : 150);
        await page.screenshot({ path: path.join(a.out, `${v}-${s}.png`) });
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`${vps.length * sts.length} screenshots in ${a.out}`);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
}

main().catch(e => { console.error(e.message); process.exit(1); });
