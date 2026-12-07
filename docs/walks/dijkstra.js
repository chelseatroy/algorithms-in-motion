// Dijkstra's algorithm, run on a small directed graph and recorded step by step.
(function () {
  const G = {
    directed: true,
    nodes: {
      s: { x: 52, y: 200 }, a: { x: 200, y: 82 }, b: { x: 200, y: 318, noteBelow: true },
      c: { x: 340, y: 200 }, d: { x: 482, y: 82 }, e: { x: 482, y: 318, noteBelow: true }, t: { x: 606, y: 200 },
    },
    edges: [
      { u: 's', v: 'a', w: 7 }, { u: 's', v: 'b', w: 2 }, { u: 'b', v: 'a', w: 3 }, { u: 'b', v: 'c', w: 8 },
      { u: 'a', v: 'c', w: 1 }, { u: 'a', v: 'd', w: 6 }, { u: 'c', v: 'd', w: 2 }, { u: 'b', v: 'e', w: 9 },
      { u: 'c', v: 'e', w: 4 }, { u: 'd', v: 't', w: 3 }, { u: 'e', v: 't', w: 2 },
    ],
  };
  const SRC = 's', DST = 't';
  const show = (d) => (d === Infinity ? '∞' : String(d));

  function trace() {
    const names = Object.keys(G.nodes);
    const dist = {}, par = {};
    names.forEach((n) => { dist[n] = Infinity; par[n] = null; });
    dist[SRC] = 0;
    const settled = new Set();
    const steps = [];
    const snap = (extra = {}) => ({ dist: { ...dist }, par: { ...par }, settled: new Set(settled), ...extra });

    steps.push({
      title: 'The question: how far is every node from s?',
      body: `<p>Each arrow is a one-way road with a length. We want the shortest distance from <b>s</b> to every node, and especially to <b>t</b>.</p>
        <p>Dijkstra keeps a <b>tentative distance</b> for each node, the best route found <i>so far</i>. At the start only s has one: it is 0 from itself. Everything else is ∞ because we haven't found any route yet.</p>
        <p class="aside">Watch the numbers above the nodes. They can only go down, and once a node turns blue its number never changes again.</p>`,
      state: snap(),
    });

    for (;;) {
      const frontier = names.filter((n) => !settled.has(n) && dist[n] < Infinity).sort((x, y) => dist[x] - dist[y]);
      if (!frontier.length) break;
      const u = frontier[0];
      const others = frontier.slice(1);
      steps.push({
        title: `Settle ${u}: its distance ${dist[u]} is final`,
        body: settled.size === 0
          ? `<p>The frontier holds only s, at distance 0, so s is settled first.</p><p>Settling a node means: <b>we will never find a shorter route to it</b>. Now we look at every road leaving s.</p>`
          : `<p>Of the frontier nodes (amber), <b>${u}</b> has the smallest tentative distance: <b>${dist[u]}</b>${others.length ? ` (the others: ${others.map((o) => `${o} = ${dist[o]}`).join(', ')})` : ''}.</p>
            <p>Why is ${dist[u]} final? Any other route to ${u} must leave the blue region through some frontier node, and every frontier node is already at least ${dist[u]} away. Edge lengths are never negative, so continuing from there can't come in under ${dist[u]}.</p>`,
        state: snap({ cur: u }),
      });
      settled.add(u);
      for (const e of G.edges.filter((x) => x.u === u)) {
        const v = e.v;
        if (settled.has(v)) continue;
        const cand = dist[u] + e.w;
        const key = `${e.u}-${e.v}`;
        if (cand < dist[v]) {
          const old = dist[v];
          dist[v] = cand; par[v] = u;
          steps.push({
            title: `Relax ${u}→${v}: a shorter route to ${v}`,
            body: `<p>Try reaching ${v} by going to ${u} first and then taking the road ${u}→${v} (length ${e.w}):</p>
              <div class="calc">dist[${u}] + w(${u},${v}) = ${dist[u]} + ${e.w} = ${cand} &lt; ${show(old)}</div>
              <p>${old === Infinity ? `It's the first route to ${v} we've found` : `That beats the old estimate of ${old}`}, so ${v}'s tentative distance becomes <b>${cand}</b> and we remember that its best route arrives from ${u}.</p>
              ${old !== Infinity ? '<p class="aside">This is why the distances are only <i>tentative</i> until a node is settled.</p>' : ''}`,
            state: snap({ cur: u, edge: key, changed: v }),
          });
        } else {
          steps.push({
            title: `Relax ${u}→${v}: no improvement`,
            body: `<p>Going through ${u} to reach ${v}:</p><div class="calc">dist[${u}] + w(${u},${v}) = ${dist[u]} + ${e.w} = ${cand} ≥ ${dist[v]}</div>
              <p>${v} already has a route of length ${dist[v]} (via ${par[v]}), which is no worse, so nothing changes.</p>`,
            state: snap({ cur: u, edge: key, rejected: true }),
          });
        }
      }
    }
    const path = [];
    for (let v = DST; v; v = par[v]) path.unshift(v);
    steps.push({
      title: `Done: the shortest route to t has length ${dist[DST]}`,
      body: `<p>Every node is settled. The remembered "arrives from" edges form a <b>shortest-path tree</b>: follow them backward from any node to read off its shortest route from s.</p>
        <div class="calc">${path.join(' → ')}  =  ${path.slice(1).map((v, k) => G.edges.find((e) => e.u === path[k] && e.v === v).w).join(' + ')}  =  ${dist[DST]}</div>
        <p>Notice that the direct-looking road s→a (7) wasn't used: going s→b→a costs 5.</p>`,
      state: snap({ final: path }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const node = {}, edge = {}, note = {};
    for (const n of Object.keys(G.nodes)) {
      note[n] = show(st.dist[n]);
      if (st.settled.has(n)) node[n] = 'st-done';
      else if (st.dist[n] < Infinity) node[n] = 'st-front';
      if (st.par[n]) edge[`${st.par[n]}-${n}`] = 'st-done';
    }
    if (st.cur) node[st.cur] = 'st-cur';
    if (st.edge) edge[st.edge] = st.rejected ? 'st-cur st-bad' : 'st-cur';
    if (st.final) {
      st.final.forEach((n, k) => { node[n] = 'st-ans'; if (k) edge[`${st.final[k - 1]}-${n}`] = 'st-ans'; });
    }
    draw.graph(S, G, { node, edge, note });
    const frontier = Object.keys(G.nodes).filter((n) => !st.settled.has(n) && st.dist[n] < Infinity && n !== st.cur)
      .sort((x, y) => st.dist[x] - st.dist[y]);
    return draw.chips('Frontier, nearest first:', frontier.map((n) => ({ t: `${n} · ${st.dist[n]}`, cls: n === st.changed ? 'st-cur' : 'st-front' }))) +
      draw.chips('Settled:', [...st.settled].map((n) => ({ t: `${n} · ${st.dist[n]}`, cls: 'st-done' })));
  }

  Walk.define('dijkstra', () => ({ title: 'Dijkstra’s algorithm', w: 660, h: 380, steps: trace(), render }));
  Walk.define('dijkstra-hero', () => ({ title: 'Dijkstra’s algorithm', w: 660, h: 380, steps: trace(), render: (c, s) => { render(c, s); } }));
})();
