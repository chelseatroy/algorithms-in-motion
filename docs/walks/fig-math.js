// Pictures for The Math You'll Need: counting, logarithms, sums and averages.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ the opener: every way the published shuffle can go, on three cards
  Walk.define('reel-shuffle', () => {
    const ORD = ['123', '132', '213', '231', '312', '321'], tally = Object.fromEntries(ORD.map((o) => [o, 0])), frames = [{ tally: { ...tally }, n: 0 }];
    let n = 0;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) {
      const deck = ['1', '2', '3'];
      [a, b, c].forEach((r, i) => { [deck[i], deck[r]] = [deck[r], deck[i]]; });
      const o = deck.join('');
      tally[o]++; n++;
      frames.push({ tally: { ...tally }, n, picks: [a, b, c], o });
    }
    if (ORD.map((o) => tally[o]).join() !== '4,5,5,5,4,4') throw new Error('reel-shuffle');
    return {
      reel: true, title: 'All 27 ways the shuffle can go', w: 660, h: 270, maxw: 660, frames, ms: 420, hold: 6000,
      render({ S }, f) {
        const d = D(), X = 250, W = 62, Y = 215, U = 28;
        d.text(S, 't', 24, 50, `Run ${f.n} of 27`, { cls: 'v-title' });
        (f.picks || []).forEach((r, i) => d.text(S, `p${i}`, 24, 82 + 24 * i, `swap card ${i + 1} with place ${r + 1}`, { cls: 'v-cap' }));
        if (f.o) d.text(S, 'r', 24, 164, `ends as ${f.o.split('').join(' ')}`, { cls: 'v-cap v-txt-red' });
        ORD.forEach((o, i) => {
          for (let k = 0; k < f.tally[o]; k++) S.put(`b${o}${k}`, 'rect', { x: X + W * i, y: Y - U * (k + 1), width: W - 12, height: U - 3, rx: 3, style: `fill:var(${f.o === o && k === f.tally[o] - 1 ? '--s-cur' : '--s-done'})` }, 'nodes');
          d.text(S, `l${o}`, X + W * i + (W - 12) / 2, Y + 20, o.split('').join(' '), { cls: 'v-axis mono', anchor: 'middle' });
          d.text(S, `n${o}`, X + W * i + (W - 12) / 2, Y + 42, f.tally[o], { cls: 'v-title', anchor: 'middle' });
        });
      },
    };
  });

  // ------------------------------------------------------------ 3 × 2 × 1 orders
  Walk.define('fig-orders', () => ({
    figure: true, title: 'Every order of three cards', w: 640, h: 270, maxw: 640,
    render({ S }) {
      const d = D(), c = ['A', 'B', 'C'];
      let leaf = 0;
      c.forEach((x, i) => {
        const x1 = 120 + 200 * i;
        d.box(S, `1${x}`, x1 - 19, 40, 38, 34, x, 'st-done');
        S.put(`r${x}`, 'line', { x1: 320, y1: 12, x2: x1, y2: 40, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
        c.filter((y) => y !== x).forEach((y, j) => {
          const x2 = x1 - 45 + 90 * j, z = c.find((q) => q !== x && q !== y);
          S.put(`e${x}${y}`, 'line', { x1, y1: 74, x2, y2: 115, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
          S.put(`f${x}${y}`, 'line', { x1: x2, y1: 149, x2, y2: 180, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
          d.box(S, `2${x}${y}`, x2 - 19, 115, 38, 34, y, 'st-done');
          d.box(S, `3${x}${y}`, x2 - 19, 180, 38, 34, z, 'st-done');
          d.text(S, `l${x}${y}`, x2, 240, x + y + z, { cls: 'v-title', anchor: 'middle' });
          leaf++;
        });
      });
      if (leaf !== 6) throw new Error('fig-orders');
      d.text(S, 'n1', 4, 62, '3 choices', { cls: 'v-axis' });
      d.text(S, 'n2', 4, 137, '2 left', { cls: 'v-axis' });
      d.text(S, 'n3', 4, 202, '1 left', { cls: 'v-axis' });
    },
  }));

  // ------------------------------------------------------------ log₂ 64 = 6
  Walk.define('fig-halving', () => ({
    figure: true, title: 'Halving 64 until it reaches 1', w: 640, h: 210, maxw: 640,
    render({ S }) {
      const d = D();
      let n = 64, k = 0;
      while (n >= 1) {
        S.put(`b${k}`, 'rect', { x: 90, y: 14 + 27 * k, width: 7 * n, height: 20, rx: 3, style: `fill:var(${n === 1 ? '--s-ans' : '--s-done'})` }, 'nodes');
        d.text(S, `n${k}`, 80, 29 + 27 * k, n, { cls: 'v-title', anchor: 'end' });
        d.text(S, `k${k}`, 100 + 7 * n, 29 + 27 * k, k ? `${k} halving${k > 1 ? 's' : ''}` : '', { cls: 'v-axis' });
        n /= 2; k++;
      }
      if (k !== 7) throw new Error('fig-halving');
    },
  }));

  // ------------------------------------------------------------ how many bits each set of shuffles needs
  Walk.define('fig-bits', () => ({
    figure: true, title: 'Bits needed to say which shuffle', w: 660, h: 230, maxw: 660,
    render({ S }) {
      const d = D();
      let f = 0;
      for (let i = 2; i <= 52; i++) f += Math.log2(i);
      [['Every order of 52 cards', f, '--s-done'], ['Every 32-bit seed', 32, '--s-front'], ['Every millisecond in a day', Math.log2(86400000), '--s-front'], ['After matching the clocks', Math.log2(200000), '--s-cur']].forEach(([t, b, c], i) => {
        const y = 14 + 52 * i;
        d.text(S, `t${i}`, 20, y + 12, t, { cls: 'v-cap' });
        S.put(`b${i}`, 'rect', { x: 20, y: y + 18, width: b * 2.3, height: 18, rx: 3, style: `fill:var(${c})` }, 'nodes');
        d.text(S, `n${i}`, 28 + b * 2.3, y + 32, `${b.toFixed(1).replace('.0', '')} bits`, { cls: 'v-title' });
      });
    },
  }));

  // ------------------------------------------------------------ n + n/2 + n/4 + … never reaches 2n
  Walk.define('fig-halves', () => ({
    figure: true, title: 'Halving sums fill a strip twice as long, and never get past it', w: 640, h: 150, maxw: 640,
    render({ S }) {
      const d = D(), X = 40, L = 280;
      let x = X, w = L;
      ['n', 'n ÷ 2', 'n ÷ 4', 'n ÷ 8', '', '', ''].forEach((t, i) => {
        S.put(`b${i}`, 'rect', { x, y: 40, width: w - 2, height: 44, rx: 3, style: `fill:var(${i % 2 ? '--s-front-fill' : '--s-done-fill'});stroke:var(${i % 2 ? '--s-front' : '--s-done'});stroke-width:1.5` }, 'nodes');
        if (t) d.text(S, `t${i}`, x + w / 2 - 1, 67, w > 40 ? t : '', { cls: 'v-title', anchor: 'middle' });
        x += w; w /= 2;
      });
      S.put('end', 'line', { x1: X + 2 * L, y1: 26, x2: X + 2 * L, y2: 98, style: 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:5 4' }, 'edges');
      d.text(S, 'e', X + 2 * L, 118, '2 × n', { cls: 'v-title v-txt-red', anchor: 'middle' });
    },
  }));

  // ------------------------------------------------------------ cards that stay where they were: the average over all 24 orders
  Walk.define('fig-fixed', () => ({
    figure: true, title: 'All 24 orders of four cards', w: 660, h: 300, maxw: 660,
    render({ S }) {
      const d = D(), all = [];
      (function go(p, left) { if (!left.length) all.push(p); left.forEach((x) => go([...p, x], left.filter((y) => y !== x))); })([], [1, 2, 3, 4]);
      let stay = 0;
      all.forEach((p, k) => {
        const X = 24 + 106 * (k % 6), Y = 14 + 58 * Math.floor(k / 6);
        p.forEach((v, i) => { const on = v === i + 1; stay += on; d.box(S, `c${k}-${i}`, X + 23 * i, Y, 21, 30, v, on ? 'st-ans' : ''); });
      });
      if (stay !== 24) throw new Error('fig-fixed');
      d.text(S, 't', 24, 272, `${all.length} orders, ${stay} green cards: 1 per order, on average.`, { cls: 'v-title' });
    },
  }));
})();
