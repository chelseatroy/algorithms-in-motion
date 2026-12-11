// Pictures and walkthroughs for Number-Theoretic Algorithms: keys by courier, the clock, Euclid, repeated
// squaring, Miller and Rabin's check, and RSA's table of factoring times.
(function () {
  const D = () => Walk.draw;
  // BigInt helpers, so the numbers shown are computed, not typed in.
  const sup = (k) => String(k).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const powmod = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; };

  // ------------------------------------------------------------ the opener: a key for every pair

  Walk.define('reel-keys', () => {
    const frames = [];
    for (let n = 2; n <= 9; n++) frames.push({ n, msg: [`${n} people: ${n * (n - 1) / 2} secret key${n === 2 ? '' : 's'}`, n < 9 ? 'One for every pair, each delivered in secret.' : 'Each newcomer needs a key with everyone.'] });
    return {
      reel: true, title: 'A secret key for every pair', w: 640, h: 300, maxw: 640, frames, ms: 1100, hold: 5000,
      render({ S }, f) {
        const d = D(), cx = 160, cy = 145, R = 110;
        const at = (i) => [cx + R * Math.sin((2 * Math.PI * i) / f.n), cy - R * Math.cos((2 * Math.PI * i) / f.n)];
        for (let i = 0; i < f.n; i++) for (let j = i + 1; j < f.n; j++) {
          const [x1, y1] = at(i), [x2, y2] = at(j);
          S.put(`e${i}_${j}`, 'line', { x1, y1, x2, y2, style: `stroke:var(--s-${j === f.n - 1 ? 'cur' : 'front'});stroke-width:2` }, 'edges');
        }
        for (let i = 0; i < f.n; i++) { const [x, y] = at(i); S.put(`p${i}`, 'circle', { cx: x, cy: y, r: 11, style: 'fill:var(--s-done)' }, 'nodes'); }
        f.msg.forEach((m, j) => d.text(S, `m${j}`, 320, 120 + 24 * j, m, { cls: j ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // ------------------------------------------------------------ a clock

  Walk.define('fig-clock', () => ({
    figure: true, title: 'Arithmetic mod 12', w: 600, h: 260, maxw: 600,
    render({ S }) {
      const d = D(), cx = 130, cy = 130, R = 95;
      const at = (k, r = R) => [cx + r * Math.sin((2 * Math.PI * k) / 12), cy - r * Math.cos((2 * Math.PI * k) / 12)];
      S.put('rim', 'circle', { cx, cy, r: R, style: 'fill:none;stroke:var(--s-idle);stroke-width:2' }, 'bg');
      for (let k = 9; k < 14; k++) { const [x1, y1] = at(k, R - 18), [x2, y2] = at(k + 1, R - 18); S.put(`arc${k}`, 'line', { x1, y1, x2, y2, style: 'stroke:var(--s-cur);stroke-width:3' }, 'edges'); }
      for (let k = 0; k < 12; k++) {
        const [x, y] = at(k);
        S.put(`h${k}`, 'g', { cls: `v-node ${k === 9 ? 'st-front' : k === 2 ? 'st-ans' : ''}`, pos: [x, y] }, 'nodes');
        S.put(`h${k}:c`, 'circle', { parent: `h${k}`, r: 14 });
        S.put(`h${k}:t`, 'text', { parent: `h${k}`, y: 5, 'text-anchor': 'middle', text: k, cls: 'mono' });
      }
      d.text(S, 'a', 280, 90, 'Start at 9, go 5 steps: you land on 2.', { cls: 'v-title' });
      d.text(S, 'b', 280, 116, '9 + 5 = 14, and 14 mod 12 = 2: the remainder', { cls: 'v-cap' });
      d.text(S, 'c', 280, 138, 'after dividing by 12. Numbers on the clock', { cls: 'v-cap' });
      d.text(S, 'e', 280, 160, 'run from 0 to 11, and 12 is 0 again.', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ Euclid

  Walk.define('euclid', () => {
    const steps = [];
    let a = 1071, b = 462;
    steps.push({ title: 'gcd(1071, 462)', body: '<p>Any number that divides both 1071 and 462 also divides their difference, and so the remainder of one divided by the other. So replace the pair with (the smaller, the remainder), until the remainder is 0.</p>', state: { rows: [] } });
    const rows = [];
    while (b) {
      const q = Math.floor(a / b), r = a % b;
      rows.push({ a, b, q, r });
      steps.push({ title: `${a} = ${q} × ${b} + ${r}`, body: r ? `<p>${b} fits into ${a} ${q} time${q > 1 ? 's' : ''}, leaving ${r}. Now find gcd(${b}, ${r}).</p>` : `<p>No remainder: ${b} divides ${a}, so gcd = ${b}. Three steps. Every two steps at least halve the smaller number (a remainder mod b is less than b, and less than half of a), so the steps grow with the number of digits, not with the numbers' size.</p>`, state: { rows: rows.map((x) => ({ ...x })) } });
      [a, b] = [b, r];
    }
    return {
      title: 'Euclid’s algorithm', w: 560, h: 220, steps,
      render({ S }, st) {
        const d = D(), U = 0.45;
        st.rows.forEach(({ a: A, b: B, q, r }, i) => {
          const y = 24 + i * 62;
          for (let k = 0; k < q; k++) S.put(`q${i}_${k}`, 'rect', { x: 20 + k * B * U, y, width: B * U - 2, height: 24, rx: 3, style: 'fill:var(--s-done);fill-opacity:.35;stroke:var(--s-done)' }, 'nodes');
          if (r) S.put(`r${i}`, 'rect', { x: 20 + q * B * U, y, width: r * U, height: 24, rx: 3, style: 'fill:var(--s-cur);fill-opacity:.35;stroke:var(--s-cur)' }, 'nodes');
          d.text(S, `t${i}`, 20, y + 42, `${A} = ${q} × ${B} + ${r}`, { cls: 'v-axis mono' });
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ repeated squaring

  Walk.define('mod-exp', () => {
    const m = 7n, e = 560n, n = 561n, bits = e.toString(2), steps = [];
    let c = 1n, count = 0;
    steps.push({ title: '7⁵⁶⁰ mod 561', body: `<p>560 in binary is ${bits}. Start with c = 1 and read the digits from the left. For each digit, square c; for each 1, also multiply by 7. Everything mod 561, so the numbers never grow past 561².</p>`, state: { i: -1, c: '1', count } });
    [...bits].forEach((bit, i) => {
      c = (c * c) % n; count++;
      let note = `square: c = ${c}`;
      if (bit === '1') { c = (c * m) % n; count++; note += `, then × 7: c = ${c}`; }
      const sofar = parseInt(bits.slice(0, i + 1), 2);
      steps.push({ title: `Digit ${i + 1}: ${bit}`, body: `<p>${note}. Now c = 7<sup>${sofar}</sup> mod 561, since squaring doubles the exponent and × 7 adds 1.</p>`, state: { i, c: String(c), count } });
    });
    steps[steps.length - 1].body += `<p>${count} multiplications instead of 559. Rivest, Shamir and Adleman: “at most 2 · log₂(e) multiplications.” And 7<sup>560</sup> ≡ 1 (mod 561), though 561 = 3 × 11 × 17.</p>`;
    return {
      title: 'Exponentiation by repeated squaring', w: 560, h: 200, steps,
      render({ S }, st) {
        const d = D();
        [...bits].forEach((bit, i) => {
          const id = `b${i}`;
          S.put(id, 'g', { cls: `v-cell ${i === st.i ? 'st-cur' : i < st.i ? 'st-done' : ''}`, pos: [30 + i * 46, 40] }, 'nodes');
          S.put(`${id}:r`, 'rect', { parent: id, width: 38, height: 38, rx: 5 });
          S.put(`${id}:t`, 'text', { parent: id, x: 19, y: 25, 'text-anchor': 'middle', text: bit, cls: 'mono' });
        });
        d.text(S, 'l', 30, 28, 'the exponent 560, in binary', { cls: 'v-axis' });
        d.text(S, 'c', 30, 130, `c = ${st.c}`, { cls: 'v-title mono' });
        d.text(S, 'n', 30, 160, `multiplications so far: ${st.count}`, { cls: 'v-cap' });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ Miller and Rabin: the squares on the way to a^(n-1)

  Walk.define('fig-mr', () => {
    const seq = (n, a) => { let d = n - 1n, s = 0; while (d % 2n === 0n) { d /= 2n; s++; } const xs = [powmod(a, d, n)]; for (let i = 0; i < s; i++) xs.push((xs[xs.length - 1] ** 2n) % n); return { d, s, xs }; };
    const rows = [[97n, 2n], [561n, 2n]].map(([n, a]) => ({ n, a, ...seq(n, a) }));
    return {
      figure: true, title: 'Squaring up to a^(n−1), base 2', w: 760, h: 230, maxw: 760,
      render({ S }) {
        const d = D();
        rows.forEach(({ n, a, d: dd, s, xs }, r) => {
          const y = 40 + r * 96;
          d.text(S, `h${r}`, 20, y - 12, `n = ${n}: n − 1 = 2${sup(s)} × ${dd}. Start at ${a}${sup(dd)} mod ${n}, then square ${s} times.`, { cls: 'v-axis' });
          xs.forEach((x, i) => {
            const id = `x${r}_${i}`, isMinus = x === n - 1n, isOne = x === 1n;
            const firstOne = xs.indexOf(1n), bad = i === firstOne && i > 0 && xs[i - 1] !== n - 1n;
            const cls = isMinus ? 'st-ans' : bad ? 'st-cur' : isOne ? 'st-done' : '';
            S.put(id, 'g', { cls: `v-cell ${cls}`, pos: [20 + i * 120, y] }, 'nodes');
            S.put(`${id}:r`, 'rect', { parent: id, width: 96, height: 32, rx: 5 });
            S.put(`${id}:t`, 'text', { parent: id, x: 48, y: 21, 'text-anchor': 'middle', text: isMinus ? `${x} = −1` : String(x), cls: 'mono' });
            if (i) S.put(`a${r}_${i}`, 'line', { x1: 20 + i * 120 - 22, y1: y + 16, x2: 20 + i * 120 - 4, y2: y + 16, 'marker-end': 'url(#v-arrow-idle)', style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges');
          });
          d.text(S, `v${r}`, 20, y + 54, r === 0 ? 'Reaches −1, then 1: what a prime always does. Base 2 can’t tell.' : 'Reaches 1 from 67, not from −1: 67 is a square root of 1 that isn’t ±1. 561 is composite.', { cls: `v-cap ${r ? 'v-txt-red' : ''}` });
        });
      },
    };
  });

  // ------------------------------------------------------------ RSA's Table 1

  Walk.define('fig-factor', () => {
    const ROWS = [[50, '3.9 hours', 3.9 / 24 / 365], [75, '104 days', 104 / 365], [100, '74 years', 74], [200, '3.8 × 10⁹ years', 3.8e9], [300, '4.9 × 10¹⁵ years', 4.9e15], [500, '4.2 × 10²⁵ years', 4.2e25]];
    return {
      figure: true, title: 'Time to factor n, by its digits (RSA, 1977)', w: 720, h: 270, maxw: 720,
      render({ S }) {
        const d = D(), X0 = 110, W = 420, lo = Math.log10(ROWS[0][2]), hi = Math.log10(ROWS[5][2]);
        ROWS.forEach(([digits, label, years], i) => {
          const y = 20 + i * 38, w = 8 + (W * (Math.log10(years) - lo)) / (hi - lo);
          d.text(S, `d${i}`, X0 - 10, y + 18, `${digits} digits`, { cls: 'v-axis', anchor: 'end' });
          S.put(`b${i}`, 'rect', { x: X0, y, width: w, height: 26, rx: 3, style: `fill:var(--s-${digits === 200 ? 'ans' : 'idle'})` }, 'nodes');
          d.text(S, `l${i}`, X0 + w + 8, y + 18, label, { cls: 'v-axis' });
        });
        d.text(S, 'n', X0, 258, 'One microsecond per step, best method they knew; log scale. Green: what they recommended.', { cls: 'v-cap' });
      },
    };
  });
})();
