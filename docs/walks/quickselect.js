// Quickselect for the median of 11 numbers: partition around a random pivot, then keep only the side that
// must contain the answer. The live range shrinks each round; discarded numbers fade out.
(function () {
  const START = [41, 17, 88, 5, 62, 30, 74, 12, 56, 93, 25];
  const K = 5; // position 5 in sorted order (counting from 0): the 6th smallest, the median of 11
  const SEED = 2;
  const W = 50, X0 = 24, Y = 120;

  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function trace() {
    const rand = rng(SEED);
    const a = START.map((v, id) => ({ id, v }));
    const steps = [];
    const gone = new Set();
    const sizes = [];
    let comps = 0, lo = 0, hi = a.length - 1;
    const snap = (x = {}) => ({ a: a.map((c) => ({ ...c })), gone: [...gone], comps, sizes: sizes.slice(), lo, hi, ...x });
    steps.push({
      title: 'Find the median of 11 numbers',
      body: `<p>The median of 11 numbers is the 6th smallest: position ${K} if you count from 0 in sorted order. Sorting would find it, but sorting does far more work than one answer needs.</p>
        <p>Quickselect partitions like quicksort, then <b>throws away the side that can't contain the answer</b>.</p>`,
      state: snap(),
    });
    for (;;) {
      sizes.push(hi - lo + 1);
      const r = lo + Math.floor(rand() * (hi - lo + 1));
      const pivot = a[r];
      steps.push({
        title: `Range of ${hi - lo + 1}: the random pivot is ${pivot.v}`,
        body: `<p>The answer is somewhere in the amber range. Pick a pivot from it at random: <b>${pivot.v}</b>.</p>`,
        state: snap({ pivot: pivot.id }),
      });
      // Lomuto partition of a[lo..hi] around the pivot.
      [a[r], a[hi]] = [a[hi], a[r]];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comps++;
        if (a[j].v <= pivot.v) { [a[i], a[j]] = [a[j], a[i]]; i++; }
      }
      [a[i], a[hi]] = [a[hi], a[i]];
      const p = i;
      if (p === K) {
        steps.push({
          title: `${pivot.v} lands at position ${p}: found it`,
          body: `<p>${hi === lo ? `Only one number is left, so it needs no comparisons: ${pivot.v} is at position ${p}` : `After partitioning (${hi - lo} comparisons), ${pivot.v} is at position ${p}`}, which is exactly the position we want. <b>${pivot.v} is the median.</b></p>
            <p>The numbers on either side still aren't sorted, and they never need to be.</p>`,
          state: snap({ pivot: pivot.id, found: true, p }),
        });
        break;
      }
      const keepLeft = K < p;
      steps.push({
        title: `${pivot.v} lands at position ${p}, so the answer is to the ${keepLeft ? 'left' : 'right'}`,
        body: `<p>Partitioning took ${hi - lo} comparisons and put ${pivot.v} at position ${p}. We want position ${K}, which is ${keepLeft ? 'smaller' : 'bigger'}, so the answer must be on the ${keepLeft ? 'left' : 'right'} side.</p>
          <p><b>Throw away</b> the pivot and everything on the ${keepLeft ? 'right' : 'left'}. Unlike quicksort, quickselect never looks at that side again.</p>`,
        state: snap({ pivot: pivot.id, p }),
      });
      const drop = keepLeft ? [p, hi] : [lo, p];
      for (let q = drop[0]; q <= drop[1]; q++) gone.add(a[q].id);
      if (keepLeft) hi = p - 1; else lo = p + 1;
    }
    steps.push({
      title: `Done: ${comps} comparisons`,
      body: `<p>The ranges it searched had sizes ${sizes.join(', ')}. Each round only works on what's left, and with random pivots what's left shrinks fast.</p>
        <p>Merge sort needs 28 comparisons to sort these 11 numbers. Quickselect needed ${comps}, and the gap widens as the list grows: on average quickselect does a small multiple of n work, while sorting does n log n.</p>`,
      state: snap({ done: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const gone = new Set(st.gone);
    const items = st.a.map((c, k) => {
      let cls = '';
      if (gone.has(c.id)) cls = 'st-bad';
      else if (c.id === st.pivot) cls = st.found ? 'st-ans' : 'st-cur';
      else if (st.done && c.id === st.a[K].id) cls = 'st-ans';
      else if (!st.done && k >= st.lo && k <= st.hi) cls = 'st-front';
      return { id: c.id, v: c.v, cls };
    });
    draw.row(S, items, { x: X0, y: Y, w: W - 6, h: 46, gap: 6, prefix: 'qs', index: true });
    const kx = X0 + K * W + (W - 6) / 2;
    draw.ptr(S, 'k', kx, Y + 70, 'the position we want', { below: true, cls: 'green' });
    draw.text(S, 'cnt', X0 + 11 * W - 6, 30, `comparisons: ${st.comps}`, { cls: 'v-cap', anchor: 'end' });
    draw.text(S, 'sz', X0, 30, st.sizes.length ? `range sizes: ${st.sizes.join(' → ')}` : '', { cls: 'v-cap', anchor: 'start' });
    return '';
  }

  Walk.define('quickselect', () => ({ title: 'Quickselect: finding the median', w: 580, h: 240, steps: trace(), render, speed: 2000 }));
})();
