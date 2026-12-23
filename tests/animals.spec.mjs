// The animals set (N23): eight outlines, each a few strokes. Every animal traces to a star in Lines
// and Blocks mode and starts each stroke where this table says. No ten frame: there is nothing to count.
import { test, expect } from './fixtures.mjs';
import { loadApp, traceLetter, state, densify, mouseStroke, passAlong, colourIn, countFrame } from './helpers.mjs';

// Each animal's stroke starts in the 0-100 square. Pinned on purpose: a change to PATHS_AN must change
// this table and README.md's animals table together.
const ANIMAL_STARTS = {
  fish:   [[94, 50], [68, 40]],                               // body and tail, eye
  cat:    [[50, 28], [33, 52], [67, 52], [46, 74]],           // head, eyes, nose
  dog:    [[50, 10], [39, 32], [61, 32], [47, 66]],           // head and ears, eyes, nose
  pig:    [[50, 16], [50, 54], [31, 36], [69, 36]],           // head, snout, eyes
  rabbit: [[50, 42], [32, 60], [68, 60], [47, 78]],           // head and ears, eyes, nose
  duck:   [[44, 8], [42, 27], [42, 70]],                      // head and body, eye, wing
  owl:    [[50, 20], [31, 40], [69, 40], [46, 73]],           // head, eyes, beak
  turtle: [[37, 18], [70, 44], [25, 42]],                     // shell and legs, head, shell mark
};
const names = Object.keys(ANIMAL_STARTS);
const label = name => name[0].toUpperCase() + name.slice(1);

test('the animals set is these animals, in this order', async ({ page }) => {
  await loadApp(page, { set: 'animals' });
  expect(await page.evaluate(() => SETS.animals.items)).toEqual(names);
  expect(await page.evaluate(() => Object.keys(PATHS_AN))).toEqual(names);
});

test('the picker shows every animal and picks one', async ({ page }) => {
  await loadApp(page, { set: 'animals' });
  await page.click('#letter-display');
  await expect(page.locator('#grid-title')).toHaveText('PICK AN ANIMAL');
  const buttons = page.locator('.letter-pick-btn');
  await expect(buttons).toHaveCount(names.length);
  expect(await buttons.evaluateAll(bs => bs.map(b => b.getAttribute('aria-label'))))
    .toEqual(names.map(label));
  await buttons.nth(names.indexOf('owl')).click();
  expect(await state(page)).toMatchObject({ set: 'animals', letter: 'owl' });
  await expect(page.locator('#letter-display')).toHaveAttribute('aria-label', 'Owl: pick an animal');
});

names.forEach((name, i) => {
  const prefs = { set: 'animals', pos: { animals: i } };

  test(`${name} traces to a star in Lines, each stroke from its pinned start`, async ({ page }) => {
    await loadApp(page, prefs);
    const starts = await page.evaluate(() => getPathStr().split(/(?=M)/)
      .map(p => p.match(/^M\s*([\d.]+)[ ,]([\d.]+)/).slice(1).map(Number)));
    expect(starts, `stroke starts of the ${name}`).toEqual(ANIMAL_STARTS[name]);
    expect(await state(page)).toMatchObject({ letter: name, strokeCount: starts.length });
    await traceLetter(page);
    expect(await state(page)).toMatchObject({ letter: name, celebrated: true, totalStars: 1 });
    expect((await countFrame(page)).hidden).toBe(true);
  });

  // The two Blocks tests are slow: an animal has more area than a digit, so more mouse moves, and on a
  // busy machine they pass the default 60 s.
  test(`${name} traced once along its strokes earns a star in Blocks`, async ({ page }) => {
    test.slow();
    await loadApp(page, { ...prefs, lineMode: false });
    for (const s of await passAlong(page)) await mouseStroke(page, densify(s, 8));
    expect(await state(page)).toMatchObject({ letter: name, isLineMode: false, celebrated: true, totalStars: 1 });
  });

  test(`${name} coloured in earns a star in Blocks`, async ({ page }) => {
    test.slow();
    await loadApp(page, { ...prefs, lineMode: false });
    await colourIn(page);
    expect(await state(page)).toMatchObject({ letter: name, isLineMode: false, celebrated: true, totalStars: 1 });
  });
});
