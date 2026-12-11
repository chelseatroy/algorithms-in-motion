// Pictures and walkthroughs for Advanced Dynamic Programming: Gilbert and Moore's alphabetical codes,
// Knuth's narrower search for the best split, and the divide-and-conquer speedup.
(function () {
  const D = () => Walk.draw;

  // Table I of Gilbert and Moore (1959): the letters of English, with the space, and their probabilities.
  const TABLE = [['␣', .1859], ['A', .0642], ['B', .0127], ['C', .0218], ['D', .0317], ['E', .1031], ['F', .0208], ['G', .0152], ['H', .0467], ['I', .0575], ['J', .0008], ['K', .0049], ['L', .0321], ['M', .0198], ['N', .0574], ['O', .0632], ['P', .0152], ['Q', .0008], ['R', .0484], ['S', .0514], ['T', .0796], ['U', .0228], ['V', .0083], ['W', .0175], ['X', .0013], ['Y', .0164], ['Z', .0005]];

  // The best alphabetical code: cost[i][j] for letters i..j, and the best split.
  function alphabetical(w, knuth, log) {
    const n = w.length, pre = [0];
    w.forEach((x) => pre.push(pre[pre.length - 1] + x));
    const W = (i, j) => pre[j + 1] - pre[i];
    const cost = w.map(() => Array(n).fill(0)), opt = w.map((_, i) => Array(n).fill(i));
    let tried = 0;
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        const lo = knuth ? opt[i][j - 1] : i, hi = knuth ? Math.min(opt[i + 1][j], j - 1) : j - 1;
        let best = Infinity, bk = lo;
        for (let k = lo; k <= hi; k++) { tried++; const c = cost[i][k] + cost[k + 1][j]; if (c < best - 1e-12) { best = c; bk = k; } }
        cost[i][j] = best + W(i, j); opt[i][j] = bk;
        if (log) log.push({ i, j, lo, hi, k: bk, c: cost[i][j], tried });
      }
    }
    const codes = {};
    (function walk(i, j, p) { if (i === j) { codes[i] = p; return; } const k = opt[i][j]; walk(i, k, p + '0'); walk(k + 1, j, p + '1'); })(0, n - 1, '');
    return { cost: cost[0][n - 1], opt, codes, tried };
  }
  function huffmanCodes(w) {
    let forest = w.map((p, i) => ({ p, leaves: [i] })), codes = w.map(() => '');
    while (forest.length > 1) {
      forest.sort((a, b) => a.p - b.p);
      const [a, b] = forest.splice(0, 2);
      a.leaves.forEach((i) => { codes[i] = '0' + codes[i]; });
      b.leaves.forEach((i) => { codes[i] = '1' + codes[i]; });
      forest.push({ p: a.p + b.p, leaves: [...a.leaves, ...b.leaves] });
    }
    return codes;
  }

  // ------------------------------------------------------------ the opener: compare coded words digit by digit

  Walk.define('reel-alphabetical', () => {
    const w = TABLE.map((t) => t[1]), idx = (ch) => TABLE.findIndex((t) => t[0] === ch);
    const alpha = alphabetical(w).codes, huff = huffmanCodes(w);
    const enc = (word, codes) => word.split('').map((ch) => codes[idx(ch)]);
    const words = ['HAT', 'HEN'];
    const frames = [];
    const show = (name, codes, verdictOk) => {
      const a = enc(words[0], codes).join(''), b = enc(words[1], codes).join('');
      let d = 0; while (d < a.length && a[d] === b[d]) d++;
      return { name, parts: [enc(words[0], codes), enc(words[1], codes)], diff: d, first: a[d] < b[d] ? 0 : 1 };
    };
    frames.push({ intro: true, msg: [`${words[0]} comes before ${words[1]} in a dictionary.`, 'Code each letter in binary, and compare the', 'two coded words digit by digit, as numbers.'] });
    const A = show('An alphabetical code', alpha), H = show('Huffman’s code', huff);
    frames.push({ row: A, msg: ['With an alphabetical code, the first digit that', `differs puts ${words[A.first]} first: the right order,`, 'without decoding anything.'] });
    frames.push({ row: A, row2: H, msg: ['Huffman’s code is shorter on average, but', `its first difference puts ${words[H.first]} first:`, H.first === 0 ? 'right this time, by luck.' : 'the wrong order.'] });
    return {
      reel: true, title: 'Comparing coded words', w: 740, h: 330, maxw: 740, frames, ms: 2600, hold: 6000,
      render({ S }, f) {
        const d = D();
        const drawRow = (key, row, y) => {
          d.text(S, `${key}n`, 20, y - 14, row.name, { cls: 'v-axis' });
          row.parts.forEach((parts, wi) => {
            let x = 110, pos = 0;
            d.text(S, `${key}w${wi}`, 20, y + 18 + wi * 34, words[wi], { cls: 'v-title mono' });
            parts.forEach((code, li) => {
              for (const ch of code) {
                const cls = pos === row.diff ? 'st-cur' : pos < row.diff ? 'st-done' : '';
                S.put(`${key}c${wi}_${pos}`, 'g', { cls: `v-cell ${cls}`, pos: [x, y + wi * 34] }, 'nodes');
                S.put(`${key}c${wi}_${pos}:r`, 'rect', { parent: `${key}c${wi}_${pos}`, width: 15, height: 24, rx: 3 });
                S.put(`${key}c${wi}_${pos}:t`, 'text', { parent: `${key}c${wi}_${pos}`, x: 7.5, y: 17, 'text-anchor': 'middle', text: ch, cls: 'mono' });
                x += 16; pos++;
              }
              x += 8;
            });
          });
        };
        if (f.row) drawRow('a', f.row, 50);
        if (f.row2) drawRow('h', f.row2, 170);
        f.msg.forEach((m, i) => d.text(S, `m${i}`, f.intro ? 110 : 20, (f.intro ? 120 : 256) + 24 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // ------------------------------------------------------------ the table, diagonal by diagonal, two ways

  const SMALL = TABLE.slice(0, 7);
  function tableSteps(knuth) {
    const w = SMALL.map((t) => t[1]), log = [], res = alphabetical(w, knuth, log), n = w.length;
    const steps = [{
      title: knuth ? 'Only between the neighbours’ splits' : 'Try every split',
      body: knuth
        ? '<p>The same table, filled in the same order. But now, for the letters i to j, only the splits from the best split for i to j − 1 up to the best split for i + 1 to j are tried: the two cells beside it, to the left and below.</p>'
        : `<p>Cell (i, j) will hold the cheapest alphabetical code for the letters from i to j, and the best place to split them: the green number. One letter alone costs 0. Fill in pairs, then threes, and so on, up to all ${n}. Each cell tries every split.</p>`,
      state: { upto: -1 },
    }];
    log.forEach((e, s) => {
      steps.push({
        title: `${SMALL[e.i][0]} to ${SMALL[e.j][0]}: ${e.hi - e.lo + 1} split${e.hi === e.lo ? '' : 's'} tried`,
        body: `<p>Split ${SMALL.slice(e.i, e.j + 1).map((t) => t[0]).join('')} after ${SMALL[e.k][0]}: the cheapest of the splits tried, ${e.hi === e.lo ? `only ${SMALL[e.lo][0]}` : `${SMALL[e.lo][0]} to ${SMALL[e.hi][0]}`}. Cost ${e.c.toFixed(4)}.</p>` +
          (s === log.length - 1 ? `<p>All ${n} letters: cost ${e.c.toFixed(4)}, and ${e.tried} splits tried in all.${knuth ? ' Switch to “Try every split” to compare.' : ''}</p>` : `<p>Splits tried so far: ${e.tried}.</p>`),
        state: { upto: s, log },
      });
    });
    return steps;
  }

  Walk.define('alpha-table', () => ({
    mount(host, mount) {
      const MODES = { all: 'Try every split (Gilbert and Moore)', knuth: 'Only between neighbours’ splits (Knuth)' };
      const build = (mode) => {
        const w = mount(host, {
          title: 'The best split for every run of letters', w: 560, h: 360, steps: tableSteps(mode === 'knuth'),
          render({ S }, st) {
            const d = D(), n = SMALL.length, C = 62, X0 = 70, Y0 = 50;
            SMALL.forEach(([ch], j) => d.text(S, `cl${j}`, X0 + j * C + C / 2, Y0 - 10, `to ${ch}`, { cls: 'v-axis', anchor: 'middle' }));
            SMALL.forEach(([ch], i) => d.text(S, `rl${i}`, X0 - 10, Y0 + i * 40 + 24, `from ${ch}`, { cls: 'v-axis', anchor: 'end' }));
            const done = new Map();
            (st.log || []).slice(0, st.upto + 1).forEach((e) => done.set(`${e.i},${e.j}`, e));
            const cur = st.log && st.upto >= 0 ? st.log[st.upto] : null;
            for (let i = 0; i < n; i++) {
              for (let j = i; j < n; j++) {
                const e = done.get(`${i},${j}`), isCur = cur && cur.i === i && cur.j === j;
                const neighbour = cur && ((i === cur.i && j === cur.j - 1) || (i === cur.i + 1 && j === cur.j));
                const cls = isCur ? 'st-cur' : neighbour ? 'st-front' : e || i === j ? 'st-done' : '';
                S.put(`t${i}_${j}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + j * C, Y0 + i * 40], fadeIn: false }, 'nodes');
                S.put(`t${i}_${j}:r`, 'rect', { parent: `t${i}_${j}`, width: C - 4, height: 36, rx: 4 });
                S.put(`t${i}_${j}:t`, 'text', { parent: `t${i}_${j}`, x: (C - 4) / 2, y: 15, 'text-anchor': 'middle', text: i === j ? '0' : e ? e.c.toFixed(3) : '', cls: 'mono' });
                S.put(`t${i}_${j}:k`, 'text', { parent: `t${i}_${j}`, x: (C - 4) / 2, y: 31, 'text-anchor': 'middle', text: i === j ? SMALL[i][0] : e ? `after ${SMALL[e.k][0]}` : '', style: 'font:600 10.5px var(--mono);fill:var(--s-ans)' });
              }
            }
            return '';
          },
          controls: `<select aria-label="How many splits to try">${Object.entries(MODES).map(([k, v]) => `<option value="${k}" ${k === mode ? 'selected' : ''}>${v}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('all');
    },
  }));

  // The best splits for the whole of Table I, as a picture: each row moves right, each column moves right.
  Walk.define('fig-monotone', () => {
    const w = TABLE.map((t) => t[1]), { opt } = alphabetical(w), n = w.length;
    return {
      figure: true, title: 'Best split for every run of Table I’s letters', w: 640, h: 330, maxw: 640,
      render({ S }) {
        const d = D(), C = 10, X0 = 60, Y0 = 40;
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const k = opt[i][j];
            S.put(`m${i}_${j}`, 'rect', { x: X0 + j * C, y: Y0 + i * C, width: C - 1, height: C - 1, style: `fill:hsl(${220 - 220 * k / (n - 1)},70%,${88 - 40 * k / (n - 1)}%)` }, 'nodes');
          }
        }
        TABLE.forEach(([ch], j) => { if (j % 2 === 0) d.text(S, `x${j}`, X0 + j * C + 5, Y0 - 6, ch, { cls: 'v-axis', anchor: 'middle' }); });
        TABLE.forEach(([ch], i) => { if (i % 2 === 0) d.text(S, `y${i}`, X0 - 6, Y0 + i * C + 9, ch, { cls: 'v-axis', anchor: 'end' }); });
        d.text(S, 'xl', X0 + 13 * C, Y0 + 28 * C + 6, 'last letter of the run →', { cls: 'v-axis', anchor: 'middle' });
        d.text(S, 'yl', 4, 16, 'first letter of the run ↓', { cls: 'v-axis' });
        const lx = X0 + 30 * C;
        d.text(S, 'l1', lx, 70, 'Colour = where the best split', { cls: 'v-cap' });
        d.text(S, 'l2', lx, 92, 'falls: blue near the start,', { cls: 'v-cap' });
        d.text(S, 'l3', lx, 114, 'red near Z.', { cls: 'v-cap' });
        d.text(S, 'l4', lx, 158, 'Along any row, and down any', { cls: 'v-cap' });
        d.text(S, 'l5', lx, 180, 'column, the colour only ever', { cls: 'v-cap' });
        d.text(S, 'l6', lx, 202, 'moves toward Z.', { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ divide-and-conquer optimisation

  // Split the 27 symbols, in order, into K runs whose totals are as even as possible: the cost of a run is
  // its total squared. Row g of the table: best[g][j] = best way to put the first j symbols into g runs.
  Walk.define('dc-opt', () => {
    const w = TABLE.map((t) => t[1]), n = w.length, K = 4, pre = [0];
    w.forEach((x) => pre.push(pre[pre.length - 1] + x));
    const cost = (i, j) => (pre[j] - pre[i]) ** 2; // symbols i..j-1
    let prev = Array(n + 1).fill(Infinity); prev[0] = 0;
    for (let g = 1; g < K; g++) {
      const cur = Array(n + 1).fill(Infinity);
      for (let j = 0; j <= n; j++) for (let i = 0; i < j; i++) cur[j] = Math.min(cur[j], prev[i] + cost(i, j));
      prev = cur;
    }
    const steps = [{
      title: `Filling row ${K}: where does the last run start?`,
      body: `<p>Each cell j below is the best way to split the first j symbols into ${K} runs. To fill it, try every place i where the last run could start: cost = (best for the first i symbols in ${K - 1} runs) + (the last run's total, squared). Trying every i for every j is about n × n work for the row.</p><p>The best starting place only moves right as j grows. So fill the middle cell first, then use its answer to fence in both halves.</p>`,
      state: { done: {}, cur: null },
    }];
    const done = {};
    let tried = 0;
    (function solve(lo, hi, olo, ohi) {
      if (lo > hi) return;
      const mid = (lo + hi) >> 1;
      let best = Infinity, bi = olo;
      for (let i = olo; i <= Math.min(ohi, mid - 1); i++) { tried++; const c = prev[i] + cost(i, mid); if (c < best) { best = c; bi = i; } }
      done[mid] = bi;
      steps.push({
        title: `Cell ${mid}: start somewhere from ${olo} to ${Math.min(ohi, mid - 1)}`,
        body: `<p>Cells ${lo} to ${hi} are left, so take the middle one, ${mid}. Its last run can only start between ${olo} and ${Math.min(ohi, mid - 1)}, the fence set by cells already done. Best: start at ${bi}. Now cells left of ${mid} must start at ${bi} or earlier, and cells right of it at ${bi} or later.</p><p>Starting places tried so far: ${tried}, against ${(n * (n + 1)) / 2} for trying all of them.</p>`,
        state: { done: { ...done }, cur: mid, range: [olo, Math.min(ohi, mid - 1)], best: bi },
      });
      solve(lo, mid - 1, olo, bi);
      solve(mid + 1, hi, bi, ohi);
    })(K, n, K - 1, n - 1);
    return {
      title: 'Divide and conquer over the best starting places', w: 700, h: 220, steps,
      render({ S }, st) {
        const d = D(), C = 24, X0 = 20;
        d.text(S, 'jl', X0, 40, 'cell j (how many symbols):', { cls: 'v-axis' });
        for (let j = 0; j <= n; j++) {
          const cls = j === st.cur ? 'st-cur' : st.done[j] !== undefined ? 'st-done' : '';
          S.put(`j${j}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + j * C, 50], fadeIn: false }, 'nodes');
          S.put(`j${j}:r`, 'rect', { parent: `j${j}`, width: C - 3, height: 26, rx: 3 });
          S.put(`j${j}:t`, 'text', { parent: `j${j}`, x: (C - 3) / 2, y: 18, 'text-anchor': 'middle', text: j, style: 'font:600 10px var(--mono)' });
          S.put(`i${j}`, 'g', { cls: `v-cell ${st.range && j >= st.range[0] && j <= st.range[1] ? (j === st.best ? 'st-ans' : 'st-front') : ''}`, pos: [X0 + j * C, 130], fadeIn: false }, 'nodes');
          S.put(`i${j}:r`, 'rect', { parent: `i${j}`, width: C - 3, height: 26, rx: 3 });
          S.put(`i${j}:t`, 'text', { parent: `i${j}`, x: (C - 3) / 2, y: 18, 'text-anchor': 'middle', text: j, style: 'font:600 10px var(--mono)' });
        }
        d.text(S, 'il', X0, 120, 'where its last run starts, i: the yellow ones are tried, green is best', { cls: 'v-axis' });
        Object.entries(st.done).forEach(([j, i]) => d.text(S, `b${j}`, X0 + j * C + (C - 3) / 2, 96, i, { cls: 'v-axis v-txt-green', anchor: 'middle' }));
        d.text(S, 'bl', X0, 196, 'Green numbers under the done cells: where their last run starts. They never go down, left to right.', { cls: 'v-cap' });
        return '';
      },
    };
  });
})();
