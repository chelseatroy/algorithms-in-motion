// Pictures for Union–Find.
(function () {
  const D = () => Walk.draw;

  // The opener: a 14 × 14 grid, squares opened one at a time in random order. After each one, ask: does water
  // poured on top reach the bottom yet? Answered the obvious way, by searching again from the top row each time,
  // and the reel counts the squares those searches visit. Amber: squares the water reaches.
  Walk.define('reel-percolate', () => {
    const K = 14, N = K * K;
    let seed = 3;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const order = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const open = new Uint8Array(N);
    let visited = 0;
    const frames = [{ open: [], wet: [], cur: -1, visited: 0, n: 0 }];
    for (let k = 0; k < N; k++) {
      const c = order[k];
      open[c] = 1;
      // A fresh search from every open square in the top row.
      const wet = new Uint8Array(N), stack = [];
      for (let x = 0; x < K; x++) if (open[x]) { wet[x] = 1; stack.push(x); }
      while (stack.length) {
        const u = stack.pop(); visited++;
        const r = Math.floor(u / K), q = u % K;
        for (const [rr, qq] of [[r - 1, q], [r + 1, q], [r, q - 1], [r, q + 1]]) {
          if (rr < 0 || rr >= K || qq < 0 || qq >= K) continue;
          const v = rr * K + qq;
          if (open[v] && !wet[v]) { wet[v] = 1; stack.push(v); }
        }
      }
      const through = [...Array(K).keys()].some((x) => wet[(K - 1) * K + x]);
      frames.push({ open: order.slice(0, k + 1), wet: [...wet.keys()].filter((i) => wet[i]), cur: c, visited, n: k + 1, through });
      if (through) break;
    }
    frames[frames.length - 1].end = true;
    return {
      reel: true, title: 'Opening squares until water gets through', w: 640, h: 352, maxw: 640, frames, ms: 170, hold: 5000,
      render({ S }, f) {
        const d = D(), C = 20, X0 = 30, Y0 = 34;
        const isOpen = new Set(f.open), isWet = new Set(f.wet);
        d.label(S, 'top', X0 + (K * C) / 2, 22, 'water poured in at the top', 'v-axis');
        for (let i = 0; i < N; i++) {
          const x = X0 + (i % K) * C, y = Y0 + Math.floor(i / K) * C;
          const cls = i === f.cur ? 'red' : isWet.has(i) ? (f.end ? 'green' : 'amber') : isOpen.has(i) ? 'blue' : '';
          const stroke = { red: '--s-cur', amber: '--s-front', green: '--s-ans', blue: '--s-done' }[cls];
          S.put(`g${i}`, 'rect', cls
            ? { x: x + 1, y: y + 1, width: C - 2, height: C - 2, rx: 2, cls: `v-fill-${cls}`, style: `stroke:var(${stroke});stroke-width:1.2` }
            : { x: x + 1, y: y + 1, width: C - 2, height: C - 2, rx: 2, cls: '', style: 'fill:var(--s-idle);stroke:none', opacity: 0.55 }, 'nodes');
        }
        d.label(S, 'bot', X0 + (K * C) / 2, Y0 + K * C + 20, f.end ? 'it reaches the bottom' : 'does it reach the bottom?', f.end ? 'v-txt-green' : 'v-axis');
        const TX = 350;
        d.label(S, 's1', TX, 70, `squares opened: ${f.n} of ${N}`, '', 'start');
        d.label(S, 's2', TX, 104, `questions asked: ${f.n}`, '', 'start');
        d.label(S, 's3', TX, 138, `squares the searches visited: ${f.visited.toLocaleString('en-US')}`, f.end ? 'v-txt-red' : '', 'start');
        d.label(S, 's4', TX, 190, 'gray: blocked', 'v-axis', 'start');
        d.label(S, 's5', TX, 212, 'blue: open, still dry', 'v-axis', 'start');
        d.label(S, 's6', TX, 234, f.end ? 'green: the water got through' : 'amber: the water reaches it', 'v-axis', 'start');
        d.label(S, 's7', TX, 256, 'red: just opened', 'v-axis', 'start');
      },
    };
  });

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
})();
