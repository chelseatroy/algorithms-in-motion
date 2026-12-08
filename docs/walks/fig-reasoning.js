// Pictures for Reasoning About Algorithms: what Big-O means, and how fast different growth rates run away.
(function () {
  const D = () => Walk.draw;

  // f(n) = 3n² + 20n is O(n²): past n₀ = 10 it stays under 5·n².
  Walk.define('fig-bigo', () => ({
    figure: true, title: 'Big-O: eventually below a constant times g', w: 640, h: 300, maxw: 640,
    render({ S }) {
      const d = D();
      const X0 = 70, X1 = 600, Y0 = 250, Y1 = 30, NMAX = 20, VMAX = 2000;
      const px = (n) => X0 + (n / NMAX) * (X1 - X0), py = (v) => Y0 - (Math.min(v, VMAX) / VMAX) * (Y0 - Y1);
      d.region(S, 'shade', { x: px(10), y: Y1, width: px(NMAX) - px(10), height: Y0 - Y1, rx: 0 }, 'green');
      S.put('ax', 'path', { d: `M${X0},${Y1} L${X0},${Y0} L${X1},${Y0}`, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }, 'edges');
      const curve = (k, f, style) => {
        let p = '';
        for (let n = 0; n <= NMAX; n += 0.25) p += `${n ? 'L' : 'M'}${px(n).toFixed(1)},${py(f(n)).toFixed(1)}`;
        S.put(k, 'path', { d: p, style: `fill:none;stroke-width:3;${style}` }, 'edges');
      };
      curve('cg', (n) => 5 * n * n, 'stroke:var(--s-done)');
      curve('f', (n) => 3 * n * n + 20 * n, 'stroke:var(--s-cur)');
      curve('g', (n) => n * n, 'stroke:var(--s-idle);stroke-dasharray:6 5');
      S.put('n0', 'line', { x1: px(10), y1: Y1, x2: px(10), y2: Y0, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
      d.label(S, 'n0l', px(10), Y0 + 20, 'n₀ = 10', 'v-txt-green');
      d.label(S, 'nl', X1, Y0 + 20, 'n →', '', 'end');
      d.label(S, 'fl', px(13.2), py(3 * 13.2 * 13.2 + 20 * 13.2) - 12, 'f(n) = 3n² + 20n', 'v-txt-red', 'end');
      d.label(S, 'cgl', px(17.6), py(5 * 17.6 * 17.6) - 12, '5 · n²', 'v-txt-blue', 'end');
      d.label(S, 'gl', px(19.5), py(19.5 * 19.5) - 10, 'n²', '', 'end');
      d.label(S, 'sh', px(15), Y1 + 22, 'from here on, f stays under 5n²', 'v-txt-green');
      d.label(S, 'ys', X0 - 8, Y1 + 6, 'steps', '', 'end');
    },
  }));

  // A race between growth rates at a billion steps per second.
  Walk.define('growth', () => {
    const FS = [['n', (n) => n], ['n log₂ n', (n) => n * Math.log2(n)], ['n²', (n) => n * n], ['2ⁿ', (n) => 2 ** n]];
    const NS = [10, 20, 40, 100, 1000, 1000000];
    const time = (ops) => {
      const s = ops / 1e9;
      const yr = s / 3.156e7;
      if (yr > 1.4e10) return 'longer than the age of the universe';
      if (yr >= 1) return `${yr >= 1e6 ? yr.toExponential(1).replace('e+', ' × 10^') : Math.round(yr).toLocaleString()} years`;
      if (s >= 86400) return `${(s / 86400).toFixed(0)} days`;
      if (s >= 3600) return `${(s / 3600).toFixed(1)} hours`;
      if (s >= 60) return `${(s / 60).toFixed(1)} minutes`;
      if (s >= 1) return `${s.toFixed(1)} seconds`;
      if (s >= 1e-3) return `${(s * 1e3).toFixed(1)} ms`;
      if (s >= 1e-6) return `${(s * 1e6).toFixed(1)} µs`;
      return `${(s * 1e9).toFixed(0)} ns`;
    };
    const notes = {
      10: 'At n = 10 they all finish instantly. Small inputs hide the differences.',
      20: '2ⁿ has already pulled ahead: about a million steps.',
      40: 'At n = 40, 2ⁿ takes about 18 minutes. n² is still 1,600 steps.',
      100: 'At n = 100, 2ⁿ would outlast the universe. The others finish in microseconds or less.',
      1000: 'n² is now a million steps (a millisecond). n log n is about ten thousand.',
      1000000: 'A million items: n log n takes 20 ms, n² takes about 17 minutes. That gap is why we care about the exponent.',
    };
    return {
      title: 'How fast do they grow?', w: 660, h: 230, stacked: true, speed: 2400,
      steps: NS.map((n) => ({ title: `n = ${n.toLocaleString()}`, body: `<p>${notes[n]}</p><p class="aside">Bars are scaled so that n² fills the same width every time; anything bigger runs off the edge.</p>`, state: n })),
      render({ S, draw }, n) {
        const scale = 330 / (n * n);
        FS.forEach(([name, f], k) => {
          const ops = f(n), len = Math.max(3, Math.min(ops * scale, 380));
          const y = 30 + k * 48;
          draw.text(S, `nm${k}`, 100, y + 20, name, { cls: 'v-title mono', anchor: 'end' });
          S.put(`bar${k}`, 'rect', { x: 112, y, width: len, height: 28, rx: 5, class: k === 3 ? 'v-fill-amber' : 'v-fill-blue', style: `stroke:${k === 3 ? 'var(--s-front)' : 'var(--s-done)'};stroke-width:1.5` }, 'nodes');
          const inside = 112 + len + 8 > 470; // long bars carry their label inside
          draw.text(S, `tm${k}`, inside ? 122 : 112 + len + 8, y + 19, time(ops) + (len >= 380 ? '  →' : ''), { cls: inside ? 'v-title' : 'v-cap', anchor: 'start' });
        });
        return '';
      },
    };
  });
  // Reversed input 8, 7, …, 1, sorted one comparison at a time. Each comparison drops a square into
  // the staircase below, so the staircase is literally a record of the sort. Then a flipped copy fills
  // the rest of a 7 × 8 rectangle to show why the total is half of it.
  Walk.define('fig-triangle', () => {
    const AX = 150, AY = 74, AW = 46, CELL = 40;       // the array
    const X0 = 200, Y0 = 150, C = 30, ROWS = 7, COLS = 8; // the staircase
    const arr = [8, 7, 6, 5, 4, 3, 2, 1];
    const rows = Array(ROWS + 1).fill(0);
    const steps = [];
    let total = 0;
    const snap = (extra) => ({ pos: Object.fromEntries(arr.map((v, i) => [v, i])), rows: rows.slice(), total, ...extra });

    steps.push({
      title: 'Sort 8, 7, 6, 5, 4, 3, 2, 1 with insertion sort',
      body: `<p>This is the worst input for insertion sort: every number has to travel all the way to the front. Watch each comparison drop a square into the chart below the array, one row per number inserted.</p>`,
      state: snap({}),
    });
    for (let j = 1; j < arr.length; j++) {
      const key = arr[j];
      for (let i = j - 1; i >= 0; i--) {
        const other = arr[i];
        // other > key always holds on reversed input: shift other right, the key moves into its place.
        arr[i + 1] = other;
        arr[i] = key;
        rows[j]++;
        total++;
        const last = i === 0;
        steps.push({
          title: `Comparison ${total}: is ${other} bigger than ${key}?`,
          body: `<p>Yes, so ${other} shifts right and ${key} moves one place left. That's comparison ${rows[j]} for ${key}, so one more square goes in ${key}'s row.</p>` +
            (last ? `<p>${key} has reached the front, past all ${j} number${j > 1 ? 's' : ''} before it. <b>Row done: ${j} square${j > 1 ? 's' : ''}.</b></p>` : ''),
          state: snap({ key, other, row: j, lifted: !last, rowDone: last }),
        });
      }
    }
    steps.push({
      title: `Sorted, after ${total} comparisons`,
      body: `<p>Each row is one number being inserted, and each square is one comparison. Number 2 in line made 1 comparison, number 3 made 2, … number 8 made 7. Together the rows make a staircase of 28 squares.</p>`,
      state: snap({ sorted: true }),
    });
    steps.push({
      title: 'Flip a copy and fit it on top',
      body: `<p>Take a second copy of the staircase (amber), turn it upside down, and slot it into the gap. The two copies fill a rectangle <b>7 tall and 8 wide</b> exactly: 56 squares.</p>`,
      state: snap({ sorted: true, flip: true }),
    });
    steps.push({
      title: '28 = half of 7 × 8',
      body: `<p>The rectangle is two staircases, so one staircase is half of it: 7 × 8 ÷ 2 = <b>28</b>.</p>
        <p>The same picture works for any n: the staircase is half of an (n − 1)-by-n rectangle, so reversed input costs (n − 1) × n ÷ 2 comparisons. That grows like n².</p>`,
      state: snap({ sorted: true, flip: true, done: true }),
    });

    return {
      title: 'Comparisons on reversed input', w: 620, h: 400, stacked: true, speed: 900, steps,
      render({ S }, st) {
        const d = D();
        // The array.
        Object.entries(st.pos).forEach(([v, i]) => {
          v = +v;
          const isKey = v === st.key, isOther = v === st.other;
          const fill = st.sorted ? 'v-fill-green' : isKey ? 'v-fill-red' : isOther ? 'v-fill-amber' : 'v-fill-blue';
          const stroke = st.sorted ? 'var(--s-ans)' : isKey ? 'var(--s-cur)' : isOther ? 'var(--s-front)' : 'var(--s-done)';
          const y = AY - (isKey && st.lifted ? 50 : 0);
          S.put(`a${v}`, 'g', { pos: [AX + i * AW, y] }, 'nodes');
          S.put(`a${v}:r`, 'rect', { parent: `a${v}`, width: CELL, height: 36, rx: 7, class: fill, style: `stroke:${stroke};stroke-width:2` });
          S.put(`a${v}:t`, 'text', { parent: `a${v}`, x: CELL / 2, y: 24, 'text-anchor': 'middle', class: 'v-title', text: v });
        });
        d.label(S, 'cmp', 590, 30, `comparisons: ${st.total}`, 'v-txt-blue', 'end');

        // The staircase: one row per inserted number, one square per comparison.
        for (let k = 1; k <= ROWS; k++) {
          const y = Y0 + (k - 1) * C, n = st.rows[k];
          if (n === 0 && !st.flip) continue;
          const active = k === st.row && !st.sorted;
          d.label(S, `r${k}`, X0 - 14, y + 20, `insert ${8 - k}: ${n}`, active ? 'v-txt-red' : '', 'end');
          for (let j = 0; j < COLS; j++) {
            const mine = j < n;
            if (!mine && !st.flip) continue;
            const newest = active && j === n - 1;
            S.put(`c${k}:${j}`, 'rect', {
              x: X0 + j * C + 3, y: y + 3, width: C - 6, height: C - 6, rx: 6,
              class: mine ? (newest ? 'v-fill-amber' : 'v-fill-blue') : 'v-fill-amber',
              style: `stroke:${mine && !newest ? 'var(--s-done)' : 'var(--s-front)'};stroke-width:${newest ? 2.5 : 1.5}`,
            }, 'nodes');
          }
        }
        if (st.flip) {
          S.put('rect', 'rect', { x: X0 - 3, y: Y0 - 3, width: COLS * C + 6, height: ROWS * C + 6, rx: 8, style: `fill:none;stroke:${st.done ? 'var(--s-ans)' : 'var(--s-idle)'};stroke-width:2.5` }, 'top');
          d.label(S, 'w', X0 + (COLS * C) / 2, Y0 + ROWS * C + 24, '8 wide', '');
          d.label(S, 'h', X0 + COLS * C + 14, Y0 + (ROWS * C) / 2 + 5, '7 tall', '', 'start');
        }
        if (st.done) d.label(S, 'tot', X0 + COLS * C + 14, Y0 + (ROWS * C) / 2 + 30, 'blue: 56 ÷ 2 = 28', 'v-txt-green', 'start');
        return '';
      },
    };
  });
})();
