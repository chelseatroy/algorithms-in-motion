// Pictures for Reasoning About Algorithms: what Big-O means, and how fast different growth rates run away.
(function () {
  const D = () => Walk.draw;

  // The opener: binary search throwing away half of what's left with every look. Same steps as the Java version.
  Walk.define('reel-halving', () => {
    const A = [2, 5, 8, 12, 17, 23, 29, 34, 41, 48, 55, 62, 71, 80, 86, 93], KEY = 71;
    const frames = [{ low: 0, high: A.length - 1, looks: 0, msg: `Is ${KEY} in this list? It could be anywhere.` }];
    let low = 0, high = A.length - 1, looks = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2), v = A[mid];
      looks++;
      if (v === KEY) { frames.push({ low, high, mid, found: true, looks, msg: `Look at the middle: ${v}. Found it.` }); break; }
      frames.push({ low, high, mid, looks, msg: `Look at the middle: ${v}. Too ${v < KEY ? 'small' : 'big'}.` });
      if (v < KEY) low = mid + 1; else high = mid - 1;
      frames.push({ low, high, looks, msg: `So ${KEY} can't be there, or anywhere to the ${v < KEY ? 'left' : 'right'} of it.` });
    }
    const CW = 40, X0 = 10, Y = 62;
    return {
      reel: true, title: 'Binary search throws away half the list with each look', w: 660, h: 160, maxw: 660, frames, ms: 1500, hold: 5000,
      render({ S }, f) {
        const d = D();
        d.text(S, 'msg', X0, 30, f.msg, { cls: 'v-title' });
        A.forEach((v, i) => {
          const out = i < f.low || i > f.high;
          const cls = i === f.mid ? (f.found ? 'st-ans' : 'st-cur') : out || f.found ? '' : 'st-front';
          S.put(`c${i}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + CW * i, Y], opacity: out || (f.found && i !== f.mid) ? 0.3 : 1 }, 'nodes');
          S.put(`c${i}:r`, 'rect', { parent: `c${i}`, width: CW - 4, height: CW - 4, rx: 5 });
          S.put(`c${i}:t`, 'text', { parent: `c${i}`, x: (CW - 4) / 2, y: (CW - 4) / 2 + 5, 'text-anchor': 'middle', text: v });
        });
        d.text(S, 'looks', X0, 136, `${f.looks} look${f.looks === 1 ? '' : 's'}`, { cls: 'v-cap' });
      },
    };
  });

  // f(n) = 3n² + 20n is O(n²): past n₀ = 10 it stays under 5 × n².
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
      d.label(S, 'cgl', px(17.6), py(5 * 17.6 * 17.6) - 12, '5 × n²', 'v-txt-blue', 'end');
      d.label(S, 'gl', px(19.5), py(19.5 * 19.5) - 10, 'n²', '', 'end');
      d.label(S, 'sh', px(15), Y1 + 22, 'from here on, f stays under 5n²', 'v-txt-green');
      d.label(S, 'ys', X0 - 8, Y1 + 6, 'steps', '', 'end');
    },
  }));

  // 100 n log₂ n against n²: B wins on small inputs, A wins from about n = 1,000 on, and the gap keeps growing.
  Walk.define('fig-crossover', () => ({
    figure: true, title: 'Where 100 n log₂ n and n² cross', w: 640, h: 320, maxw: 640,
    render({ S }) {
      const d = D();
      const X0 = 90, X1 = 600, Y0 = 260, Y1 = 40, NMAX = 2000, VMAX = 4e6;
      const A = (n) => (n <= 1 ? 0 : 100 * n * Math.log2(n)), B = (n) => n * n;
      let cross = 2; while (A(cross) >= B(cross)) cross += 1; // first n where A is faster: about 997
      const px = (n) => X0 + (n / NMAX) * (X1 - X0), py = (v) => Y0 - (Math.min(v, VMAX) / VMAX) * (Y0 - Y1);
      d.region(S, 'bwins', { x: X0, y: Y1, width: px(cross) - X0, height: Y0 - Y1, rx: 0 }, 'amber');
      d.region(S, 'awins', { x: px(cross), y: Y1, width: X1 - px(cross), height: Y0 - Y1, rx: 0 }, 'green');
      S.put('ax', 'path', { d: `M${X0},${Y1} L${X0},${Y0} L${X1},${Y0}`, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }, 'edges');
      const curve = (k, f, style) => {
        let p = '';
        for (let n = 0; n <= NMAX; n += 10) p += `${n ? 'L' : 'M'}${px(n).toFixed(1)},${py(f(n)).toFixed(1)}`;
        S.put(k, 'path', { d: p, style: `fill:none;stroke-width:3;${style}` }, 'edges');
      };
      curve('a', A, 'stroke:var(--s-done)');
      curve('b', B, 'stroke:var(--s-front)');
      S.put('x', 'line', { x1: px(cross), y1: Y1, x2: px(cross), y2: Y0, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
      S.put('xd', 'circle', { cx: px(cross), cy: py(B(cross)), r: 6, style: 'fill:var(--s-ans);stroke:var(--bg);stroke-width:2' }, 'top');
      d.label(S, 'xl', px(cross) + 10, py(B(cross)) + 26, 'they cross at n ≈ 1,000', 'v-txt-green', 'start');
      d.label(S, 'al', px(1990), py(A(1990)) + 46, 'A: 100 n log₂ n', 'v-txt-blue', 'end');
      d.label(S, 'bl', px(1640), py(B(1640)) - 10, 'B: n²', 'v-txt-amber', 'end');
      d.label(S, 'bw', (X0 + px(cross)) / 2, Y1 + 22, 'B is faster', '');
      d.label(S, 'aw', (px(cross) + X1) / 2, Y1 + 22, 'A is faster', 'v-txt-green');
      [0, 1000, 2000].forEach((n) => d.label(S, `xt${n}`, px(n), Y0 + 22, n.toLocaleString(), ''));
      d.label(S, 'xn', X1, Y0 + 44, 'input size n →', '', 'end');
      [[0, '0'], [2e6, '2 million'], [4e6, '4 million']].forEach(([v, s]) => d.label(S, `yt${v}`, X0 - 8, py(v) + 5, s, '', 'end'));
      d.label(S, 'ys', X0 - 8, Y1 - 18, 'steps', '', 'end');
    },
  }));

  // Growth rates as things whose size you already know (Chelsea's idea: a bottle, a lava lamp, the Empire State
  // Building). Bars can't show the real scale on a screen; familiar objects can. The heights are true to each other:
  // the step's thickness is set so that n² at n = 10,000 is the Empire State Building's roof height, 381 m. Then n is
  // 3.8 cm and n log₂ n is 51 cm. Everything else is computed from that.
  Walk.define('growth', () => {
    const N0 = 10000, STEP = 381 / (N0 * N0);          // meters per step
    const FS = { n: (n) => n, nlogn: (n) => n * Math.log2(n), sq: (n) => n * n, exp: (n) => 2 ** n };
    const NAMES = { n: 'n', nlogn: 'n log₂ n', sq: 'n²', exp: '2ⁿ' };
    const COLS = [['n', 115], ['nlogn', 325], ['sq', 540]], BASE = 236;
    const ink = 'stroke:var(--ink);stroke-width:1.5;stroke-linejoin:round';
    // Each drawing stands on y = 0, centered on x = 0.
    const ART = {
      n: `<path d="M-9,0 h18 q3,0 3,-3 v-19 q0,-6 -7,-9 v-6 h-10 v6 q-7,3 -7,9 v19 q0,3 3,3 z" style="fill:var(--step);${ink}"/>` +
        `<rect x="-7" y="-44" width="14" height="8" rx="2" style="fill:var(--step-edge);${ink}"/>`,
      nlogn: `<path d="M-13,-32 L-8,-100 H8 L13,-32 z" style="fill:var(--key);${ink}"/>` +
        `<ellipse cx="1" cy="-46" rx="8" ry="7" style="fill:var(--key-edge)"/><circle cx="-2" cy="-66" r="5" style="fill:var(--key-edge)"/><ellipse cx="2" cy="-84" rx="3.5" ry="5" style="fill:var(--key-edge)"/>` +
        `<path d="M-8,-100 L-5,-112 H5 L8,-100 z M-13,-32 H13 L6,-16 L14,0 H-14 L-6,-16 z" style="fill:var(--s-idle);${ink}"/>`,
      sq: `<path d="M-22,0 V-28 H-17 V-122 H-12 V-140 H-7 V-152 H-3 V-164 H3 V-152 H7 V-140 H12 V-122 H17 V-28 H22 V0 z" style="fill:var(--s-done-fill);${ink}"/>` +
        `<path d="M0,-164 V-184" style="${ink}"/>` +
        `<path d="M-9,-34 V-116 M-3,-34 V-134 M3,-34 V-134 M9,-34 V-116 M-15,-8 H15 M-15,-16 H15" style="stroke:var(--s-done);stroke-width:1.5;fill:none"/>`,
    };
    const tall = (m) => (m >= 1e4 ? `${(Math.round(m / 1e4) * 10).toLocaleString()} km` : m >= 1000 ? `${(m / 1000).toFixed(1)} km`
      : m >= 10 ? `${Math.round(m)} m` : m >= 1 ? `${m.toFixed(1)} m` : m >= 0.1 ? `${Math.round(m * 100)} cm` : `${(m * 100).toFixed(1)} cm`);
    const time = (ops) => {
      const t = ops / 1e9;
      return t >= 60 ? `${Math.round(t / 60)} minutes` : t >= 0.1 ? `${t.toFixed(1)} seconds` : `${+(t * 1e3).toPrecision(2)} ms`;
    };
    const lightYears = (FS.exp(100) * STEP) / 9.461e15;
    const steps = [
      { n: N0, show: 1, title: 'n: a tiny bottle',
        body: '<p>Start with 10,000 items, and stack up the steps as if each one had a tiny bit of thickness, always the same. An algorithm that takes n steps makes a stack as tall as a tiny bottle, the size of a perfume sample.</p>' },
      { n: N0, show: 2, title: 'n log₂ n: a lava lamp',
        body: '<p>Same 10,000 items, same thickness. An algorithm that takes n log₂ n steps makes a stack as tall as a lava lamp. It\'s bigger than the bottle, but both fit on your desk.</p>' },
      { n: N0, show: 3, title: 'n²: the Empire State Building',
        body: '<p>Still the same 10,000 items. An algorithm that takes n² steps makes a stack as tall as the Empire State Building.</p>' },
      { n: 2 * N0, show: 3, copies: [2, 2, 4], title: 'Double the input, to 20,000 items',
        body: '<p>The bottle becomes two bottles. The lava lamp becomes two lava lamps, and a little more. The Empire State Building becomes <b>four</b> Empire State Buildings, one on top of another. (They\'re side by side here so they fit.)</p>' },
      { n: 1e6, show: 3, times: true, title: 'A million items',
        body: '<p>The input is 100 times bigger than the one we started with. That\'s 100 bottles, 150 lava lamps, and 10,000 Empire State Buildings. At a billion steps per second, n log₂ n is done in 20 ms, and n² takes 17 minutes.</p>' },
      { n: 100, exp: true, title: '2ⁿ: nothing is tall enough',
        body: `<p>Go back down to only 100 items. Now n² is just the tiny bottle. But 2ⁿ makes a stack about ${Math.round(lightYears / 1e8) * 100} million light-years tall. At a billion steps per second, it would take about 40 trillion years, thousands of times the age of the universe.</p>` },
    ];
    return {
      title: 'How fast do they grow?', w: 660, h: 312, stacked: true, speed: 4200,
      steps: steps.map((f) => ({ title: f.title, body: f.body, state: f })),
      render({ S, draw }, f) {
        draw.text(S, 'n', 330, 20, `${f.n.toLocaleString()} items`, { cls: 'v-title', anchor: 'middle' });
        S.put('floor', 'line', { x1: 20, y1: BASE, x2: 640, y2: BASE, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'bg');
        const put = (key, art, x) => S.put(key, 'g', { pos: [x, BASE], html: ART[art] });
        const words = (key, x, fn, a, b) => {
          draw.text(S, `${key}:f`, x, BASE + 24, fn, { cls: 'v-title mono', anchor: 'middle' });
          draw.text(S, `${key}:a`, x, BASE + 45, a, { cls: 'v-title', anchor: 'middle' });
          draw.text(S, `${key}:b`, x, BASE + 65, b, { cls: 'v-cap', anchor: 'middle' });
        };
        if (f.exp) {
          put('sq100', 'n', 190);
          words('e1', 190, 'n²', `${tall(FS.sq(f.n) * STEP)} tall`, `${FS.sq(f.n).toLocaleString()} steps`);
          S.put('up', 'path', { d: `M470,${BASE} V44 M456,62 L470,42 L484,62`, style: 'fill:none;stroke:var(--s-front);stroke-width:5;stroke-linecap:round;stroke-linejoin:round' });
          draw.text(S, 'upt', 492, 140, 'and up, and up…', { cls: 'v-cap' });
          words('e2', 470, '2ⁿ', `${Math.round(lightYears / 1e8) * 100} million light-years tall`, 'about 10³⁰ steps');
          return '';
        }
        COLS.slice(0, f.show).forEach(([k, x], i) => {
          const c = f.copies ? f.copies[i] : 1, gap = k === 'sq' ? 48 : k === 'nlogn' ? 40 : 34;
          for (let j = 0; j < c; j++) put(`${k}${j}`, k, x + (j - (c - 1) / 2) * gap);
          const ops = FS[k](f.n);
          if (f.times) draw.text(S, `${k}:x`, x + (k === 'sq' ? 30 : 22), BASE - 14, `× ${Math.round(ops / FS[k](N0)).toLocaleString()}`, { cls: 'v-title' });
          words(k, x, NAMES[k], `${tall(ops * STEP)} tall`, time(ops));
        });
        return '';
      },
    };
  });

  // Reversed input 8, 7, …, 1, sorted one comparison at a time. Each comparison drops a square into
  // the staircase below, so the staircase is literally a record of the sort. Then the rows pair up the
  // way Chelsea counts a chipper (7, 6 + 1, 5 + 2, 4 + 3) into 4 full rows of 7.
  Walk.define('fig-triangle', () => {
    const AX = 150, AY = 74, AW = 46, CELL = 40;       // the array
    const X0 = 200, Y0 = 150, C = 30, ROWS = 7;          // the staircase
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
    // Pair the rows the way you'd count a 7-down-to-1 chipper: keep the 7, then 6 + 1, 5 + 2, 4 + 3.
    for (let k = 1; k <= ROWS >> 1; k++) {
      const r = ROWS - k;
      steps.push({
        title: `${r} + ${k} = ${ROWS}`,
        body: (k === 1
          ? `<p>Now count the squares without adding them one by one. Leave the longest row, ${ROWS}, where it is. Then slide the shortest row onto the end of the second longest.</p>`
          : `<p>Next, slide the shortest row that's left onto the longest row that's left.</p>`) +
          `<p>${r} + ${k} = <b>${ROWS}</b>, a full row again.</p>`,
        state: snap({ sorted: true, paired: k }),
      });
    }
    steps.push({
      title: `4 rows of 7: 4 × 7 = 28`,
      body: `<p>Every row is now 7 long, and there are 4 of them: <b>4 × 7 = 28</b>. The 4 is half of the 8 numbers, because each row holds two of them (one row holds only the 7, but that one was full to begin with).</p>
        <p>The same pairing works for any n: you get n ÷ 2 rows (say "n over 2"), each n − 1 long (say "n minus 1"). So reversed input costs (n ÷ 2) × (n − 1) comparisons. Multiplied out, that's ½ × n² − ½ × n. Its biggest term is ½ × n², so it grows like n².</p>
        <p>Sometimes a row has no partner. For 10, 9, …, 1, the middle 5 is left over. It's half a row of 10, so the total is 5½ rows of 10, which is 55. That still matches n ÷ 2 rows: 11 numbers make those 10 rows, and 11 ÷ 2 = 5½.</p>`,
      state: snap({ sorted: true, paired: ROWS >> 1, done: true }),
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

        // The staircase: one row per inserted number, one square per comparison. Once paired, row k (k short)
        // slides onto the end of row ROWS − k, so its squares keep their keys and glide there.
        const paired = st.paired || 0;
        for (let k = 1; k <= ROWS; k++) {
          const n = st.rows[k];
          if (n === 0) continue;
          const moved = k <= paired, target = moved ? ROWS - k : k;
          const active = k === st.row && !st.sorted;
          if (!moved) {
            const partner = ROWS - k <= paired && ROWS - k !== k ? ROWS - k : 0;
            const txt = partner ? `${k} + ${partner} = ${k + partner}` : paired ? `${n}` : `insert ${8 - k}: ${n}`;
            d.label(S, `r${k}`, X0 - 14, Y0 + (k - 1) * C + 20, txt, active ? 'v-txt-red' : (partner || st.done) ? 'v-txt-green' : '', 'end');
          }
          for (let j = 0; j < n; j++) {
            const newest = active && j === n - 1;
            const col = moved ? target + j : j;
            const just = moved && k === paired && !st.done;
            const cls = st.done ? 'v-fill-green' : (newest || just) ? 'v-fill-amber' : 'v-fill-blue';
            const stroke = st.done ? 'var(--s-ans)' : (newest || just) ? 'var(--s-front)' : 'var(--s-done)';
            S.put(`c${k}:${j}`, 'g', { pos: [X0 + col * C + 3, Y0 + (target - 1) * C + 3] }, 'nodes');
            S.put(`c${k}:${j}:r`, 'rect', { parent: `c${k}:${j}`, width: C - 6, height: C - 6, rx: 6, class: cls, style: `stroke:${stroke};stroke-width:${newest ? 2.5 : 1.5}` });
          }
        }
        if (st.done) {
          const left = ROWS - (ROWS >> 1), top = Y0 + (ROWS - left) * C; // 4 rows remain: the 7 and 3 pairs
          S.put('rect', 'rect', { x: X0 - 3, y: top - 3, width: ROWS * C + 6, height: left * C + 6, rx: 8, style: 'fill:none;stroke:var(--s-ans);stroke-width:2.5' }, 'top');
          d.label(S, 'w', X0 + (ROWS * C) / 2, Y0 + ROWS * C + 24, '7 in every row', 'v-txt-green');
          d.label(S, 'h', X0 + ROWS * C + 14, top + left * C / 2, '4 rows', 'v-txt-green', 'start');
          d.label(S, 'tot', X0 + ROWS * C + 14, top + left * C / 2 + 25, '4 × 7 = 28', 'v-txt-green', 'start');
        }
        return '';
      },
    };
  });

  // g is the blank in O( ___ ). Insertion sort's two real counts (best and worst case, the f's) are plotted as
  // dots, and we try filling the blank with n, then n². Every dot comes from the counting formulas the chapter
  // just derived, checked against the sort itself in the chapter's Python cell.
  Walk.define('fig-slot', () => {
    const NMAX = 16, VMAX = 140;
    const best = (n) => n - 1, worst = (n) => (n / 2) * (n - 1);
    const steps = [
      { title: 'Two real counts: these are the f’s',
        body: `<p>Each dot is a real comparison count for insertion sort on n numbers. The blue dots are the best case, best(n) = n − 1 (say "n minus 1"). The red dots are the worst case, worst(n) = (n ÷ 2) × (n − 1). Each is an <b>f</b>: the messy, exact count.</p><p>Now fill in the blank in <b>O( ___ )</b>. Whatever goes in the blank is the <b>g</b>.</p>`,
        state: { show: [] } },
      { title: 'Try g(n) = n for the best case',
        body: `<p>Put n in the blank and draw 1 × n (the dashed line). Every blue dot is under it. So the best case <b>is O(n)</b>: the multiplier is 1 and the starting size is 1.</p>`,
        state: { show: [['n', 1]], judge: 'best', ok: true } },
      { title: 'Try g(n) = n for the worst case',
        body: `<p>The same line against the red dots. They stay under it until n = 3, then climb past it and never come back.</p>`,
        state: { show: [['n', 1]], judge: 'worst', ok: false, cross: 4 } },
      { title: 'A bigger multiplier? 4 × n',
        body: `<p>Big-O lets us pick any multiplier, so try 4 × n. The red dots stay under it longer, but they still escape, at n = 10. Any multiplier you pick, they escape eventually, because the worst case curves upward and n doesn't. So the worst case is <b>not</b> O(n).</p>`,
        state: { show: [['n', 1], ['n', 4]], judge: 'worst', ok: false, cross: 10 } },
      { title: 'Try g(n) = n² for the worst case',
        body: `<p>Put n² in the blank and draw 1 × n² (it leaves the top of the chart at n = 12). Every red dot is under it. So the worst case <b>is O(n²)</b>.</p><p>That's all g is: the simple shape you put in the blank. "O(n)" and "O(n²)" are O(g(n)) with the blank filled in.</p>`,
        state: { show: [['n2', 1]], judge: 'worst', ok: true } },
    ];
    return {
      title: 'Filling in the blank in O( ___ )', w: 640, h: 330, stacked: true, speed: 2600, steps,
      render({ S }, st) {
        const d = D();
        const X0 = 70, X1 = 540, Y0 = 280, Y1 = 50;
        const px = (n) => X0 + (n / NMAX) * (X1 - X0), py = (v) => Y0 - (Math.min(v, VMAX) / VMAX) * (Y0 - Y1);
        S.put('ax', 'path', { d: `M${X0},${Y1} L${X0},${Y0} L${X1},${Y0}`, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }, 'edges');
        [1, 4, 8, 12, 16].forEach((n) => d.label(S, `xt${n}`, px(n), Y0 + 20, String(n), ''));
        d.label(S, 'xn', X1 + 30, Y0 + 20, 'n →', '', 'start');
        [0, 50, 100].forEach((v) => d.label(S, `yt${v}`, X0 - 8, py(v) + 5, String(v), '', 'end'));
        d.label(S, 'ys', X0 - 30, Y1 - 14, 'comparisons', '', 'start');
        // The candidate g lines. Keys stay fixed per (shape, multiplier) so a line glides rather than blinks.
        const lines = [['n', 1], ['n', 4], ['n2', 1]];
        lines.forEach(([shape, c]) => {
          const on = st.show.some(([s2, c2]) => s2 === shape && c2 === c);
          const f = shape === 'n' ? (n) => c * n : (n) => c * n * n;
          let p = '';
          for (let n = 0; n <= NMAX; n += 0.1) { const v = f(n); if (v > VMAX) break; p += `${p ? 'L' : 'M'}${px(n).toFixed(1)},${py(v).toFixed(1)}`; }
          S.put(`g${shape}${c}`, 'path', { d: p, style: `fill:none;stroke:var(--s-idle);stroke-width:2.5;stroke-dasharray:7 5;opacity:${on ? 1 : 0};transition:opacity .4s` }, 'edges');
          const name = shape === 'n' ? `${c === 1 ? '' : c + ' × '}n` : 'n²';
          const lx = shape === 'n' ? Math.min(NMAX - 0.3, VMAX / c - 0.3) : Math.sqrt(VMAX) - 0.4;
          d.label(S, `gl${shape}${c}`, shape === 'n' ? px(NMAX) + 12 : px(lx) - 8, shape === 'n' ? py(f(NMAX)) + 5 : py(f(lx)) - 2, on ? `${name}` : '', '', shape === 'n' ? 'start' : 'end');
        });
        // The dots: both f's, the one being judged in full colour, the other faded.
        for (let n = 1; n <= NMAX; n++) {
          [['b', best, 'var(--s-done)', 'best'], ['w', worst, 'var(--s-cur)', 'worst']].forEach(([k, f, col, which]) => {
            const v = f(n), out = v > VMAX;
            const dim = st.judge && st.judge !== which;
            const escaped = st.judge === which && !st.ok && st.cross && n >= st.cross;
            S.put(`${k}${n}`, 'circle', { cx: px(n), cy: py(v), r: escaped ? 6 : 4.5,
              style: `fill:${col};stroke:${escaped ? 'var(--s-front)' : 'var(--bg)'};stroke-width:${escaped ? 3 : 1.5};opacity:${out ? 0 : dim ? 0.25 : 1}` }, 'nodes');
          });
        }
        d.label(S, 'bl', px(16) + 12, py(15) + 26, 'best(n)', 'v-txt-blue', 'start');
        d.label(S, 'wl', px(16) + 12, py(worst(16)) + 5, 'worst(n)', 'v-txt-red', 'start');
        if (st.cross) S.put('xline', 'line', { x1: px(st.cross), y1: Y1, x2: px(st.cross), y2: Y0, style: 'stroke:var(--s-front);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
        else S.put('xline', 'line', { x1: 0, y1: 0, x2: 0, y2: 0, style: 'opacity:0' }, 'edges');
        // The sentence at the top, with the blank filled in.
        const g = st.show.length ? (st.show[st.show.length - 1][0] === 'n' ? 'n' : 'n²') : '___';
        const who = st.judge === 'best' ? 'best(n)' : st.judge === 'worst' ? 'worst(n)' : 'f(n)';
        const verdict = st.judge ? (st.ok ? '  Yes.' : '  No.') : '';
        d.label(S, 'q', (X0 + X1) / 2, 24, `Is ${who} O( ${g} )?${verdict}`, st.judge ? (st.ok ? 'v-txt-green' : 'v-txt-amber') : '');
        return '';
      },
    };
  });

  // Where real inputs land. Insertion sort runs on samples of 100 numbers from three different sources, and each
  // run's comparison count drops into a histogram. Best and worst case are two marks at the edges; the
  // "average case" is the middle of one particular pile, the one you get if every ordering is equally likely.
  Walk.define('fig-distribution', () => {
    const N = 100, RUNS = 2000, MAXC = (N * (N - 1)) / 2, BIN = 50;
    let seed = 20261214; // fixed, so the picture is the same on every visit
    const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const comparisons = (a) => { // the chapter's insertion sort, counting comparisons
      a = a.slice(); let c = 0;
      for (let j = 1; j < a.length; j++) { const key = a[j]; let i = j - 1; while (i >= 0) { c++; if (a[i] <= key) break; a[i + 1] = a[i]; i--; } a[i + 1] = key; }
      return c;
    };
    const sorted = () => Array.from({ length: N }, (_, i) => i);
    const shuffled = () => { const a = sorted(); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const threeSwaps = () => { const a = sorted(); for (let k = 0; k < 3; k++) { const i = Math.floor(rand() * N), j = Math.floor(rand() * N); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pile = (make) => { const counts = []; for (let r = 0; r < RUNS; r++) counts.push(comparisons(make())); return counts; };
    const random = pile(shuffled), near = pile(threeSwaps), backwards = Array(RUNS).fill(comparisons(sorted().reverse()));
    const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const fmt = (x) => Math.round(x).toLocaleString();
    const piles = { random, near, backwards };
    const steps = [
      { title: 'What best and worst case tell you',
        body: `<p>Sort 100 numbers with insertion sort. The fewest comparisons it can make is <b>${N - 1}</b>, on numbers already in order: the best case. The most is <b>${fmt(MAXC)}</b>, on numbers in reverse order: the worst case. Those two marks are all the best and worst case say. They don't say where your inputs will land between them.</p>`,
        state: { on: [] } },
      { title: 'The "average case": every ordering equally likely',
        body: `<p>The textbook average case assumes every ordering of the 100 numbers is equally likely, as if someone shuffled them. Here are ${RUNS.toLocaleString()} shuffled lists, each sorted and dropped into the chart by its comparison count. They pile up around <b>${fmt(mean(random))}</b>, and not one lands anywhere near either edge.</p><p>That middle is the number "average case" means. It's the average of this one pile, and the pile comes from an assumption: shuffled input.</p>`,
        state: { on: ['random'], cur: 'random' } },
      { title: 'Lists that are nearly in order',
        body: `<p>Now ${RUNS.toLocaleString()} lists that start sorted and then have 3 random pairs swapped (one of the test inputs Tim Peters used for Python's sort). This pile sits around <b>${fmt(mean(near))}</b>, about one ${["","","half","third","quarter","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"][Math.round(mean(random) / mean(near))] || "tenth"} of what the average case predicts.</p>`,
        state: { on: ['random', 'near'], cur: 'near' } },
      { title: 'Lists that arrive backwards',
        body: `<p>Last, lists that arrive in reverse order, like records sorted newest-first being re-sorted oldest-first. Every one costs the full <b>${fmt(MAXC)}</b>. For this data the worst case is the <i>usual</i> case.</p>`,
        state: { on: ['random', 'near', 'backwards'], cur: 'backwards' } },
      { title: 'Same algorithm, three answers',
        body: `<p>Insertion sort didn't change. Only the inputs did, and the cost moved by a factor of ${Math.round(MAXC / mean(near))}. The worst case is a promise that covers all three piles. The average case describes only the middle one. Which pile you're in depends on your data, and the analysis can't tell you that.</p>`,
        state: { on: ['random', 'near', 'backwards'] } },
    ];
    return {
      title: 'Where real inputs land', w: 660, h: 330, stacked: true, speed: 3200, steps,
      render({ S }, st) {
        const d = D();
        const X0 = 40, X1 = 630, Y0 = 250, Y1 = 60, NB = Math.ceil((MAXC + 1) / BIN);
        const px = (c) => X0 + (c / MAXC) * (X1 - X0), bw = (X1 - X0) / NB;
        S.put('ax', 'line', { x1: X0, y1: Y0, x2: X1, y2: Y0, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
        [0, 1000, 2000, 3000, 4000].forEach((c) => d.label(S, `xt${c}`, px(c), Y0 + 20, c.toLocaleString(), ''));
        d.label(S, 'xn', X1, Y0 + 42, 'comparisons to sort 100 numbers →', '', 'end');
        // Best and worst: two marks at the edges, always shown.
        [['bm', N - 1, 'best case: 99', 'start'], ['wm', MAXC, `worst case: ${fmt(MAXC)}`, 'end']].forEach(([k, c, t, a]) => {
          S.put(k, 'line', { x1: px(c), y1: Y1 - 18, x2: px(c), y2: Y0, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
          d.label(S, `${k}l`, px(c) + (a === 'start' ? 4 : -4), Y1 - 26, t, 'v-txt-green', a);
        });
        // The piles. Each pile's tallest bar has the same height, so a narrow pile and a spread-out one are
        // equally easy to see; the point is where each sits, not how tall.
        const look = { random: ['var(--s-done)', 'var(--s-done-fill)', 'shuffled'], near: ['var(--s-front)', 'var(--s-front-fill)', 'nearly in order'], backwards: ['var(--s-cur)', 'var(--s-cur-fill)', 'backwards'] };
        Object.entries(piles).forEach(([name, xs]) => {
          const bins = Array(NB).fill(0);
          xs.forEach((c) => bins[Math.min(NB - 1, Math.floor(c / BIN))]++);
          const top = Math.max(...bins), on = st.on.includes(name);
          const [stroke, fill, label] = look[name];
          bins.forEach((b, i) => {
            const h = on && b ? Math.max(3, (b / top) * (Y0 - Y1 - 30)) : 0;
            S.put(`${name}${i}`, 'rect', { x: X0 + i * bw + 0.5, y: Y0 - h, width: bw - 1, height: h,
              style: `fill:${fill};stroke:${stroke};stroke-width:1;opacity:${on ? (st.cur && st.cur !== name ? 0.45 : 1) : 0};transition:y .6s, height .6s, opacity .4s` }, 'nodes');
          });
          const m = mean(xs), anchor = { near: 'start', random: 'middle', backwards: 'end' }[name];
          const mx = name === 'near' ? X0 + 4 : name === 'backwards' ? px(m) - 10 : px(m);
          d.label(S, `${name}l`, mx, Y1 + 6, on ? `${label}: ${name === 'backwards' ? 'all' : 'about'} ${fmt(m)}` : '', name === 'near' ? 'v-txt-amber' : name === 'random' ? 'v-txt-blue' : 'v-txt-red', anchor);
        });
        return '';
      },
    };
  });
})();
