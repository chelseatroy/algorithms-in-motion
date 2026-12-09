// Karp's 21 NP-complete problems (1972) as a radial tree (after Manuel Lima's The Book of Trees).
// SAT at the centre; each ring outward is one more reduction away. The tree follows the nesting in
// Wikipedia's "Karp's 21 NP-complete problems"; each child was reduced FROM its parent.
(function () {
  const TREE = ['SAT', [
    ['0–1 integer programming', []],
    ['Clique', [
      ['Set packing', []],
      ['Vertex cover', [
        ['Set covering', []],
        ['Feedback node set', []],
        ['Feedback arc set', []],
        ['Directed Hamiltonian cycle', [['Undirected Hamiltonian cycle', []]]],
      ]],
    ]],
    ['3-SAT', [
      ['Chromatic number', [
        ['Clique cover', []],
        ['Exact cover', [
          ['Hitting set', []],
          ['Steiner tree', []],
          ['3-D matching', []],
          ['Knapsack', [['Job sequencing', []], ['Partition', [['Max cut', []]]]]],
        ]],
      ]],
    ]],
  ]];
  // The problems this chapter has met (by these or other routes).
  const MET = new Set(['SAT', '3-SAT', 'Clique', 'Vertex cover', 'Undirected Hamiltonian cycle', 'Knapsack']);

  // Lay out: leaves share the circle evenly; a parent sits at the middle angle of its leaves.
  const nodes = [];
  let leafNo = 0;
  (function walk([name, kids], depth, parent) {
    const node = { name, depth, parent, kids: [] };
    nodes.push(node);
    if (parent) parent.kids.push(node);
    if (!kids.length) node.leaf = leafNo++;
    kids.forEach((k) => walk(k, depth + 1, node));
    return node;
  })(TREE, 0, null);
  const LEAVES = leafNo;
  // Each node gets a slice of the circle in proportion to the number of problems under it, so deep branches
  // get room; it sits in the middle of its slice.
  const size = (n) => 1 + n.kids.reduce((s, k) => s + size(k), 0);
  (function slice(n, a0, a1) {
    const total = n.kids.reduce((s, k) => s + size(k), 0);
    let a = a0;
    n.kids.forEach((k) => { const w = ((a1 - a0) * size(k)) / total; slice(k, a, a + w); a += w; });
    // A parent sits between its first and last child (a leaf, in the middle of its slice).
    n.a = n.kids.length ? (n.kids[0].a + n.kids[n.kids.length - 1].a) / 2 : (a0 + a1) / 2;
  })(nodes[0], 0.25, 2 * Math.PI + 0.25);
  const MAXD = Math.max(...nodes.map((n) => n.depth));
  const CX = 410, CY = 350, RING = 50;
  const xy = (a, r) => [CX + r * Math.sin(a), CY - r * Math.cos(a)];

  function steps() {
    const out = [{
      title: 'Richard Karp, 1972: one problem at the root',
      body: `<p>Cook had just shown that SAT is NP-complete. In one paper, Karp showed that 21 famous problems are too, by a tree of reductions growing out from SAT.</p>
        <p>Here that tree grows outward, one ring per reduction. A problem's ring is how many reductions it is from SAT.</p>`,
      state: { depth: 0 },
    }];
    for (let d = 1; d <= MAXD; d++) {
      const ring = nodes.filter((n) => n.depth === d);
      out.push({
        title: `Ring ${d}: ${ring.length} more problem${ring.length > 1 ? 's' : ''}`,
        body: d === 1
          ? `<p>Karp reduced SAT to three problems. Each one is now NP-complete: a fast algorithm for it would, through the reduction, be a fast algorithm for SAT.</p>`
          : `<p>${ring.map((n) => `<b>${n.name}</b> (from ${n.parent.name})`).join(', ')}.</p>
             <p>Every new problem is hard because its parent is, and its parent's parent, all the way back to the centre.</p>`,
        state: { depth: d, fresh: d },
      });
    }
    out.push({
      title: 'Problems you have met',
      body: `<p>Green marks the problems this chapter has used. Some of its routes differ from Karp's (here, Vertex Cover came from 3SAT), and that's fine: any chain of reductions back to SAT is a proof.</p>
        <p>Read the tree in the other direction too. <b>A fast algorithm for any one of these problems would run backward through the branches to the centre</b>, and from SAT to every problem in NP. That's why no one expects to find one.</p>`,
      state: { depth: MAXD, met: true },
    });
    return out;
  }

  function render({ S, draw }, st) {
    for (let d = 1; d <= MAXD; d++) {
      S.put(`ring${d}`, 'circle', { cx: CX, cy: CY, r: d * RING, style: `fill:none;stroke:var(--line);stroke-dasharray:3 4;opacity:${d <= st.depth ? 1 : 0};transition:opacity .5s` }, 'bg');
    }
    nodes.forEach((n, i) => {
      const shown = n.depth <= st.depth;
      const cls = st.met ? (MET.has(n.name) ? 'st-ans' : '') : n.depth === st.fresh ? 'st-front' : 'st-done';
      if (n.parent) {
        const [x0, y0] = xy(n.parent.a, n.parent.depth * RING), [x1, y1] = xy(n.a, n.depth * RING);
        const rm = (n.parent.depth + 0.5) * RING;
        const [c0x, c0y] = xy(n.parent.a, rm), [c1x, c1y] = xy(n.a, rm);
        S.put(`e${i}`, 'path', { d: `M${x0},${y0} C${c0x},${c0y} ${c1x},${c1y} ${x1},${y1}`,
          style: `fill:none;stroke:var(--s-${cls === 'st-ans' && MET.has(n.parent.name) ? 'ans' : 'idle'});stroke-width:2;opacity:${shown ? 0.9 : 0};transition:opacity .5s` }, 'edges');
      }
      const [x, y] = xy(n.a, n.depth * RING);
      S.put(`n${i}`, 'g', { cls: `v-node ${shown ? cls : ''}`, pos: [x, y], style: `opacity:${shown ? 1 : 0};transition:opacity .5s` }, 'nodes');
      S.put(`n${i}:c`, 'circle', { parent: `n${i}`, r: n.depth ? 7 : 12 });
      // Labels point outward from the centre; on the left half they read right-to-left from the node.
      const right = n.name === '0–1 integer programming' ? false : Math.sin(n.a) >= -0.05;  // that one has room on the left
      const [lx, ly] = n.depth ? xy(n.a, n.depth * RING + 12) : [CX, CY + 30];
      S.put(`l${i}`, 'text', { x: lx, y: ly + 4, 'text-anchor': n.depth ? (right ? 'start' : 'end') : 'middle', text: n.name,
        cls: `v-cap halo ${st.met && MET.has(n.name) ? 'v-txt-green' : ''}`, style: `opacity:${shown ? 1 : 0};transition:opacity .5s;font-weight:${n.depth ? 500 : 700}` }, 'labels');
    });
    return '';
  }

  Walk.define('karp-tree', () => ({ title: 'Karp’s 21 problems, grown from SAT', w: 820, h: 640, stacked: true, steps: steps(), render, speed: 2000 }));
})();
