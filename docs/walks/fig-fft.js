// Pictures and walkthroughs for The Fast Fourier Transform. Complex numbers are [re, im] pairs.
(function () {
  const D = () => Walk.draw;
  const TAU = 2 * Math.PI;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const turn = (k, n) => [Math.cos(TAU * k / n), Math.sin(TAU * k / n)]; // the point k/n of a turn round the circle
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = (k) => String(k).split('').map((c) => SUP[+c]).join('');
  const w = (k) => (k === 0 ? '1' : k === 1 ? 'ω' : `ω${sup(k)}`);
  const r1 = (x) => { const v = Math.round(x * 10) / 10; return Object.is(v, -0) ? 0 : v; };
  const num = (x) => String(r1(x)).replace('-', '−');
  // "3", "2i", "−1.4+2.1i"
  function fmt(z) {
    const re = r1(z[0]), im = r1(z[1]);
    if (im === 0) return num(re);
    const ims = (Math.abs(im) === 1 ? '' : num(Math.abs(im))) + 'i';
    if (re === 0) return (im < 0 ? '−' : '') + ims;
    return `${num(re)}${im < 0 ? '−' : '+'}${ims}`;
  }
  // The direct transform: p(ω^k) for every k, n × n multiplications.
  const direct = (a) => a.map((_, k) => a.reduce((s, x, j) => add(s, mul(x, turn(j * k, a.length))), [0, 0])); // a: [re, im] pairs

  // ------------------------------------------------------------ the opener: a recording made of waves

  const WAVES = [{ f: 2, amp: 1, c: 'var(--s-done)' }, { f: 5, amp: 0.6, c: 'var(--s-front)' }, { f: 11, amp: 0.35, c: 'var(--s-cur)' }];
  const signal = (t, which) => which.reduce((s, i) => s + WAVES[i].amp * Math.cos(TAU * WAVES[i].f * t), 0);

  Walk.define('reel-waves', () => {
    const N = 64;
    const samples = Array.from({ length: N }, (_, t) => [signal(t / N, [0, 1, 2]), 0]);
    const amount = direct(samples).map((z) => 2 * Math.hypot(...z) / N); // how much of each wave, from the recording alone
    const X0 = 30, X1 = 430, rows = [62, 122, 182], SUMY = 278;
    const path = (y0, scale, which) => {
      let d = '';
      for (let i = 0; i <= 400; i++) d += `${i ? 'L' : 'M'}${(X0 + (X1 - X0) * i / 400).toFixed(1)},${(y0 - scale * signal(i / 400, which)).toFixed(1)}`;
      return d;
    };
    const frames = [
      { show: 1, msg: ['A slow wave:', '2 rises and falls.'] },
      { show: 2, msg: ['A faster, smaller one:', '5 rises and falls.'] },
      { show: 3, msg: ['A fast, small one:', '11 rises and falls.'] },
      { show: 3, sum: true, msg: ['Add them up, point by point,', 'and you get the recording.'] },
      { show: 3, sum: true, bars: true, msg: ['A Fourier transform runs it', 'backwards: from the recording', 'alone, how much of each wave.'] },
    ];
    return {
      reel: true, title: 'A recording made of waves', w: 720, h: 360, maxw: 720, frames, ms: 1700, hold: 6000,
      render({ S }, f) {
        const d = D();
        WAVES.forEach((wv, i) => {
          if (i < f.show) S.put(`w${i}`, 'path', { d: path(rows[i], 22, [i]), style: `fill:none;stroke:${wv.c};stroke-width:2.5` }, 'edges');
          if (i < f.show) d.text(S, `wl${i}`, X0, rows[i] - 28, `${wv.f} rises and falls, size ${wv.amp}`, { cls: 'v-axis' });
        });
        if (f.sum) {
          S.put('sum', 'path', { d: path(SUMY, 30, [0, 1, 2]), style: 'fill:none;stroke:var(--ink);stroke-width:3' }, 'edges');
          d.text(S, 'suml', X0, SUMY - 62, 'the recording: all three added', { cls: 'v-axis' });
        }
        const BX = 470, BW = 13, BY = 300, BH = 110;
        if (f.bars) {
          d.text(S, 'bt', BX, 128, 'how much of each, found', { cls: 'v-axis' });
          d.text(S, 'bt2', BX, 146, 'from the recording alone', { cls: 'v-axis' });
          for (let k = 0; k <= 15; k++) {
            const hit = WAVES.find((wv) => wv.f === k), h = Math.max(1.5, BH * amount[k]);
            S.put(`bar${k}`, 'rect', { x: BX + k * BW, y: BY - h, width: BW - 3, height: h, style: `fill:${hit ? hit.c : 'var(--s-idle)'}` }, 'nodes');
            if (hit) d.text(S, `bv${k}`, BX + k * BW + (BW - 3) / 2, BY - h - 6, String(Math.round(amount[k] * 100) / 100), { cls: 'v-axis', anchor: 'middle' });
          }
          [0, 5, 10, 15].forEach((k) => d.text(S, `bx${k}`, BX + k * BW + 5, BY + 16, k, { cls: 'v-axis', anchor: 'middle' }));
          d.text(S, 'bxl', BX + 8 * BW, BY + 36, 'rises and falls', { cls: 'v-axis', anchor: 'middle' });
        }
        if (!f.bars) f.msg.forEach((m, i) => d.text(S, `msg${i}`, BX, 90 + 24 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
        else f.msg.forEach((m, i) => d.text(S, `msg${i}`, BX, 34 + 22 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // ------------------------------------------------------------ the direct way: an n × n table

  Walk.define('fig-grid', () => {
    const n = 8, C = 50, R = 32, X0 = 90, Y0 = 50;
    return {
      figure: true, title: 'The direct way: one multiplication per square', w: 640, h: 340, maxw: 640,
      render({ S }) {
        const d = D();
        d.grid(S, {
          x: X0, y: Y0, w: C, h: R, rows: n, cols: n,
          val: (k, j) => ((j * k) % n === 0 ? `a${'₀₁₂₃₄₅₆₇'[j]}` : `a${'₀₁₂₃₄₅₆₇'[j]}${w((j * k) % n)}`),
          cls: (k) => (k === 3 ? 'st-front' : ''),
          rowLabels: Array.from({ length: n }, (_, k) => `p(${w(k)})`),
        });
        const tx = X0 + n * C + 18;
        d.text(S, 't1', tx, Y0 + 40, '8 points', { cls: 'v-title' });
        d.text(S, 't2', tx, Y0 + 62, '× 8 coefficients', { cls: 'v-cap' });
        d.text(S, 't3', tx, Y0 + 84, '= 64 squares', { cls: 'v-cap' });
        d.text(S, 't4', tx, Y0 + 140, 'Row 3 (yellow)', { cls: 'v-cap' });
        d.text(S, 't5', tx, Y0 + 162, 'adds up to p(ω³).', { cls: 'v-cap' });
        d.text(S, 't6', tx, Y0 + 210, 'Only 8 different', { cls: 'v-cap' });
        d.text(S, 't7', tx, Y0 + 232, 'powers of ω appear.', { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ points on the circle

  function circle(S, key, cx, cy, r, n, cls = () => '', lab = (k) => w(k), axes = true) {
    if (axes) {
      S.put(`${key}ax`, 'line', { x1: cx - r - 24, y1: cy, x2: cx + r + 24, y2: cy, style: 'stroke:var(--s-idle);stroke-width:1' }, 'bg');
      S.put(`${key}ay`, 'line', { x1: cx, y1: cy - r - 24, x2: cx, y2: cy + r + 24, style: 'stroke:var(--s-idle);stroke-width:1' }, 'bg');
    }
    S.put(`${key}c`, 'circle', { cx, cy, r, style: 'fill:none;stroke:var(--s-idle);stroke-width:1.5' }, 'bg');
    for (let k = 0; k < n; k++) {
      const [x, y] = turn(k, n), px = cx + r * x, py = cy - r * y;
      S.put(`${key}p${k}`, 'g', { cls: `v-node ${cls(k)}`, pos: [px, py] }, 'nodes');
      S.put(`${key}p${k}:c`, 'circle', { parent: `${key}p${k}`, r: 8 });
      S.put(`${key}l${k}`, 'text', { cls: 'v-title halo', x: cx + (r + 26) * x, y: cy - (r + 26) * y + 6, 'text-anchor': 'middle', text: lab(k) }, 'labels');
    }
  }

  Walk.define('fig-circle', () => ({
    figure: true, title: 'Eight points, an eighth of a turn apart', w: 640, h: 330, maxw: 640,
    render({ S }) {
      const d = D();
      circle(S, 'c', 170, 165, 110, 8, (k) => (k === 1 ? 'st-cur' : k === 2 || k === 3 ? 'st-front' : k === 5 ? 'st-ans' : ''));
      d.text(S, 'one', 170 + 110 + 30, 165 + 24, '= 1', { cls: 'v-axis' });
      d.text(S, 'neg', 170 - 110 - 52, 165 + 24, '= −1', { cls: 'v-axis' });
      const x = 360;
      d.text(S, 'a1', x, 52, 'ω (red) is an eighth of a turn from 1.', { cls: 'v-cap' });
      d.text(S, 'a2', x, 80, 'ωᵏ is k eighths of a turn.', { cls: 'v-cap' });
      d.text(S, 'a3', x, 124, 'Multiplying two of them adds the turns:', { cls: 'v-cap' });
      d.text(S, 'a4', x, 148, 'ω² × ω³ = ω⁵ (yellow × yellow = green).', { cls: 'v-cap' });
      d.text(S, 'a5', x, 192, 'Eight eighths is all the way round:', { cls: 'v-cap' });
      d.text(S, 'a6', x, 216, 'ω⁸ = 1, so ω⁹ = ω, and so on.', { cls: 'v-cap' });
      d.text(S, 'a7', x, 260, 'Half a turn is the opposite point:', { cls: 'v-cap' });
      d.text(S, 'a8', x, 284, 'ω⁴ = −1, and ωᵏ⁺⁴ = −ωᵏ.', { cls: 'v-cap' });
    },
  }));

  // Squaring the 8 points lands on the 4 points of the 4-point circle, two at a time.
  Walk.define('fig-squares', () => {
    const steps = [{
      title: 'Square each of the 8 points',
      body: '<p>Squaring a point doubles its turn: ω<sup>k</sup> × ω<sup>k</sup> = ω<sup>2k</sup>. On the left are the 8 points. On the right are the 4 points a quarter of a turn apart: 1, ω², ω⁴ and ω⁶. Step through to square the 8 points two at a time.</p>',
      state: { k: -1 },
    }];
    for (let k = 0; k < 4; k++) {
      steps.push({
        title: `${w(k)} and ${w(k + 4)} square to the same point`,
        body: `<p>${w(k)} is ${k} eighth${k === 1 ? '' : 's'} of a turn, so its square is ${2 * k} eighths, which is ${k} quarter${k === 1 ? '' : 's'}. ${w(k + 4)} is opposite it, ${k + 4} eighths round, so its square is ${2 * k + 8} eighths: a whole turn more, the same point.</p>` +
          (k === 3 ? '<p>So the 8 squares are only 4 different points, and they are exactly the 4 points of the quarter-turn circle.</p>' : ''),
        state: { k },
      });
    }
    const L = [170, 165], R = [480, 165], rad = 100;
    return {
      title: 'Squaring halves the points', w: 660, h: 330, steps,
      render({ S }, st) {
        const d = D();
        const done = (j) => j % 4 < st.k;
        circle(S, 'L', ...L, rad, 8, (j) => (j % 4 === st.k ? 'st-cur' : done(j) ? 'st-done' : ''));
        circle(S, 'R', ...R, rad, 4, (j) => (j === st.k ? 'st-cur' : j < st.k ? 'st-done' : ''), (j) => w(2 * j));
        // the 4 quarter-turn points are ω^0, ω^2, ω^4, ω^6 of the eighth-turn circle, so they keep those names
        d.text(S, 'Lt', L[0], 18, 'the 8 points', { cls: 'v-axis', anchor: 'middle' });
        d.text(S, 'Rt', R[0], 18, 'their squares: 4 points', { cls: 'v-axis', anchor: 'middle' });
        if (st.k >= 0) {
          [st.k, st.k + 4].forEach((j, i) => {
            const [x, y] = turn(j, 8), [x2, y2] = turn(st.k, 4);
            S.put(`ln${i}`, 'line', { x1: L[0] + rad * x, y1: L[1] - rad * y, x2: R[0] + rad * x2, y2: R[1] - rad * y2, style: 'stroke:var(--s-cur);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
          });
        }
        return '';
      },
    };
  });

  // ------------------------------------------------------------ the butterfly

  // Run the FFT on 8 coefficients, bottom up: pieces of 1, then 2, 4 and 8. Record every butterfly.
  const A = [3, 1, 4, 1, 5, 9, 2, 6];
  const N = A.length;
  const rev = (i, bits) => { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); return r; };
  const ORDER = A.map((_, i) => rev(i, 3)); // which coefficient sits in each row after splitting into evens and odds, again and again

  function butterflySteps() {
    const cols = [ORDER.map((j) => [A[j], 0])];
    const steps = [{
      title: 'Split into evens and odds, down to single numbers',
      body: `<p>The 8 coefficients of p are a₀ to a₇ = ${A.join(', ')}. Splitting into even and odd positions, and splitting each half again, ends with 8 pieces of one coefficient each, in the order on the left: a${ORDER.map((j) => '₀₁₂₃₄₅₆₇'[j]).join(', a')}.</p><p>A piece with one coefficient is a polynomial with no z in it, so its value at the only point it needs, 1, is just that number. Now combine, right to left in the code and left to right here.</p>`,
      state: { col: 0, cols: cols.map((c) => c.slice()) },
    }];
    let cur = cols[0];
    let mults = 0;
    for (let s = 1, m = 2; m <= N; s++, m *= 2) {
      const next = cur.slice(), half = m / 2;
      for (let b = 0; b < N; b += m) {
        for (let j = 0; j < half; j++) {
          const E = cur[b + j], O = cur[b + j + half], tw = turn(j, m), t = mul(tw, O);
          mults++;
          next[b + j] = add(E, t);
          next[b + j + half] = sub(E, t);
          const twName = w(j * (N / m));
          const done = new Set();
          for (let bb = 0; bb < b; bb++) done.add(bb);
          for (let jj = 0; jj < j; jj++) { done.add(b + jj); done.add(b + jj + half); }
          steps.push({
            title: `Pieces of ${m}: butterfly ${b / m * half + j + 1} of ${N / 2}`,
            body: `<p>Yellow: E = ${fmt(E)} and O = ${fmt(O)}, the values of the even piece and the odd piece at the same point. ` +
              `The multiplier is ${twName}${j ? ` (${j} ${m === 2 ? 'half' : m === 4 ? 'quarter' : 'eighth'}${j === 1 ? '' : 's'} of a turn)` : ''}, so ${twName} × O = ${fmt(t)}.</p>` +
              `<p>Red: E + ${twName} × O = <b>${fmt(next[b + j])}</b> and E − ${twName} × O = <b>${fmt(next[b + j + half])}</b>. One multiplication gives two values.</p>`,
            state: { col: s, cols: [...cols.map((c) => c.slice()), next.slice()], ins: [b + j, b + j + half], outs: [b + j, b + j + half], done: [...done], m },
          });
        }
      }
      cols.push(next);
      cur = next;
    }
    const check = direct(A.map((x) => [x, 0]));
    const same = check.every((z, k) => Math.hypot(...sub(z, cur[k])) < 1e-9);
    steps.push({
      title: `Done: p at all 8 points, with ${mults} multiplications`,
      body: `<p>The right-hand column is p(1), p(ω), …, p(ω⁷), in order. The direct way, one row of the table at a time, gives ${same ? 'exactly the same 8 values' : 'DIFFERENT VALUES'}, and used 64 multiplications. This used ${mults}: 3 columns of combining, with 4 multiplications in each.</p><p>In general there are log₂ n columns, each with n/2 multiplications and n additions or subtractions.</p>`,
      state: { col: 3, cols: cols.map((c) => c.slice()), final: true },
    });
    return steps;
  }

  Walk.define('fft-butterfly', () => {
    const CW = 96, CH = 30, GAP = 46, X0 = 40, Y0 = 62, DY = 40;
    const cx = (c) => X0 + c * (CW + GAP), cy = (r) => Y0 + r * DY;
    const heads = ['pieces of 1', 'pieces of 2', 'pieces of 4', 'all 8 points'];
    return {
      title: 'The FFT, one butterfly at a time', w: 640, h: 390, steps: butterflySteps(),
      render({ S }, st) {
        const d = D();
        heads.forEach((h, c) => d.text(S, `hd${c}`, cx(c) + CW / 2, 30, h, { cls: 'v-axis', anchor: 'middle' }));
        ORDER.forEach((j, r) => d.text(S, `in${r}`, X0 - 10, cy(r) + CH / 2 + 5, `a${'₀₁₂₃₄₅₆₇'[j]}`, { cls: 'v-axis', anchor: 'end' }));
        for (let r = 0; r < N; r++) d.text(S, `out${r}`, cx(3) + CW + 10, cy(r) + CH / 2 + 5, `p(${w(r)})`, { cls: 'v-axis' });
        // every butterfly's four lines, faint; the current one bright
        for (let s = 1, m = 2; m <= N; s++, m *= 2) {
          for (let r = 0; r < N; r++) {
            const half = m / 2, partner = (r % m) < half ? r + half : r - half;
            [r, partner].forEach((from) => {
              const live = st.ins && st.col === s && st.ins.includes(from) && st.outs.includes(r);
              S.put(`e${s}:${from}:${r}`, 'line', {
                x1: cx(s - 1) + CW, y1: cy(from) + CH / 2, x2: cx(s), y2: cy(r) + CH / 2,
                style: live ? 'stroke:var(--s-cur);stroke-width:3' : 'stroke:var(--s-idle);stroke-width:1.2;opacity:.7',
              }, 'edges');
            });
          }
        }
        for (let c = 0; c < 4; c++) {
          for (let r = 0; r < N; r++) {
            let cls = '', text = '';
            if (c < st.col || (c === st.col && !st.ins)) { text = fmt(st.cols[c][r]); cls = st.final && c === 3 ? 'st-ans' : 'st-done'; }
            if (c === st.col && st.ins) {
              if (st.outs.includes(r)) { text = fmt(st.cols[c][r]); cls = 'st-cur'; } else if (st.done.includes(r)) { text = fmt(st.cols[c][r]); cls = 'st-done'; }
            }
            if (c === st.col - 1 && st.ins && st.ins.includes(r)) cls = 'st-front';
            S.put(`b${c}:${r}`, 'g', { cls: `v-cell ${cls}`, pos: [cx(c), cy(r)], fadeIn: false }, 'nodes');
            S.put(`b${c}:${r}:r`, 'rect', { parent: `b${c}:${r}`, width: CW, height: CH, rx: 5 });
            S.put(`b${c}:${r}:t`, 'text', { parent: `b${c}:${r}`, x: CW / 2, y: CH / 2 + 5, 'text-anchor': 'middle', text, cls: 'mono' });
          }
        }
        return '';
      },
    };
  });

  // ------------------------------------------------------------ evens and odds

  Walk.define('fig-split', () => ({
    figure: true, title: 'One polynomial of 8 coefficients is two of 4', w: 700, h: 250, maxw: 700,
    render({ S }) {
      const d = D(), sub = '₀₁₂₃₄₅₆₇';
      const X0 = 150, CW = 56;
      d.text(S, 'pl', X0 - 14, 52, 'p', { cls: 'v-title', anchor: 'end' });
      d.row(S, A.map((x, j) => ({ id: j, v: `a${sub[j]}=${x}`, cls: j % 2 ? 'st-front' : 'st-done' })), { x: X0, y: 30, w: CW - 4, h: 34, prefix: 'p', gap: 4 });
      d.text(S, 'el', X0 - 14, 142, 'E', { cls: 'v-title', anchor: 'end' });
      d.row(S, [0, 2, 4, 6].map((j) => ({ id: j, v: `a${sub[j]}=${A[j]}`, cls: 'st-done' })), { x: X0, y: 120, w: CW - 4, h: 34, prefix: 'e', gap: 4 });
      d.text(S, 'ol', X0 + 4 * CW + 46, 142, 'O', { cls: 'v-title', anchor: 'end' });
      d.row(S, [1, 3, 5, 7].map((j) => ({ id: j, v: `a${sub[j]}=${A[j]}`, cls: 'st-front' })), { x: X0 + 4 * CW + 60, y: 120, w: CW - 4, h: 34, prefix: 'o', gap: 4 });
      [0, 2, 4, 6].forEach((j, i) => d.arrow(S, `ae${j}`, X0 + j * CW + 26, 66, X0 + i * CW + 26, 116));
      [1, 3, 5, 7].forEach((j, i) => d.arrow(S, `ao${j}`, X0 + j * CW + 26, 66, X0 + 4 * CW + 60 + i * CW + 26, 116));
      d.text(S, 'f1', 30, 196, 'p(z) = 3 + 1z + 4z² + 1z³ + 5z⁴ + 9z⁵ + 2z⁶ + 6z⁷', { cls: 'v-cap' });
      d.text(S, 'f2', 62, 224, '= (3 + 4z² + 5z⁴ + 2z⁶) + z × (1 + 1z² + 9z⁴ + 6z⁶)  =  E(z²) + z × O(z²)', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ multiplying through the values

  Walk.define('fig-multiply', () => {
    const n = 4, p = [2, 1, 0, 0], q = [3, 1, 0, 0];
    const P = direct(p.map((x) => [x, 0])), Q = direct(q.map((x) => [x, 0]));
    const PQ = P.map((z, k) => mul(z, Q[k]));
    const back = direct(PQ.map((z) => [z[0], -z[1]])).map((z) => [z[0] / n, -z[1] / n]); // the inverse: turn the other way, divide by n
    const coeffs = back.map((z) => Math.round(z[0]));
    const value = coeffs.reduce((s, c, i) => s + c * 10 ** i, 0);
    return {
      figure: true, title: '12 × 13, through the values', w: 780, h: 330, maxw: 780,
      render({ S }) {
        const d = D();
        const cells = (key, x, y, vals, cw, cls = '') => d.row(S, vals.map((v, i) => ({ id: i, v, cls })), { x, y, w: cw, h: 34, prefix: key, gap: 4 });
        const CX = 120, VX = 430;
        d.text(S, 'h1', CX, 26, 'coefficients (digits, ones first)', { cls: 'v-axis' });
        d.text(S, 'h2', VX, 26, 'values at 1, i, −1, −i', { cls: 'v-axis' });
        d.text(S, 'pl', CX - 12, 62, '12 →', { cls: 'v-cap', anchor: 'end' });
        d.text(S, 'ql', CX - 12, 122, '13 →', { cls: 'v-cap', anchor: 'end' });
        cells('p', CX, 40, p, 40, 'st-done');
        cells('q', CX, 100, q, 40, 'st-done');
        cells('P', VX, 40, P.map(fmt), 70, 'st-front');
        cells('Q', VX, 100, Q.map(fmt), 70, 'st-front');
        d.arrow(S, 'ap', CX + 4 * 44 + 6, 57, VX - 8, 57);
        d.arrow(S, 'aq', CX + 4 * 44 + 6, 117, VX - 8, 117);
        d.label(S, 'tp', (CX + 4 * 44 + VX) / 2, 88, 'transform');
        d.text(S, 'mx', VX + 2 * 74 - 2, 166, '× each column, straight down', { cls: 'v-axis', anchor: 'middle' });
        cells('PQ', VX, 180, PQ.map(fmt), 70, 'st-cur');
        d.arrow(S, 'ab', VX - 8, 197, CX + 4 * 44 + 6, 197);
        d.label(S, 'tb', (CX + 4 * 44 + VX) / 2, 228, 'transform back');
        cells('C', CX, 180, coeffs, 40, 'st-ans');
        d.text(S, 'r1', CX, 260, `${coeffs.map((c, i) => (i === 0 ? `${c}` : `${c} × 10${i > 1 ? sup(i) : ''}`)).join(' + ')} = ${value}`, { cls: 'v-title' });
      },
    };
  });
})();
