// Balance scenarios, shared by tools/balance.mjs (the full run) and tests/balance.spec.mjs (the guards).
//
// simulateLetter runs in the page: it drives the app's own startDraw / contDraw / endDraw with good,
// wobbly, shifted, reversed, short, dot-tapping and scribbled traces of one number at the current size
// and mode, and returns one row per scenario. RULES are what every run must keep.

// Runs in the page. only: scenario names to run (all when missing).
export function simulateLetter({ letter, lines, seed, only }) {
  // Seeded random numbers, so a run can be repeated
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  isLineMode = lines;
  // A digit, a capital or a small letter, each in its own set
  currentSet = /\d/.test(letter) ? 'numbers' : letter === letter.toUpperCase() ? 'upper' : 'lower';
  setPos[currentSet] = curSet().items.indexOf(letter);
  renderLetter();
  const W = guideCanvas.width / dpr, H = guideCanvas.height / dpr;

  // A clean slate without rebuilding the number (Blocks rebuild is slow at high density)
  const fresh = () => {
    inkLog = []; celebrated = false; cancelRetry(); resetCoverage();
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    if (isLineMode) drawGuide();
  };
  const densify = (pts, step = 4) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    return out;
  };
  // Draw finger strokes (lists of CSS px points), lifting between them; report the outcome
  const play = fingers => {
    fresh();
    let ink = 0;
    for (const f of fingers) {
      if (!f.length) continue;
      startDraw({ x: f[0][0], y: f[0][1] });
      for (let i = 1; i < f.length; i++) {
        contDraw({ x: f[i][0], y: f[i][1] });
        ink += Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]);
      }
      endDraw();
    }
    return { star: celebrated, retry: !!retryTimer, complete: isComplete(),
             coverage: +getCoverage().toFixed(3), accuracy: +accuracy().toFixed(3), ink: Math.round(ink) };
  };
  // A zigzag of rows (or columns) across a box, as one finger stroke
  const zigzag = ([x0, y0, x1, y1], gap, vertical = false) => {
    const pts = [];
    if (!vertical) for (let y = y0, k = 0; y <= y1; y += gap, k++) pts.push(k % 2 ? [x1, y] : [x0, y], k % 2 ? [x0, y] : [x1, y]);
    else           for (let x = x0, k = 0; x <= x1; x += gap, k++) pts.push(k % 2 ? [x, y1] : [x, y0], k % 2 ? [x, y0] : [x, y1]);
    return densify(pts);
  };
  const clampBox = ([x0, y0, x1, y1]) => [Math.max(2, x0), Math.max(2, y0), Math.min(W - 2, x1), Math.min(H - 2, y1)];
  // Random wandering inside a box
  const wander = (box, len) => {
    const [x0, y0, x1, y1] = box;
    let x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), a = rnd() * 6.283;
    const pts = [[x, y]];
    for (let d = 0; d < len; d += 4) {
      a += (rnd() - 0.5) * 0.8;
      x += Math.cos(a) * 4; y += Math.sin(a) * 4;
      if (x < x0 || x > x1) { a = Math.PI - a; x = Math.max(x0, Math.min(x1, x)); }
      if (y < y0 || y > y1) { a = -a;          y = Math.max(y0, Math.min(y1, y)); }
      pts.push([x, y]);
    }
    return pts;
  };
  // A square around the letter's middle, at least 80% of the letter size and a tenth of it wider than the
  // letter's box: scribbling here ignores the shape (for a wide M, box plus 8 px was just colouring it in)
  const square = ([x0, y0, x1, y1], letterPx) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const h = Math.max(Math.max(x1 - x0, y1 - y0) + 0.1 * letterPx, 0.8 * letterPx) / 2;
    return clampBox([cx - h, cy - h, cx + h, cy + h]);
  };

  const rows = [];
  // Scenarios are run lazily, so `only` skips the ones not asked for
  const add = (scenario, param, run) => { if (!only || only.includes(scenario)) rows.push({ scenario, param, ...run() }); };
  const scribbles = (box, letterPx) => {
    for (const gap of [10, 20, 30]) {
      add('box-rows', gap, () => play([zigzag(box, gap)]));
      add('box-cols', gap, () => play([zigzag(box, gap, true)]));
      add('square-rows', gap, () => play([zigzag(square(box, letterPx), gap)]));
      add('square-cols', gap, () => play([zigzag(square(box, letterPx), gap, true)]));
    }
    add('screen', 20, () => play([zigzag([4, 4, W - 4, H - 4], 20)]));
    // Generated scribbles over the same square (phase 7 judging pass). The spiral spreads its ink evenly
    // and is held to the scribble rule; it found the star awarded mid-scribble (P7-7). The spokes pile
    // their ink at the middle, where a fat letter is, so they are logged but not a rule (P7-9). A zigzag
    // at a random angle and taps on a grid were judged weak (never near a star) and dropped
    const sq = square(box, letterPx), cx = (sq[0] + sq[2]) / 2, cy = (sq[1] + sq[3]) / 2, R = (sq[2] - sq[0]) / 2;
    const inSq = ([x, y]) => x >= sq[0] && x <= sq[2] && y >= sq[1] && y <= sq[3];
    for (const gap of [10, 20]) {
      add('scribble-spiral', gap, () => {
        const pts = [];
        for (let t = 0, r = 0; r < R * 1.4; t += 4 / Math.max(4, r)) { r = gap * t / 6.283; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
        return play([pts.filter(inSq)]);
      });
    }
    add('scribble-spokes', 32, () => {
      const pts = [];
      for (let k = 0; k < 32; k++) {
        const a = k * 6.283 / 32, ray = [];
        for (let t = 0; t <= R; t += 4) ray.push([cx + t * Math.cos(a), cy + t * Math.sin(a)]);
        pts.push(...ray, ...ray.slice().reverse());
      }
      return play([pts.filter(inSq)]);
    });
  };
  // Smooth sideways wobble of a given size (CSS px) on each finger stroke, like an unsteady hand
  const wobbled = (dense, amp) => dense.map(p => {
    const f1 = 0.02 + rnd() * 0.03, f2 = 0.05 + rnd() * 0.05, p1 = rnd() * 6.283, p2 = rnd() * 6.283;
    let along = 0;
    return p.map(([x, y], i) => {
      const [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(p.length - 1, i + 1)];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      if (i) along += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]);
      const o = amp * (0.6 * Math.sin(along * f1 + p1) + 0.4 * Math.sin(along * f2 + p2));
      return [x - (by - ay) / l * o, y + (bx - ax) / l * o];
    });
  });
  const radius = +((typeof hitRadius === 'function' ? hitRadius() : DETECT_RADIUS * dpr) / dpr).toFixed(1);   // CSS px

  if (lines) {
    const paths = strokes.map(st => st.pts.map(([x, y]) => [x / dpr, y / dpr]));
    const dense = paths.map(p => densify(p));
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
    for (const p of paths) for (const [x, y] of p) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    const box = clampBox([bx0 - 8, by0 - 8, bx1 + 8, by1 + 8]);
    const letterPx = SIZE_STEPS[sizeStepIndex] * Math.min(W, H);

    add('exact', 0, () => play(dense));
    add('reversed', 0, () => play(dense.map(p => [...p].reverse())));
    for (const amp of [5, 10, 15, 20, 25, 30]) add('wobble', amp, () => play(wobbled(dense, amp)));
    // The whole trace shifted sideways (a child tracing beside the line)
    for (const d of [10, 20, 30, 40]) {
      const a = rnd() * 6.283, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      add('shift', d, () => play(dense.map(p => p.map(([x, y]) => [x + dx, y + dy]))));
    }
    // Shortest share of each stroke that still finishes the letter
    const prefix = f => dense.map(p => p.slice(0, Math.max(1, Math.round(p.length * f))));
    if (!only || only.includes('need')) {
      let lo = 0, hi = 1;
      if (play(prefix(1)).complete) {
        for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (play(prefix(m)).complete) hi = m; else lo = m; }
        add('need', +hi.toFixed(3), () => play(prefix(hi)));
      }
    }
    // Tapping the sample points one by one, like dot-to-dot
    add('dots', 0, () => play(paths.flatMap(p => p.map(pt => [pt]))));
    // All strokes in one go without lifting the finger
    add('nolift', 0, () => play([dense.flat()]));
    // Scribbles: zigzags over the letter's box and a square round it, at several gaps, and over the screen
    scribbles(box, letterPx);
    add('wander', 3000, () => play([wander(box, 3000)]));
    rows.forEach(r => { r.strokes = strokes.length; r.letterPx = Math.round(letterPx); r.radius = radius; });
  } else {
    // Rows of solid pixels in the letter, in CSS px
    const step = Math.max(1, Math.round(dpr));
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
    for (let y = 0; y < mapHeight; y += step) for (let x = 0; x < mapWidth; x += step)
      if (solidAt(x, y)) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    const box = clampBox([bx0 / dpr - 8, by0 / dpr - 8, bx1 / dpr + 8, by1 / dpr + 8]);
    let solid = 0, all = 0;
    for (let y = Math.round(box[1] * dpr); y < box[3] * dpr; y += step) for (let x = Math.round(box[0] * dpr); x < box[2] * dpr; x += step) { all++; if (solidAt(x, y)) solid++; }
    const fill = +(solid / all).toFixed(2);   // share of the letter's box that is letter
    const runsAt = cy => {
      const y = Math.round(cy * dpr), out = [];
      let x = 0;
      while (x < mapWidth) {
        while (x < mapWidth && !solidAt(x, y)) x++;
        const a = x;
        while (x < mapWidth && solidAt(x, y)) x++;
        if (x > a) out.push([a / dpr, (x - 1) / dpr]);
      }
      return out;
    };
    // The canvas row above which `upto` of the letter's solid pixels lie (by area, not height: the top
    // half of P is most of P)
    const cutAt = upto => {
      if (upto >= 1) return by1;
      let seen = 0;
      for (let y = by0; y <= by1; y += step) {
        for (let x = 0; x < mapWidth; x += step) if (solidAt(x, y)) seen++;
        if (seen >= upto * solidTotal) return y;
      }
      return by1;
    };
    let solidTotal = 0;
    for (let y = by0; y <= by1; y += step) for (let x = 0; x < mapWidth; x += step) if (solidAt(x, y)) solidTotal++;
    // Colour in: one stroke per run of solid pixels in each row, inset or overshooting. Rows are evenly
    // spaced at most `gap` apart over the top `upto` of the letter (by area), half a gap in from its edges.
    const colour = (gap, over = 0, upto = 1) => {
      const fingers = [], h = (cutAt(upto) - by0) / dpr, n = Math.max(1, Math.ceil(h / gap));
      for (let k = 0; k < n; k++) {
        const y = by0 / dpr + (k + 0.5) * h / n;
        for (const [a, b] of runsAt(y)) fingers.push(densify([[a - over, y], [b + over, y]]));
      }
      return fingers;
    };
    for (const gap of [15, 25, 35, 45]) add('colour', gap, () => play(colour(gap)));
    // One pass along the number's strokes, in any order, steady or wobbling: the brush is as wide as
    // the number, so this colours it in
    const kept = strokes;
    buildStrokes();
    const along = strokes.map(st => densify(st.pts.map(([x, y]) => [x / dpr, y / dpr])));
    strokes = kept;
    add('trace', 0, () => play(along));
    for (const amp of [5, 10, 15]) add('trace-wobble', amp, () => play(wobbled(along, amp)));
    for (const over of [10, 20, 30]) add('overshoot', over, () => play(colour(25, over)));
    for (const upto of [0.5, 0.7]) add('partial', upto, () => play(colour(20, 0, upto)));
    scribbles(box, blockGeom.size / dpr);
    add('wander', 6000, () => play([wander(box, 6000)]));
    rows.forEach(r => { r.letterPx = Math.round(blockGeom.size / dpr); r.radius = radius; r.fill = fill; });
  }
  return rows;
}

// The rules every run must keep: [name, which rows, what each must show]
export const RULES = [
  ['an exact Lines trace earns a star',        r => r.mode === 'lines'  && r.scenario === 'exact',  r => r.star],
  ['a Lines trace wobbling up to 10 px earns a star', r => r.mode === 'lines' && r.scenario === 'wobble' && r.param <= 10, r => r.star],
  ['one pass along a Blocks number earns a star', r => r.mode === 'blocks' && r.scenario === 'trace', r => r.star],
  ['one pass along a Blocks number, wobbling up to 10 px, earns a star', r => r.mode === 'blocks' && r.scenario === 'trace-wobble' && r.param <= 10, r => r.star],
  ['colouring in row by row (gap up to 25 px) earns a star', r => r.mode === 'blocks' && r.scenario === 'colour' && r.param <= 25, r => r.star],
  ['colouring in half the letter never earns a star', r => r.mode === 'blocks' && r.scenario === 'partial' && r.param <= 0.5, r => !r.star],
  ['a reversed trace never finishes',          r => r.scenario === 'reversed', r => !r.complete],
  ['scribbling the screen never earns a star', r => r.scenario === 'screen',  r => !r.star],
  ['scribbling a square round the letter never earns a star', r => /^(square-|scribble-spiral)/.test(r.scenario), r => !r.star],
];

// Rows that break a rule, as [rule name, row]
export function broken(rows) {
  const out = [];
  for (const [name, applies, ok] of RULES) for (const r of rows) if (applies(r) && !ok(r)) out.push([name, r]);
  return out;
}
