// Pictures for Heaps.
(function () {
  const D = () => Walk.draw;

  // The opener: the same 31 numbers on two to-do lists, the smallest taken out again and again. Left, a plain
  // list: every pop looks at everything left. Right, a heap: every pop walks one path from the top down.
  // One frame per pop; only the pops' comparisons are counted.
  Walk.define('reel-todo', () => {
    const N = 31;
    let seed = 7;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const vals = [...Array(N).keys()].map((i) => i + 1);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
    // The plain list keeps its order; a pop removes the smallest wherever it is.
    let list = vals.slice(), lc = 0;
    // The heap: heapify the same numbers (not counted), then pop with sift-down.
    const h = vals.slice();
    const down = (a, i, count) => {
      const path = [];
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        if (l >= a.length) break;
        let c = l;
        if (r < a.length) { count(); if (a[r] < a[l]) c = r; }
        count();
        if (a[c] < a[i]) { [a[c], a[i]] = [a[i], a[c]]; path.push(a[i]); i = c; } else break;
      }
      return path;
    };
    for (let i = (N >> 1) - 1; i >= 0; i--) down(h, i, () => {});
    let hc = 0;
    const frames = [{ list: list.slice(), heap: h.slice(), lc, hc, out: [], scanned: [], path: [] }];
    const out = [];
    while (list.length) {
      const m = Math.min(...list);
      lc += list.length - 1;
      const scanned = list.filter((v) => v !== m);
      list = scanned.slice();
      const top = h[0], last = h.pop();
      let path = [];
      if (h.length) { h[0] = last; path = down(h, 0, () => { hc++; }); path.push(last); }
      out.push(m);
      if (m !== top) throw new Error('reel-todo: the two lists disagree');
      frames.push({ list: list.slice(), heap: h.slice(), lc, hc, out: out.slice(), scanned, path, popped: m });
    }
    frames[frames.length - 1].end = true;
    return {
      reel: true, title: 'Two to-do lists, the smallest first', w: 660, h: 330, maxw: 660, frames, ms: 650, hold: 4500,
      render({ S }, f) {
        const d = D();
        // Left: the plain list, 4 rows of 8.
        d.label(S, 'ln', 160, 18, 'A plain list', '');
        d.label(S, 'lk', 160, 40, f.popped ? `looked at all ${f.scanned.length + 1}, took ${f.popped}` : 'take the smallest, again and again', 'v-axis mono');
        vals.forEach((v) => {
          const at = f.list.indexOf(v);
          const gone = at < 0 && v !== f.popped;
          const idx = vals.indexOf(v), x = 24 + (idx % 8) * 36, y = 62 + Math.floor(idx / 8) * 34;
          const cls = v === f.popped ? 'red' : f.scanned.includes(v) ? 'amber' : '';
          const stroke = { red: '--s-cur', amber: '--s-front' }[cls] || '--s-idle';
          S.put(`lb${v}`, 'rect', { x, y, width: 30, height: 26, rx: 4, cls: cls ? `v-fill-${cls}` : '', style: `${cls ? '' : 'fill:var(--s-idle-fill);'}stroke:var(${stroke});stroke-width:1.4`, opacity: gone ? 0.15 : 1 }, 'nodes');
          S.put(`lt${v}`, 'text', { x: x + 15, y: y + 18, 'text-anchor': 'middle', cls: 'v-axis mono', opacity: gone ? 0.15 : 1, text: String(v) }, 'labels');
        });
        // Right: the heap as a tree of 5 levels. Positions are slots; values move between them.
        d.label(S, 'rn', 500, 18, 'A heap', '');
        d.label(S, 'rk', 500, 40, f.popped ? `took ${f.popped}, walked ${f.path.length ? f.path.length - 1 : 0} level${f.path.length === 2 ? '' : 's'} down` : 'the same numbers, smallest on top', 'v-axis mono');
        const XY = (i) => { const lv = Math.floor(Math.log2(i + 1)), first = 2 ** lv - 1; return { x: 340 + ((i - first + 0.5) / 2 ** lv) * 316, y: 70 + lv * 44 }; };
        for (let i = 1; i < N; i++) {
          const a = XY(i), b = XY((i - 1) >> 1);
          S.put(`e${i}`, 'line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, style: 'stroke:var(--s-idle);stroke-width:1.2', opacity: i < f.heap.length ? 1 : 0.15 }, 'edges');
        }
        vals.forEach((v) => {
          const i = f.heap.indexOf(v);
          if (i < 0) { S.put(`hn${v}`, 'circle', { cx: 500, cy: 70, r: 0, opacity: 0 }, 'nodes'); S.put(`ht${v}`, 'text', { x: 500, y: 74, text: '', opacity: 0 }, 'labels'); return; }
          const { x, y } = XY(i), cls = f.path.includes(v) ? 'amber' : '';
          S.put(`hn${v}`, 'circle', { cx: x, cy: y, r: 9.5, cls: cls ? `v-fill-${cls}` : '', style: `${cls ? '' : 'fill:var(--s-idle-fill);'}stroke:var(${cls ? '--s-front' : '--s-idle'});stroke-width:1.4` }, 'nodes');
          S.put(`ht${v}`, 'text', { x, y: y + 3.5, 'text-anchor': 'middle', style: 'font:500 10px var(--mono);fill:var(--ink)', text: String(v) }, 'labels');
        });
        const done = f.end ? (k) => (k === 'l' ? 'v-txt-red' : 'v-txt-green') : () => '';
        d.label(S, 'lc', 160, 300, `${f.lc} comparisons`, done('l'));
        d.label(S, 'hc', 500, 300, `${f.hc} comparisons`, done('h'));
        d.label(S, 'oo', 330, 324, f.out.length ? `out so far: ${f.out.length < 13 ? f.out.join(' ') : f.out.slice(0, 6).join(' ') + ' … ' + f.out.slice(-4).join(' ')}` : ' ', 'v-axis mono');
      },
    };
  });

  // Where a heap keeps its tree: slot i's children are 2i + 1 and 2i + 2, its parent is (i − 1) // 2.
  // One step per slot: the slot lights up in the tree and in the list at once, with its children and parent.
  Walk.define('fig-heap-index', () => {
    const n = 10;
    const level = (i) => Math.floor(Math.log2(i + 1));
    const steps = [];
    for (let I = 0; I < n; I++) {
      const kids = [2 * I + 1, 2 * I + 2], real = kids.filter((c) => c < n), par = I ? (I - 1) >> 1 : null;
      const m = (t) => `<span style="white-space:nowrap">${t}</span>`;
      const kidText = real.length === 2 ? `Its children are ${m(`2 × ${I} + 1 = <b>${kids[0]}</b>`)} and ${m(`2 × ${I} + 2 = <b>${kids[1]}</b>`)}.`
        : real.length === 1 ? `Its children would be ${m(`2 × ${I} + 1 = ${kids[0]}`)} and ${m(`2 × ${I} + 2 = ${kids[1]}`)}. Only slot <b>${kids[0]}</b> exists, so it has one child.`
        : `Its children would be ${m(`2 × ${I} + 1 = ${kids[0]}`)} and ${m(`2 × ${I} + 2 = ${kids[1]}`)}, past the end of the list, so it has none: it's a leaf.`;
      const parText = par === null ? 'It has no parent: slot 0 is the top of the tree.' : `Its parent is ${m(`(${I} − 1) // 2 = <b>${par}</b>`)}.`;
      steps.push({
        title: `Slot ${I}, on level ${level(I)}`,
        body: `<p>Slot ${I} is the same item in the tree and in the list (red). ${kidText} ${parText}</p>`,
        state: { I, real, par },
      });
    }
    steps[0].body += '<p>Step through the slots: the arithmetic finds each item\'s children (amber) and parent (blue) in the list without storing the tree at all.</p>';
    return {
      title: 'A heap’s tree, stored in a list', w: 640, h: 340, steps,
      render({ S }, st) {
        const d = D();
        const { I, real, par } = st;
        const xy = (i) => { const dd = level(i), f = 2 ** dd - 1; return { x: 150 + ((i - f + 0.5) / 2 ** dd) * 460, y: 34 + dd * 52 }; };
        const cls = (i) => (i === I ? 'st-cur' : real.includes(i) ? 'st-front' : i === par ? 'st-done' : '');
        const nodes = {}, edges = [], node = {};
        for (let i = 0; i < n; i++) { nodes[i] = { ...xy(i), label: String(i) }; node[i] = cls(i); if (i) edges.push({ u: (i - 1) >> 1, v: i }); }
        d.graph(S, { nodes, edges, r: 15 }, { node }, 'fh');
        ['level 0: 1 slot', 'level 1: 2 slots', 'level 2: 4 slots', 'level 3: 8 slots'].forEach((t, k) => d.label(S, `lv${k}`, 16, 38 + k * 52, t, 'v-axis', 'start'));
        const X = 70, Y = 250, CW = 50;
        d.row(S, Array.from({ length: n }, (_, i) => ({ id: i, v: String(i), cls: cls(i) })), { x: X, y: Y, w: CW - 6, h: 34, prefix: 'fa', gap: 6 });
        const cx = (i) => X + i * CW + (CW - 6) / 2;
        for (const c of real) S.put(`arc${c - I}`, 'path', { cls: 'v-arrow', d: `M${cx(I)},${Y + 36} Q${(cx(I) + cx(c)) / 2},${Y + 36 + 18 + (c - I) * 4} ${cx(c)},${Y + 38}`, style: 'fill:none;stroke:var(--s-front);stroke-width:2' }, 'edges');
        if (par !== null) S.put('arcp', 'path', { cls: 'v-arrow', d: `M${cx(I)},${Y - 2} Q${(cx(I) + cx(par)) / 2},${Y - 22 - (I - par) * 2} ${cx(par)},${Y - 4}`, style: 'fill:none;stroke:var(--s-done);stroke-width:2' }, 'edges');
        d.label(S, 'lst', 16, Y + 22, 'list', 'v-axis', 'start');
        return '';
      },
    };
  });
})();
