// Pictures for Divide and Conquer: Karatsuba as areas, and the closest-pair strip.
(function () {
  const D = () => Walk.draw;

  // 1234 × 5678 as the area of a rectangle cut into four blocks.
  Walk.define('karatsuba', () => {
    const X = 150, Y = 46, CW = [150, 190], RH = [90, 110]; // block sizes (not to scale)
    const blocks = [
      { k: 'ac', r: 0, c: 0, txt: '12 × 56', val: '672', place: '× 10,000' },
      { k: 'ad', r: 0, c: 1, txt: '12 × 78', val: '936', place: '× 100' },
      { k: 'bc', r: 1, c: 0, txt: '34 × 56', val: '1,904', place: '× 100' },
      { k: 'bd', r: 1, c: 1, txt: '34 × 78', val: '2,652', place: '× 1' },
    ];
    const steps = [
      { title: '1234 × 5678 is the area of a rectangle',
        body: `<p>Cut each number into a top half and a bottom half of its digits: 1234 is 12 hundreds and 34; 5678 is 56 hundreds and 78. That cuts the rectangle into <b>four blocks</b>.</p><p>The schoolbook way multiplies all four: four half-size multiplications.</p>`,
        st: { show: 'all' } },
      { title: 'Multiply the two corners',
        body: `<p>Karatsuba computes the top-left block (12 × 56 = 672) and the bottom-right block (34 × 78 = 2,652) directly. That's two multiplications.</p>`,
        st: { show: 'corners' } },
      { title: 'One more multiplication covers the whole rectangle',
        body: `<p>Add the halves first: (12 + 34) × (56 + 78) = 46 × 134 = <b>6,164</b>. That's the area of the <b>whole</b> rectangle with the place values ignored: all four blocks added together.</p>`,
        st: { show: 'whole' } },
      { title: 'Subtract to get the middle two for free',
        body: `<p>Whole minus the two corners leaves the two middle blocks: 6,164 − 672 − 2,652 = <b>2,840</b> (which is 936 + 1,904, without ever computing either).</p>
          <p>Put the place values back: 672 × 10,000 + 2,840 × 100 + 2,652 = <b>7,006,652</b>. Three half-size multiplications instead of four.</p>`,
        st: { show: 'middle' } },
    ];
    return {
      title: 'Karatsuba: three multiplications instead of four', w: 640, h: 300, stacked: true, speed: 2600,
      steps: steps.map((s) => ({ title: s.title, body: s.body, state: s.st })),
      render({ S, draw }, st) {
        const d = D();
        const xs = [X, X + CW[0]], ys = [Y, Y + RH[0]];
        d.label(S, 'c0', X + CW[0] / 2, Y - 12, '56 (hundreds)', 'v-txt-blue');
        d.label(S, 'c1', X + CW[0] + CW[1] / 2, Y - 12, '78', 'v-txt-blue');
        d.label(S, 'r0', X - 10, Y + RH[0] / 2 + 5, '12 (hundreds)', 'v-txt-blue', 'end');
        d.label(S, 'r1', X - 10, Y + RH[0] + RH[1] / 2 + 5, '34', 'v-txt-blue', 'end');
        blocks.forEach((b) => {
          const corner = b.k === 'ac' || b.k === 'bd';
          let fill = 'v-fill-blue', stroke = 'var(--s-done)';
          if (st.show === 'corners' && corner) { fill = 'v-fill-green'; stroke = 'var(--s-ans)'; }
          if (st.show === 'whole') { fill = 'v-fill-amber'; stroke = 'var(--s-front)'; }
          if (st.show === 'middle') { fill = corner ? 'v-fill-green' : 'v-fill-amber'; stroke = corner ? 'var(--s-ans)' : 'var(--s-front)'; }
          const x = xs[b.c], y = ys[b.r], w = CW[b.c], h = RH[b.r];
          S.put(`kb:${b.k}`, 'rect', { x: x + 3, y: y + 3, width: w - 6, height: h - 6, rx: 8, class: fill, style: `stroke:${stroke};stroke-width:2` }, 'nodes');
          S.put(`kt:${b.k}`, 'text', { x: x + w / 2, y: y + h / 2 - 4, 'text-anchor': 'middle', class: 'v-title', text: b.txt }, 'labels');
          const known = st.show === 'all' || (corner && st.show !== 'whole') || (!corner && st.show === 'middle');
          S.put(`kv:${b.k}`, 'text', { x: x + w / 2, y: y + h / 2 + 18, 'text-anchor': 'middle', class: 'v-cap', text: !known ? '' : !corner && st.show === 'middle' ? 'never computed' : `${b.val}  ${b.place}` }, 'labels');
        });
        if (st.show === 'whole') {
          S.put('kwhole', 'rect', { x: X - 4, y: Y - 4, width: CW[0] + CW[1] + 8, height: RH[0] + RH[1] + 8, rx: 10, style: 'fill:none;stroke:var(--s-front);stroke-width:3;stroke-dasharray:8 5' }, 'top');
          d.label(S, 'kwl', X + (CW[0] + CW[1]) / 2, Y + RH[0] + RH[1] + 28, '46 × 134 = 6,164: all four blocks', 'v-txt-amber');
        } else if (st.show === 'middle') {
          d.label(S, 'kwl', X + (CW[0] + CW[1]) / 2, Y + RH[0] + RH[1] + 28, '6,164 − 672 − 2,652 = 2,840', 'v-txt-amber');
        } else {
          d.label(S, 'kwl', X + (CW[0] + CW[1]) / 2, Y + RH[0] + RH[1] + 28, st.show === 'all' ? '4 multiplications' : '2 multiplications so far', '');
        }
        return '';
      },
    };
  });

  // Closest pair: why only a handful of neighbours in the strip need checking.
  Walk.define('fig-closest', () => ({
    figure: true, title: 'Why the strip check is fast', w: 640, h: 300, maxw: 640,
    render({ S }) {
      const d = D();
      const L = 320, DL = 80, py = 210;
      d.region(S, 'strip', { x: L - DL, y: 20, width: 2 * DL, height: 260, rx: 0 }, 'amber');
      S.put('mid', 'line', { x1: L, y1: 14, x2: L, y2: 286, style: 'stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5' }, 'edges');
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
        S.put(`sq${r}${c}`, 'rect', { x: L - DL + c * DL / 2, y: py - DL + r * DL / 2, width: DL / 2, height: DL / 2, style: 'fill:none;stroke:var(--s-done);stroke-width:1.5' }, 'edges');
      }
      const pts = [[95, 60], [150, 230], [60, 170], [180, 110], [470, 80], [540, 210], [600, 140], [470, 262],
        [262, 140], [345, 152], [390, 250], [250, 275], [356, 40]];
      pts.forEach(([x, y], k) => {
        const inStrip = Math.abs(x - L) <= DL;
        S.put(`pt${k}`, 'circle', { cx: x, cy: y, r: 5.5, style: `fill:${inStrip ? 'var(--s-front)' : 'var(--s-idle)'}` }, 'nodes');
      });
      S.put('p', 'circle', { cx: 300, cy: py, r: 7, style: 'fill:var(--s-cur)' }, 'nodes');
      d.label(S, 'pl', 300, py + 26, 'p', 'v-txt-red');
      d.label(S, 'mid', L, 12, 'dividing line', '');
      d.label(S, 'lft', 130, 290, 'left half: closest pair δ apart', '');
      d.label(S, 'rgt', 520, 290, 'right half: also ≥ δ apart', '', 'middle');
      S.put('dl', 'line', { x1: L - DL, y1: 34, x2: L, y2: 34, style: 'stroke:var(--s-front);stroke-width:2' }, 'edges');
      d.label(S, 'dlt', L - DL / 2, 52, 'δ', 'v-txt-amber');
      d.label(S, 'box', L + DL + 8, py - DL + 34, '8 squares, δ/2 wide', 'v-txt-blue', 'start');
      d.label(S, 'box2', L + DL + 8, py - DL + 54, 'at most 1 point each', 'v-txt-blue', 'start');
    },
  }));

  // The opener: the school method multiplies every digit by every digit.
  Walk.define('reel-school', () => {
    const N = 16, C = 15, X0 = 40, Y0 = 18;
    return {
      reel: true, title: 'The school method: every digit times every digit', w: 660, h: 280, maxw: 660, frames: [1, 2, 4, 8, 16], ms: 1500, hold: 4500,
      render({ S }, n) {
        const d = D();
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const on = i < n && j < n;
          S.put(`c${i}-${j}`, 'rect', { x: X0 + j * C, y: Y0 + i * C, width: C - 2, height: C - 2, rx: 2, style: `fill:var(${on ? '--s-front' : '--s-idle-fill'})`, opacity: on ? 1 : 0.5 }, 'nodes');
        }
        d.text(S, 't1', 330, 100, `${n} digit${n > 1 ? 's' : ''} × ${n} digit${n > 1 ? 's' : ''}`, { cls: 'v-title' });
        d.text(S, 't2', 330, 130, `${n} × ${n} = ${n * n} small multiplication${n > 1 ? 's' : ''}`, { cls: 'v-cap' });
      },
    };
  });
})();
