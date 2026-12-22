// Balance run: traces every number 0-9 (or letter) in both modes, at several screen and letter sizes,
// with good, wobbly, shifted, reversed, short, dot-tapping and scribbled traces, and logs each outcome.
//
//   node tools/balance.mjs --out <file.json> [--only phone,tablet] [--sizes 0,4,6] [--letters 019]
//                          [--modes lines,blocks] [--seed 1]
// --letters takes digits, capitals and small letters (`019Aab`), or one of digits (the default),
// upper, lower or all.
//
// Loads index.html from disk (no server) in Chromium and drives the app's own startDraw / contDraw /
// endDraw in the page, so a run of thousands of traces takes a few minutes. Writes the rows to --out
// (overwritten; nothing else is touched) and prints the rule check and per-number spikes. Same seed,
// same traces. The scenarios and the rules live in tests/scenarios.mjs, shared with the guard tests
// in tests/balance.spec.mjs. Exits 1 on a page error or a bad argument, 2 when a rule is broken.
// Scribbling the letter's own tight box is logged but not a rule: for I or l that box is the letter.
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { simulateLetter, RULES } from '../tests/scenarios.mjs';

const VIEWPORTS = {
  'phone':   { width: 375,  height: 667,  dpr: 2 },
  'tablet':  { width: 768,  height: 1024, dpr: 2 },
  'desktop': { width: 1366, height: 768,  dpr: 1 },
};
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ALL = '0123456789' + ABC + ABC.toLowerCase();
const NAMED = { digits: ALL.slice(0, 10), upper: ABC, lower: ABC.toLowerCase(), all: ALL };

function args(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--') || i + 1 >= argv.length) throw new Error(`bad argument: ${a}`);
    out[a.slice(2)] = argv[++i];
  }
  if (!out.out) throw new Error('--out <file.json> is required');
  const vps = out.only ? out.only.split(',') : Object.keys(VIEWPORTS);
  for (const v of vps) if (!VIEWPORTS[v]) throw new Error(`unknown viewport: ${v}`);
  const sizes = (out.sizes || '0,2,4,6').split(',').map(Number);
  for (const s of sizes) if (!Number.isInteger(s) || s < 0 || s > 6) throw new Error(`bad size: ${s}`);
  const letters = NAMED[out.letters || 'digits'] || out.letters;
  for (const c of letters) if (!ALL.includes(c)) throw new Error(`bad number or letter: ${c}`);
  const modes = (out.modes || 'lines,blocks').split(',');
  for (const m of modes) if (m !== 'lines' && m !== 'blocks') throw new Error(`bad mode: ${m}`);
  const seed = Number(out.seed || 1);
  if (!Number.isInteger(seed)) throw new Error(`bad seed: ${out.seed}`);
  return { out: out.out, vps, sizes, letters, modes, seed };
}

function summarise(rows) {
  const lines = [];
  let broken = 0;
  for (const [name, applies, ok] of RULES) {
    const rel = rows.filter(applies), bad = rel.filter(r => !ok(r));
    broken += bad.length;
    lines.push(`${bad.length ? 'FAIL' : 'ok  '} ${name}: ${rel.length - bad.length}/${rel.length}`);
    const byKey = {};
    for (const r of bad) { const k = `${r.vp} size ${r.size} ${r.mode} ${r.scenario} ${r.param}`; (byKey[k] ||= []).push(r.letter); }
    for (const [k, ls] of Object.entries(byKey).slice(0, 12)) lines.push(`       ${k}: ${ls.join('')}`);
    if (Object.keys(byKey).length > 12) lines.push(`       ... ${Object.keys(byKey).length - 12} more groups`);
  }
  // Star rate per scenario and parameter, by mode
  lines.push('', 'star rate by scenario (all letters, sizes, screens):');
  const groups = {};
  for (const r of rows) { const k = `${r.mode} ${r.scenario} ${r.scenario === 'need' ? '' : r.param}`; (groups[k] ||= []).push(r); }
  for (const [k, g] of Object.entries(groups)) {
    const star = g.filter(r => r.star).length, retry = g.filter(r => r.retry).length;
    const extra = k.includes(' need') ? `  need mean ${(g.reduce((a, r) => a + r.param, 0) / g.length).toFixed(2)} min ${Math.min(...g.map(r => r.param)).toFixed(2)}` : '';
    lines.push(`  ${k.padEnd(24)} star ${(100 * star / g.length).toFixed(0).padStart(3)}%  retry ${(100 * retry / g.length).toFixed(0).padStart(3)}%  n=${g.length}${extra}`);
  }
  // Spikes: the letters that star least often where the thresholds bite
  lines.push('', 'items starring least often (spikes):');
  for (const [mode, scenario, param] of [['lines', 'wobble', 25], ['lines', 'shift', 20], ['blocks', 'colour', 45], ['blocks', 'overshoot', 10]]) {
    const by = {};
    for (const r of rows) if (r.mode === mode && r.scenario === scenario && r.param === param) (by[r.letter] ||= []).push(r.star);
    const low = Object.entries(by).map(([l, s]) => [l, s.filter(Boolean).length / s.length]).sort((x, y) => x[1] - y[1]).slice(0, 6);
    if (low.length) lines.push(`  ${`${mode} ${scenario} ${param}`.padEnd(22)} ${low.map(([l, f]) => `${l} ${(100 * f).toFixed(0)}%`).join(', ')}`);
  }
  return { text: lines.join('\n'), broken };
}

async function main() {
  const a = args(process.argv);
  const url = pathToFileURL(path.resolve('index.html')).href;
  const browser = await chromium.launch();
  const errors = [], rows = [];
  try {
    for (const v of a.vps) {
      const vp = VIEWPORTS[v];
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr });
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(`${v}: ${e.message}`));
      await page.goto(url);
      await page.waitForFunction(() => typeof strokes !== 'undefined' && guideCanvas.width > 0);
      for (const size of a.sizes) {
        await page.evaluate(i => { sizeStepIndex = i; }, size);
        for (const mode of a.modes) {
          for (const letter of a.letters) {
            const seed = a.seed * 1000003 + ALL.indexOf(letter) * 101 + size * 7 + (mode === 'lines' ? 1 : 2);
            const got = await page.evaluate(simulateLetter, { letter, lines: mode === 'lines', seed });
            for (const r of got) rows.push({ vp: v, size, mode, letter, ...r });
          }
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
  fs.writeFileSync(a.out, JSON.stringify(rows));
  const sum = summarise(rows);
  console.log(`${rows.length} scenarios, written to ${a.out}\n${sum.text}`);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  if (sum.broken) process.exit(2);
}

main().catch(e => { console.error(e.message); process.exit(1); });
