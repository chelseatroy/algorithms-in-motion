// The failure function as an arc diagram (after Martin Wattenberg's "The Shape of Song").
// For each position q, a translucent arch joins the border's two copies:
// the prefix P[0..π-1] and the same letters ending at q. The arch's width is the border's length. Falling
// back on a mismatch is stepping down to the next arch nested inside.
(function () {
  const P = 'AABAACAABAA';
  const n = P.length;
  const pi = Array(n).fill(0);
  for (let q = 1, k = 0; q < n; q++) {
    while (k && P[q] !== P[k]) k = pi[k - 1];
    if (P[q] === P[k]) k++;
    pi[q] = k;
  }
  const CW = 44, X0 = 28, BASE = 236;
  const cx = (i) => X0 + i * CW + CW / 2;

  // The chain of fallbacks from the last position: 5 → 2 → 1 → 0.
  const chain = [];
  for (let k = pi[n - 1]; k; k = pi[k - 1]) chain.push(k);

  function steps() {
    const out = [{
      title: `Every border of ${P}`,
      body: `<p>Each arch will join two copies of the same letters: <b>the start of the pattern</b>, and <b>a stretch ending at position q</b>. That pair is q's border. The longer the border, the thicker the arch.</p>
        <p>Watch the arches appear one position at a time.</p>`,
      state: { upto: -1 },
    }];
    for (let q = 0; q < n; q++) {
      const L = pi[q];
      out.push({
        title: `q = ${q}: π = ${L}`,
        body: L
          ? `<p>${P.slice(0, q + 1)} starts with <b>${P.slice(0, L)}</b> and ends with ${P.slice(q - L + 1, q + 1)}: the same ${L} letter${L > 1 ? 's' : ''}. The new arch joins them.</p>`
          : q === 0 ? `<p>A single letter has no proper border, so π[0] = 0 and there's no arch.</p>`
            : `<p>No stretch ending here matches the start of the pattern, so π[${q}] = 0 and there's no arch. ${P[q] === 'C' ? 'C appears nowhere else in the pattern, so nothing can end here.' : ''}</p>`,
        state: { upto: q, fresh: q },
      });
    }
    out.push({
      title: 'Falling back is stepping down an arch',
      body: `<p>Suppose KMP has matched all of ${P} and then hits a mismatch. It falls back to the border: <b>${chain[0]}</b> letters still match. If that fails too, it falls back again, to the border of the border: <b>${chain.slice(1).join(', then ')}</b>.</p>
        <p>In the picture, the fallbacks are the green arches: each one smaller, standing inside the left end of the one before. It's the border of a border. Every arch says "these letters were already matched," so KMP never needs to reread the text. It just steps down to the next arch and carries on.</p>`,
      state: { upto: n - 1, chain: true },
    });
    return out;
  }

  // An arch from the middle of the prefix copy to the middle of the copy ending at q. Its thickness is the
  // border's length, so long borders read as heavy arches and short ones as light.
  function arch(L, q) {
    const x1 = X0 + (L / 2) * CW, x2 = X0 + (q + 1 - L / 2) * CW;
    const r = (x2 - x1) / 2;
    return { d: `M${x1},${BASE - 2} A${r},${r * 0.8} 0 0 1 ${x2},${BASE - 2}`, w: 3 + L * 2.4 };
  }
  // Draw order: biggest arches first, so smaller ones sit on top.
  const ORDER = [...Array(n).keys()].filter((q) => pi[q]).sort((a, b) => (b - pi[b]) - (a - pi[a]));

  function render({ S, draw }, st) {
    const inChain = (q) => st.chain && (q === n - 1 || chain.slice(0, -1).some((k) => q === k - 1));
    ORDER.forEach((q) => {
      const L = pi[q], shown = q <= st.upto;
      const tone = !shown ? null : st.chain ? (inChain(q) ? 'ans' : 'idle') : q === st.fresh ? 'front' : 'done';
      const { d, w } = arch(L, q);
      S.put(`arc${q}`, 'path', {
        d, style: `fill:none;stroke-linecap:round;stroke-width:${w};transition:stroke .4s, opacity .4s;` +
          (tone ? `stroke:var(--s-${tone});opacity:${tone === 'idle' ? 0.15 : tone === 'done' ? 0.45 : 0.8}` : 'stroke:transparent;opacity:0'),
      }, 'edges');
    });
    const L = st.fresh !== undefined ? pi[st.fresh] : 0;
    P.split('').forEach((ch, i) => {
      const copy = L && !st.chain && (i < L || (i > st.fresh - L && i <= st.fresh));
      const cls = st.chain ? '' : i === st.fresh ? 'st-cur' : copy ? 'st-front' : i <= st.upto ? 'st-done' : '';
      draw.box(S, `ch${i}`, X0 + i * CW + 3, BASE + 4, CW - 6, 36, ch, cls);
      draw.text(S, `ix${i}`, cx(i), BASE + 58, String(i), { cls: 'v-axis mono', anchor: 'middle' });
      draw.text(S, `pi${i}`, cx(i), BASE + 80, i <= st.upto ? String(pi[i]) : '', { cls: 'v-title mono', anchor: 'middle' });
    });
    draw.text(S, 'ixl', X0 - 8, BASE + 58, 'q', { cls: 'v-axis mono', anchor: 'end' });
    draw.text(S, 'pil', X0 - 8, BASE + 80, 'π', { cls: 'v-title mono', anchor: 'end' });
    return '';
  }

  Walk.define('kmp-arcs', () => ({ title: 'The failure function as arches', w: X0 * 2 + n * CW, h: BASE + 92, steps: steps(), render, speed: 1600 }));
})();
