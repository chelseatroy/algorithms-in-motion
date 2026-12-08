// Merge sort: split all the way down, then merge back up. The cells physically move, so you can follow each number.
(function () {
  const A = [38, 27, 43, 3, 9, 82, 10, 5];
  const N = A.length, W = 52, G = 16, X0 = 24, Y0 = 34, DY = 78;

  function trace() {
    const el = A.map((v, id) => ({ id, v, row: 0, col: id, seg: 0 }));
    const steps = [];
    let comps = 0;
    const snap = (cls = {}, extra = {}) => ({ el: el.map((e) => ({ ...e, cls: cls[e.id] || '' })), comps, ...extra });

    steps.push({
      title: 'Sort eight numbers by splitting them up',
      body: `<p>Merge sort has one idea: <b>sorting two short lists and merging them is easier than sorting one long list.</b></p>
        <p>First it splits the list in half, again and again, until every piece is a single number.</p>`,
      state: snap(),
    });
    for (let d = 1; d <= 3; d++) {
      const size = N >> d;
      el.forEach((e) => { e.row = d; e.seg = Math.floor(e.col / size); });
      steps.push({
        title: d < 3 ? `Split into ${1 << d} pieces of ${size}` : 'Split into single numbers',
        body: d < 3
          ? `<p>Each piece is cut in half. No comparing happens yet: splitting is just picking a midpoint.</p>`
          : `<p>Every piece is now one number, and <b>a single number is already sorted</b>. This is the base case. Now the real work starts: merging back up.</p>`,
        state: snap(),
      });
    }

    // Merge two sorted runs at row d+1 into row d. Returns per-take steps if `detailed`.
    function merge(d, k, detailed) {
      const size = N >> d, half = size / 2, lo = k * size;
      const pick = (a, b) => el.filter((e) => e.row === d + 1 && e.col >= a && e.col < b).sort((x, y) => x.col - y.col);
      const L = pick(lo, lo + half), R = pick(lo + half, lo + size);
      const inputs = [...L, ...R].map((e) => e.id);
      let i = 0, j = 0, p = lo, local = 0;
      const base = () => Object.fromEntries(inputs.map((id) => [id, 'st-front']));
      while (i < L.length || j < R.length) {
        let take, why;
        if (i < L.length && j < R.length) {
          comps++; local++;
          if (L[i].v <= R[j].v) { take = L[i++]; why = `${take.v} ≤ ${R[j].v}`; } else { take = R[j++]; why = `${take.v} < ${L[i].v}`; }
        } else {
          take = i < L.length ? L[i++] : R[j++];
          why = 'the other side is empty, so no comparison is needed';
        }
        take.row = d; take.col = p++; take.seg = k;
        if (detailed) {
          const cls = base();
          el.filter((e) => e.row === d && e.seg === k && inputs.includes(e.id)).forEach((e) => { cls[e.id] = 'st-done'; });
          cls[take.id] = 'st-cur';
          const fronts = {};
          if (i < L.length) fronts.L = L[i].id;
          if (j < R.length) fronts.R = R[j].id;
          steps.push({
            title: `Take ${take.v}`,
            body: `<p>Compare the front of each half and take the smaller one: <b>${why}</b>. Only the two fronts ever need comparing, because each half is already sorted.</p>`,
            state: snap(cls, { fronts }),
          });
        }
      }
      return { inputs, local };
    }

    // Bottom levels: one step per merge.
    for (const d of [2, 1]) {
      for (let k = 0; k < (1 << d); k++) {
        const { inputs, local } = merge(d, k, false);
        const cls = Object.fromEntries(inputs.map((id) => [id, 'st-done']));
        const vals = el.filter((e) => inputs.includes(e.id)).sort((a, b) => a.col - b.col).map((e) => e.v);
        steps.push({
          title: `Merge into ${vals.join(', ')}`,
          body: d === 2 && k === 0
            ? `<p>Two sorted pieces merge into one sorted piece: repeatedly take the smaller of the two front numbers. (${local} comparison${local > 1 ? 's' : ''} here.)</p>`
            : `<p>${local} comparison${local > 1 ? 's' : ''}. Every merge works the same way; the next step slows the last one down so you can watch it.</p>`,
          state: snap(cls),
        });
      }
    }
    steps.push({
      title: 'The last merge, one number at a time',
      body: `<p>Two sorted halves of four. Keep a finger on the front of each.</p>`,
      state: snap(Object.fromEntries(el.map((e) => [e.id, 'st-front'])), { fronts: { L: el.find((e) => e.row === 1 && e.col === 0).id, R: el.find((e) => e.row === 1 && e.col === 4).id } }),
    });
    merge(0, 0, true);
    steps.push({
      title: `Sorted, with ${comps} comparisons`,
      body: `<p>Every level of merging touches each of the 8 numbers once, and there are 3 levels (8 → 4 → 2 → 1 halvings). So the work is about 8 × 3.</p>
        <p>For n numbers: about n work per level, and log₂ n levels. That's <b>n log n</b>, far less than insertion sort's n² on big inputs.</p>`,
      state: snap(Object.fromEntries(el.map((e) => [e.id, 'st-ans']))),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    st.el.forEach((e) => {
      const x = X0 + e.col * W + segOffset(e.row, e.col);
      S.put(`ms:${e.id}`, 'g', { cls: `v-cell ${e.cls}`, pos: [x, Y0 + e.row * DY] }, 'nodes');
      S.put(`ms:${e.id}:r`, 'rect', { parent: `ms:${e.id}`, width: W - 8, height: 42, rx: 6 });
      S.put(`ms:${e.id}:t`, 'text', { parent: `ms:${e.id}`, x: (W - 8) / 2, y: 26, 'text-anchor': 'middle', text: e.v });
    });
    if (st.fronts) {
      for (const side of ['L', 'R']) {
        const id = st.fronts[side];
        if (id === undefined) continue;
        const e = st.el[id];
        draw.ptr(S, `f${side}`, X0 + e.col * W + segOffset(e.row, e.col) + (W - 8) / 2, Y0 + e.row * DY + 44, side === 'L' ? 'left front' : 'right front', { below: true, cls: 'st-front' });
      }
    }
    draw.text(S, 'cnt', 628, 24, `comparisons: ${st.comps}`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  // Pieces at deeper rows are spread apart, so the splits are visible as gaps.
  function segOffset(row, col) {
    let off = 0;
    for (let d = 1; d <= row; d++) off += Math.floor(col / (N >> d)) * G;
    return off;
  }

  Walk.define('merge-sort', () => ({ title: 'Merge sort', w: 640, h: 330, stacked: true, steps: trace(), render, speed: 1300 }));
})();
