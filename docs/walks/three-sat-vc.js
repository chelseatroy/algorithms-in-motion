// 3SAT ≤p Vertex Cover: build the graph gadget by gadget, then watch a satisfying assignment become a cover
// of size k = n + 2m, and an unsatisfying one fail to.
(function () {
  const sub = ['₀', '₁', '₂', '₃'];
  const lit = (v, neg) => `${neg ? '¬' : ''}x${sub[v]}`;
  // φ = (x1 ∨ ¬x2 ∨ x3) ∧ (¬x1 ∨ x2 ∨ x3)
  const CLAUSES = [[[1, 0], [2, 1], [3, 0]], [[1, 1], [2, 0], [3, 0]]];
  const N = 3, M = CLAUSES.length, K = N + 2 * M;
  const phi = CLAUSES.map((c) => '(' + c.map(([v, n]) => lit(v, n)).join(' ∨ ') + ')').join(' ∧ ');

  const nodes = {}, varEdges = [], triEdges = [], linkEdges = [];
  for (let v = 1; v <= N; v++) {
    const x0 = 70 + (v - 1) * 205;
    nodes[`v${v}`] = { x: x0, y: 92, label: lit(v, 0) };
    nodes[`n${v}`] = { x: x0 + 92, y: 92, label: lit(v, 1) };
    varEdges.push({ u: `v${v}`, v: `n${v}`, key: `var${v}` });
  }
  const triPos = [[[125, 250], [70, 345], [185, 345]], [[475, 250], [415, 345], [535, 345]]];
  CLAUSES.forEach((c, ci) => {
    c.forEach(([v, neg], k) => {
      const id = `c${ci}${k}`;
      nodes[id] = { x: triPos[ci][k][0] + 0, y: triPos[ci][k][1], label: lit(v, neg), noteBelow: true };
      linkEdges.push({ u: id, v: `${neg ? 'n' : 'v'}${v}`, key: `link${ci}${k}` });
    });
    triEdges.push({ u: `c${ci}0`, v: `c${ci}1`, key: `tri${ci}a` }, { u: `c${ci}1`, v: `c${ci}2`, key: `tri${ci}b` }, { u: `c${ci}0`, v: `c${ci}2`, key: `tri${ci}c` });
  });
  // Nudge the clause triangles to sit between the variable gadgets they connect to.
  const allEdges = [...varEdges, ...triEdges, ...linkEdges];

  function coverFor(assign) {
    // Variable side: the true literal of each variable. Clause side: leave out one true literal, if any.
    const cover = new Set();
    for (let v = 1; v <= N; v++) cover.add(assign[v] ? `v${v}` : `n${v}`);
    const leftOut = [];
    CLAUSES.forEach((c, ci) => {
      const k0 = c.findIndex(([v, neg]) => assign[v] !== !!neg);
      const k = k0 === -1 ? 0 : k0; // an unsatisfied clause: leave out its first node anyway, and an edge goes uncovered
      c.forEach((_, j) => { if (j !== k) cover.add(`c${ci}${j}`); });
      leftOut.push(k);
    });
    return { cover, leftOut };
  }
  const uncovered = (cover, edges) => edges.filter((e) => !cover.has(e.u) && !cover.has(e.v));

  function trace() {
    const steps = [];
    const S = (x) => x;
    steps.push({
      title: 'Start from a formula',
      body: `<p>We'll turn this 3SAT formula into a graph:</p><div class="calc">φ = ${phi}</div>
        <p>The goal is a graph \\(G\\) and a number \\(k\\) such that <b>φ is satisfiable exactly when \\(G\\) has a vertex cover of size \\(k\\)</b>. A vertex cover is a set of nodes that touches every edge.</p>
        <p>If we can do this in polynomial time, then a fast Vertex Cover algorithm would give a fast 3SAT algorithm. Since 3SAT is NP-complete, Vertex Cover must be NP-hard.</p>`,
      state: S({ show: [] }),
    });
    steps.push({
      title: 'Variable gadgets: one edge per variable',
      body: `<p>For each variable, two nodes joined by an edge: one for \\(x_i\\), one for \\(\\neg x_i\\).</p>
        <p>To cover that edge, a cover must take <b>at least one</b> of the pair. Taking exactly one is how a cover will "choose" a truth value.</p>`,
      state: S({ show: ['var'] }),
    });
    steps.push({
      title: 'Clause gadgets: one triangle per clause',
      body: `<p>For each clause, a triangle whose three nodes are labelled with the clause's three literals.</p>
        <p>Covering a triangle takes <b>at least two</b> of its nodes: leave out two and the edge between them is uncovered.</p>`,
      state: S({ show: ['var', 'tri'] }),
    });
    steps.push({
      title: 'Wire each clause node to its literal',
      body: `<p>Finally, connect each triangle node to the variable node with the <b>same label</b>. These links are the only connection between the two halves.</p>
        <p>Set \\(k = n + 2m\\), where \\(n\\) is the number of variables and \\(m\\) the number of clauses: \\(k = ${N} + 2\\cdot${M} = ${K}\\).</p>
        <p class="aside">The lower bounds just add up: at least 1 per variable edge and at least 2 per triangle is already ${K}. So a cover of size ${K} has <b>no slack</b>: exactly one node per variable and exactly two per triangle.</p>`,
      state: S({ show: ['var', 'tri', 'link'] }),
    });
    const good = { 1: true, 2: true, 3: false };
    const g = coverFor(good);
    steps.push({
      title: 'A satisfying assignment…',
      body: `<p>Take \\(x_1 = \\text{T},\\ x_2 = \\text{T},\\ x_3 = \\text{F}\\). It satisfies φ: the first clause through \\(x_1\\), the second through \\(x_2\\).</p>
        <p>Put each <b>true literal's</b> variable node in the cover: \\(x_1, x_2, \\neg x_3\\). That covers the three variable edges.</p>`,
      state: S({ show: ['var', 'tri', 'link'], cover: new Set(['v1', 'v2', 'n3']) }),
    });
    steps.push({
      title: '…becomes a vertex cover of size 7',
      body: `<p>In each triangle, leave out one node whose literal is <b>true</b> (green outline) and take the other two.</p>
        <p>The left-out node's link edge goes to a true literal, which is already in the cover, so that link is covered from the other end. Every other link touches a triangle node in the cover.</p>
        <div class="calc">3 variable nodes + 2 + 2 triangle nodes = ${g.cover.size} = k ✓</div>`,
      state: S({ show: ['var', 'tri', 'link'], cover: g.cover, leftOut: g.leftOut, check: true }),
    });
    const bad = { 1: false, 2: true, 3: false };
    const b = coverFor(bad);
    const bu = uncovered(b.cover, allEdges);
    steps.push({
      title: 'An assignment that fails a clause…',
      body: `<p>Now try \\(x_1 = \\text{F},\\ x_2 = \\text{T},\\ x_3 = \\text{F}\\). The first clause \\((x_1 \\vee \\neg x_2 \\vee x_3)\\) is <b>false</b>: all three of its literals are false.</p>
        <p>Every node of the first triangle links to a variable node that is <i>not</i> in the cover. Whichever node we leave out of that triangle, its link edge (red) is uncovered.</p>`,
      state: S({ show: ['var', 'tri', 'link'], cover: b.cover, bad: bu.map((e) => e.key) }),
    });
    steps.push({
      title: '…needs one node too many',
      body: `<p>Covering that red edge forces the third node of the triangle into the cover: ${b.cover.size + 1} nodes, over the budget of ${K}.</p>
        <p>This is the reverse direction of the proof: <b>if there's a cover of size ${K}</b>, it picks exactly one node per variable (read that as the assignment) and leaves one node out of each triangle. That node's link must be covered by its variable node, so its literal is true and <b>every clause is satisfied</b>.</p>
        <p>The graph has \\(2n + 3m\\) nodes and \\(n + 6m\\) edges, so building it takes polynomial time. 3SAT \\(\\le_p\\) Vertex Cover. ∎</p>`,
      state: S({ show: ['var', 'tri', 'link'], cover: new Set([...b.cover, 'c00', 'c01', 'c02']), bad: [], over: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const want = new Set(st.show);
    const shownNodes = {};
    for (const [id, n] of Object.entries(nodes)) {
      if ((id[0] === 'v' || id[0] === 'n') ? want.has('var') : want.has('tri')) shownNodes[id] = n;
    }
    const edges = [...(want.has('var') ? varEdges : []), ...(want.has('tri') ? triEdges : []), ...(want.has('link') ? linkEdges : [])];
    const node = {}, edge = {};
    const cover = st.cover || new Set();
    for (const id of Object.keys(shownNodes)) if (cover.has(id)) node[id] = 'st-ans';
    if (st.leftOut) st.leftOut.forEach((k, ci) => { node[`c${ci}${k}`] = 'st-front'; });
    if (st.check || st.over) for (const e of edges) if (cover.has(e.u) || cover.has(e.v)) edge[e.key] = 'st-done';
    for (const key of st.bad || []) edge[key] = 'st-cur';
    if (st.over) { node.c00 = node.c01 = node.c02 = 'st-cur'; }
    draw.graph(S, { nodes: shownNodes, edges, r: 21 }, { node, edge });
    draw.text(S, 'phi', 330, 30, `φ = ${phi}`, { cls: 'v-title', anchor: 'middle' });
    if (want.has('var')) draw.text(S, 'lv', 330, 135, 'variable gadgets', { cls: 'v-cap halo', anchor: 'middle' });
    if (want.has('tri')) {
      draw.text(S, 'lc0', 128, 392, 'clause 1', { cls: 'v-cap', anchor: 'middle' });
      draw.text(S, 'lc1', 475, 392, 'clause 2', { cls: 'v-cap', anchor: 'middle' });
    }
    const size = cover.size;
    if (want.has('link')) {
      draw.text(S, 'k', 640, 392, size ? `cover size ${size}, k = ${K}` : `k = ${K}`, { cls: size > K ? 'v-title bad' : 'v-title', anchor: 'end' });
    }
    return '';
  }

  Walk.define('three-sat-vc', () => ({ title: '3SAT ≤ₚ Vertex Cover', w: 660, h: 404, steps: trace(), render, speed: 3200 }));
})();
