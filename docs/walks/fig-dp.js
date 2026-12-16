// Figures that explain the Dynamic Programming chapter's formulas in pictures.
(function () {
  const cell = (S, key, x, y, w, h, text, cls = '') => {
    S.put(`${key}`, 'g', { cls: `v-cell ${cls}`, pos: [x, y] }, 'nodes');
    S.put(`${key}:r`, 'rect', { parent: key, width: w, height: h, rx: 6 });
    S.put(`${key}:t`, 'text', { parent: key, x: w / 2, y: h / 2 + 5, 'text-anchor': 'middle', text, cls: 'mono' });
  };
  const arrow = (S, key, x1, y1, x2, y2, cls) => S.put(key, 'line', { cls: `v-arrow ${cls}`, x1, y1, x2, y2 }, 'edges');
  const label = (S, key, x, y, text, cls, anchor = 'middle') => S.put(key, 'text', { cls: `v-title halo ${cls}`, x, y, 'text-anchor': anchor, text }, 'labels');

  // Edit distance: where a cell's value comes from.
  Walk.define('fig-ed-rec', () => ({
    figure: true, title: 'The three neighbours of an edit-distance cell', w: 620, h: 300, maxw: 620,
    render({ S }) {
      const cw = 150, ch = 56;
      cell(S, 'diag', 40, 30, cw, ch, 'D[i−1][j−1]', 'st-done');
      cell(S, 'up', 380, 30, cw, ch, 'D[i−1][j]', 'st-done');
      cell(S, 'left', 40, 214, cw, ch, 'D[i][j−1]', 'st-done');
      cell(S, 'me', 380, 214, cw, ch, 'D[i][j]', 'st-cur');
      arrow(S, 'a1', 455, 90, 455, 208, 'amber');
      label(S, 'l1', 466, 142, 'delete A’s', 'v-txt-amber', 'start');
      label(S, 'l1b', 466, 162, 'last letter: +1', 'v-txt-amber', 'start');
      arrow(S, 'a2', 194, 242, 374, 242, 'amber');
      label(S, 'l2', 284, 266, 'insert B’s last letter: +1', 'v-txt-amber');
      arrow(S, 'a3', 194, 90, 376, 210, 'amber');
      label(S, 'l3', 40, 156, 'pair the last letters up:', 'v-txt-amber', 'start');
      label(S, 'l4', 40, 176, '+0 if they match, +1 if not', 'v-txt-amber', 'start');
    },
  }));

  // Knapsack: the two choices for one cell, with real numbers from the walkthrough.
  Walk.define('fig-ks-rec', () => ({
    figure: true, title: 'The two choices for a knapsack cell', w: 640, h: 270, maxw: 640,
    render({ S }) {
      const prev = [0, 0, 1, 4, 4, 5, 5, 5];
      const cw = 50, x0 = 150, yA = 80, yB = 190;
      label(S, 'ra', 140, yA + 26, 'lantern, stove', '', 'end');
      label(S, 'rb', 140, yB + 26, '+ tent (4 kg, $5)', '', 'end');
      prev.forEach((v, c) => {
        cell(S, `p${c}`, x0 + c * cw, yA, cw - 4, 40, v, c === 7 || c === 3 ? 'st-front' : 'st-done');
        S.put(`cl${c}`, 'text', { cls: 'v-axis mono', x: x0 + c * cw + 23, y: yA - 10, 'text-anchor': 'middle', text: c }, 'labels');
      });
      cell(S, 'me', x0 + 7 * cw, yB, cw - 4, 40, 9, 'st-cur');
      S.put('cap', 'text', { cls: 'v-cap', x: x0 + 3.5 * cw + 23, y: 22, 'text-anchor': 'middle', text: 'capacity (kg)' }, 'labels');
      // the gap the tent takes up
      S.put('brace', 'path', { cls: 'v-arrow green', d: `M${x0 + 3 * cw + 23},${yA + 52} L${x0 + 7 * cw + 23},${yA + 52}`, style: 'marker-end:none' }, 'edges');
      label(S, 'bl', x0 + 5 * cw + 23, yA + 70, '4 kg: room for the tent', 'v-txt-green');
      arrow(S, 'skip', x0 + 7 * cw + 23, yA + 44, x0 + 7 * cw + 23, yB - 4, 'blue');
      label(S, 'sl', x0 + 7 * cw + 32, yB - 40, 'skip it: 5', 'v-txt-blue', 'start');
      arrow(S, 'take', x0 + 3 * cw + 30, yA + 80, x0 + 7 * cw - 2, yB + 14, 'green');
      label(S, 'tl', x0 + 4.4 * cw, yB + 30, 'take it: 4 + $5 = 9', 'v-txt-green');
    },
  }));

  // Pseudo-polynomial: the number of digits barely grows while the table explodes.
  Walk.define('fig-pseudo', () => ({
    figure: true, title: 'Input size versus table size', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const rows = [[7, 3, 8], [63, 6, 64], [4095, 12, 4096], [16777215, 24, 16777216]];
      S.put('h1', 'text', { cls: 'v-cap', x: 20, y: 24, text: 'capacity W' }, 'labels');
      S.put('h2', 'text', { cls: 'v-cap', x: 130, y: 24, text: 'bits to write W down' }, 'labels');
      S.put('h3', 'text', { cls: 'v-cap', x: 360, y: 24, text: 'columns in the DP table' }, 'labels');
      rows.forEach(([w, bits, cols], k) => {
        const y = 48 + k * 50;
        S.put(`w${k}`, 'text', { cls: 'v-title mono', x: 20, y: y + 18, text: w.toLocaleString() }, 'labels');
        for (let b = 0; b < bits; b++) S.put(`b${k}:${b}`, 'rect', { x: 130 + b * 9, y: y + 4, width: 7, height: 18, rx: 2, class: 'v-fill-blue', style: 'stroke:var(--s-done);stroke-width:1' }, 'nodes');
        const len = Math.min(cols * 1.4, 250);
        S.put(`c${k}`, 'rect', { x: 360, y: y + 4, width: len, height: 18, rx: 3, class: 'v-fill-amber', style: 'stroke:var(--s-front);stroke-width:1.5' }, 'nodes');
        S.put(`cl${k}`, 'text', { cls: 'v-title mono', x: len >= 250 ? 600 : 368 + len, y: y + 18, 'text-anchor': len >= 250 ? 'end' : 'start', text: cols.toLocaleString() + (len >= 250 ? ' →' : '') }, 'labels');
      });
    },
  }));

  // The opener: Hunt and McIlroy's two files, compared position by position, then with the kept lines joined up.
  Walk.define('reel-diff', () => {
    const A = [...'abcdefg'], B = [...'wabxyze'], keep = [[0, 1], [1, 2], [4, 6]];
    keep.forEach(([i, j]) => { if (A[i] !== B[j]) throw new Error('reel-diff: kept lines must match'); });
    const frames = [{ k: -1 }, ...A.map((_, k) => ({ k })), { k: 7, end: true }];
    const W = 120, H = 30, XA = 60, XB = 270, y = (i) => 40 + 35 * i;
    return {
      reel: true, title: 'Two versions of a file', w: 660, h: 300, maxw: 660, frames, ms: 800, hold: 6000,
      render({ S }, f) {
        const d = Walk.draw;
        d.text(S, 'ha', XA + W / 2, 24, 'old version', { cls: 'v-axis', anchor: 'middle' });
        d.text(S, 'hb', XB + W / 2, 24, 'new version', { cls: 'v-axis', anchor: 'middle' });
        const cls = (side, i) => f.end ? (keep.some((p) => p[side] === i) ? 'st-ans' : 'st-bad') : i <= f.k ? 'st-cur' : '';
        A.forEach((c, i) => cell(S, `a${i}`, XA, y(i), W, H, c, cls(0, i)));
        B.forEach((c, i) => cell(S, `b${i}`, XB, y(i), W, H, c, cls(1, i)));
        if (f.end) keep.forEach(([i, j], n) => S.put(`k${n}`, 'line', { x1: XA + W, y1: y(i) + H / 2, x2: XB, y2: y(j) + H / 2, style: 'stroke:var(--s-ans);stroke-width:3' }, 'edges'));
        else if (f.k >= 0) S.put('cmp', 'line', { x1: XA + W, y1: y(f.k) + H / 2, x2: XB, y2: y(f.k) + H / 2, style: 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:4 4' }, 'edges');
        const msg = f.end ? ['Really, 3 lines stayed:', 'a, b and e.', '4 were removed, 4 added.'] : f.k < 0 ? ['Seven lines each.'] : [`Line ${f.k + 1}: ${A[f.k]} and ${B[f.k]}. Different.`, `${f.k + 1} of 7 look changed.`];
        msg.forEach((m, i) => d.text(S, `m${i}`, 425, 90 + 26 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
      },
    };
  });
})();
