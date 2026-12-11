// Pictures and walkthroughs for Advanced Data Structures: Pugh's skip lists, segment trees, tries, cuckoo hashing.
(function () {
  const D = () => Walk.draw;

  // The skip list of the chapter's first cell: these keys, and the levels Python's random.Random(15) gave them.
  const KEYS = [3, 6, 7, 9, 12, 17, 19, 21, 25, 26];
  const LEVELS = [1, 2, 2, 2, 1, 1, 1, 3, 4, 1];
  const TOP = Math.max(...LEVELS);

  // Search, recording each move: [lane, from index (-1 = head), to index] and each drop.
  function searchMoves(key) {
    const moves = []; let at = -1;
    for (let lane = TOP - 1; lane >= 0; lane--) {
      for (;;) {
        let nx = at + 1; while (nx < KEYS.length && LEVELS[nx] <= lane) nx++;
        if (nx < KEYS.length && KEYS[nx] < key) { moves.push({ lane, from: at, to: nx, kind: 'along' }); at = nx; }
        else { moves.push({ lane, from: at, to: nx < KEYS.length ? nx : null, kind: 'stop' }); break; }
      }
    }
    return { moves, landed: at };
  }

  // Draw the skip list: columns of boxes, one per lane the node reaches, and arrows along each lane.
  function drawSkip(S, st, { X0 = 100, DX = 46, Y0 = 210, DY = 40, shown = KEYS.length } = {}) {
    const d = D();
    const x = (i) => (i < 0 ? X0 - 40 : X0 + i * DX);
    for (let lane = 0; lane < TOP; lane++) {
      const y = Y0 - lane * DY;
      d.text(S, `ln${lane}`, 6, y + 4, `lane ${lane + 1}`, { cls: 'v-axis' });
      S.put(`h${lane}`, 'rect', { x: x(-1) - 14, y: y - 13, width: 28, height: 26, rx: 3, style: 'fill:var(--s-idle);opacity:.35' }, 'nodes');
      let prev = -1;
      for (let i = 0; i < shown; i++) {
        if (LEVELS[i] <= lane) continue;
        const hot = st.edges && st.edges.some((m) => m.lane === lane && m.from === prev && m.to === i);
        S.put(`a${lane}_${i}`, 'line', { x1: x(prev) + 14, y1: y, x2: x(i) - 15, y2: y, 'marker-end': `url(#v-arrow-${hot ? 'cur' : 'idle'})`, style: `stroke:var(--s-${hot ? 'cur' : 'idle'});stroke-width:${hot ? 3 : 1.5}` }, 'edges');
        prev = i;
      }
    }
    for (let i = 0; i < shown; i++) {
      for (let lane = 0; lane < LEVELS[i]; lane++) {
        const id = `n${i}_${lane}`, cls = st.cls && st.cls[i] ? st.cls[i] : '';
        S.put(id, 'g', { cls: `v-cell ${cls}`, pos: [x(i) - 14, Y0 - lane * DY - 13] }, 'nodes');
        S.put(`${id}:r`, 'rect', { parent: id, width: 28, height: 26, rx: 3 });
        S.put(`${id}:t`, 'text', { parent: id, x: 14, y: 18, 'text-anchor': 'middle', text: KEYS[i], cls: 'mono' });
      }
    }
    if (st.at !== undefined) S.put('ptr', 'circle', { cx: x(st.at), cy: Y0 - st.lane * DY - 22, r: 5, style: 'fill:var(--s-cur)' }, 'nodes');
  }

  // ------------------------------------------------------------ the opener: searching a sorted linked list

  Walk.define('reel-list', () => {
    const frames = [];
    const target = 21, idx = KEYS.indexOf(target);
    for (let i = 0; i <= idx; i++) frames.push({ i, msg: i < idx ? [`Looking for ${target}: ${KEYS[i]} isn't it,`, 'follow the link to the next one.'] : [`Found ${target}, after looking at ${idx + 1} of the ${KEYS.length}.`, 'In a list of a million keys, half a million,', 'on average. Easy to change, slow to search.'] });
    return {
      reel: true, title: 'A sorted linked list', w: 640, h: 190, maxw: 640, frames, ms: 700, hold: 5000,
      render({ S }, f) {
        const d = D(), X0 = 30, DX = 58;
        KEYS.forEach((k, i) => {
          S.put(`n${i}`, 'g', { cls: `v-cell ${i < f.i ? 'st-done' : i === f.i ? (KEYS[i] === target ? 'st-ans' : 'st-cur') : ''}`, pos: [X0 + i * DX, 30] }, 'nodes');
          S.put(`n${i}:r`, 'rect', { parent: `n${i}`, width: 34, height: 30, rx: 4 });
          S.put(`n${i}:t`, 'text', { parent: `n${i}`, x: 17, y: 20, 'text-anchor': 'middle', text: k, cls: 'mono' });
          if (i + 1 < KEYS.length) S.put(`e${i}`, 'line', { x1: X0 + i * DX + 34, y1: 45, x2: X0 + (i + 1) * DX - 2, y2: 45, 'marker-end': 'url(#v-arrow-idle)', style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges');
        });
        f.msg.forEach((m, j) => d.text(S, `m${j}`, 30, 104 + 24 * j, m, { cls: j ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // ------------------------------------------------------------ skip list search, lane by lane

  Walk.define('skip-list', () => ({
    mount(host, mount) {
      const build = (key) => {
        const { moves, landed } = searchMoves(key);
        const steps = [{ title: `Search for ${key}`, body: `<p>Each node got a random level when it went in: a coin flip per lane, so about half reach lane 2, a quarter lane 3, and so on. Start at the head, in the top lane.</p>`, state: { at: -1, lane: TOP - 1, edges: [] } }];
        const done = []; let along = 0;
        moves.forEach((m) => {
          if (m.kind === 'along') {
            along++; done.push(m);
            steps.push({ title: `Lane ${m.lane + 1}: on to ${KEYS[m.to]}`, body: `<p>The next node in lane ${m.lane + 1} is ${KEYS[m.to]}, which is less than ${key}: move to it.${m.to - m.from - 1 > 0 ? ` That skips ${m.to - m.from - 1} node${m.to - m.from - 1 === 1 ? '' : 's'} of the bottom lane.` : ''}</p>`, state: { at: m.to, lane: m.lane, edges: [...done], cls: { [m.to]: 'st-cur' } } });
          } else {
            const nxt = m.to === null ? 'the end' : KEYS[m.to];
            steps.push({ title: m.lane ? `Lane ${m.lane + 1}: drop down` : 'The bottom lane', body: m.lane ? `<p>The next node in lane ${m.lane + 1} is ${nxt}${m.to === null ? '' : `, not less than ${key}`}: going on would overshoot. Drop down a lane.</p>` : `<p>The next node in the bottom lane is ${nxt}. ${nxt === key ? `It's ${key}: found, after ${along} steps along and ${TOP - 1} drops.` : `It isn't ${key}, and anything after it is bigger: ${key} isn't here. ${along} steps along and ${TOP - 1} drops.`}</p>`, state: { at: m.from, lane: m.lane, edges: [...done], cls: m.to !== null ? { [m.to]: KEYS[m.to] === key && !m.lane ? 'st-ans' : 'st-front' } : {} } });
          }
        });
        void landed;
        const w = mount(host, {
          title: 'Searching a skip list, lane by lane', w: 560, h: 240, steps,
          render({ S }, st) { drawSkip(S, st); return ''; },
          controls: `<select aria-label="Key to search for">${[19, 25, 20, 3].map((k) => `<option value="${k}" ${k === key ? 'selected' : ''}>search for ${k}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(+e.target.value);
        return w;
      };
      return build(19);
    },
  }));

  // ------------------------------------------------------------ segment tree: which nodes answer a range sum

  Walk.define('segment-tree', () => {
    const V = [5, 3, 8, 6, 1, 4, 7, 2], SIZE = 8, sum = Array(16).fill(0);
    V.forEach((v, i) => { sum[SIZE + i] = v; });
    for (let i = SIZE - 1; i > 0; i--) sum[i] = sum[2 * i] + sum[2 * i + 1];
    const LO = 2, HI = 7, steps = [], used = [], partial = [];
    steps.push({ title: `The sum of values[${LO}:${HI}]`, body: `<p>Each node holds the sum of the values under it. To add up positions ${LO} to ${HI - 1}, start at the root, whose range is 0 to 7.</p>`, state: { used: [], partial: [], cur: 1 } });
    (function q(node, lo, hi) {
      if (HI <= lo || hi <= LO) { steps.push({ title: `Node for ${lo}–${hi - 1}: outside`, body: `<p>None of ${lo}–${hi - 1} is in the range. Skip it: 0.</p>`, state: { used: [...used], partial: [...partial], cur: node, out: true } }); return; }
      if (LO <= lo && hi <= HI) { used.push(node); steps.push({ title: `Node for ${lo}–${hi - 1}: all inside`, body: `<p>All of ${lo}–${hi - 1} is in the range, so use this node's sum, ${sum[node]}, without going further down.</p>`, state: { used: [...used], partial: [...partial], cur: node } }); return; }
      partial.push(node);
      steps.push({ title: `Node for ${lo}–${hi - 1}: partly inside`, body: `<p>Only some of ${lo}–${hi - 1} is in the range: ask both children.</p>`, state: { used: [...used], partial: [...partial], cur: node } });
      const mid = (lo + hi) / 2; q(2 * node, lo, mid); q(2 * node + 1, mid, hi);
    })(1, 0, SIZE);
    const total = used.reduce((s, n) => s + sum[n], 0);
    steps.push({ title: `${used.map((n) => sum[n]).join(' + ')} = ${total}`, body: `<p>${used.length} green nodes cover the range exactly. On any level, at most two nodes are partly inside, so a range sum visits about 4 × log₂ n nodes, not up to n values. Changing one value fixes the log₂ n sums above it.</p>`, state: { used: [...used], partial: [...partial] } });
    return {
      title: 'A segment tree answering a range sum', w: 560, h: 250, steps,
      render({ S }, st) {
        const d = D();
        for (let n = 1; n < 16; n++) {
          const depth = Math.floor(Math.log2(n)), first = 2 ** depth, count = first, slot = 520 / count;
          const x = 20 + (n - first) * slot + slot / 2, y = 30 + depth * 56;
          if (n > 1) { const p = n >> 1, pd = depth - 1, ps = 520 / 2 ** pd; S.put(`e${n}`, 'line', { x1: 20 + (p - 2 ** pd) * ps + ps / 2, y1: y - 56 + 14, x2: x, y2: y - 14, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges'); }
          const cls = n === st.cur ? (st.out ? 'st-front' : 'st-cur') : st.used.includes(n) ? 'st-ans' : st.partial.includes(n) ? 'st-done' : '';
          S.put(`s${n}`, 'g', { cls: `v-cell ${cls}`, pos: [x - 17, y - 14] }, 'nodes');
          S.put(`s${n}:r`, 'rect', { parent: `s${n}`, width: 34, height: 28, rx: 4 });
          S.put(`s${n}:t`, 'text', { parent: `s${n}`, x: 17, y: 19, 'text-anchor': 'middle', text: sum[n], cls: 'mono' });
          if (n >= SIZE) d.text(S, `i${n}`, x, y + 32, `[${n - SIZE}]`, { cls: 'v-axis', anchor: 'middle' });
        }
        return '';
      },
    };
  });

  // ------------------------------------------------------------ a trie

  Walk.define('fig-trie', () => {
    const WORDS = ['ski', 'skim', 'skip', 'slip', 'lane', 'lanes', 'lisp', 'list'];
    const root = {};
    WORDS.forEach((w) => { let n = root; for (const ch of w) n = n[ch] = n[ch] || {}; n.$ = true; });
    return {
      figure: true, title: 'A trie of eight words', w: 640, h: 300, maxw: 640,
      render({ S }) {
        const d = D(); let leaf = 0; const DX = 52, DY = 52;
        function place(n, depth, id, label) {
          const kids = Object.keys(n).filter((k) => k !== '$').sort();
          let x;
          if (!kids.length) { x = 30 + leaf++ * DX; }
          else { const xs = kids.map((k) => place(n[k], depth + 1, `${id}${k}`, k)); x = (xs[0] + xs[xs.length - 1]) / 2; }
          const y = 26 + depth * DY;
          kids.forEach((k) => { S.put(`e${id}${k}`, 'line', { x1: x, y1: y + 12, x2: n[k].__x, y2: y + DY - 12, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges'); });
          n.__x = x;
          S.put(`n${id}`, 'g', { cls: `v-node ${n.$ ? 'st-ans' : ''}`, pos: [x, y] }, 'nodes');
          S.put(`n${id}:c`, 'circle', { parent: `n${id}`, r: 12 });
          S.put(`n${id}:t`, 'text', { parent: `n${id}`, y: 4, 'text-anchor': 'middle', text: label, cls: 'mono' });
          return x;
        }
        place(root, 0, 'r', '');
        d.text(S, 'k', 470, 40, 'Green: a word ends here.', { cls: 'v-cap' });
        d.text(S, 'k2', 470, 64, 'Every word starting “sk”', { cls: 'v-cap' });
        d.text(S, 'k3', 470, 86, 'is below the s, then k.', { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ cuckoo hashing: two tables, kicking keys out

  Walk.define('cuckoo', () => {
    const SIZE = 5;
    // Two simple hash functions, so a reader can check them by hand.
    const h = [(k) => k % SIZE, (k) => Math.floor(k / SIZE) % SIZE];
    const T = [Array(SIZE).fill(null), Array(SIZE).fill(null)];
    const steps = [{ title: 'Two tables, two places per key', body: `<p>Table 1 puts key k in slot k mod 5; table 2 in slot (k ÷ 5, rounded down) mod 5. A key is always in one of its two places, so looking it up reads at most two slots.</p>`, state: { T: T.map((t) => [...t]) } }];
    for (const key of [12, 7, 21, 17, 2]) {
      let k = key, t = 0;
      for (let kicks = 0; kicks < 10; kicks++) {
        const slot = h[t](k), was = T[t][slot];
        T[t][slot] = k;
        steps.push({
          title: was === null ? `${k} goes into table ${t + 1}, slot ${slot}` : `${k} kicks ${was} out of table ${t + 1}, slot ${slot}`,
          body: was === null ? `<p>Slot ${slot} of table ${t + 1} was empty${k === key ? '' : `, so ${k} moves in, and the insert of ${key} is done`}.</p>` : `<p>${k} takes slot ${slot} anyway. ${was} has to go to its other place: table ${2 - t}, slot ${h[1 - t](was)}.</p>`,
          state: { T: T.map((r) => [...r]), hot: [t, slot] },
        });
        if (was === null) break;
        k = was; t = 1 - t;
      }
    }
    steps[steps.length - 1].body += '<p>Every key is in one of its two places. If the kicking ever went on too long, it would be stuck in a cycle: pick new hash functions and put everything back in.</p>';
    return {
      title: 'Cuckoo hashing', w: 420, h: 220, steps,
      render({ S }, st) {
        const d = D();
        [0, 1].forEach((t) => {
          d.text(S, `tl${t}`, 40 + t * 200, 24, t ? 'table 2: (k ÷ 5) mod 5' : 'table 1: k mod 5', { cls: 'v-axis' });
          for (let s = 0; s < SIZE; s++) {
            const id = `c${t}_${s}`, hot = st.hot && st.hot[0] === t && st.hot[1] === s;
            S.put(id, 'g', { cls: `v-cell ${hot ? 'st-cur' : st.T[t][s] !== null ? 'st-done' : ''}`, pos: [70 + t * 200, 36 + s * 34] }, 'nodes');
            S.put(`${id}:r`, 'rect', { parent: id, width: 60, height: 28, rx: 4 });
            S.put(`${id}:t`, 'text', { parent: id, x: 30, y: 19, 'text-anchor': 'middle', text: st.T[t][s] ?? '', cls: 'mono' });
            d.text(S, `sl${t}_${s}`, 60 + t * 200, 55 + s * 34, s, { cls: 'v-axis', anchor: 'end' });
          }
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ the payoff: Pugh's Table II

  Walk.define('fig-pugh', () => {
    const ROWS = [['Skip lists', 0.051, 0.065, 0.059], ['Non-recursive AVL trees', 0.046, 0.10, 0.085], ['Recursive 2–3 trees', 0.054, 0.21, 0.21], ['Self-adjusting, top-down splaying', 0.15, 0.16, 0.18], ['Self-adjusting, bottom-up splaying', 0.49, 0.51, 0.53]];
    const COLS = ['search', 'insert', 'delete'], MAX = 0.55;
    return {
      figure: true, title: 'Milliseconds per operation, 2¹⁶ integer keys, Sun-3/60 (Pugh 1990, Table II)', w: 760, h: 290, maxw: 760,
      render({ S }) {
        const d = D(), X0 = 250, BW = 160;
        COLS.forEach((c, j) => d.text(S, `c${j}`, X0 + j * (BW + 10), 22, c, { cls: 'v-axis' }));
        ROWS.forEach(([name, ...v], i) => {
          const y = 36 + i * 48;
          d.text(S, `r${i}`, X0 - 10, y + 18, name, { cls: 'v-axis', anchor: 'end' });
          v.forEach((t, j) => {
            const w = (BW - 40) * t / MAX;
            S.put(`b${i}_${j}`, 'rect', { x: X0 + j * (BW + 10), y, width: w, height: 26, rx: 3, style: `fill:var(--s-${i === 0 ? 'ans' : 'idle'})` }, 'nodes');
            d.text(S, `v${i}_${j}`, X0 + j * (BW + 10) + w + 4, y + 18, t.toFixed(t < 0.1 ? 3 : 2), { cls: 'v-axis' });
          });
        });
      },
    };
  });
})();
