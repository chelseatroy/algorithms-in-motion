// Small multiples (after Tufte): three pivot rules × three inputs, each cell a dot plot of the list
// (position across, value up). Every step gives all nine sorts the same budget of comparisons, so the
// eye can compare them directly. A sorted list is a straight diagonal.
(function () {
  const HALF = 100, N = 2 * HALF;     // organ pipe 1..100, 100..1: 200 numbers
  const BUDGETS = [0, 400, 900, 1800, 4000, 7000, 10000];

  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const organ = [...Array(HALF).keys()].map((i) => i + 1).concat([...Array(HALF).keys()].map((i) => HALF - i));
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const INPUTS = [
    { name: 'shuffled', a: shuffle(organ, rng(5)) },
    { name: 'already sorted', a: organ.slice().sort((x, y) => x - y) },
    { name: 'organ pipe', a: organ },
  ];
  const RULES = [
    { name: 'first item', pick: (lo) => lo },
    { name: 'middle item', pick: (lo, hi) => lo + ((hi - lo) >> 1) },
    { name: 'random item', pick: (lo, hi, r) => lo + Math.floor(r() * (hi - lo)) },
  ];

  // Quicksort exactly as in the chapter's Python: the pivot is compared with every other item in its range,
  // and the range is rewritten as [smaller, copies of the pivot, bigger], each keeping its order.
  // Returns snapshots of the list at each comparison budget.
  function run(input, rule, seed) {
    const a = input.slice(), r = rng(seed), todo = [[0, a.length]];
    let comps = 0, b = 0;
    const snaps = [];
    const snap = () => snaps.push({ a: a.slice(), comps, done: todo.every(([l, h]) => h - l <= 1) });
    while (todo.length) {
      const [lo, hi] = todo.pop();
      if (hi - lo <= 1) continue;
      const pv = a[rule.pick(lo, hi, r)];
      const seg = a.slice(lo, hi);
      const less = seg.filter((x) => x < pv), same = seg.filter((x) => x === pv), more = seg.filter((x) => x > pv);
      // Snapshot before any pass that would go over the next budget, so no cell ever exceeds it.
      while (b < BUDGETS.length && comps + (hi - lo - 1) > BUDGETS[b]) { todo.push([lo, hi]); snap(); todo.pop(); b++; }
      comps += hi - lo - 1;
      a.splice(lo, hi - lo, ...less, ...same, ...more);
      todo.push([lo, lo + less.length], [lo + less.length + same.length, hi]);
    }
    while (b < BUDGETS.length) { snap(); b++; }
    return { snaps, total: comps };
  }

  const RUNS = RULES.map((rule, ri) => INPUTS.map((inp, ii) => run(inp.a, rule, 100 + ri * 10 + ii)));

  function steps() {
    const out = [{
      title: 'Nine sorts at once',
      body: `<p>Each small picture is a list of 200 numbers: <b>position across, value up</b>. A shuffled list is a cloud. The organ pipe is a peak. A sorted list is a straight diagonal line.</p>
        <p>Rows are pivot rules, columns are inputs. At every step, all nine sorts get <b>the same number of comparisons</b>, so you can compare them at a glance.</p>`,
      state: { b: 0 },
    }];
    for (let b = 1; b < BUDGETS.length; b++) {
      const stuck = RUNS.flat().filter((x) => !x.snaps[b].done).length;
      out.push({
        title: `After ${BUDGETS[b].toLocaleString()} comparisons`,
        body: b === 1
          ? `<p>Quicksort's first passes split each list around a pivot. Wherever the pivot was a good one, you can see the list break into a low block and a high block.</p>`
          : stuck > 3 ? `<p>${9 - stuck ? `<b>${9 - stuck} of 9 are sorted</b> (green). ` : ''}Wherever pivots land near the middle, the list comes into order block by block, and each block gets smaller fast.</p>`
            : stuck === 3 && b > 3 ? `<p>Still going. Each pass costs almost as much as the last, because it shrinks the range by only two numbers. The rest of the list waits its turn, unsorted.</p>`
            : stuck === 3 ? `<p><b>6 of 9 are sorted</b>, all for under 1,800 comparisons. The 3 still going are each a fixed rule meeting the input that defeats it. Every pivot is the smallest or largest number left, so each pass peels just one pair of numbers off the end, and the rest of the picture barely moves.</p><p>The strangest is first item on the already-sorted list. It looks finished because it <i>was</i> finished before the sort began, but quicksort can't know that, and it's grinding through it pair by pair.</p>`
              : `<p>At last, all nine are sorted. The three stuck sorts each needed exactly 10,000 comparisons, against fewer than 1,800 for every other cell.</p>`,
        state: { b },
      });
    }
    out.push({
      title: 'Each fixed rule has a nemesis; random has none',
      body: `<p>The bottom row, the random pivot, finishes all three inputs at about the same cost. The first-item rule is stuck on two inputs, and the middle-item rule on one. Those three finished too, but only after ${(RUNS[0][1].total).toLocaleString()} comparisons each: about ${Math.round(RUNS[0][1].total / (RUNS.flat().filter((x) => x.total < 5000).reduce((s, x) => s + x.total, 0) / 6))} times the work of the others.</p>
        <p>The random row has no nemesis. Whatever list it's given, it behaves like the shuffled one.</p>`,
      state: { b: BUDGETS.length - 1, final: true },
    });
    return out;
  }

  const X0 = 112, Y0 = 52, CW = 196, CH = 118, GX = 16, GY = 30, PW = 170, PH = 84;

  function render({ S, draw }, st) {
    INPUTS.forEach((inp, ii) => draw.text(S, `col${ii}`, X0 + ii * (CW + GX) + CW / 2, Y0 - 14, inp.name, { cls: 'v-title', anchor: 'middle' }));
    RULES.forEach((rule, ri) => {
      draw.text(S, `row${ri}`, X0 - 12, Y0 + ri * (CH + GY) + CH / 2 + 4, rule.name, { cls: 'v-title', anchor: 'end' });
      INPUTS.forEach((inp, ii) => {
        const sn = RUNS[ri][ii].snaps[st.b], x0 = X0 + ii * (CW + GX), y0 = Y0 + ri * (CH + GY);
        const tone = sn.done ? 'ans' : 'idle';
        S.put(`cell${ri}${ii}`, 'rect', { x: x0, y: y0, width: CW, height: CH, rx: 8,
          style: `fill:var(--s-${tone}-fill);stroke:var(--s-${tone});stroke-width:${sn.done ? 2 : 1};transition:fill .4s, stroke .4s` }, 'bg');
        const px = x0 + (CW - PW) / 2, py = y0 + 8;
        let d = '';
        sn.a.forEach((v, k) => {
          const x = px + (k / (N - 1)) * PW, y = py + PH - ((v - 1) / (HALF - 1)) * PH;
          d += `M${x.toFixed(1)},${y.toFixed(1)}h1.6v1.6h-1.6z`;
        });
        S.put(`dots${ri}${ii}`, 'path', { d, style: `fill:var(--ink);stroke:var(--ink);stroke-width:0.6` }, 'nodes');
        const label = sn.done ? `sorted: ${RUNS[ri][ii].total.toLocaleString()} comparisons` : `${sn.comps.toLocaleString()} so far`;
        draw.text(S, `lab${ri}${ii}`, x0 + CW / 2, y0 + CH - 6, label, { cls: `v-cap ${sn.done ? 'v-txt-green' : ''}`, anchor: 'middle' });
      });
    });
    draw.text(S, 'budget', X0 + 3 * CW + 2 * GX, 18, `up to ${BUDGETS[st.b].toLocaleString()} comparisons each`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  Walk.define('sort-multiples', () => ({
    title: 'Three pivot rules, three inputs, side by side', w: X0 + 3 * CW + 2 * GX + 6, h: Y0 + 3 * CH + 2 * GY + 8,
    stacked: true, speed: 2200, steps: steps(), render,
  }));
})();
