// Union–find on 8 items, with union by rank and path compression. The forest is laid out from the real
// parent list after every step, and the parent list itself is drawn underneath: it's the whole data structure.
(function () {
  const N = 8;
  const OPS = [['union', 0, 1], ['union', 2, 3], ['union', 4, 5], ['union', 6, 7], ['union', 1, 3], ['union', 5, 7], ['union', 4, 0], ['find', 3], ['same', 7, 1]];
  const W = 660, SLOT = 72, X0 = 42, Y0 = 70, DY = 64;

  function trace() {
    const parent = [...Array(N).keys()], rank = Array(N).fill(0);
    const steps = [];
    let reads = 0;
    const snap = (x = {}) => ({ parent: [...parent], rank: [...rank], reads, ...x });
    const path = (x) => { const p = [x]; while (parent[p[p.length - 1]] !== p[p.length - 1]) p.push(parent[p[p.length - 1]]); return p; };
    const find = (x) => { const p = path(x); reads += p.length; const r = p[p.length - 1]; const moved = p.slice(0, -2); for (const y of p) parent[y] = r; return { p, r, moved }; };
    steps.push({
      title: 'Eight items, eight groups',
      body: `<p><b>Union–find</b> keeps track of groups: which computers are connected, which pixels are the same blob, which vertices Kruskal's algorithm has already joined.</p>
        <p>Each item points to a <b>parent</b> in its group, and each group's <b>root</b> points to itself. That's all the data: one list, <code>parent</code>, drawn underneath. At the start, every item is its own group.</p>`,
      state: snap(),
    });
    for (const [op, x, y] of OPS) {
      if (op === 'union') {
        const px = path(x), py = path(y);
        const a = find(x), b = find(y);
        let root = a.r, child = b.r, how;
        if (rank[a.r] < rank[b.r]) { root = b.r; child = a.r; how = `rank ${rank[a.r]} < rank ${rank[b.r]}: the shorter tree, ${a.r}'s, goes under ${b.r}`; }
        else if (rank[a.r] > rank[b.r]) { how = `rank ${rank[a.r]} > rank ${rank[b.r]}: the shorter tree, ${b.r}'s, goes under ${a.r}`; }
        else { how = `both have rank ${rank[a.r]}: either can go on top; put ${b.r} under ${a.r}, and ${a.r}'s rank grows to ${rank[a.r] + 1}`; }
        const tie = rank[a.r] === rank[b.r];
        steps.push({
          title: `union(${x}, ${y}): find both roots`,
          body: `<p>To join ${x}'s group with ${y}'s, first find each group's root by following parent pointers up: ${px.join(' → ')}${px.length > 1 ? '' : ' (already a root)'}, and ${py.join(' → ')}${py.length > 1 ? '' : ' (already a root)'}.</p>`,
          state: { ...snap(), path: [...px, ...py], roots: [a.r, b.r] },
        });
        parent[child] = root;
        if (tie) rank[root]++;
        steps.push({
          title: `Point root ${child} at root ${root}`,
          body: `<p>Union is one assignment: <code>parent[${child}] = ${root}</code>.</p><p>Which way round? Look at the <b>ranks</b>, a bound on each tree's height: ${how}. Hanging the shorter tree under the taller one keeps trees from getting tall.</p>`,
          state: snap({ cur: child, roots: [root] }),
        });
      } else if (op === 'find') {
        const p = path(x);
        steps.push({
          title: `find(${x}): ${p.length - 1} steps up`,
          body: `<p>Which group is ${x} in? Follow the parents to the root: ${p.join(' → ')}. That's the longest path in the forest so far.</p><p>Union by rank keeps it short: a tree of rank r has at least 2<sup>r</sup> items, so no path is longer than log₂ n.</p>`,
          state: snap({ path: p, roots: [p[p.length - 1]] }),
        });
        const f = find(x);
        steps.push({
          title: 'Path compression: point them all at the root',
          body: `<p>While we're here, point every item on that path straight at the root: ${f.moved.map((m) => `<code>parent[${m}] = ${f.r}</code>`).join(', ')}.</p><p>It costs nothing extra, and the next find for any of them takes one step. This is <b>path compression</b>.</p>`,
          state: snap({ cur: f.moved, roots: [f.r] }),
        });
      } else {
        const a = { p: path(x) }, b = { p: path(y) };
        a.r = a.p[a.p.length - 1]; b.r = b.p[b.p.length - 1];
        reads += a.p.length + b.p.length;
        steps.push({
          title: `Are ${x} and ${y} in the same group?`,
          body: `<p>Find both roots: ${a.p.join(' → ')}, and ${b.p.join(' → ')}. Same root, <b>${a.r}</b>, so yes.</p>
            <p>With both tricks together, a long run of finds and unions costs almost exactly one step each. The exact bound grows so slowly that it's at most 4 for any n you'll ever meet.</p>`,
          state: snap({ path: [...a.p, ...b.p], roots: [a.r], final: true }),
        });
      }
    }
    return steps;
  }

  // A tidy layout of the forest: leaves take consecutive slots, each parent sits over its children.
  function layout(parent) {
    const kids = parent.map(() => []);
    const roots = [];
    parent.forEach((p, i) => (p === i ? roots.push(i) : kids[p].push(i)));
    const pos = {};
    let slot = 0;
    const place = (v, d) => {
      if (!kids[v].length) { pos[v] = { x: X0 + slot++ * SLOT + SLOT / 2, y: Y0 + d * DY }; return; }
      kids[v].forEach((c) => place(c, d + 1));
      const xs = kids[v].map((c) => pos[c].x);
      pos[v] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: Y0 + d * DY };
    };
    roots.forEach((r) => place(r, 0));
    return pos;
  }

  function render({ S, draw }, st) {
    const pos = layout(st.parent);
    const nodes = {}, edges = [], node = {}, edge = {}, note = {};
    const cur = [].concat(st.cur ?? []);
    for (let i = 0; i < N; i++) {
      nodes[i] = { ...pos[i], label: String(i) };
      if (st.parent[i] !== i) edges.push({ u: i, v: st.parent[i], key: `p${i}` });
      else note[i] = `rank ${st.rank[i]}`;
      if (st.path && st.path.includes(i)) node[i] = 'st-front';
      if (st.roots && st.roots.includes(i)) node[i] = st.final ? 'st-ans' : 'st-done';
      if (cur.includes(i)) { node[i] = 'st-cur'; edge[`p${i}`] = 'st-cur'; }
    }
    draw.graph(S, { nodes, edges, directed: true, r: 19 }, { node, edge, note }, 'u');
    draw.row(S, st.parent.map((p, i) => ({ id: i, v: p, cls: cur.includes(i) ? 'st-cur' : '' })), { x: X0 + 14, y: 334, w: SLOT - 28, h: 34, gap: 28, prefix: 'pl', index: false });
    for (let i = 0; i < N; i++) draw.text(S, `pi${i}`, X0 + 14 + i * SLOT + (SLOT - 28) / 2, 326, String(i), { cls: 'v-axis mono', anchor: 'middle' });
    draw.text(S, 'pl', 8, 356, 'parent', { cls: 'v-axis' });
    draw.text(S, 'rd', W - 12, 24, `parent reads: ${st.reads}`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  Walk.define('union-find', () => ({ title: 'Union–find: union by rank, path compression', w: W, h: 384, steps: trace(), render, speed: 2200 }));
})();
