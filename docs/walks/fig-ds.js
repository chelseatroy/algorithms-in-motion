// Pictures for Data Structures for Speed.
(function () {
  const D = () => Walk.draw;
  const javaHash = (s) => { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) >>> 0; return h; };

  // Two hash tables of 16 buckets, 64 keys each, drawn to the same scale: one block per key, stacked in its
  // bucket. Left: ordinary keys. Right: 64 keys glued from "Aa" and "BB". Small multiples, after Tufte.
  Walk.define('fig-towers', () => ({
    figure: true, title: 'Chains in two hash tables: ordinary keys, and a flood', w: 640, h: 470, maxw: 640,
    render({ S }) {
      const d = D();
      const M = 16, BW = 13, GAP = 3, BH = 5, VG = 1, BASE = 420;
      let seed = 7;
      const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
      const letters = 'abcdefghijklmnopqrstuvwxyz';
      const ordinary = Array.from({ length: 64 }, () => Array.from({ length: 6 }, () => letters[Math.floor(rnd() * 26)]).join(''));
      const flood = Array.from({ length: 64 }, (_, k) => Array.from({ length: 6 }, (_, b) => ((k >> (5 - b)) & 1 ? 'BB' : 'Aa')).join(''));
      const panel = (name, keys, x0, cls, title) => {
        const counts = Array(M).fill(0);
        for (const k of keys) {
          const b = javaHash(k) % M;
          S.put(`${name}${k}`, 'rect', { x: x0 + b * (BW + GAP), y: BASE - (counts[b] + 1) * (BH + VG), width: BW, height: BH, rx: 1, cls: `v-fill-${cls}`, style: `stroke:var(${cls === 'red' ? '--s-cur' : '--s-done'});stroke-width:1` }, 'nodes');
          counts[b]++;
        }
        S.put(`${name}base`, 'line', { x1: x0 - 4, y1: BASE + 1, x2: x0 + M * (BW + GAP), y2: BASE + 1, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
        d.label(S, `${name}t`, x0 + (M * (BW + GAP)) / 2, BASE + 26, title, '');
        d.label(S, `${name}0`, x0 + BW / 2, BASE + 46, '0', 'v-axis');
        d.label(S, `${name}15`, x0 + 15 * (BW + GAP) + BW / 2, BASE + 46, '15', 'v-axis');
        return counts;
      };
      const left = panel('o', ordinary, 40, 'blue', '64 ordinary keys');
      const right = panel('f', flood, 360, 'red', '64 keys made of Aa and BB');
      // The average chain, n ÷ m = 4, on both panels.
      const avgY = BASE - 4 * (BH + VG);
      for (const [k, x0] of [['oa', 40], ['fa', 360]]) S.put(k, 'line', { x1: x0 - 4, y1: avgY, x2: x0 + M * (BW + GAP), y2: avgY, style: 'stroke:var(--s-ans);stroke-width:1.5;stroke-dasharray:5 4' }, 'labels');
      d.label(S, 'avg', 40 + M * (BW + GAP) / 2, avgY - 34, 'average chain: n ÷ m = 64 ÷ 16 = 4', 'v-txt-green');
      d.label(S, 'avg2', 40 + M * (BW + GAP) / 2, avgY - 16, `longest here: ${Math.max(...left)}`, '');
      const fb = right.findIndex((c) => c);
      d.label(S, 'tower', 360 + fb * (BW + GAP) + BW + 8, BASE - 60 * (BH + VG), 'every key in one chain', 'v-txt-red', 'start');
      d.label(S, 'tower2', 360 + fb * (BW + GAP) + BW + 8, BASE - 60 * (BH + VG) + 18, `(bucket ${fb}, 64 long)`, '', 'start');
      d.label(S, 'one', 40, 30, 'one block = one key', 'v-axis', 'start');
    },
  }));

  // Where a heap keeps its tree: slot i's children are 2i + 1 and 2i + 2, its parent is (i − 1) // 2.
  Walk.define('fig-heap-index', () => ({
    figure: true, title: 'A heap’s tree, stored in a list', w: 640, h: 330, maxw: 640,
    render({ S }) {
      const d = D();
      const n = 10, I = 1;
      const xy = (i) => { const dd = Math.floor(Math.log2(i + 1)), f = 2 ** dd - 1; return { x: 150 + ((i - f + 0.5) / 2 ** dd) * 460, y: 34 + dd * 52 }; };
      const cls = (i) => (i === I ? 'st-cur' : i === 2 * I + 1 || i === 2 * I + 2 ? 'st-front' : i === (I - 1) >> 1 ? 'st-done' : '');
      const nodes = {}, edges = [], node = {};
      for (let i = 0; i < n; i++) { nodes[i] = { ...xy(i), label: String(i) }; node[i] = cls(i); if (i) edges.push({ u: (i - 1) >> 1, v: i }); }
      d.graph(S, { nodes, edges, r: 15 }, { node }, 'fh');
      ['level 0: 1 slot', 'level 1: 2 slots', 'level 2: 4 slots', 'level 3: 8 slots'].forEach((t, k) => d.label(S, `lv${k}`, 16, 38 + k * 52, t, 'v-axis', 'start'));
      const X = 70, Y = 250, CW = 50;
      d.row(S, Array.from({ length: n }, (_, i) => ({ id: i, v: String(i), cls: cls(i) })), { x: X, y: Y, w: CW - 6, h: 34, prefix: 'fa', gap: 6 });
      const cx = (i) => X + i * CW + (CW - 6) / 2;
      for (const c of [2 * I + 1, 2 * I + 2]) S.put(`arc${c}`, 'path', { cls: 'v-arrow', d: `M${cx(I)},${Y + 36} Q${(cx(I) + cx(c)) / 2},${Y + 36 + 22 + (c - I) * 6} ${cx(c)},${Y + 38}`, style: 'fill:none;stroke:var(--s-front);stroke-width:2' }, 'edges');
      S.put('arcp', 'path', { cls: 'v-arrow', d: `M${cx(I)},${Y - 2} Q${(cx(I) + cx(0)) / 2},${Y - 26} ${cx(0)},${Y - 4}`, style: 'fill:none;stroke:var(--s-done);stroke-width:2' }, 'edges');
      d.label(S, 'kids', cx(4) + 40, Y + 72, 'children of i = 1: 2 × 1 + 1 = 3, and 2 × 1 + 2 = 4', 'v-txt-amber', 'start');
      d.label(S, 'par', cx(1) + 30, Y - 14, 'parent of i = 1: (1 − 1) // 2 = 0', 'v-txt-blue', 'start');
      d.label(S, 'lst', 16, Y + 22, 'list', 'v-axis', 'start');
    },
  }));

  // Union by rank: a tree of rank r is made by joining two trees of rank r − 1, so it has at least 2^r items.
  Walk.define('fig-rank', () => ({
    figure: true, title: 'Why rank bounds height', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const d = D();
      // The smallest tree of each rank: rank r = a rank r − 1 tree with another hung under its root.
      const build = (r) => (r === 0 ? { kids: [] } : (() => { const t = build(r - 1); t.kids = [...t.kids, build(r - 1)]; return t; })());
      const X = [60, 190, 300, 450], Wd = [0, 0, 80, 170];
      for (let r = 0; r <= 3; r++) {
        const t = build(r);
        // Lay out by leaves.
        let slot = 0; const pts = [], lines = [];
        const leaves = (u) => (u.kids.length ? u.kids.reduce((s, k) => s + leaves(k), 0) : 1);
        const total = leaves(t), step = total > 1 ? Wd[r] / (total - 1) : 0;
        const place = (u, depth) => {
          if (!u.kids.length) { u.x = X[r] + slot++ * step; } else { u.kids.forEach((k) => place(k, depth + 1)); u.x = (u.kids[0].x + u.kids[u.kids.length - 1].x) / 2; }
          u.y = 40 + depth * 44; pts.push(u);
        };
        place(t, 0);
        pts.forEach((u) => u.kids.forEach((k) => lines.push([u, k])));
        lines.forEach(([u, k], j) => S.put(`rl${r}:${j}`, 'line', { x1: u.x, y1: u.y, x2: k.x, y2: k.y, style: 'stroke:var(--s-done);stroke-width:2' }, 'edges'));
        pts.forEach((u, j) => S.put(`rn${r}:${j}`, 'circle', { cx: u.x, cy: u.y, r: 8, cls: 'v-fill-blue', style: 'stroke:var(--s-done);stroke-width:2' }, 'nodes'));
        d.label(S, `rt${r}`, X[r] + Wd[r] / 2, 222, `rank ${r}: ${2 ** r} item${r ? 's' : ''}`, '');
      }
    },
  }));

  // 100 hash functions picked at random from one family: h(s) = (polynomial in a random base r, mod a prime) mod 8.
  // A square lights up when that function sends "Aa" and "BB" to the same bucket. About 1 in 8 do.
  Walk.define('fig-random-hash', () => ({
    figure: true, title: 'Aa and BB under 100 random hash functions', w: 640, h: 300, maxw: 640,
    render({ S }) {
      const d = D();
      const P = 2147483647n, M = 8n;
      let seed = 2; // mulberry32: a small seeded generator, so the picture is the same on every visit
      const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
      const h = (s, r) => { let x = 0n; for (const c of s) x = (x * r + BigInt(c.charCodeAt(0))) % P; return x % M; };
      let hits = 0;
      const SZ = 22, G = 4, X0 = 40, Y0 = 40;
      for (let k = 0; k < 100; k++) {
        const r = BigInt(1 + (rnd() % 2147483646));
        const same = h('Aa', r) === h('BB', r);
        if (same) hits++;
        S.put(`q${k}`, 'rect', { x: X0 + (k % 10) * (SZ + G), y: Y0 + Math.floor(k / 10) * (SZ + G), width: SZ, height: SZ, rx: 3, cls: same ? 'v-fill-red' : 'v-fill-blue', style: `stroke:var(${same ? '--s-cur' : '--s-done'});stroke-width:1.5` }, 'nodes');
      }
      const tx = X0 + 10 * (SZ + G) + 30;
      d.label(S, 'h1', tx, 60, 'Each square: one hash function,', '', 'start');
      d.label(S, 'h2', tx, 82, 'with its base r picked at random.', '', 'start');
      d.label(S, 'h3', tx, 126, `red: "Aa" and "BB" share a bucket`, 'v-txt-red', 'start');
      d.label(S, 'h4', tx, 148, `(${hits} of 100 functions)`, 'v-txt-red', 'start');
      d.label(S, 'h5', tx, 192, `blue: they don't (${100 - hits} of 100)`, 'v-txt-blue', 'start');
      d.label(S, 'h6', tx, 236, 'With 8 buckets, the promise is', '', 'start');
      d.label(S, 'h7', tx, 258, 'about 1 in 8: 12 or 13 of 100.', '', 'start');
    },
  }));

  // The opening case: 16 ordinary words and 16 keys glued from "Aa" and "BB", poured into two hash tables
  // of 8 buckets at the same pace. Each new key (red) is compared with every key already in its bucket
  // (amber), to rule out a duplicate.
  Walk.define('reel-flood', () => {
    const M = 8;
    const ordinary = 'plum,kiwi,fig,lime,pear,date,yam,leek,okra,kale,corn,bean,taro,sage,mint,dill'.split(',');
    const flood = Array.from({ length: 16 }, (_, k) => Array.from({ length: 4 }, (_, b) => ((k >> (3 - b)) & 1 ? 'BB' : 'Aa')).join(''));
    const fill = (keys) => {
      const buckets = Array.from({ length: M }, () => []), out = [{ buckets: buckets.map((c) => [...c]), comps: 0 }];
      let comps = 0;
      for (const k of keys) {
        const b = javaHash(k) % M, checked = [...buckets[b]];
        comps += checked.length;
        buckets[b].push(k);
        out.push({ buckets: buckets.map((c) => [...c]), comps, cur: k, checked, line: `+ "${k}" → bucket ${b}` });
      }
      out.push({ ...out[out.length - 1], cur: null, checked: [], line: '' });
      return out;
    };
    const L = fill(ordinary), R = fill(flood);
    const frames = L.map((l, k) => ({ l, r: R[k], end: k === L.length - 1 }));
    return {
      reel: true, title: 'Two hash tables filling up', w: 640, h: 300, maxw: 640, frames, ms: 520, hold: 4500,
      render({ S }, f) {
        const d = D(), CW = 30, CG = 6, BH = 10, VG = 2, BASE = 250;
        const panel = (key, x0, st, name) => {
          d.label(S, `${key}n`, x0 + (M * (CW + CG)) / 2, 18, name, '');
          d.label(S, `${key}k`, x0 + (M * (CW + CG)) / 2, 40, st.line || ' ', 'v-axis mono');
          st.buckets.forEach((chain, b) => chain.forEach((k, i) => {
            const cls = k === st.cur ? 'red' : st.checked && st.checked.includes(k) ? 'amber' : 'blue';
            const stroke = { red: '--s-cur', amber: '--s-front', blue: '--s-done' }[cls];
            S.put(`${key}:${k}`, 'rect', { x: x0 + b * (CW + CG), y: BASE - (i + 1) * (BH + VG), width: CW, height: BH, rx: 2, cls: `v-fill-${cls}`, style: `stroke:var(${stroke});stroke-width:1.2` }, 'nodes');
          }));
          S.put(`${key}base`, 'line', { x1: x0 - 4, y1: BASE + 1, x2: x0 + M * (CW + CG) - CG + 4, y2: BASE + 1, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
          d.label(S, `${key}c`, x0 + (M * (CW + CG)) / 2, BASE + 28, `${st.comps} comparison${st.comps === 1 ? '' : 's'}`, f.end ? (key === 'r' ? 'v-txt-red' : 'v-txt-green') : '');
        };
        panel('l', 24, f.l, '16 ordinary words');
        panel('r', 340, f.r, '16 keys made of Aa and BB');
      },
    };
  });

  // Open addressing at load factor α = 2/3: the first check always happens; a second with chance α, a third
  // with chance α², and so on. Laid end to end the checks add up to 1 ÷ (1 − α) = 3.
  Walk.define('fig-probes', () => ({
    figure: true, title: 'Expected checks at 2/3 full', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const d = D();
      const A = 2 / 3, X0 = 40, X1 = 600, U = (X1 - X0) / 3; // U pixels = one check
      const names = ['1st check: always', '2nd: chance α = 2/3', '3rd: chance α² = 4/9', '4th: chance α³ = 8/27'];
      let x = X0, k = 0, p = 1;
      const pieces = [];
      while (p * U >= 1.5 && k < 30) { pieces.push({ x, p, k }); x += p * U; p *= A; k++; }
      pieces.slice(0, 4).forEach((r, i) => {
        const y = 24 + i * 30;
        S.put(`r${i}`, 'rect', { x: X0, y, width: r.p * U, height: 20, rx: 4, cls: `v-region ${i % 2 ? 'blue' : 'amber'}` }, 'nodes');
        d.label(S, `rl${i}`, X0 + r.p * U + 8, y + 15, names[i], '', 'start');
      });
      const Y = 170;
      pieces.forEach((r, i) => S.put(`s${i}`, 'rect', { x: r.x, y: Y, width: Math.max(1, r.p * U - 1), height: 24, rx: 3, cls: `v-region ${i % 2 ? 'blue' : 'amber'}` }, 'nodes'));
      S.put('ruler', 'path', { d: `M${X0},${Y + 34} L${X1},${Y + 34}`, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }, 'edges');
      for (let t = 0; t <= 3; t++) {
        S.put(`t${t}`, 'line', { x1: X0 + t * U, y1: Y + 30, x2: X0 + t * U, y2: Y + 38, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
        d.label(S, `tl${t}`, X0 + t * U, Y + 56, t === 3 ? '3 checks' : String(t), t === 3 ? 'v-txt-green' : '');
      }
      S.put('end', 'line', { x1: X1, y1: Y - 10, x2: X1, y2: Y + 34, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
      d.label(S, 'all', X0, Y - 12, 'all the checks, end to end:', '', 'start');
    },
  }));
})();
