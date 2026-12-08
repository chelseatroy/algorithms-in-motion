// Lomuto partition around a randomly chosen pivot, one comparison per step. Three regions are always
// visible: the small side (≤ pivot), the big side (> pivot), and the part not looked at yet.
(function () {
  const START = [8, 3, 6, 1, 9, 4, 7, 2, 5];
  const ROLL = 2; // the "random" pivot position for this walkthrough: the 6
  const W = 58, X0 = 40, Y = 150;

  function trace() {
    const a = START.map((v, id) => ({ id, v }));
    const n = a.length, hi = n - 1;
    const steps = [];
    let comps = 0;
    const snap = (x = {}) => ({ a: a.map((c) => ({ ...c })), comps, ...x });
    const pivot = a[ROLL];

    steps.push({
      title: 'Partition nine numbers around a pivot',
      body: `<p>Partitioning is quicksort's one real step: pick a <b>pivot</b>, then rearrange so everything no bigger than the pivot is on its left and everything bigger is on its right.</p>
        <p>First, pick the pivot <b>at random</b>. This time the roll lands on position ${ROLL}: the <b>${pivot.v}</b>.</p>`,
      state: snap({ pivot: pivot.id }),
    });
    [a[ROLL], a[hi]] = [a[hi], a[ROLL]];
    steps.push({
      title: `Move the pivot ${pivot.v} to the end`,
      body: `<p>Park the pivot at the far right, out of the way. Now scan the rest from left to right.</p>
        <p>Two markers do the work. <b>scan</b> visits each number once. <b>boundary</b> marks where the small side ends: everything left of it is ≤ ${pivot.v}.</p>`,
      state: snap({ pivot: pivot.id, i: 0, j: 0, scanned: 0 }),
    });
    let i = 0;
    for (let j = 0; j < hi; j++) {
      comps++;
      const x = a[j];
      if (x.v <= pivot.v) {
        const swapped = i !== j;
        const other = a[i];
        [a[i], a[j]] = [a[j], a[i]];
        i++;
        steps.push({
          title: `${x.v} ≤ ${pivot.v}: small side`,
          body: swapped
            ? `<p>${x.v} is no bigger than the pivot, so it belongs on the small side. Swap it with ${other.v}, the first number of the big side, and move the boundary one place right.</p>`
            : `<p>${x.v} is no bigger than the pivot, so it belongs on the small side. It's already right at the boundary, so just move the boundary one place right.</p>`,
          state: snap({ pivot: pivot.id, i, j: j + 1, scanned: j + 1, cur: x.id }),
        });
      } else {
        steps.push({
          title: `${x.v} > ${pivot.v}: big side`,
          body: `<p>${x.v} is bigger than the pivot. It can stay exactly where it is: the big side just grows by one. The boundary doesn't move.</p>`,
          state: snap({ pivot: pivot.id, i, j: j + 1, scanned: j + 1, cur: x.id }),
        });
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    steps.push({
      title: `Swap the pivot to the boundary`,
      body: `<p>Every number has been compared with the pivot once: <b>${comps} comparisons for ${n} numbers</b>. Now swap the pivot into the boundary spot.</p>
        <p>The pivot is in its <b>final sorted position</b> (green): ${i} numbers are smaller and ${hi - i} are bigger. Quicksort now sorts each side on its own, and the two sides never need to be compared with each other.</p>`,
      state: snap({ pivot: pivot.id, i, scanned: hi, placed: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const n = st.a.length, hi = n - 1;
    const scanned = st.scanned ?? -1;
    const items = st.a.map((c, k) => {
      let cls = '';
      if (c.id === st.pivot) cls = st.placed ? 'st-ans' : 'st-front';
      else if (c.id === st.cur) cls = 'st-cur';
      else if (scanned >= 0 && k < st.i) cls = 'st-done';
      return { id: c.id, v: c.v, cls };
    });
    // The regions: small side (blue), big side (grey), not looked at yet (no region).
    if (scanned >= 0) {
      S.put('small', 'rect', { x: X0 - 6, y: Y - 6, width: Math.max(0, st.i * W - 4), height: 56, rx: 10, cls: 'v-region blue' }, 'bg');
      const bigStart = st.placed ? st.i + 1 : st.i, bigEnd = st.placed ? n : scanned;
      S.put('big', 'rect', { x: X0 + bigStart * W - 6, y: Y - 6, width: Math.max(0, (bigEnd - bigStart) * W - 4), height: 56, rx: 10, cls: 'v-region gray' }, 'bg');
      const label = (key, from, to, text, cls) => draw.text(S, key, X0 + ((from + to) / 2) * W - 6, Y + 88, to > from ? text : '', { cls: `v-title ${cls}`, anchor: 'middle' });
      label('ls', 0, st.i, '≤ pivot', 'v-txt-blue');
      label('lb', bigStart, bigEnd, '> pivot', '');
      label('lu', st.placed ? n : scanned, st.placed ? n : hi, 'not looked at yet', '');
    }
    draw.row(S, items, { x: X0, y: Y, w: W - 8, h: 48, gap: 8, prefix: 'pt', index: true });
    if (st.j !== undefined && !st.placed) {
      draw.ptr(S, 'b', X0 + st.i * W + (W - 8) / 2 - 4, Y - 14, 'boundary', { cls: 'blue' });
      if (st.j < hi) draw.ptr(S, 's', X0 + st.j * W + (W - 8) / 2 - 4, Y - 52, 'scan');
    }
    draw.text(S, 'cnt', 560, 30, `comparisons: ${st.comps}`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  Walk.define('partition', () => ({ title: 'Partition around a random pivot', w: 570, h: 280, steps: trace(), render, speed: 1700 }));
})();
