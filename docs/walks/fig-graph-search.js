// Pictures for Graph Search.
(function () {
  const D = () => Walk.draw;

  // A small collaboration graph: e is Erdős, y is you. Each list is in the order a search reads it, chosen
  // the way real data arrives: no particular order. Every node is drawn at its true distance from e (after
  // Lima's radial forms), so the rings are the answer the searches are looking for.
  const ADJ = {
    e: ['a', 'b', 'c'], a: ['e', 'd', 'b'], b: ['e', 'a', 'f', 'g'], c: ['e', 'h'],
    d: ['a', 'i', 'f'], f: ['d', 'b', 'j'], g: ['b', 'k', 'h'], h: ['c', 'g', 'l'],
    i: ['d', 'j', 'm'], j: ['i', 'f', 'k'], k: ['j', 'g', 'l', 'y'], l: ['k', 'h'],
    m: ['i'], y: ['k'],
  };
  const ANGLE = { e: 0, a: 220, b: 330, c: 60, d: 212, f: 268, g: 335, h: 45, i: 205, j: 258, k: 325, l: 40, m: 198, y: 318 };
  const bfsDist = (src) => {
    const dist = { [src]: 0 }, q = [src];
    for (let k = 0; k < q.length; k++) for (const v of ADJ[q[k]]) if (!(v in dist)) { dist[v] = dist[q[k]] + 1; q.push(v); }
    return dist;
  };
  const DIST = bfsDist('e');

  function runBFS() {
    const par = { e: null }, order = [], q = ['e'];
    for (let k = 0; k < q.length; k++) { const u = q[k]; order.push(u); for (const v of ADJ[u]) if (!(v in par)) { par[v] = u; q.push(v); } }
    return { par, order };
  }
  function runDFS() {
    const par = { e: null }, order = [];
    const go = (u) => { order.push(u); for (const v of ADJ[u]) if (!(v in par)) { par[v] = u; go(v); } };
    go('e');
    return { par, order };
  }
  const chain = (par, v) => { const out = []; for (; v; v = par[v]) out.unshift(v); return out; };

  Walk.define('reel-two-searches', () => {
    const B = runBFS(), F = runDFS();
    const n = B.order.length;
    const frames = [];
    for (let k = 0; k <= n; k++) frames.push({ k, end: k === n });
    const R = [0, 40, 78, 114, 146];
    const at = (cx, cy, v) => { const r = R[DIST[v]], t = (ANGLE[v] * Math.PI) / 180; return [cx + r * Math.sin(t), cy - r * Math.cos(t)]; };
    return {
      reel: true, title: 'Two searches for a chain from Erdős to you', w: 680, h: 400, maxw: 680, frames, ms: 900, hold: 5000,
      render({ S }, f) {
        const d = D();
        const panel = (key, cx, run, name, good) => {
          const seen = new Set(run.order.slice(0, f.k));
          const cur = f.k ? run.order[f.k - 1] : null;
          const found = seen.has('y') ? chain(run.par, 'y') : null;
          d.label(S, `${key}n`, cx, 22, name, '');
          for (let r = 1; r < R.length; r++) {
            S.put(`${key}r${r}`, 'circle', { cx, cy: 200, r: R[r], style: 'fill:none;stroke:var(--muted);stroke-width:1;stroke-dasharray:3 4', opacity: 0.55 }, 'bg');
            S.put(`${key}rl${r}`, 'text', { x: cx + R[r] * 0.71 + 4, y: 200 + R[r] * 0.71 + 10, cls: 'v-axis mono', text: String(r) }, 'labels');
          }
          for (const [u, vs] of Object.entries(ADJ)) for (const v of vs) {
            if (u > v) continue;
            const [x1, y1] = at(cx, 200, u), [x2, y2] = at(cx, 200, v);
            const tree = (run.par[v] === u && seen.has(v)) || (run.par[u] === v && seen.has(u));
            const onChain = found && found.some((p, i) => i && ((found[i - 1] === u && p === v) || (found[i - 1] === v && p === u)));
            const stroke = onChain ? (good ? 'var(--s-ans)' : 'var(--s-cur)') : tree ? 'var(--s-done)' : 'var(--s-idle)';
            S.put(`${key}e${u}${v}`, 'line', { x1, y1, x2, y2, style: `stroke:${stroke};stroke-width:${onChain ? 4 : tree ? 2.6 : 1.2}`, opacity: onChain || tree ? 1 : 0.6 }, 'edges');
          }
          for (const v of Object.keys(ADJ)) {
            const [x, y] = at(cx, 200, v);
            const onChain = found && found.includes(v);
            const cls = onChain ? (good ? 'st-ans' : 'st-cur') : v === cur ? 'st-cur' : seen.has(v) ? 'st-done' : '';
            S.put(`${key}n${v}`, 'g', { cls: `v-node ${cls}`, pos: [x, y] }, 'nodes');
            S.put(`${key}n${v}:c`, 'circle', { parent: `${key}n${v}`, r: 11.5 });
            S.put(`${key}n${v}:t`, 'text', { parent: `${key}n${v}`, y: 4.5, 'text-anchor': 'middle', style: 'font-size:12px', text: v });
          }
          const links = found ? found.length - 1 : 0;
          d.label(S, `${key}c`, cx, 376, found ? `found y: a chain of ${links} links` : `${seen.size} of ${n} people reached`, found ? (good ? 'v-txt-green' : 'v-txt-red') : 'v-axis');
        };
        panel('l', 170, B, 'Ring by ring', true);
        panel('r', 510, F, 'Plunging ahead', false);
      },
    };
  });

  // The Erdős Number Project's count of people at each Erdős number, drawn area-true: the area of each ring is
  // the number of people at that distance, so the disc as a whole is everyone connected to Erdős.
  Walk.define('fig-erdos-rings', () => ({
    figure: true, title: 'Everyone connected to Erdős, by distance', w: 660, h: 470, maxw: 660,
    render({ S }) {
      const d = D();
      const COUNTS = [1, 504, 6593, 33605, 83642, 87760, 40014, 11591, 3146, 819, 244, 68, 23, 5];
      const total = COUNTS.reduce((a, b) => a + b, 0);
      const CX = 230, CY = 235, RMAX = 215;
      let cum = 0;
      const radii = COUNTS.map((c) => { cum += c; return RMAX * Math.sqrt(cum / total); });
      const fills = ['var(--s-cur)', 'var(--s-done-fill)', 'var(--s-idle-fill)'];
      for (let k = COUNTS.length - 1; k >= 0; k--) {
        S.put(`ring${k}`, 'circle', { cx: CX, cy: CY, r: Math.max(radii[k], 1.5),
          style: `fill:${k === 0 ? fills[0] : fills[1 + (k % 2)]};stroke:var(--s-done);stroke-width:${k ? 0.8 : 0}` }, 'bg');
      }
      // Labels to the right, with a leader line to the middle of each ring's band.
      const LX = 520;
      const rows = [1, 2, 3, 4, 5, 6, 7, 8];
      rows.forEach((k, i) => {
        const mid = (radii[k] + radii[k - 1]) / 2, ang = (-34 + i * 7) * (Math.PI / 180);
        const px = CX + mid * Math.cos(ang), py = CY + mid * Math.sin(ang);
        const ly = 40 + i * 40;
        S.put(`lead${k}`, 'path', { d: `M${px},${py} L${LX - 70},${ly - 5} L${LX - 8},${ly - 5}`, style: 'fill:none;stroke:var(--muted);stroke-width:1' }, 'edges');
        S.put(`dot${k}`, 'circle', { cx: px, cy: py, r: 2.5, style: 'fill:var(--ink)' }, 'labels');
        d.label(S, `n${k}`, LX, ly, `${k} link${k === 1 ? '' : 's'}: ${COUNTS[k].toLocaleString('en-US')}`, '', 'start');
      });
      d.label(S, 'rest', LX, 40 + 8 * 40, `9 to 13 links: ${COUNTS.slice(9).reduce((a, b) => a + b, 0).toLocaleString('en-US')}`, 'v-axis', 'start');
      d.label(S, 'tot', CX, 462, `${total.toLocaleString('en-US')} people, one ring per Erdős number`, 'v-axis');
    },
  }));

  // Strongly connected components: one directed graph, its components shaded, and the graph of components,
  // which never has a cycle.
  Walk.define('fig-scc', () => ({
    figure: true, title: 'Strongly connected components', w: 660, h: 300, maxw: 660,
    render({ S }) {
      const d = D();
      const G = {
        directed: true, r: 17,
        nodes: { a: { x: 60, y: 80 }, b: { x: 160, y: 80 }, c: { x: 110, y: 175 }, d: { x: 270, y: 80 }, e: { x: 370, y: 80 }, f: { x: 320, y: 175 }, g: { x: 270, y: 250 }, h: { x: 370, y: 250 } },
        edges: [{ u: 'a', v: 'b' }, { u: 'b', v: 'c' }, { u: 'c', v: 'a' }, { u: 'b', v: 'd' }, { u: 'd', v: 'e' }, { u: 'e', v: 'f' }, { u: 'f', v: 'd' }, { u: 'c', v: 'g' }, { u: 'f', v: 'h' }, { u: 'g', v: 'h' }, { u: 'h', v: 'g' }],
      };
      d.region(S, 'c1', { x: 30, y: 50, width: 160, height: 155, rx: 30 }, 'amber');
      d.region(S, 'c2', { x: 240, y: 50, width: 160, height: 155, rx: 30 }, 'blue');
      d.region(S, 'c3', { x: 240, y: 222, width: 160, height: 58, rx: 26 }, 'green');
      d.graph(S, G, {}, 'scc');
      // The graph of components.
      const C = { directed: true, r: 24, nodes: { abc: { x: 500, y: 100, label: 'abc' }, def: { x: 610, y: 100, label: 'def' }, gh: { x: 555, y: 230, label: 'gh' } },
        edges: [{ u: 'abc', v: 'def' }, { u: 'abc', v: 'gh' }, { u: 'def', v: 'gh' }] };
      d.graph(S, C, {}, 'cond');
      d.label(S, 'l1', 215, 26, 'a directed graph', 'v-axis');
      d.label(S, 'l2', 555, 26, 'its components', 'v-axis');
    },
  }));
})();
