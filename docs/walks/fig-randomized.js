// Pictures for Randomized Algorithms.
(function () {
  const D = () => Walk.draw;

  // Quickselect's work as a shrinking series: n + (3/4)n + (9/16)n + ... laid end to end never passes 4n.
  Walk.define('fig-shrink', () => ({
    figure: true, title: 'Rounds that shrink by a quarter add up to less than 4n', w: 640, h: 266, maxw: 640,
    render({ S }) {
      const d = D();
      const X0 = 40, X1 = 600, U = (X1 - X0) / 4; // U pixels = n
      // Each round on its own row, then all of them laid end to end.
      let size = 1, x = X0, k = 0;
      const rows = [];
      while (size * U >= 2 && k < 14) { rows.push({ x, size, k }); x += size * U; size *= 0.75; k++; }
      rows.slice(0, 4).forEach((r, i) => {
        const y = 30 + i * 30;
        S.put(`r${i}`, 'rect', { x: X0, y, width: r.size * U, height: 20, rx: 4, cls: `v-region ${i % 2 ? 'blue' : 'amber'}` }, 'nodes');
        d.label(S, `rl${i}`, X0 + r.size * U + 8, y + 15, ['round 1: n', 'round 2: ¾ of that', 'round 3: ¾ of that again', 'and so on…'][i], '', 'start');
      });
      const Y = 186;
      rows.forEach((r, i) => S.put(`s${i}`, 'rect', { x: r.x, y: Y, width: Math.max(1, r.size * U - 1), height: 24, rx: 3, cls: `v-region ${i % 2 ? 'blue' : 'amber'}` }, 'nodes'));
      S.put('ruler', 'path', { d: `M${X0},${Y + 34} L${X1},${Y + 34}`, style: 'fill:none;stroke:var(--muted);stroke-width:1.5' }, 'edges');
      for (let t = 0; t <= 4; t++) {
        S.put(`t${t}`, 'line', { x1: X0 + t * U, y1: Y + 30, x2: X0 + t * U, y2: Y + 38, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
        d.label(S, `tl${t}`, X0 + t * U, Y + 56, t === 0 ? '0' : t === 1 ? 'n' : `${t}n`, t === 4 ? 'v-txt-green' : '');
      }
      S.put('end', 'line', { x1: X1, y1: Y - 10, x2: X1, y2: Y + 34, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
      d.label(S, 'all', X0, Y - 12, 'all the rounds, end to end:', '', 'start');
    },
  }));

  // The opening case as a race: the same middle-pivot quicksort on a shuffled list and on an organ pipe
  // (1..40, 40..1). Every frame gives both the same number of comparisons. Bars are values; a bar turns
  // green once it's in its final place.
  Walk.define('reel-organ', () => {
    const HALF = 40, N = 2 * HALF, B = 40;
    const organ = [...Array(HALF).keys()].map((i) => i + 1).concat([...Array(HALF).keys()].map((i) => HALF - i));
    let seed = 11;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const shuffled = organ.slice();
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    // Quicksort as in the chapter's Python: pivot = middle item, every other item compared once,
    // the range rewritten as [smaller, copies of the pivot, bigger]. One snapshot per B comparisons.
    const run = (input) => {
      const a = input.slice(), fixed = Array(N).fill(false), todo = [[0, N]], snaps = [];
      let comps = 0;
      const snap = () => snaps.push({ a: a.slice(), fixed: fixed.slice(), comps });
      snap();
      while (todo.length) {
        const [lo, hi] = todo.pop();
        if (hi - lo <= 1) { if (hi > lo) fixed[lo] = true; continue; }
        while (comps + (hi - lo - 1) > snaps.length * B) snap();
        const seg = a.slice(lo, hi), pv = seg[(hi - lo) >> 1];
        const less = seg.filter((x) => x < pv), same = seg.filter((x) => x === pv), more = seg.filter((x) => x > pv);
        comps += hi - lo - 1;
        a.splice(lo, hi - lo, ...less, ...same, ...more);
        for (let k = 0; k < same.length; k++) fixed[lo + less.length + k] = true;
        todo.push([lo, lo + less.length], [lo + less.length + same.length, hi]);
      }
      fixed.fill(true);
      snap();
      return snaps;
    };
    const L = run(shuffled), R = run(organ);
    const frames = Array.from({ length: Math.max(L.length, R.length) }, (_, k) => ({ l: L[Math.min(k, L.length - 1)], r: R[Math.min(k, R.length - 1)], ldone: k >= L.length - 1, rdone: k >= R.length - 1 }));
    return {
      reel: true, title: 'The same quicksort on two lists', w: 640, h: 250, maxw: 640, frames, ms: 170, hold: 4000,
      render({ S }, f) {
        const d = Walk.draw, BW = 3.3, BASE = 190, UH = 3.6;
        const panel = (key, x0, st, done, name) => {
          st.a.forEach((v, i) => S.put(`${key}${i}`, 'rect', { x: x0 + i * BW, y: BASE - v * UH, width: BW - 0.8, height: v * UH, cls: st.fixed[i] ? 'v-fill-green' : 'v-fill-blue', style: `stroke:var(${st.fixed[i] ? '--s-ans' : '--s-done'});stroke-width:0.6`, fadeIn: false }, 'nodes'));
          d.label(S, `${key}n`, x0 + (N * BW) / 2, 18, name, '');
          d.label(S, `${key}c`, x0 + (N * BW) / 2, BASE + 26, `${st.comps.toLocaleString('en-US')} comparisons${done ? ': sorted' : ''}`, done ? 'v-txt-green' : '');
        };
        panel('l', 26, f.l, f.ldone, 'shuffled');
        panel('r', 350, f.r, f.rdone, 'organ pipe: 1, 2, …, 40, 40, …, 2, 1');
      },
    };
  });
})();
