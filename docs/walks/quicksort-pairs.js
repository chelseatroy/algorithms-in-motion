// Randomized quicksort on the values 1..8, seen through pairs. Which pairs get compared depends only on the
// values, so the values are drawn in sorted order on a number line. Every comparison lights the pair's square
// in the grid below. Then 2,000 more runs show each square's chance, which matches 2 / (j − i + 1).
(function () {
  const N = 8;
  const RUNS = 2000;

  // A small seeded random number generator, so the walkthrough is the same every time.
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Run randomized quicksort on 1..N. Calls onPivot(range, pivot) for each pivot, in recursion order.
  function quicksort(rand, onPivot) {
    const stack = [[1, N]];
    while (stack.length) {
      const [lo, hi] = stack.pop();
      if (lo >= hi) continue;
      const p = lo + Math.floor(rand() * (hi - lo + 1));
      onPivot(lo, hi, p);
      stack.push([p + 1, hi], [lo, p - 1]); // left side first
    }
  }

  const key = (i, j) => `${i},${j}`;

  function trace() {
    const steps = [];
    const lit = new Set();
    const fixed = new Set();
    let comps = 0;
    const snap = (x = {}) => ({ lit: [...lit], fixed: [...fixed], comps, ...x });
    steps.push({
      title: 'Quicksort, seen through pairs',
      body: `<p>Quicksort with random pivots on the values 1 to 8. Which values get compared doesn't depend on where they start in the list, so the top row shows them in sorted order.</p>
        <p>The grid has <b>one square for each pair of values</b>, 28 in all. A square lights up when that pair is compared.</p>`,
      state: snap(),
    });
    const rand = rng(11);
    quicksort(rand, (lo, hi, p) => {
      const fresh = [];
      for (let v = lo; v <= hi; v++) {
        if (v === p) continue;
        const k = v < p ? key(v, p) : key(p, v);
        lit.add(k); fresh.push(k); comps++;
      }
      fixed.add(p);
      const size = hi - lo + 1;
      steps.push({
        title: `Values ${lo} to ${hi}: the random pivot is ${p}`,
        body: `<p>Partitioning compares the pivot <b>${p}</b> with every other value in its range: ${size - 1} comparison${size > 2 ? 's' : ''}, ${size > 2 ? 'so those squares light up' : 'so that square lights up'}.</p>` +
          (p > lo && p < hi ? `<p>From now on, values below ${p} and values above ${p} are on different sides. <b>They will never be compared with each other.</b></p>` : ''),
        state: snap({ range: [lo, hi], pivot: p, fresh }),
      });
    });
    for (let v = 1; v <= N; v++) fixed.add(v);
    steps.push({
      title: `Sorted, with ${comps} comparisons`,
      body: `<p>Every lit square is one comparison, and <b>no pair was compared twice</b>: once a value has been a pivot, it never takes part again. So the number of comparisons is just the number of lit squares.</p>
        <p>Some squares stayed dark. Those pairs got separated by a pivot that landed between them before either of them was picked.</p>`,
      state: snap(),
    });

    // Many runs: how often is each pair compared?
    const count = {};
    let total = 0;
    const r2 = rng(2026);
    for (let run = 0; run < RUNS; run++) {
      quicksort(r2, (lo, hi, p) => {
        for (let v = lo; v <= hi; v++) {
          if (v === p) continue;
          const k = v < p ? key(v, p) : key(p, v);
          count[k] = (count[k] || 0) + 1; total++;
        }
      });
    }
    const freq = Object.fromEntries(Object.entries(count).map(([k, c]) => [k, c / RUNS]));
    steps.push({
      title: `Run it ${RUNS.toLocaleString()} more times`,
      body: `<p>Each run picks different pivots, so different squares light up. Now each square shows <b>how often</b> its pair was compared, out of ${RUNS.toLocaleString()} runs.</p>
        <p>Colours group the squares by chance: blue for two in three or more, amber for 40% up to that, white for less.</p>
        <p>Neighbours like 4 and 5 are compared every time. Values far apart, like 1 and 8, are compared only about a quarter of the time.</p>`,
      state: { freq, show: 'freq' },
    });
    steps.push({
      title: 'The pattern: 2 ÷ (number of values from i to j)',
      body: `<p>Values i and j are compared only if one of them is the <b>first pivot picked</b> from the values i, i + 1, …, j. A pivot strictly between them would separate them first.</p>
        <p>There are j − i + 1 values in that stretch, each equally likely to be picked first, and 2 of them are good. So the chance is <b>2 ÷ (j − i + 1)</b>. For 1 and 8 that's 2 ÷ 8 = 25%. The squares now show that formula; compare them with the runs.</p>`,
      state: { freq, show: 'formula' },
    });
    const expected = Array.from({ length: N }, (_, a) => a + 1).reduce((s, i) => s + Array.from({ length: N - i }, (_, b) => 2 / (b + 2)).reduce((x, y) => x + y, 0), 0);
    steps.push({
      title: `Expected comparisons: add up the squares`,
      body: `<p>The number of comparisons is the number of lit squares. So the <b>average</b> number of comparisons is the sum of every square's chance of lighting up.</p>
        <p>For 8 values that sum is <b>${expected.toFixed(1)}</b>. The ${RUNS.toLocaleString()} runs averaged <b>${(total / RUNS).toFixed(1)}</b>.</p>`,
      state: { freq, show: 'formula', sum: expected },
    });
    return steps;
  }

  const LX = 100, LY = 44, LW = 52;         // the number line
  const GX = 120, GY = 168, GC = 50;         // the grid: row i (1..7), column j (2..8)

  function render({ S, draw }, st) {
    const fixed = new Set(st.fixed || []);
    const many = !!st.show;
    // Number line
    for (let v = 1; v <= N; v++) {
      const inRange = st.range && v >= st.range[0] && v <= st.range[1];
      const cls = many ? 'st-done' : v === st.pivot ? 'st-cur' : fixed.has(v) ? 'st-ans' : inRange ? 'st-front' : '';
      draw.box(S, `nl${v}`, LX + (v - 1) * LW, LY, LW - 8, 40, v, cls);
    }
    if (st.range && !many) {
      const [lo, hi] = st.range;
      S.put('rng', 'rect', { x: LX + (lo - 1) * LW - 6, y: LY - 6, width: (hi - lo + 1) * LW - 4, height: 52, rx: 10, cls: 'v-region amber' }, 'bg');
    } else S.put('rng', 'rect', { x: LX - 6, y: LY - 6, width: 0, height: 52, rx: 10, cls: 'v-region amber' }, 'bg');
    draw.text(S, 'nlt', LX - 14, LY + 26, 'values', { cls: 'v-cap', anchor: 'end' });

    // Grid of pairs
    const lit = new Set(st.lit || []), fresh = new Set(st.fresh || []);
    for (let i = 1; i < N; i++) {
      for (let j = i + 1; j <= N; j++) {
        const k = key(i, j);
        let text = '', cls = '';
        if (many) {
          const p = st.show === 'freq' ? (st.freq[k] || 0) : 2 / (j - i + 1);
          text = `${Math.round(p * 100)}%`;
          cls = p >= 0.66 ? 'st-done' : p >= 0.4 ? 'st-front' : '';
        } else if (lit.has(k)) {
          cls = fresh.has(k) ? 'st-cur' : 'st-done';
          text = '✓';
        }
        S.put(`g${k}`, 'g', { cls: `v-cell ${cls}`, pos: [GX + (j - 2) * GC, GY + (i - 1) * GC], fadeIn: false }, 'nodes');
        S.put(`g${k}:r`, 'rect', { parent: `g${k}`, width: GC - 4, height: GC - 4, rx: 5 });
        S.put(`g${k}:t`, 'text', { parent: `g${k}`, x: (GC - 4) / 2, y: GC / 2 + 3, 'text-anchor': 'middle', text, cls: 'mono' });
      }
    }
    for (let j = 2; j <= N; j++) draw.text(S, `cj${j}`, GX + (j - 2) * GC + (GC - 4) / 2, GY - 10, `${j}`, { cls: 'v-axis mono', anchor: 'middle' });
    for (let i = 1; i < N; i++) draw.text(S, `ri${i}`, GX - 12, GY + (i - 1) * GC + GC / 2 + 3, `${i}`, { cls: 'v-axis mono', anchor: 'end' });
    draw.text(S, 'jl', GX - 12, GY - 10, 'j →', { cls: 'v-cap', anchor: 'end' });
    draw.text(S, 'il', GX - 34, GY + GC / 2 + 3, 'i ↓', { cls: 'v-cap', anchor: 'end' });
    const head = many ? (st.show === 'freq' ? `how often each pair was compared (${RUNS.toLocaleString()} runs)` : 'the formula: 2 ÷ (j − i + 1)')
      : `comparisons: ${st.comps}`;
    draw.text(S, 'head', GX + 7 * GC - 4, GY - 34, head, { cls: 'v-title', anchor: 'end' });
    if (st.sum) draw.text(S, 'sum', GX, GY + 7 * GC + 26, `sum of all 28 squares ≈ ${st.sum.toFixed(1)} comparisons`, { cls: 'v-title v-txt-green', anchor: 'start' });
    return '';
  }

  Walk.define('quicksort-pairs', () => ({ title: 'Which pairs does quicksort compare?', w: 560, h: 556, steps: trace(), render, speed: 2200 }));
})();
