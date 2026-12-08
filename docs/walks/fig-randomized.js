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
})();
