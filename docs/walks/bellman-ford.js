// Bellman–Ford, run round by round on a graph with a negative edge, plus a variant with a negative cycle.
(function () {
  const nodes = {
    s: { x: 60, y: 190 }, a: { x: 240, y: 72 }, b: { x: 240, y: 308, noteBelow: true },
    c: { x: 450, y: 308, noteBelow: true }, d: { x: 600, y: 160 },
  };
  // Edges are relaxed in this fixed order every round. The order is deliberately unlucky, so it takes
  // several rounds for the good news to travel from s outward.
  const base = [
    { u: 'c', v: 'd', w: 2 }, { u: 'b', v: 'c', w: -4 }, { u: 'a', v: 'b', w: 3 }, { u: 's', v: 'a', w: 4 },
    { u: 's', v: 'b', w: 9, bend: -30 }, { u: 'a', v: 'c', w: 6 },
  ];
  const VARIANTS = {
    ok: { label: 'Negative edge, no negative cycle', last: { u: 'd', v: 'b', w: 5, bend: 0 } },
    cycle: { label: 'With a negative cycle (b→c→d→b)', last: { u: 'd', v: 'b', w: 1, bend: 0 } },
  };
  const show = (d) => (d === Infinity ? '∞' : String(d));

  function trace(variant) {
    const edges = [...base, VARIANTS[variant].last];
    const G = { directed: true, nodes, edges };
    const names = Object.keys(nodes);
    const V = names.length;
    const dist = {}, par = {};
    names.forEach((n) => { dist[n] = Infinity; par[n] = null; });
    dist.s = 0;
    const steps = [];
    const snap = (x = {}) => ({ G, dist: { ...dist }, par: { ...par }, ...x });
    steps.push({
      title: 'Bellman–Ford: relax every edge, again and again',
      body: `<p>One edge, b→c, has a <b>negative</b> length (−4). Dijkstra's "settle the nearest node" argument breaks with negative edges: a route that looks long can get shorter later.</p>
        <p>Bellman–Ford makes no such bet. It goes through <b>all ${edges.length} edges</b> in a fixed order (listed under the picture) and relaxes each one. That is one <b>round</b>. With ${V} nodes it does ${V - 1} rounds.</p>
        <p class="aside">The order here is deliberately unlucky: it starts with edges far from s, whose start points have no distance yet.</p>`,
      state: snap({ round: 0 }),
    });
    const relaxRound = (round, detect) => {
      let changes = 0, found = false;
      edges.forEach((e, k) => {
        const key = `${e.u}-${e.v}`;
        if (dist[e.u] === Infinity || found) return;
        const cand = dist[e.u] + e.w;
        if (cand < dist[e.v]) {
          const old = dist[e.v];
          changes++;
          if (detect) {
            found = true;
            steps.push({
              title: `Round ${round} still improves ${e.v}: a negative cycle`,
              body: `<p>After ${V - 1} rounds every shortest path that exists has been found, because a shortest path never needs more than ${V - 1} edges. Yet edge ${e.u}→${e.v} still improves ${e.v}:</p>
                <div class="calc">dist[${e.u}] + w(${e.u},${e.v}) = ${dist[e.u]} ${e.w < 0 ? '−' : '+'} ${Math.abs(e.w)} = ${cand} &lt; ${old}</div>
                <p>The only way that can happen is a cycle whose total length is negative: going around b→c→d→b once more always saves something (−4 + 2 + 1 = <b>−1</b>). "Shortest path" has no answer here, and Bellman–Ford reports it.</p>`,
              state: snap({ round, edge: key, k, bad: true, cycle: ['b', 'c', 'd'] }),
            });
            return;
          }
          dist[e.v] = cand; par[e.v] = e.u;
          steps.push({
            title: `Round ${round}, edge ${k + 1}: ${e.u}→${e.v} improves ${e.v}`,
            body: `<div class="calc">dist[${e.u}] + w(${e.u},${e.v}) = ${dist[e.u]} ${e.w < 0 ? '−' : '+'} ${Math.abs(e.w)} = ${cand} &lt; ${show(old)}</div>
              <p>${e.v}'s estimate drops ${old === Infinity ? 'from ∞' : `from ${old}`} to <b>${cand}</b>.${e.w < 0 ? ' A negative edge just made a route shorter by adding a road.' : ''}</p>`,
            state: snap({ round, edge: key, k, changed: e.v }),
          });
        }
      });
      return changes;
    };
    for (let r = 1; r <= V - 1; r++) {
      const changes = relaxRound(r, false);
      steps.push({
        title: `End of round ${r}: ${changes} improvement${changes === 1 ? '' : 's'}`,
        body: r === 1
          ? `<p>Round 1 checked all ${edges.length} edges. Edges whose start node was still at ∞ couldn't help. After one round, every node whose shortest path uses <b>at most 1 edge</b> has its correct distance.</p>`
          : `<p>Round ${r} checked all ${edges.length} edges again. The guarantee grows by one edge per round: now every node whose shortest path uses <b>at most ${r} edges</b> is correct.</p>${changes === 0 ? '<p class="aside">Nothing changed this round, so a real implementation could stop early.</p>' : ''}`,
        state: snap({ round: r }),
      });
    }
    const before = steps.length;
    relaxRound(V, true);
    if (steps.length === before) {
      steps.push({
        title: `Check round: nothing improves, so the distances are final`,
        body: `<p>Bellman–Ford runs one more pass over the edges as a test. Nothing improves, so there is no negative cycle reachable from s, and the distances are correct.</p>
          <p>The cost: ${V - 1} rounds × ${edges.length} edges, which is \\(O(VE)\\), much slower than Dijkstra's \\(O((V+E)\\log V)\\). That's the price of handling negative edges.</p>`,
        state: snap({ round: V, final: true }),
      });
    }
    return steps;
  }

  function render({ S, draw }, st) {
    const node = {}, edge = {}, note = {};
    for (const n of Object.keys(st.dist)) {
      note[n] = show(st.dist[n]);
      if (st.dist[n] < Infinity) node[n] = st.final ? 'st-done' : 'st-front';
      if (st.par[n]) edge[`${st.par[n]}-${n}`] = st.final ? 'st-ans' : 'st-done';
    }
    if (st.final) node.s = 'st-ans';
    if (st.changed) node[st.changed] = 'st-cur';
    if (st.edge) edge[st.edge] = 'st-cur';
    if (st.cycle) { st.cycle.forEach((n) => { node[n] = 'st-cur'; }); edge['b-c'] = edge['c-d'] = edge['d-b'] = 'st-cur'; }
    draw.graph(S, st.G, { node, edge, note });
    draw.text(S, 'round', 16, 24, st.round ? (st.round < Object.keys(st.dist).length ? `Round ${st.round}` : 'Check round') : 'Before round 1', { cls: 'v-title' });
    return draw.chips('Edge order:', st.G.edges.map((e, k) => ({ t: `${k + 1}. ${e.u}→${e.v} (${e.w})`, cls: k === st.k && st.edge ? 'st-cur' : '' })));
  }

  Walk.define('bellman-ford', () => ({
    mount(host, mount) {
      const build = (variant) => {
        const w = mount(host, {
          title: 'Bellman–Ford', w: 660, h: 380, steps: trace(variant), render,
          controls: `<select aria-label="Which graph">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}" ${k === variant ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('ok');
    },
  }));
})();
