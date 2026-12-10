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


  // The same run, redrawn by distance (after Lima's radial forms): s at the centre, every node at a radius
  // equal to its true distance from s. Settling nodes in Dijkstra's order is a ripple spreading outward:
  // the settled region is always a disc, and the shortest-path tree grows as branches from the centre.
  (function ripples() {
    const names = Object.keys(G.nodes);
    const dist = {}, par = {}, order = [];
    names.forEach((n) => { dist[n] = Infinity; par[n] = null; });
    dist[SRC] = 0;
    const done = new Set();
    for (;;) {
      const u = names.filter((n) => !done.has(n) && dist[n] < Infinity).sort((x, y) => dist[x] - dist[y])[0];
      if (!u) break;
      done.add(u); order.push(u);
      for (const e of G.edges.filter((x) => x.u === u)) if (!done.has(e.v) && dist[u] + e.w < dist[e.v]) { dist[e.v] = dist[u] + e.w; par[e.v] = u; }
    }
    const CX = 230, CY = 225, U = 18;                         // U pixels per unit of distance
    const ANG = { s: 0, b: 205, a: 150, c: 95, d: 40, e: 128, t: 345 };  // degrees, chosen so branches don't cross
    const pos = (n) => {
      const r = dist[n] * U, th = ((ANG[n] - 90) * Math.PI) / 180;
      return [CX + r * Math.cos(th), CY + r * Math.sin(th)];
    };
    const maxD = Math.max(...names.map((n) => dist[n]));

    const steps = [{
      title: 'The same graph, redrawn by distance',
      body: `<p>Same nodes, same roads, same run of Dijkstra. Only the layout changes: <b>s is at the centre, and every node sits at its true distance from s</b>. The faint circles are distances 2, 4, 6, and so on.</p>
        <p>Dijkstra doesn't know these distances yet. Watch what its order of settling looks like in this picture.</p>`,
      state: { k: 0 },
    }];
    order.forEach((u, k) => {
      steps.push({
        title: k === 0 ? 'Settle s: the ripple starts' : `Settle ${u}, at distance ${dist[u]}`,
        body: k === 0
          ? `<p>The settled region (blue) starts as a single point.</p>`
          : `<p>Dijkstra always settles the <b>nearest</b> unsettled node, so the settled region grows outward like a ripple in a pond, and is always a disc. It now reaches distance ${dist[u]}, and ${u} joins it.</p>
             <p>${u}'s route comes from ${par[u]}: a new branch of the tree.</p>`,
        state: { k: k + 1 },
      });
    });
    steps.push({
      title: 'A tree of shortest routes, growing outward',
      body: `<p>The branches are the shortest-path tree: every node's best route back to s. Dijkstra grows it from the centre outward, one ring of distance at a time, and <b>never needs to revisit a node inside the ripple</b>. That's why settling is safe: nothing outside the disc can lead back in with a shorter route, because roads never have negative length.</p>`,
      state: { k: order.length, final: true },
    });

    function render({ S, draw }, st) {
      const settled = new Set(order.slice(0, st.k));
      const radius = st.k ? dist[order[st.k - 1]] * U : 0;
      for (let d = 2; d <= maxD + 1; d += 2) {
        S.put(`rr:${d}`, 'circle', { cx: CX, cy: CY, r: d * U, style: 'fill:none;stroke:var(--line);stroke-width:1;stroke-dasharray:3 4' }, 'bg');
        const th = (-150 * Math.PI) / 180;  // labels up and to the left, where no node sits
        draw.text(S, `rl:${d}`, CX + d * U * Math.cos(th), CY + d * U * Math.sin(th) + 4, String(d), { cls: 'v-axis mono', anchor: 'middle' });
      }
      S.put('ripple', 'circle', { cx: CX, cy: CY, r: radius + (st.k ? 10 : 0),
        style: 'fill:var(--s-done-fill);stroke:var(--s-done);stroke-width:2;opacity:0.8;transition:r .9s ease-out' }, 'bg');
      // Every road, faint (the layer underneath); the tree's branches, strong.
      G.edges.forEach((e) => {
        const [x1, y1] = pos(e.u), [x2, y2] = pos(e.v);
        const branch = par[e.v] === e.u && settled.has(e.v);
        S.put(`re:${e.u}${e.v}`, 'line', { x1, y1, x2, y2,
          style: branch ? `stroke:var(--s-${st.final ? 'ans' : 'done'});stroke-width:3.5` : 'stroke:var(--s-idle);stroke-width:1;opacity:0.5' }, 'edges');
      });
      names.forEach((n) => {
        const [x, y] = pos(n);
        const cls = st.final ? 'st-ans' : n === order[st.k - 1] ? 'st-cur' : settled.has(n) ? 'st-done' : '';
        S.put(`rn:${n}`, 'g', { cls: `v-node ${cls}`, pos: [x, y] }, 'nodes');
        S.put(`rn:${n}:c`, 'circle', { parent: `rn:${n}`, r: 13 });
        S.put(`rn:${n}:t`, 'text', { parent: `rn:${n}`, y: 5, 'text-anchor': 'middle', text: n });
      });
      return '';
    }
    Walk.define('dijkstra-ripples', () => ({ title: 'Dijkstra as a ripple', w: 460, h: 460, steps, render, speed: 1700 }));
  })();

  Walk.define('dijkstra', () => ({ title: 'Dijkstra’s algorithm', w: 660, h: 380, steps: trace(), render }));
  // The home page's cover, played with its own controls inside the Heaps chapter's opener.
  Walk.define('reel-dijkstra', () => {
    const def = { title: 'Dijkstra’s algorithm', w: 660, h: 380, steps: trace(), render };
    return { reel: true, title: def.title, w: def.w, h: def.h, frames: def.steps.map((s) => s.state), ms: 1300, hold: 1300 * 2.5, render: (c, st, k) => render(c, st, k) };
  });
  Walk.define('dijkstra-hero', () => ({ title: 'Dijkstra’s algorithm', w: 660, h: 380, steps: trace(), render: (c, s) => { render(c, s); } }));
})();
