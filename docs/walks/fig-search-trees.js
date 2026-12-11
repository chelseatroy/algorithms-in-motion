// Pictures and walkthroughs for Search Trees: Bayer and McCreight's index on a disc, plain binary search
// trees, how keys in order ruin them, AVL rotations, and B-tree pages that split.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ binary trees, as plain objects

  const node = (key) => ({ key, left: null, right: null, h: 1 });
  const clone = (t) => (t ? { key: t.key, left: clone(t.left), right: clone(t.right), h: t.h } : null);
  const ht = (t) => (t ? t.h : 0);
  const fix = (t) => { t.h = 1 + Math.max(ht(t.left), ht(t.right)); return t; };
  function bstInsert(root, key) {
    if (!root) return node(key);
    if (key < root.key) root.left = bstInsert(root.left, key);
    else if (key > root.key) root.right = bstInsert(root.right, key);
    return fix(root);
  }
  function height(t) { return t ? 1 + Math.max(height(t.left), height(t.right)) : 0; }

  // Lay a tree out: x from the in-order position, y from the depth.
  function layout(root) {
    const pos = {}; let i = 0;
    (function walk(t, d) { if (!t) return; walk(t.left, d + 1); pos[t.key] = { i: i++, d }; walk(t.right, d + 1); })(root, 0);
    return { pos, n: i };
  }
  // Draw a binary tree. st: {cur, path: [keys], gone, note: {key: text}}
  function drawTree(S, root, { x0 = 30, y0 = 40, dx = 44, dy = 58, r = 18, prefix = 't', cls = {}, tag = {}, label = true } = {}) {
    const { pos } = layout(root);
    const at = (k) => [x0 + pos[k].i * dx + dx / 2, y0 + pos[k].d * dy];
    (function edges(t) {
      if (!t) return;
      for (const c of [t.left, t.right]) {
        if (!c) continue;
        const [x1, y1] = at(t.key), [x2, y2] = at(c.key);
        S.put(`${prefix}e${t.key}_${c.key}`, 'line', { x1, y1, x2, y2, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
        edges(c);
      }
    })(root);
    for (const k of Object.keys(pos)) {
      const [x, y] = at(+k);
      S.put(`${prefix}n${k}`, 'g', { cls: `v-node ${cls[k] || ''}`, pos: [x, y] }, 'nodes');
      S.put(`${prefix}n${k}:c`, 'circle', { parent: `${prefix}n${k}`, r });
      S.put(`${prefix}n${k}:t`, 'text', { parent: `${prefix}n${k}`, y: 5, 'text-anchor': 'middle', text: label ? k : '', cls: 'mono' });
      if (tag[k]) S.put(`${prefix}n${k}:g`, 'text', { parent: `${prefix}n${k}`, x: r + 4, y: -r + 4, text: tag[k], style: 'font:600 11px var(--mono);fill:var(--s-ans)' });
    }
  }

  // ------------------------------------------------------------ the opener: keys arriving in order, one page each

  Walk.define('reel-chain', () => {
    const frames = [];
    let root = null;
    for (let k = 1; k <= 7; k++) {
      root = bstInsert(root, k);
      frames.push({ root: clone(root), k, msg: k === 1 ? ['Key 1 arrives: it becomes the root.', 'One page on the disc.'] : [`Key ${k} arrives: bigger than everything,`, `so it goes right, ${k - 1} page${k > 2 ? 's' : ''} down.`] });
    }
    frames.push({ root: clone(root), k: 7, last: true, msg: ['Finding key 7 means reading 7 pages,', 'each one a 50 ms wait for the disc.', 'For 10,000 keys in this order: 10,000', 'reads, 500 seconds, for one lookup.'] });
    return {
      reel: true, title: 'An index whose keys arrive in order', w: 720, h: 330, maxw: 720, frames, ms: 1300, hold: 6000,
      render({ S }, f) {
        const d = D();
        const cls = {};
        if (f.last) for (let k = 1; k <= 7; k++) cls[k] = 'st-cur'; else cls[f.k] = 'st-front';
        drawTree(S, f.root, { x0: 10, y0: 30, dx: 46, dy: 40, r: 16, cls });
        f.msg.forEach((m, i) => d.text(S, `m${i}`, 400, 60 + 24 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
        d.text(S, 'reads', 400, 220, `disc reads to find key ${f.k}: ${f.k} × 50 ms = ${f.k * 50} ms`, { cls: 'v-axis' });
      },
    };
  });

  // ------------------------------------------------------------ insert, find, delete

  Walk.define('bst', () => {
    const KEYS = [50, 30, 70, 20, 40, 60, 80, 35, 65];
    const steps = [];
    let root = null;
    for (const key of KEYS) {
      const path = []; let t = root;
      while (t) { path.push(t.key); t = key < t.key ? t.left : t.right; }
      root = bstInsert(root, key);
      steps.push({
        title: `Insert ${key}`,
        body: path.length
          ? `<p>Start at the root. ${path.map((p) => `${key} ${key < p ? '&lt;' : '&gt;'} ${p}: go ${key < p ? 'left' : 'right'}`).join('; ')}. The walk falls off the tree there, so ${key} hangs in that spot.</p>`
          : `<p>The tree is empty, so ${key} becomes the root.</p>`,
        state: { root: clone(root), path, cur: key },
      });
    }
    const fpath = [50, 70, 60, 65];
    steps.push({ title: 'Find 65', body: '<p>The same walk: 65 &gt; 50, right; 65 &lt; 70, left; 65 &gt; 60, right; there it is. Four nodes looked at. A miss, like 66, walks the same way and falls off the bottom.</p>', state: { root: clone(root), path: fpath.slice(0, 3), cur: 65, ans: 65 } });
    steps.push({ title: 'Delete 30: it has two children', body: '<p>30 can’t simply be cut out: both its subtrees would need a parent. Instead find the next key up, its successor: one step right, then left as far as possible. That’s 35.</p>', state: { root: clone(root), path: [30, 40], cur: 35, mark: 30 } });
    let after = clone(root);
    (function del(t) { t.left.key = 35; t.left.right.left = null; })(after);
    steps.push({ title: '35 takes 30’s place', body: '<p>Copy 35 into 30’s node and remove 35 from where it was, which is easy: a successor never has a left child. The keys are still in order from left to right.</p>', state: { root: after, path: [], cur: 35 } });
    return {
      title: 'A binary search tree', w: 480, h: 280, steps,
      render({ S }, st) {
        const cls = {};
        st.path.forEach((k) => { cls[k] = 'st-done'; });
        if (st.mark) cls[st.mark] = 'st-front';
        cls[st.cur] = st.ans ? 'st-ans' : 'st-cur';
        drawTree(S, st.root, { x0: 20, y0: 40, dx: 48, dy: 64, cls });
        return '';
      },
    };
  });

  // Two trees from the same keys, in two orders.
  Walk.define('fig-sorted', () => {
    const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    const SHUF = [8, 3, 12, 1, 6, 10, 15, 5, 2, 13, 7, 11, 4, 14, 9];
    const build = (ks) => ks.reduce((r, k) => bstInsert(r, k), null);
    const a = build(SHUF), b = build(KEYS);
    return {
      figure: true, title: 'The same 15 keys, inserted in two orders', w: 760, h: 380, maxw: 760,
      render({ S }) {
        const d = D();
        d.text(S, 'la', 10, 22, `Mixed up: ${SHUF.join(' ')}. Height ${height(a)}.`, { cls: 'v-axis' });
        drawTree(S, a, { x0: 0, y0: 54, dx: 26, dy: 46, r: 12, prefix: 'a' });
        d.text(S, 'lb', 400, 22, `In key order: 1 2 3 … 15. Height ${height(b)}.`, { cls: 'v-axis' });
        drawTree(S, b, { x0: 400, y0: 46, dx: 23, dy: 22.5, r: 10, prefix: 'b' });
      },
    };
  });

  // ------------------------------------------------------------ AVL: keys 1 to 7 in order, with the rotations

  Walk.define('rotations', () => {
    const steps = [{ title: 'Keys 1 to 7, in order', body: '<p>Insert the worst order for a plain tree, keeping one rule: at every node, the heights of the two sides differ by at most 1. The number beside each node is its left side’s height minus its right side’s. When an insert pushes one to 2 or −2, a rotation fixes it.</p>', state: { root: null } }];
    const rotL = (x) => { const y = x.right; x.right = y.left; y.left = x; fix(x); return fix(y); };
    const rotR = (y) => { const x = y.left; y.left = x.right; x.right = y; fix(y); return fix(x); };
    const tags = (t, o = {}) => { if (t) { o[t.key] = String(ht(t.left) - ht(t.right)).replace('-', '−'); tags(t.left, o); tags(t.right, o); } return o; };
    function avl(t, key, events) {
      if (!t) return node(key);
      if (key < t.key) t.left = avl(t.left, key, events); else t.right = avl(t.right, key, events);
      fix(t);
      const lean = ht(t.left) - ht(t.right);
      if (lean === -2) { if (ht(t.right.right) < ht(t.right.left)) t.right = rotR(t.right); events.push([t.key, t.right.key]); return rotL(t); }
      if (lean === 2) { if (ht(t.left.left) < ht(t.left.right)) t.left = rotL(t.left); events.push([t.key, t.left.key]); return rotR(t); }
      return t;
    }
    let root = null;
    for (let key = 1; key <= 7; key++) {
      const before = bstInsert(clone(root), key), events = [];
      root = avl(root, key, events);
      if (!events.length) {
        steps.push({ title: `Insert ${key}`, body: `<p>${key} goes in on the right, as in a plain tree. Every node is still within 1, so nothing needs fixing.</p>`, state: { root: clone(root), cur: key } });
        continue;
      }
      const [at, up] = events[0];
      steps.push({ title: `Insert ${key}: node ${at} leans right by 2`, body: `<p>${key} goes in on the right, and now ${at} is at −2: too tall on the right. Rotate left at ${at}: its right child, ${up}, comes up, and ${at} goes down to be ${up}’s left child. Whatever was on ${up}’s left moves across to be ${at}’s right.</p>`, state: { root: before, cur: at, up } });
      steps.push({ title: `After rotating at ${at}`, body: `<p>${up} is up and ${at} is its left child. The keys still read in order from left to right, and every node is back within 1. Only three links changed.</p>`, state: { root: clone(root), cur: up } });
    }
    steps[steps.length - 1].body += '<p>Seven keys in key order made a chain of 7 in a plain tree. Here they make a full tree of height 3.</p>';
    return {
      title: 'An AVL tree rotating as keys arrive in order', w: 460, h: 260, steps,
      render({ S }, st) {
        if (!st.root) return '';
        const cls = {};
        if (st.cur) cls[st.cur] = 'st-cur';
        if (st.up) cls[st.up] = 'st-front';
        drawTree(S, st.root, { x0: 20, y0: 40, dx: 58, dy: 56, cls, tag: tags(st.root) });
        return '';
      },
    };
  });

  // The thinnest AVL tree of each height.
  Walk.define('fig-thin', () => {
    let next = 1;
    function thin(hh) { if (hh === 0) return null; if (hh === 1) return node(0); const t = node(0); t.left = thin(hh - 1); t.right = thin(hh - 2); return fix(t); }
    function relabel(t) { if (!t) return; relabel(t.left); t.key = next++; relabel(t.right); }
    const trees = [1, 2, 3, 4, 5].map((hh) => { const t = thin(hh); next = 1; relabel(t); return t; });
    const counts = [1, 2, 4, 7, 12];
    return {
      figure: true, title: 'The thinnest AVL tree of each height', w: 760, h: 270, maxw: 760,
      render({ S }) {
        const d = D();
        let x = 10;
        const widths = [1, 2, 4, 7, 12];
        trees.forEach((t, i) => {
          drawTree(S, t, { x0: x + Math.max(0, 100 - widths[i] * 17) / 2, y0: 50, dx: 17, dy: 40, r: 7, prefix: `h${i}`, label: false });
          d.text(S, `c${i}`, x + Math.max(widths[i] * 17, 100) / 2, 250, `height ${i + 1}: ${counts[i]} key${counts[i] > 1 ? 's' : ''}`, { cls: 'v-axis', anchor: 'middle' });
          x += Math.max(widths[i] * 17, 100) + 24;
        });
      },
    };
  });

  // ------------------------------------------------------------ B-tree pages splitting, keys in order, k = 2

  Walk.define('btree', () => {
    const K = 2;
    const page = (keys, children = []) => ({ keys, children });
    const copy = (p) => page([...p.keys], p.children.map(copy));
    const steps = [{ title: 'Pages of 2 to 4 keys', body: `<p>Here k = 2: a page holds at most 2k = 4 keys, and every page but the root at least k = 2. Keys arrive in key order, as in Bayer and McCreight’s first experiment.</p>`, state: { root: page([]) } }];
    let root = page([]);
    for (let key = 1; key <= 17; key++) {
      // Put the key into its leaf.
      const path = []; let p = root;
      while (p.children.length) { const i = p.keys.filter((x) => x < key).length; path.push([p, i]); p = p.children[i]; }
      p.keys.push(key); p.keys.sort((a, b) => a - b);
      if (p.keys.length <= 2 * K) {
        steps.push({ title: `Insert ${key}`, body: `<p>${key} goes into the leaf it belongs in, which still has room.</p>`, state: { root: copy(root), cur: [key], over: null } });
        continue;
      }
      steps.push({ title: `Insert ${key}: the page overflows`, body: `<p>The leaf now holds ${p.keys.length} keys, one too many. Split it: the left ${K} keys and the right ${K} keys become two pages, and the middle key, ${p.keys[K]}, goes up into the page above.</p>`, state: { root: copy(root), cur: [key], over: p.keys[0] } });
      // Split upward.
      let child = p;
      while (child.keys.length > 2 * K) {
        const L = page(child.keys.slice(0, K), child.children.slice(0, K + 1)), R = page(child.keys.slice(K + 1), child.children.slice(K + 1)), mid = child.keys[K];
        if (!path.length) {
          root = page([mid], [L, R]);
          steps.push({ title: `The root splits: the tree grows taller`, body: `<p>There’s no page above the root, so ${mid} goes into a new root. This is the only way a B-tree gets taller: at the top, so every leaf stays the same distance down.</p>`, state: { root: copy(root), cur: [mid], over: null } });
          break;
        }
        const [parent, i] = path.pop();
        parent.keys.splice(i, 0, mid); parent.children.splice(i, 1, L, R);
        if (parent.keys.length > 2 * K) {
          steps.push({ title: `${mid} goes up, and that page overflows too`, body: `<p>The page above now has ${parent.keys.length} keys, so it splits the same way, sending ${parent.keys[K]} up.</p>`, state: { root: copy(root), cur: [mid], over: parent.keys[0] } });
        } else {
          steps.push({ title: `${mid} goes up`, body: `<p>The page above had room for ${mid}. The two halves hang on either side of it.</p>`, state: { root: copy(root), cur: [mid], over: null } });
        }
        child = parent;
      }
    }
    steps[steps.length - 1].body += '<p>17 keys in key order: 3 pages down to any key. A plain binary tree would be 17 down.</p>';
    return {
      title: 'A B-tree with k = 2, keys arriving in order', w: 470, h: 230, steps,
      render({ S }, st) {
        // Lay out leaves left to right; parents centred over their children.
        const CW = 26, GAP = 10, rows = [];
        let x = 10;
        function place(p, d) {
          let cx;
          if (!p.children.length) { const w = Math.max(1, p.keys.length) * CW; cx = x + w / 2; x += w + GAP; }
          else { const xs = p.children.map((c) => place(c, d + 1)); cx = (xs[0] + xs[xs.length - 1]) / 2; }
          (rows[d] = rows[d] || []).push({ p, cx });
          return cx;
        }
        place(st.root, 0);
        rows.forEach((row, d) => row.forEach(({ p, cx }, j) => {
          const w = Math.max(1, p.keys.length) * CW, y = 30 + d * 76, id = `p${d}_${j}`;
          const over = st.over !== null && p.keys[0] === st.over && p.keys.length > 4;
          S.put(id, 'g', { cls: `v-cell ${over ? 'st-cur' : ''}`, pos: [cx - w / 2, y] }, 'nodes');
          S.put(`${id}:r`, 'rect', { parent: id, width: w, height: 28, rx: 4 });
          p.keys.forEach((k, i) => {
            S.put(`${id}:k${i}`, 'text', { parent: id, x: i * CW + CW / 2, y: 19, 'text-anchor': 'middle', text: k, cls: 'mono', style: (st.cur || []).includes(k) ? 'fill:var(--s-cur);font-weight:700' : '' });
          });
          p.children.forEach((c, i) => {
            const child = rows[d + 1].find((r) => r.p === c);
            S.put(`${id}:e${i}`, 'line', { x1: cx - w / 2 + i * CW, y1: y + 28, x2: child.cx, y2: y + 76, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
          });
        }));
        return '';
      },
    };
  });

  // ------------------------------------------------------------ the payoff: disc reads to find the last of 10,000 keys

  Walk.define('fig-reads', () => {
    const N = 10000;
    // Heights, computed: a plain tree in key order is a chain; an AVL tree in key order; a B-tree with k = 60.
    let avl = null;
    const rotL = (x) => { const y = x.right; x.right = y.left; y.left = x; fix(x); return fix(y); };
    const rotR = (y) => { const x = y.left; y.left = x.right; x.right = y; fix(y); return fix(x); };
    function ins(t, k) {
      if (!t) return node(k);
      if (k < t.key) t.left = ins(t.left, k); else t.right = ins(t.right, k);
      fix(t); const l = ht(t.left) - ht(t.right);
      if (l === -2) { if (ht(t.right.right) < ht(t.right.left)) t.right = rotR(t.right); return rotL(t); }
      if (l === 2) { if (ht(t.left.left) < ht(t.left.right)) t.left = rotL(t.left); return rotR(t); }
      return t;
    }
    for (let k = 0; k < N; k++) avl = ins(avl, k);
    let pages = 1;
    // B-tree height for keys in key order with k = 60: simulate the right edge only.
    { const K = 60, right = [[]];
      for (let k = 0; k < N; k++) {
        right[0].push(k);
        for (let d = 0; d < right.length && right[d].length > 2 * K; d++) {
          const mid = right[d][K]; right[d] = right[d].slice(K + 1);
          if (d + 1 === right.length) { right.push([]); }
          right[d + 1].push(mid);
        }
      }
      pages = right.length; }
    const bars = [['A plain tree, keys in key order', N], ['An AVL tree, keys in key order', avl.h], ['A B-tree, 120 keys a page', pages]];
    return {
      figure: true, title: 'Disc reads to find the last of 10,000 keys', w: 720, h: 230, maxw: 720,
      render({ S }) {
        const d = D(), X0 = 250, MAXW = 290, scale = (v) => (MAXW * Math.log10(v + 1)) / Math.log10(N + 1);
        bars.forEach(([name, v], i) => {
          const y = 30 + i * 56;
          d.text(S, `n${i}`, X0 - 10, y + 22, name, { cls: 'v-axis', anchor: 'end' });
          S.put(`b${i}`, 'rect', { x: X0, y, width: Math.max(4, scale(v)), height: 32, rx: 3, style: `fill:var(--s-${['cur', 'front', 'ans'][i]})` }, 'nodes');
          d.text(S, `v${i}`, X0 + Math.max(4, scale(v)) + 8, y + 22, `${v.toLocaleString('en-US')} reads, ${(v * 50 / 1000).toLocaleString('en-US')} s`, { cls: 'v-cap' });
        });
        d.text(S, 'ax', X0, 210, 'Bar lengths on a log scale: each step of the scale is 10 times more reads.', { cls: 'v-axis' });
      },
    };
  });
})();
