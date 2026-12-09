// Kahn's topological sort on a small graph of this book's chapters: an arrow means "read this first".
// Each node's note is how many of its prerequisites are still unread.
(function () {
  const NAMES = {
    Rsn: 'Reasoning', DC: 'Divide and Conquer', Rnd: 'Randomized', Hsh: 'Hashing', Hp: 'Heaps',
    UF: 'Union–Find', GS: 'Graph Search', SP: 'Shortest Paths', MST: 'Spanning Trees',
  };
  const G = {
    directed: true, r: 22,
    nodes: {
      Rsn: { x: 50, y: 170 }, DC: { x: 170, y: 60, label: 'D&C' }, Rnd: { x: 310, y: 40 }, Hsh: { x: 450, y: 60 },
      Hp: { x: 220, y: 170 }, UF: { x: 200, y: 300, noteBelow: true }, GS: { x: 370, y: 240, noteBelow: true },
      SP: { x: 500, y: 170 }, MST: { x: 600, y: 290, noteBelow: true },
    },
    edges: [
      { u: 'Rsn', v: 'DC' }, { u: 'DC', v: 'Rnd' }, { u: 'Rnd', v: 'Hsh' }, { u: 'Rsn', v: 'Hp' }, { u: 'Rsn', v: 'UF' },
      { u: 'Rsn', v: 'GS' }, { u: 'Hp', v: 'SP' }, { u: 'GS', v: 'SP' }, { u: 'Hp', v: 'MST' }, { u: 'GS', v: 'MST' }, { u: 'UF', v: 'MST' },
    ],
  };
  const label = (n) => G.nodes[n].label || n;

  function trace() {
    const indeg = {};
    Object.keys(G.nodes).forEach((n) => { indeg[n] = 0; });
    G.edges.forEach((e) => { indeg[e.v]++; });
    const ready = Object.keys(G.nodes).filter((n) => indeg[n] === 0), out = [];
    const steps = [];
    const snap = (x = {}) => ({ indeg: { ...indeg }, ready: ready.slice(), out: out.slice(), ...x });
    steps.push({
      title: 'Which chapter can be read first?',
      body: `<p>An arrow from one chapter to another means "read this one first." The number by each chapter counts its prerequisites still unread.</p>
        <p>A chapter with 0 is <b>ready</b>. Only ${ready.map(label).join(', ')} has none at the start.</p>`,
      state: snap(),
    });
    while (ready.length) {
      const u = ready.shift();
      out.push(u);
      steps.push({
        title: `Read ${label(u)}`,
        body: `<p>${NAMES[u]} is ready, so it goes next in the reading order: place ${out.length}. Now cross it off as a prerequisite of everything it points to.</p>`,
        state: snap({ cur: u }),
      });
      for (const e of G.edges.filter((x) => x.u === u)) {
        indeg[e.v]--;
        const now = indeg[e.v] === 0;
        if (now) ready.push(e.v);
        steps.push({
          title: `${label(e.v)}: ${indeg[e.v]} left${now ? ', ready' : ''}`,
          body: `<p>${NAMES[e.v]} has one fewer unread prerequisite: ${indeg[e.v]} left.${now ? ` That's none, so it's ready and joins the list of ready chapters.` : ''}</p>`,
          state: snap({ cur: u, edge: `${u}-${e.v}`, changed: e.v }),
        });
      }
    }
    steps.push({
      title: `A reading order for all ${out.length} chapters`,
      body: `<p>Every arrow points forward in this order, so no chapter comes before something it needs. That's a <b>topological order</b>.</p>
        <p>Each chapter was read once and each arrow crossed off once: O(V + E) work. If some chapters never became ready, they'd be waiting on each other in a circle, and no order would exist.</p>`,
      state: snap({ final: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const node = {}, edge = {}, note = {};
    for (const n of Object.keys(G.nodes)) {
      if (st.out.includes(n)) node[n] = st.final ? 'st-ans' : 'st-done';
      else if (st.ready.includes(n)) node[n] = 'st-front';
      else note[n] = String(st.indeg[n]);
      if (!st.out.includes(n) && st.ready.includes(n)) note[n] = '0';
    }
    G.edges.forEach((e) => { if (st.out.includes(e.u)) edge[`${e.u}-${e.v}`] = 'st-done st-bad'; });
    if (st.cur) node[st.cur] = 'st-cur';
    if (st.edge) edge[st.edge] = 'st-cur';
    if (st.changed && !st.ready.includes(st.changed)) node[st.changed] = '';
    draw.graph(S, G, { node, edge, note });
    return draw.chips('Ready:', st.ready.map((n) => ({ t: label(n), cls: n === st.changed ? 'st-cur' : 'st-front' }))) +
      draw.chips('Reading order:', st.out.map((n) => ({ t: label(n), cls: st.final ? 'st-ans' : 'st-done' })));
  }

  Walk.define('toposort', () => ({ title: 'Topological order, Kahn’s way', w: 660, h: 350, steps: trace(), render }));
})();
