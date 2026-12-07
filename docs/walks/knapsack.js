// 0/1 knapsack, row by row: each row adds one item to the set we may choose from.
(function () {
  const ITEMS = [
    { name: 'lantern', w: 2, v: 1 }, { name: 'stove', w: 3, v: 4 }, { name: 'tent', w: 4, v: 5 }, { name: 'camera', w: 5, v: 7 },
  ];
  const CAP = 7;
  const CW = 46, CH = 40, X0 = 250, Y0 = 70;

  function trace() {
    const n = ITEMS.length;
    const K = Array.from({ length: n + 1 }, () => Array(CAP + 1).fill(null));
    const steps = [];
    const snap = (x = {}) => ({ K: K.map((r) => r.slice()), ...x });
    steps.push({
      title: 'Pack the most value into 7 kg',
      body: `<p>Four items, each with a weight and a value, and a pack that holds ${CAP} kg. Each item is either in or out (that's the "0/1"). Which items give the most value?</p>
        <p>The subproblem: <b>K[i][c]</b> = the best value using only the first <i>i</i> items with a capacity of <i>c</i>. Row <i>i</i> allows one more item than the row above it.</p>
        <p class="aside">Before you step: the camera has the best value per kilogram. Is it in the best pack?</p>`,
      state: snap(),
    });
    for (let c = 0; c <= CAP; c++) K[0][c] = 0;
    steps.push({ title: 'Row 0: no items, no value', body: '<p>With no items to choose from, the best value is 0 at every capacity.</p>', state: snap({ row: 0 }) });
    for (let i = 1; i <= n; i++) {
      const it = ITEMS[i - 1];
      for (let c = 0; c < it.w && c <= CAP; c++) K[i][c] = K[i - 1][c];
      steps.push({
        title: `Row ${i} adds the ${it.name} (${it.w} kg, $${it.v})`,
        body: `<p>For capacities below ${it.w} the ${it.name} can't fit, so the best we can do is whatever row ${i - 1} could do: those cells are copied straight down.</p>`,
        state: snap({ row: i, item: i - 1, copied: it.w }),
      });
      for (let c = it.w; c <= CAP; c++) {
        const skip = K[i - 1][c], take = it.v + K[i - 1][c - it.w];
        K[i][c] = Math.max(skip, take);
        steps.push({
          title: `K[${i}][${c}]: the ${it.name} with capacity ${c}`,
          body: `<p>Two choices for the ${it.name}:</p>
            <div class="calc">skip it:  K[${i - 1}][${c}] = ${skip}<br>take it:  $${it.v} + K[${i - 1}][${c} − ${it.w}] = ${it.v} + ${K[i - 1][c - it.w]} = ${take}</div>
            <p>${take > skip ? `Taking it wins: <b>${take}</b>.` : take === skip ? `A tie at <b>${skip}</b>.` : `Skipping it wins: <b>${skip}</b>.`}${c === CAP && i === n ? ' This is the last cell: the answer.' : ''}</p>
            ${i === 2 && c === it.w ? '<p class="aside">"Take it" looks up the row <i>above</i> (items before this one), at the capacity left after packing it. Looking above is what stops an item from being packed twice.</p>' : ''}`,
          state: snap({ row: i, item: i - 1, cur: [i, c], deps: [[i - 1, c, 'skip'], [i - 1, c - it.w, `+$${it.v}`]] }),
        });
      }
    }
    let c = CAP;
    const taken = [], path = [];
    for (let i = n; i >= 1; i--) {
      path.push([i, c]);
      if (K[i][c] !== K[i - 1][c]) { taken.push(i - 1); c -= ITEMS[i - 1].w; }
    }
    path.push([0, c]);
    const tw = taken.reduce((s, k) => s + ITEMS[k].w, 0);
    steps.push({
      title: `Best value: $${K[n][CAP]}`,
      body: `<p>Walk back up from the corner. Where a cell differs from the one above it, that row's item was taken, and we jump left by its weight. Where it's the same, the item was skipped.</p>
        <div class="calc">${taken.slice().reverse().map((k) => `${ITEMS[k].name} (${ITEMS[k].w} kg, $${ITEMS[k].v})`).join(' + ')}<br>= ${tw} kg, $${K[n][CAP]}</div>
        <p>The camera, with the best value per kilogram, is <b>not</b> in the best pack. Taking it leaves 2 kg, which only fits the lantern: $8 in total. Greedy rules fail here, and the table doesn't have to guess.</p>`,
      state: snap({ path, taken }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const n = ITEMS.length;
    const onPath = new Set((st.path || []).map(([i, j]) => `${i},${j}`));
    const isDep = new Set((st.deps || []).map(([i, j]) => `${i},${j}`));
    draw.grid(S, {
      x: X0, y: Y0, w: CW, h: CH, rows: n + 1, cols: CAP + 1,
      val: (i, j) => st.K[i][j] ?? '',
      cls: (i, j) => {
        if (st.cur && st.cur[0] === i && st.cur[1] === j) return 'st-cur';
        if (onPath.has(`${i},${j}`)) return 'st-ans';
        if (isDep.has(`${i},${j}`)) return 'st-front';
        if (st.copied && i === st.row && j < st.copied) return 'st-front';
        if (st.row === 0 && i === 0) return 'st-front';
        return st.K[i][j] === null ? '' : 'st-done';
      },
      colLabels: [...Array(CAP + 1).keys()], rowLabels: ['0', ...ITEMS.map((_, k) => k + 1)],
    });
    draw.text(S, 'cap', X0 + ((CAP + 1) * CW) / 2, 30, 'capacity c (kg) →', { cls: 'v-cap', anchor: 'middle' });
    // The item list, left of the table, one line per row.
    draw.text(S, 'ih', 20, Y0 - 8, 'item       kg  value', { cls: 'v-axis mono' }).setAttribute('style', 'white-space:pre');
    ITEMS.forEach((it, k) => {
      const y = Y0 + (k + 1) * CH;
      const cls = st.taken && st.taken.includes(k) ? 'st-ans' : st.item === k ? 'st-cur' : '';
      S.put(`it:${k}`, 'g', { cls: `v-cell ${cls}`, pos: [10, y] }, 'nodes');
      S.put(`it:${k}:r`, 'rect', { parent: `it:${k}`, width: 196, height: CH - 4, rx: 6 });
      S.put(`it:${k}:t`, 'text', { parent: `it:${k}`, x: 10, y: CH / 2 + 3, text: `${k + 1} ${it.name.padEnd(8)} ${it.w}   $${it.v}`, cls: 'mono', style: 'white-space:pre' });
    });
    if (st.cur) {
      st.deps.forEach(([i, j, lab], k) => {
        S.put(`dep:${k}`, 'text', { cls: 'v-deplab', x: X0 + j * CW + 3, y: Y0 + i * CH + 11, text: lab }, 'top');
      });
    }
    return '';
  }

  Walk.define('knapsack', () => ({ title: '0/1 knapsack, row by row', w: 640, h: 290, steps: trace(), render, speed: 1500 }));
})();
