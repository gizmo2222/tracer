// Balance guards (phase 7): the scripted scenarios of tools/balance.mjs that once broke a rule,
// at the screen and letter sizes where they broke it. The full run is `node tools/balance.mjs`.
import { test, expect } from './fixtures.mjs';
import { loadApp } from './helpers.mjs';
import { simulateLetter, broken } from './scenarios.mjs';

// Runs the named scenarios for each number at one letter size; returns the rows that break a rule
async function check(page, { size, lines, letters, only }) {
  await page.evaluate(i => { sizeStepIndex = i; }, size);
  const rows = [];
  for (const letter of letters) {
    const got = await page.evaluate(simulateLetter, { letter, lines, seed: 7 + letter.charCodeAt(0), only });
    for (const r of got) rows.push({ size, mode: lines ? 'lines' : 'blocks', letter, ...r });
  }
  expect(rows.length).toBeGreaterThan(0);
  return broken(rows).map(([rule, r]) => `${rule}: ${r.letter} size ${r.size} ${r.scenario} ${r.param}`);
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 });

  // P7-2: at the smallest size one finger position reached both ends of a short stroke
  test('a reversed trace never finishes a number, even a short stroke on the smallest number', async ({ page }) => {
    await loadApp(page);
    for (const size of [0, 2])
      expect(await check(page, { size, lines: true, letters: '1457', only: ['reversed'] })).toEqual([]);
  });

  // P7-2, directly: the scripted reversed traces no longer reach both ends of a stroke since P7-3, so
  // the direction check is tested on its own; a move ending on the start, heading backwards, reaches nothing
  test('a finger heading against the stroke does not advance it, a tap or a forward move does', async ({ page }) => {
    await loadApp(page);
    const got = await page.evaluate(() => {
      sizeStepIndex = 0; setPos.numbers = 1; renderLetter();
      const run = (fromJ, toJ) => {
        resetCoverage();
        const p = strokes[0].pts, c = j => [p[j][0] / dpr, p[j][1] / dpr];
        markCoverageLine(...c(toJ), ...c(fromJ));
        return strokes[0].frontier;
      };
      return { back: run(3, 0), tap: run(0, 0), forward: run(0, 1) };
    });
    expect(got.back).toBe(-1);
    expect(got.tap).toBeGreaterThanOrEqual(0);
    expect(got.forward).toBeGreaterThanOrEqual(1);
  });

  // P7-3: on a small letter the hit radius covered most of the square, so a zigzag over it starred
  test('scribbling over a square round the letter earns no star in Lines', async ({ page }) => {
    await loadApp(page);
    const only = ['square-rows', 'square-cols'];
    expect(await check(page, { size: 0, lines: true, letters: '0123456789', only })).toEqual([]);
  });

  // P7-1: any solid pixel within 25 px made Blocks ink count as on the letter
  test('scribbling over a square round the letter earns no star in Blocks', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const only = ['square-rows', 'square-cols'];
    for (const size of [0, 4])
      expect(await check(page, { size, lines: false, letters: '0123456789', only })).toEqual([]);
  });

  // P7-4: colouring half the letter starred on small letters; careful colouring must still star
  test('colouring in the letter row by row stars, colouring half of it does not', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    expect(await check(page, { size: 0, lines: false, letters: '0145789', only: ['colour', 'partial'] })).toEqual([]);
  });

  // P7-7: the star was judged mid-stroke, so a spiral that filled the letter starred before it ran on
  // off the letter
  test('a spiral over the letter earns no star in Blocks', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const only = ['scribble-spiral'];
    expect(await check(page, { size: 0, lines: false, letters: '0148', only })).toEqual([]);
  });

  test('a careful trace still stars on the smallest letter', async ({ page }) => {
    await loadApp(page);
    expect(await check(page, { size: 0, lines: true, letters: '0123456789', only: ['exact', 'wobble'] })).toEqual([]);
  });
});

test.describe('on a tablet', () => {
  test.use({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2 });

  test('a careful trace stars on the largest number, and a scribble does not', async ({ page }) => {
    await loadApp(page);
    const only = ['exact', 'wobble', 'reversed', 'square-rows', 'square-cols'];
    expect(await check(page, { size: 6, lines: true, letters: '0123456789', only })).toEqual([]);
  });

  test('a spiral over the largest number earns no star in Blocks', async ({ page }) => {
    await loadApp(page, { lineMode: false });
    const only = ['scribble-spiral'];
    expect(await check(page, { size: 6, lines: false, letters: '0148', only })).toEqual([]);
  });
});
