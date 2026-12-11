// Pictures and walkthroughs for Online and Streaming Algorithms: a byte that fills up, Morris's counter, the
// doubling array, Misra and Gries's counters and the Count–Min sketch. Random runs use a fixed seed, so every
// reader sees the same run.
(function () {
  const D = () => Walk.draw;
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const fmt = (x) => Math.round(x).toLocaleString('en-US');

  // ------------------------------------------------------------ the opener: a byte runs out of room

  Walk.define('reel-byte', () => {
    const frames = [0, 50, 100, 150, 200, 255, 300, 400, 600, 800, 1000].map((n) => ({ n }));
    return {
      reel: true, title: 'Counting in one byte', w: 640, h: 230, maxw: 640, frames, ms: 900, hold: 5000,
      render({ S }, f) {
        const d = D(), X0 = 150, W = 420, U = W / 1000, byte = Math.min(f.n, 255);
        d.text(S, 'l1', X0 - 12, 62, 'events so far', { cls: 'v-axis', anchor: 'end' });
        d.text(S, 'l2', X0 - 12, 122, 'an 8-bit counter', { cls: 'v-axis', anchor: 'end' });
        S.put('t', 'rect', { x: X0, y: 44, width: Math.max(2, f.n * U), height: 28, rx: 3, style: 'fill:var(--s-done)' }, 'nodes');
        S.put('b', 'rect', { x: X0, y: 104, width: Math.max(2, byte * U), height: 28, rx: 3, style: `fill:var(--s-${f.n > 255 ? 'cur' : 'front'})` }, 'nodes');
        S.put('cap', 'line', { x1: X0 + 255 * U, y1: 30, x2: X0 + 255 * U, y2: 150, style: 'stroke:var(--s-cur);stroke-dasharray:4 4;stroke-width:1.5' }, 'edges');
        d.text(S, 'capl', X0 + 255 * U, 166, '255: the most 8 bits hold', { cls: 'v-axis', anchor: 'middle' });
        d.text(S, 'v1', X0 + Math.max(2, f.n * U) + 8, 63, fmt(f.n), { cls: 'v-axis mono' });
        d.text(S, 'v2', X0 + Math.max(2, byte * U) + 8, 123, fmt(byte), { cls: 'v-axis mono' });
        d.text(S, 'm', 20, 205, f.n > 255 ? `The counter says 255. The truth is ${fmt(f.n)}.` : 'So far, the counter keeps up.', { cls: f.n > 255 ? 'v-title v-txt-red' : 'v-title' });
      },
    };
  });

  // ------------------------------------------------------------ Morris's counter, base 2, one event at a time

  Walk.define('morris', () => {
    const r = rng(12), steps = [];
    let v = 0;
    const hist = [];
    steps.push({ title: 'A counter that flips coins', body: '<p>The register holds v, standing for about 2<sup>v</sup> − 1 events. Each event, add 1 to v only with probability 1/2<sup>v</sup>. (This is Morris’s method with a = 1; his a = 30 does the same thing more gently.)</p>', state: { v, hist: [] } });
    for (let n = 1; n <= 24; n++) {
      const p = 2 ** -v, x = r(), up = x < p;
      if (up) v++;
      hist.push({ n, v, up });
      steps.push({ title: `Event ${n}`, body: `<p>Chance to count it: 1/2<sup>${up ? v - 1 : v}</sup> = ${p}. The draw was ${x.toFixed(3)}, ${up ? `below, so v becomes ${v}` : 'not below, so v stays'}. Estimate: 2<sup>${v}</sup> − 1 = ${2 ** v - 1}.</p>`, state: { v, hist: hist.map((h) => ({ ...h })) } });
    }
    steps[steps.length - 1].body += '<p>The estimate wanders around the truth, and v grows only like log₂ of the count: a count of a million needs v ≈ 20, which fits in 5 bits.</p>';
    return {
      title: 'Morris’s counter', w: 560, h: 220, steps,
      render({ S }, st) {
        const d = D(), X0 = 40, Y0 = 180, cw = 20;
        S.put('ax', 'line', { x1: X0, y1: Y0, x2: X0 + 24 * cw, y2: Y0, style: 'stroke:var(--s-idle)' }, 'bg');
        d.text(S, 'axl', X0, Y0 + 18, 'events 1 to 24: bars are the true count, dots the estimate', { cls: 'v-axis' });
        st.hist.forEach(({ n, v, up }) => {
          S.put(`t${n}`, 'rect', { x: X0 + (n - 1) * cw + 4, y: Y0 - n * 4, width: cw - 8, height: n * 4, style: 'fill:var(--s-idle);fill-opacity:.5' }, 'bg');
          S.put(`e${n}`, 'circle', { cx: X0 + (n - 1) * cw + cw / 2, cy: Y0 - (2 ** v - 1) * 4, r: 5, style: `fill:var(--s-${up ? 'cur' : 'done'})` }, 'nodes');
        });
        d.text(S, 'v', 40, 30, `register v = ${st.v}`, { cls: 'v-title mono' });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ many runs with a = 30

  Walk.define('fig-morris', () => {
    const a = 30, N = 100000, runs = [], pts = 40;
    for (let k = 0; k < 12; k++) {
      const r = rng(100 + k); let v = 0; const line = [];
      for (let n = 1; n <= N; n++) {
        if (r() < (a / (a + 1)) ** v) v++;
        if (n % (N / pts) === 0) line.push([n, a * ((1 + 1 / a) ** v - 1)]);
      }
      runs.push(line);
    }
    return {
      figure: true, title: 'Twelve runs of Morris’s counter, a = 30, in one byte', w: 640, h: 300, maxw: 640,
      render({ S }) {
        const d = D(), X0 = 70, Y0 = 250, W = 520, H = 210, sx = (n) => X0 + (W * n) / N, sy = (e) => Y0 - (H * e) / 140000;
        S.put('ax', 'line', { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, style: 'stroke:var(--s-idle)' }, 'bg');
        S.put('ay', 'line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - H, style: 'stroke:var(--s-idle)' }, 'bg');
        [0, 50000, 100000].forEach((t, i) => { d.text(S, `xt${i}`, sx(t), Y0 + 18, fmt(t), { cls: 'v-axis', anchor: 'middle' }); d.text(S, `yt${i}`, X0 - 6, sy(t) + 4, fmt(t), { cls: 'v-axis', anchor: 'end' }); });
        d.text(S, 'xl', X0 + W / 2, Y0 + 40, 'events', { cls: 'v-axis', anchor: 'middle' });
        runs.forEach((line, k) => S.put(`r${k}`, 'polyline', { points: line.map(([n, e]) => `${sx(n)},${sy(e)}`).join(' '), style: 'fill:none;stroke:var(--s-done);stroke-opacity:.55;stroke-width:1.5' }, 'edges'));
        S.put('truth', 'line', { x1: sx(0), y1: sy(0), x2: sx(N), y2: sy(N), style: 'stroke:var(--s-ans);stroke-width:2.5' }, 'nodes');
        S.put('max', 'line', { x1: X0, y1: sy(128331), x2: X0 + W, y2: sy(128331), style: 'stroke:var(--s-cur);stroke-dasharray:4 4' }, 'edges');
        d.text(S, 'maxl', X0 + 8, sy(128331) - 6, 'register at 255: about 128,000 events', { cls: 'v-axis v-txt-red' });
        d.text(S, 'tl', sx(N) - 4, sy(N) - 10, 'the truth', { cls: 'v-axis', anchor: 'end' });
      },
    };
  });

  // ------------------------------------------------------------ the doubling array and its potential

  Walk.define('doubling', () => {
    const steps = [];
    let size = 0, cap = 1, total = 0;
    const costs = [];
    steps.push({ title: 'Appending to an array that doubles', body: '<p>The array has room for 1. Each append writes 1 item; when the array is full, first copy everything into a new array twice as big. Below each append, its cost.</p>', state: { size, cap, costs: [], copied: false } });
    for (let i = 1; i <= 16; i++) {
      let cost = 1, copied = false;
      if (size === cap) { cost += size; cap *= 2; copied = true; }
      size++; total += cost; costs.push(cost);
      const phi = 2 * size - cap;
      steps.push({ title: `Append ${i}: cost ${cost}`, body: `<p>${copied ? `Full, so copy ${size - 1} item${size > 2 ? 's' : ''} into room for ${cap}, then write: cost ${cost}.` : `Room left: cost 1.`} Total so far ${total}, which is ${(total / i).toFixed(2)} per append.</p><p>Potential Φ = 2 × size − capacity = ${phi}. Cost plus the change in Φ is ${copied ? `${cost} + (${phi} − ${2 * (size - 1) - cap / 2}) = 3` : `1 + 2 = 3`}${i === 1 ? '' : ''}.</p>`, state: { size, cap, costs: [...costs], copied } });
    }
    return {
      title: 'The doubling array', w: 560, h: 220, steps,
      render({ S }, st) {
        const d = D(), cw = 26;
        for (let k = 0; k < st.cap; k++) S.put(`c${k}`, 'rect', { x: 20 + (k % 16) * cw * 1.0 + 0, y: 30, width: cw - 4, height: 26, rx: 3, style: `fill:var(--s-${k < st.size ? (k === st.size - 1 ? 'cur' : st.copied ? 'front' : 'done') : 'idle'});fill-opacity:${k < st.size ? 0.8 : 0.25}` }, 'nodes');
        d.text(S, 'cap', 20, 20, `size ${st.size}, room for ${st.cap}`, { cls: 'v-axis' });
        st.costs.forEach((c, i) => S.put(`k${i}`, 'rect', { x: 20 + i * cw, y: 190 - c * 7, width: cw - 6, height: c * 7, style: `fill:var(--s-${c > 1 ? 'front' : 'done'})` }, 'nodes'));
        S.put('three', 'line', { x1: 16, y1: 190 - 21, x2: 20 + 16 * cw, y2: 190 - 21, style: 'stroke:var(--s-ans);stroke-dasharray:4 4' }, 'edges');
        d.text(S, 'threel', 20 + 16 * cw - 4, 190 - 26, '3 per append', { cls: 'v-axis', anchor: 'end' });
        d.text(S, 'costl', 20, 208, 'cost of each append', { cls: 'v-axis' });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ Misra and Gries

  Walk.define('misra-gries', () => {
    const stream = 'abacabadabacaba', k = 3, steps = [], c = {};
    let cancels = 0;
    steps.push({ title: 'Two counters for the stream abacabadabacaba', body: '<p>k = 3, so at most k − 1 = 2 counters. Any letter that is more than a third of the stream is sure to have one at the end.</p>', state: { i: -1, c: {} } });
    [...stream].forEach((x, i) => {
      let what;
      if (x in c) { c[x]++; what = `${x} has a counter: add 1.`; }
      else if (Object.keys(c).length < k - 1) { c[x] = 1; what = `${x} is new, and there's a free counter: start it at 1.`; }
      else { cancels++; for (const key of Object.keys(c)) { c[key]--; if (!c[key]) delete c[key]; } what = `${x} is new and both counters are taken. ${x} cancels against one of each: subtract 1 from every counter, and free any that reach 0.`; }
      steps.push({ title: `Item ${i + 1}: ${x}`, body: `<p>${what}</p>`, state: { i, c: { ...c } } });
    });
    steps[steps.length - 1].body += `<p>a appeared 8 times in 15; its counter says 5. There were ${cancels} cancelling steps, and each one threw away 3 items: the newcomer and one copy of each counted item. That can happen at most 15 / 3 = 5 times, so no count is short by more than 5.</p>`;
    return {
      title: 'Misra and Gries’s counters', w: 560, h: 200, steps,
      render({ S }, st) {
        const d = D();
        [...stream].forEach((x, i) => {
          const id = `s${i}`;
          S.put(id, 'g', { cls: `v-cell ${i === st.i ? 'st-cur' : i < st.i ? 'st-done' : ''}`, pos: [20 + i * 34, 30] }, 'nodes');
          S.put(`${id}:r`, 'rect', { parent: id, width: 28, height: 28, rx: 4 });
          S.put(`${id}:t`, 'text', { parent: id, x: 14, y: 19, 'text-anchor': 'middle', text: x, cls: 'mono' });
        });
        const keys = Object.keys(st.c);
        for (let j = 0; j < 2; j++) {
          const key = keys[j], id = `c${j}`;
          S.put(id, 'g', { cls: `v-node ${key ? 'st-front' : ''}`, pos: [60 + j * 180, 120] }, 'nodes');
          S.put(`${id}:r`, 'rect', { parent: id, width: 140, height: 40, rx: 6 });
          S.put(`${id}:t`, 'text', { parent: id, x: 70, y: 26, 'text-anchor': 'middle', text: key ? `${key}: ${st.c[key]}` : '(free)', cls: 'mono' });
        }
        d.text(S, 'l', 60, 105, 'the counters', { cls: 'v-axis' });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ Count–Min

  Walk.define('count-min', () => {
    const W = 8, HASH = [[3, 1], [5, 2], [7, 4]];
    const code = (s) => [...s].reduce((t, ch) => t + ch.charCodeAt(0), 0);
    const cols = (s) => HASH.map(([a, b]) => (a * code(s) + b) % 31 % W);
    const words = ['the', 'cat', 'the', 'sat', 'on', 'the', 'mat'];
    const rows = HASH.map(() => Array(W).fill(0)), steps = [];
    steps.push({ title: '3 rows of 8 counters', body: '<p>Each row has its own hash, which sends a word to one of its 8 columns. (These hashes are tiny, so the picture fits: row i uses (a<sub>i</sub> × the sum of the letter codes + b<sub>i</sub>) mod 31 mod 8.)</p>', state: { rows: rows.map((r) => [...r]), hit: null, word: '' } });
    words.forEach((w) => {
      const c = cols(w);
      c.forEach((j, i) => rows[i][j]++);
      steps.push({ title: `Add “${w}”`, body: `<p>Add 1 in row 1 column ${c[0] + 1}, row 2 column ${c[1] + 1}, row 3 column ${c[2] + 1}.</p>`, state: { rows: rows.map((r) => [...r]), hit: c, word: w } });
    });
    ['the', 'on', 'dog'].forEach((w) => {
      const c = cols(w), vals = c.map((j, i) => rows[i][j]), est = Math.min(...vals), truth = words.filter((x) => x === w).length;
      steps.push({ title: `How many “${w}”?`, body: `<p>Its counters say ${vals.join(', ')}. Every one is at least the truth, because other words can only add to them. Take the smallest: ${est}. The truth is ${truth}.${est > truth ? ' Every row had a collision this time, so the estimate is high.' : ''}</p>`, state: { rows: rows.map((r) => [...r]), hit: c, word: w, ask: true } });
    });
    return {
      title: 'The Count–Min sketch', w: 560, h: 200, steps,
      render({ S }, st) {
        const d = D();
        st.rows.forEach((row, i) => row.forEach((v, j) => {
          const id = `c${i}_${j}`, hit = st.hit && st.hit[i] === j;
          S.put(id, 'g', { cls: `v-cell ${hit ? (st.ask ? 'st-ans' : 'st-cur') : v ? 'st-done' : ''}`, pos: [80 + j * 52, 40 + i * 50] }, 'nodes');
          S.put(`${id}:r`, 'rect', { parent: id, width: 44, height: 38, rx: 4 });
          S.put(`${id}:t`, 'text', { parent: id, x: 22, y: 24, 'text-anchor': 'middle', text: v, cls: 'mono' });
        }));
        [0, 1, 2].forEach((i) => d.text(S, `r${i}`, 70, 64 + i * 50, `row ${i + 1}`, { cls: 'v-axis', anchor: 'end' }));
        d.text(S, 'w', 80, 24, st.word ? `“${st.word}”` : '', { cls: 'v-title' });
        return '';
      },
    };
  });
})();
