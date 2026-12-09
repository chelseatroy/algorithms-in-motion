// Pictures and walkthroughs for Minimum Spanning Trees.
(function () {
  const D = () => Walk.draw;

  // Six towns. Every spanning tree of six points is listed by its Prüfer sequence: 6^4 = 1,296 of them.
  const TOWNS = { A: [70, 90], B: [200, 50], C: [330, 110], D: [110, 230], E: [250, 200], F: [360, 260] };
  const NAMES = Object.keys(TOWNS);
  const dist = (u, v) => Math.round(Math.hypot(TOWNS[u][0] - TOWNS[v][0], TOWNS[u][1] - TOWNS[v][1]) / 10);
  function decode(seq, n) {
    const deg = Array(n).fill(1);
    seq.forEach((x) => { deg[x]++; });
    const edges = [];
    for (const x of seq) {
      const leaf = deg.findIndex((d) => d === 1);
      edges.push([leaf, x]); deg[leaf]--; deg[x]--;
    }
    const [u, v] = deg.map((d, i) => (d === 1 ? i : -1)).filter((i) => i >= 0);
    edges.push([u, v]);
    return edges.map(([a, b]) => [NAMES[a], NAMES[b]]);
  }
  const length = (tree) => tree.reduce((s, [u, v]) => s + dist(u, v), 0);

  Walk.define('reel-many-trees', () => {
    const n = NAMES.length, all = [];
    for (let code = 0; code < n ** (n - 2); code++) {
      const seq = [];
      for (let k = 0, c = code; k < n - 2; k++, c = Math.floor(c / n)) seq.push(c % n);
      all.push(decode(seq, n));
    }
    const frames = [];
    let best = null;
    all.forEach((tree, i) => {
      if (!best || length(tree) < length(best)) best = tree;
      if (i % 54 === 53 || i === 0) frames.push({ tree, i: i + 1, best, end: false });
    });
    frames.push({ tree: best, i: all.length, best, end: true });
    return {
      reel: true, title: 'Trying every network', w: 660, h: 330, maxw: 660, frames, ms: 700, hold: 5000,
      render({ S }, f) {
        const d = D(), X = 20, Y = 20;
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
          const u = NAMES[a], v = NAMES[b], [x1, y1] = TOWNS[u], [x2, y2] = TOWNS[v];
          const on = f.tree.some(([p, q]) => (p === u && q === v) || (p === v && q === u));
          S.put(`e${u}${v}`, 'line', { x1: X + x1, y1: Y + y1, x2: X + x2, y2: Y + y2, style: `stroke:${on ? (f.end ? 'var(--s-ans)' : 'var(--s-done)') : 'var(--s-idle)'};stroke-width:${on ? 4 : 1}`, opacity: on ? 1 : 0.4 }, 'edges');
        }
        for (const v of NAMES) {
          const [x, y] = TOWNS[v];
          S.put(`n${v}`, 'g', { cls: `v-node ${f.end ? 'st-ans' : ''}`, pos: [X + x, Y + y] }, 'nodes');
          S.put(`n${v}:c`, 'circle', { parent: `n${v}`, r: 15 });
          S.put(`n${v}:t`, 'text', { parent: `n${v}`, y: 5, 'text-anchor': 'middle', text: v });
        }
        const TX = 440;
        d.label(S, 'k', TX, 90, f.end ? 'all 1,296 checked' : `network ${f.i.toLocaleString('en-US')} of 1,296`, '', 'start');
        d.label(S, 'len', TX, 125, `this one: ${length(f.tree)} miles`, f.end ? 'v-txt-green' : '', 'start');
        d.label(S, 'best', TX, 160, `shortest so far: ${length(f.best)} miles`, 'v-axis', 'start');
        d.label(S, 'note', TX, 220, 'each one: 5 links,', 'v-axis', 'start');
        d.label(S, 'note2', TX, 242, 'every town connected', 'v-axis', 'start');
      },
    };
  });

  // The walkthroughs' graph.
  const G = {
    r: 19,
    nodes: { a: { x: 60, y: 90 }, b: { x: 220, y: 50 }, c: { x: 390, y: 70 }, d: { x: 130, y: 250, noteBelow: true }, e: { x: 300, y: 190 }, f: { x: 470, y: 230 }, g: { x: 580, y: 110 } },
    edges: [
      { u: 'a', v: 'b', w: 4 }, { u: 'a', v: 'd', w: 3 }, { u: 'b', v: 'c', w: 6 }, { u: 'b', v: 'd', w: 5 }, { u: 'b', v: 'e', w: 2 },
      { u: 'c', v: 'e', w: 7 }, { u: 'c', v: 'g', w: 3 }, { u: 'd', v: 'e', w: 8 }, { u: 'e', v: 'f', w: 4 }, { u: 'c', v: 'f', w: 5 }, { u: 'f', v: 'g', w: 6 },
    ],
  };
  const K = (e) => `${e.u}-${e.v}`;

  function kruskalSteps() {
    const parent = {}, find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    Object.keys(G.nodes).forEach((n) => { parent[n] = n; });
    const order = [...G.edges].sort((p, q) => p.w - q.w), chosen = [], rejected = [];
    const groups = () => { const g = {}; Object.keys(G.nodes).forEach((n) => { (g[find(n)] = g[find(n)] || []).push(n); }); return Object.values(g).map((x) => x.join('')); };
    const steps = [{
      title: 'Kruskal: shortest links first',
      body: `<p>Sort the links by length, shortest first. Go down the list, and take each link unless it would close a loop.</p>
        <p>To spot a loop, keep track of which towns are already connected: that's <a href="#union-find">union–find</a>. A link closes a loop exactly when its two ends are already in the same group.</p>`,
      state: { chosen: [], rejected: [], groups: groups(), k: -1 },
    }];
    order.forEach((e, k) => {
      const same = find(e.u) === find(e.v);
      if (same) {
        rejected.push(K(e));
        steps.push({ title: `${e.u}–${e.v} (${e.w}): skip, it closes a loop`, body: `<p>${e.u} and ${e.v} are already in the same group, so they're already connected. This link would close a loop and add length for nothing.</p>`, state: { chosen: chosen.slice(), rejected: rejected.slice(), groups: groups(), cur: K(e), bad: true, k } });
      } else {
        parent[find(e.u)] = find(e.v); chosen.push(K(e));
        steps.push({ title: `${e.u}–${e.v} (${e.w}): take it`, body: `<p>${e.u} and ${e.v} are in different groups, so this link joins two groups without closing a loop. Take it, and union the groups.</p>${chosen.length === Object.keys(G.nodes).length - 1 ? `<p>That's ${chosen.length} links for ${chosen.length + 1} towns: everything is connected.</p>` : ''}`, state: { chosen: chosen.slice(), rejected: rejected.slice(), groups: groups(), cur: K(e), k } });
      }
    });
    const total = G.edges.filter((e) => chosen.includes(K(e))).reduce((s, e) => s + e.w, 0);
    steps.push({ title: `Done: total length ${total}`, body: `<p>The green links are a <b>minimum spanning tree</b>: every town connected, no loops, total length ${total}. Sorting costs O(E log E); the union–find work is almost nothing on top.</p>`, state: { chosen, rejected, groups: groups(), final: true, k: order.length } });
    return { steps, order };
  }

  function primSteps() {
    const inTree = new Set(['a']), chosen = [];
    const steps = [{
      title: 'Prim: grow one tree from a',
      body: `<p>Start with a alone. At every step, look at the links that cross from the tree to the rest (amber), and take the shortest. That's Prim's “Principle 2”: connect the fragment to a nearest neighbor by a shortest available link.</p>
        <p>To find the shortest crossing link fast, keep the candidates in a <a href="#heaps">heap</a>.</p>`,
      state: { inTree: new Set(inTree), chosen: [] },
    }];
    while (inTree.size < Object.keys(G.nodes).length) {
      const cross = G.edges.filter((e) => inTree.has(e.u) !== inTree.has(e.v)).sort((p, q) => p.w - q.w);
      const e = cross[0], v = inTree.has(e.u) ? e.v : e.u;
      steps.push({ title: `Shortest crossing link: ${e.u}–${e.v} (${e.w})`, body: `<p>The links crossing out of the tree have lengths ${cross.map((x) => x.w).join(', ')}. The shortest is ${e.u}–${e.v}, so ${v} joins the tree.</p>`, state: { inTree: new Set(inTree), chosen: chosen.slice(), cur: K(e), cross: cross.map(K) } });
      inTree.add(v); chosen.push(K(e));
    }
    const total = G.edges.filter((e) => chosen.includes(K(e))).reduce((s, e) => s + e.w, 0);
    steps.push({ title: `Done: total length ${total}`, body: `<p>The same tree Kruskal found, grown from one town instead of assembled from pieces. With a heap, each step costs O(log V), so the whole thing is O(E log V).</p>`, state: { inTree, chosen, final: true } });
    return steps;
  }

  function render({ S, draw }, st) {
    const node = {}, edge = {};
    if (st.inTree) st.inTree.forEach((n) => { node[n] = st.final ? 'st-ans' : 'st-done'; });
    (st.cross || []).forEach((k) => { edge[k] = 'st-front'; });
    (st.rejected || []).forEach((k) => { edge[k] = 'st-bad'; });
    st.chosen.forEach((k) => { edge[k] = st.final ? 'st-ans' : 'st-done'; });
    if (st.final && !st.inTree) Object.keys(G.nodes).forEach((n) => { node[n] = 'st-ans'; });
    if (st.cur) edge[st.cur] = st.bad ? 'st-cur st-bad' : 'st-cur';
    draw.graph(S, G, { node, edge });
    if (st.groups) return draw.chips('Groups:', st.groups.map((g) => ({ t: g, cls: g.length > 1 ? 'st-done' : '' })));
    return '';
  }
  Walk.define('kruskal', () => ({ title: 'Kruskal’s algorithm', w: 660, h: 300, steps: kruskalSteps().steps, render }));
  Walk.define('prim', () => ({ title: 'Prim’s algorithm', w: 660, h: 300, steps: primSteps(), render }));

  // The cut property: split the towns in two; the shortest link across is in some minimum spanning tree.
  Walk.define('fig-cut', () => ({
    figure: true, title: 'The cut property', w: 660, h: 300, maxw: 660,
    render({ S }) {
      const d = D();
      const side = new Set(['a', 'b', 'd']);
      S.put('side', 'path', { d: 'M20,25 L300,25 L300,80 L245,150 L240,292 L20,292 Z', style: 'stroke-linejoin:round', cls: 'v-region amber' }, 'bg');
      const cross = G.edges.filter((e) => side.has(e.u) !== side.has(e.v));
      const lightest = cross.reduce((m, e) => (e.w < m.w ? e : m));
      const edge = {};
      cross.forEach((e) => { edge[K(e)] = 'st-front'; });
      edge[K(lightest)] = 'st-ans';
      draw0(S, edge);
      d.label(S, 'l1', 120, 30, 'one side', 'v-axis');
      d.label(S, 'l2', 520, 30, 'the other side', 'v-axis');
    },
  }));
  function draw0(S, edge) { D().graph(S, G, { edge }, 'cut'); }
})();
