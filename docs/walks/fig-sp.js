// Pictures for the Shortest Paths chapter's formulas.
(function () {
  const D = () => Walk.draw;

  // Relaxing one edge.
  Walk.define('fig-relax', () => ({
    figure: true, title: 'Relaxing the edge from u to v', w: 620, h: 250, maxw: 620,
    render({ S }) {
      const d = D();
      const G = {
        directed: true, r: 22,
        nodes: { s: { x: 60, y: 140 }, u: { x: 330, y: 60 }, v: { x: 540, y: 160, noteBelow: true } },
        edges: [{ u: 'u', v: 'v', w: 1 }],
      };
      d.curve(S, 'su', 'M84,128 C160,60 230,50 304,58', 'blue dashed');
      d.label(S, 'sul', 180, 62, 'best route to u so far: 5', 'v-txt-blue');
      d.curve(S, 'sv', 'M84,152 C220,230 400,230 516,170', 'dashed');
      d.label(S, 'svl', 300, 232, 'best route to v so far: 10', '');
      d.graph(S, G, { node: { s: 'st-done', u: 'st-done', v: 'st-cur' }, edge: { 'u-v': 'st-cur' }, note: { u: 'd[u] = 5', v: '10 → 6' } }, 'x');
    },
  }));

  // Why the nearest frontier node is safe to settle.
  Walk.define('fig-dijkstra-proof', () => ({
    figure: true, title: 'Why a settled distance is final', w: 640, h: 290, maxw: 640,
    render({ S }) {
      const d = D();
      d.region(S, 'settled', { cx: 190, cy: 150, rx: 165, ry: 118 }, 'blue');
      d.label(S, 'setl', 110, 52, 'settled', 'v-txt-blue');
      const G = {
        directed: true, r: 20,
        nodes: { s: { x: 110, y: 160 }, x: { x: 270, y: 120 }, y: { x: 420, y: 70 }, u: { x: 420, y: 220, noteBelow: true } },
        edges: [{ u: 'x', v: 'y', w: '' }],
      };
      d.curve(S, 'sx', 'M130,152 C180,120 220,110 248,118', 'red dashed');
      d.curve(S, 'yu', 'M440,86 C560,120 560,200 444,218', 'red dashed');
      d.graph(S, G, { node: { s: 'st-done', x: 'st-done', y: 'st-front', u: 'st-cur' }, edge: { 'x-y': 'st-cur' }, note: { y: 'd[y] ≥ d[u]', u: 'smallest on the frontier' } }, 'p');
      d.label(S, 'pl', 560, 160, 'the rest of P', 'v-txt-red', 'middle');
      d.label(S, 'pl2', 560, 180, 'only adds length', 'v-txt-red', 'middle');
      d.label(S, 'ex', 365, 136, 'P leaves here', 'v-txt-red', 'middle');
    },
  }));

  // Bellman–Ford: each round makes one more node on a shortest path correct.
  Walk.define('bf-rounds', () => {
    const names = ['s', 'v₁', 'v₂', 'v₃', 'v₄'];
    const G = {
      directed: true, r: 22,
      nodes: Object.fromEntries(names.map((n, k) => [n, { x: 60 + k * 135, y: 90, label: n }])),
      edges: names.slice(1).map((n, k) => ({ u: names[k], v: n })),
    };
    const steps = [0, 1, 2, 3, 4].map((r) => ({
      title: r === 0 ? 'Before any rounds: only s is right' : `After round ${r}: ${r + 1} nodes are right`,
      body: r === 0
        ? '<p>Take any shortest path from s, here with 4 edges. Before the first round, only s has its correct distance (0).</p>'
        : `<p>Round ${r} relaxed <i>every</i> edge, including ${names[r - 1]}→${names[r]}. Since ${names[r - 1]} was already correct when that happened, ${names[r]} is now correct too, whatever order the edges were in.</p>${r === 4 ? '<p>A shortest path never needs more than V − 1 edges, so V − 1 rounds always reach the end of it.</p>' : ''}`,
      state: r,
    }));
    return {
      title: 'One more correct node per round', w: 660, h: 170, steps, stacked: true, speed: 1500,
      render({ S, draw }, r) {
        const node = {}, edge = {};
        names.forEach((n, k) => { node[n] = k < r ? 'st-ans' : k === r ? (r ? 'st-cur' : 'st-ans') : ''; });
        names.slice(1).forEach((n, k) => { if (k < r) edge[`${names[k]}-${n}`] = k === r - 1 ? 'st-cur' : 'st-ans'; });
        draw.graph(S, G, { node, edge, note: Object.fromEntries(names.map((n, k) => [n, k <= r ? 'correct' : '?'])) }, 'b');
        draw.text(S, 'r', 330, 160, r ? `after round ${r}` : 'before round 1', { cls: 'v-title', anchor: 'middle' });
        return '';
      },
    };
  });
})();
