// Pictures and walkthroughs for Approximation Algorithms: Graham's anomaly, k-center, the MST tour, set cover.
(function () {
  const D = () => Walk.draw;

  // Graham's rule, as in the chapter's first cell.
  function listSchedule(times, before, order, m) {
    const freeAt = Array(m).fill(0), doneAt = {}, started = new Set(), log = [];
    let t = 0;
    while (started.size < Object.keys(times).length) {
      for (let p = 0; p < m; p++) {
        if (freeAt[p] > t) continue;
        for (const task of order) {
          const ready = (before[task] || []).every((q) => q in doneAt && doneAt[q] <= t);
          if (!started.has(task) && ready) { started.add(task); doneAt[task] = freeAt[p] = t + times[task]; log.push({ p, task, s: t, e: t + times[task] }); break; }
        }
      }
      t = Math.min(...[...freeAt, ...Object.values(doneAt)].filter((x) => x > t));
    }
    return { finish: Math.max(...Object.values(doneAt)), log };
  }
  const TIMES = { 1: 3, 2: 2, 3: 2, 4: 2, 5: 4, 6: 4, 7: 4, 8: 4, 9: 9 };
  const BEFORE = { 9: [1], 5: [4], 6: [4], 7: [4], 8: [4] };
  const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function gantt(S, prefix, run, m, y0, upto, U = 30) {
    const d = D(), X0 = 70;
    for (let p = 0; p < m; p++) d.text(S, `${prefix}l${p}`, X0 - 10, y0 + p * 30 + 18, `P${p + 1}`, { cls: 'v-axis', anchor: 'end' });
    run.log.forEach(({ p, task, s, e }) => {
      if (s >= upto) return;
      const w = (Math.min(e, upto) - s) * U, id = `${prefix}t${task}`;
      S.put(id, 'g', { cls: `v-cell ${task === 9 ? 'st-cur' : task === 4 || task === 1 ? 'st-front' : 'st-done'}`, pos: [X0 + s * U, y0 + p * 30] }, 'nodes');
      S.put(`${id}:r`, 'rect', { parent: id, width: Math.max(2, w - 2), height: 24, rx: 3 });
      if (w > 20) S.put(`${id}:t`, 'text', { parent: id, x: w / 2, y: 17, 'text-anchor': 'middle', text: `T${task}`, cls: 'mono' });
    });
    const end = Math.min(run.finish, upto);
    S.put(`${prefix}end`, 'line', { x1: X0 + end * U, y1: y0 - 4, x2: X0 + end * U, y2: y0 + m * 30, style: 'stroke:var(--s-cur);stroke-width:2;stroke-dasharray:4 3' }, 'edges');
    d.text(S, `${prefix}endt`, X0 + end * U + 6, y0 + 8, upto >= run.finish ? `done at ${run.finish}` : '', { cls: 'v-axis' });
  }

  // ------------------------------------------------------------ the opener: one more processor, a later finish

  Walk.define('reel-anomaly', () => {
    const three = listSchedule(TIMES, BEFORE, ORDER, 3), four = listSchedule(TIMES, BEFORE, ORDER, 4);
    const frames = [];
    for (let t = 0; t <= 12; t += 2) frames.push({ a: t, b: -1, msg: '3 processors' });
    frames.push({ a: 12, b: -1, msg: '3 processors: done at 12' });
    for (let t = 0; t <= 15; t += 3) frames.push({ a: 12, b: t, msg: 'Now 4 processors, same tasks, same list' });
    frames.push({ a: 12, b: 15, msg: '4 processors: done at 15. Adding one made it later.' });
    return {
      reel: true, title: 'Adding a processor', w: 760, h: 330, maxw: 760, frames, ms: 900, hold: 6000,
      render({ S }, f) {
        const d = D();
        gantt(S, 'a', three, 3, 30, f.a);
        if (f.b >= 0) gantt(S, 'b', four, 4, 160, f.b);
        d.text(S, 'msg', 20, 314, f.msg, { cls: 'v-title' });
        d.text(S, 'k', 560, 40, 'T9 (red, 9 long) waits for T1;', { cls: 'v-cap' });
        d.text(S, 'k2', 560, 62, 'T5 to T8 wait for T4 (yellow).', { cls: 'v-cap' });
        d.text(S, 'k3', 560, 84, 'List: T1, T2, ..., T9.', { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ k-center, farthest first

  const PTS = [[20, 30], [35, 22], [28, 45], [60, 18], [70, 30], [64, 40], [120, 25], [132, 38], [118, 50], [80, 95], [95, 105], [70, 110], [40, 85]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  Walk.define('k-center', () => {
    const K = 3, centers = [0];
    let near = PTS.map((p) => dist(p, PTS[0]));
    const steps = [{ title: 'Pick any point as the first center', body: '<p>We want k = 3 centers so that every point is close to one: make the largest distance from a point to its nearest center, the <b>radius</b>, as small as possible. Start anywhere: point 0.</p>', state: { centers: [0], near: [...near] } }];
    while (centers.length < K) {
      const i = near.indexOf(Math.max(...near));
      steps.push({ title: `The farthest point is ${i}`, body: `<p>Point ${i} is ${near[i].toFixed(1)} from its nearest center, farther than any other point. Make it a center.</p>`, state: { centers: [...centers], near: [...near], far: i } });
      centers.push(i);
      near = near.map((d0, j) => Math.min(d0, dist(PTS[j], PTS[i])));
      steps.push({ title: `${centers.length} centers`, body: `<p>Every point's nearest center may have changed. The radius is now ${Math.max(...near).toFixed(1)}.</p>`, state: { centers: [...centers], near: [...near] } });
    }
    const far = near.indexOf(Math.max(...near));
    steps.push({ title: `Radius ${near[far].toFixed(1)}: at most twice the best`, body: `<p>Point ${far} is the farthest, at ${near[far].toFixed(1)}. Add it to the 3 centers: these 4 points are all at least ${near[far].toFixed(1)} apart. Any 3 centers must serve two of them with one center, and a center within r of both makes them at most 2r apart. So the best radius r is at least half of ${near[far].toFixed(1)}.</p>`, state: { centers: [...centers], near: [...near], far, proof: true } });
    return {
      title: 'Farthest-first centers', w: 520, h: 280, steps,
      render({ S }, st) {
        const X = (p) => 40 + p[0] * 3.1, Y = (p) => 20 + p[1] * 2.1;
        PTS.forEach((p, j) => {
          let ci = 0, best = Infinity;
          st.centers.forEach((c) => { const dd = dist(p, PTS[c]); if (dd < best) { best = dd; ci = c; } });
          if (!st.centers.includes(j)) S.put(`l${j}`, 'line', { x1: X(p), y1: Y(p), x2: X(PTS[ci]), y2: Y(PTS[ci]), style: `stroke:var(--s-${j === st.far ? 'cur' : 'idle'});stroke-width:${j === st.far ? 2.5 : 1}` }, 'edges');
        });
        st.centers.forEach((c) => S.put(`r${c}`, 'circle', { cx: X(PTS[c]), cy: Y(PTS[c]), r: 0, style: 'fill:none' }, 'bg'));
        PTS.forEach((p, j) => {
          const cls = st.centers.includes(j) ? 'st-ans' : j === st.far ? 'st-cur' : '';
          S.put(`p${j}`, 'g', { cls: `v-node ${cls}`, pos: [X(p), Y(p)] }, 'nodes');
          S.put(`p${j}:c`, 'circle', { parent: `p${j}`, r: 11 });
          S.put(`p${j}:t`, 'text', { parent: `p${j}`, y: 4, 'text-anchor': 'middle', text: j, style: 'font:600 11px var(--mono)' });
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ a tour from a minimum spanning tree

  Walk.define('tsp-mst', () => {
    const P = [[20, 20], [60, 15], [100, 30], [90, 70], [55, 60], [25, 75], [130, 80], [140, 20]], n = P.length;
    const parent = Array(n).fill(null), inTree = Array(n).fill(false), cost = Array(n).fill(Infinity), kids = P.map(() => []);
    cost[0] = 0;
    for (let r = 0; r < n; r++) {
      let u = -1; for (let i = 0; i < n; i++) if (!inTree[i] && (u < 0 || cost[i] < cost[u])) u = i;
      inTree[u] = true; if (parent[u] !== null) kids[parent[u]].push(u);
      for (let v = 0; v < n; v++) if (!inTree[v] && dist(P[u], P[v]) < cost[v]) { cost[v] = dist(P[u], P[v]); parent[v] = u; }
    }
    const treeLen = cost.reduce((a, b) => a + b, 0);
    const order = []; (function walk(u) { order.push(u); kids[u].forEach(walk); })(0);
    const tourLen = order.reduce((s, c, i) => s + dist(P[c], P[order[(i + 1) % n]]), 0);
    const edges = P.map((_, v) => (parent[v] === null ? null : [parent[v], v])).filter(Boolean);
    const steps = [
      { title: 'A minimum spanning tree', body: `<p>Connect all the cities as cheaply as possible, as in <a href="#mst">Minimum Spanning Trees</a>. Its length is ${treeLen.toFixed(1)}. Any tour, minus one link, is a spanning tree, so the best tour is longer than this tree.</p>`, state: { tree: true, upto: 0 } },
      { title: 'Walk around the tree', body: `<p>Go around the tree, down each branch and back: every tree link twice, ${(2 * treeLen).toFixed(1)} in all. That's a closed walk through every city, at most twice the best tour.</p>`, state: { tree: true, upto: 0, around: true } },
    ];
    for (let k = 2; k <= n; k++) steps.push({ title: `Skip cities already visited: ${order.slice(0, k).join(' → ')}`, body: `<p>Instead of walking back over visited cities, go straight to the next new one. With distances that obey the triangle rule, a straight line is never longer than a detour, so skipping never adds length.</p>`, state: { tree: true, upto: k } });
    steps.push({ title: `A tour of length ${tourLen.toFixed(1)}`, body: `<p>Back to ${order[0]}. Tour ${tourLen.toFixed(1)} ≤ twice the tree, ${(2 * treeLen).toFixed(1)}, &lt; twice the best tour.</p>`, state: { tree: true, upto: n, closed: true } });
    return {
      title: 'A tour from a minimum spanning tree', w: 520, h: 240, steps,
      render({ S }, st) {
        const X = (p) => 40 + p[0] * 3.1, Y = (p) => 20 + p[1] * 2.3;
        edges.forEach(([a, b]) => S.put(`t${a}_${b}`, 'line', { x1: X(P[a]), y1: Y(P[a]), x2: X(P[b]), y2: Y(P[b]), style: `stroke:var(--s-${st.around ? 'front' : 'done'});stroke-width:${st.upto ? 1.5 : 3};${st.upto ? 'opacity:.4' : ''}` }, 'edges'));
        for (let k = 1; k < st.upto; k++) { const a = P[order[k - 1]], b = P[order[k]]; S.put(`w${k}`, 'line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), style: 'stroke:var(--s-ans);stroke-width:3' }, 'edges'); }
        if (st.closed) { const a = P[order[n - 1]], b = P[order[0]]; S.put('wc', 'line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), style: 'stroke:var(--s-ans);stroke-width:3' }, 'edges'); }
        P.forEach((p, j) => {
          S.put(`p${j}`, 'g', { cls: `v-node ${order.slice(0, st.upto).includes(j) ? 'st-ans' : ''}`, pos: [X(p), Y(p)] }, 'nodes');
          S.put(`p${j}:c`, 'circle', { parent: `p${j}`, r: 12 });
          S.put(`p${j}:t`, 'text', { parent: `p${j}`, y: 4, 'text-anchor': 'middle', text: j, style: 'font:600 11px var(--mono)' });
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ the set-cover trap

  Walk.define('fig-trap', () => ({
    figure: true, title: 'Greedy set cover, fooled', w: 700, h: 185, maxw: 700,
    render({ S }) {
      const d = D(), X0 = 150, DX = 56;
      const halves = [[1, 7], [8, 14]], blocks = [[[1, 2], [8, 9]], [[3, 6], [10, 13]], [[7, 7], [14, 14]]];
      const col = (e) => X0 + ((e - 1) % 7) * DX, row = (e) => (e <= 7 ? 40 : 110);
      blocks.forEach((b, i) => {
        const [x1] = [col(b[0][0]) - 16], x2 = col(b[0][1]) + 16;
        S.put(`b${i}`, 'rect', { x: x1, y: 22, width: x2 - x1, height: 126, rx: 10, style: `fill:var(--s-${['front', 'cur', 'done'][i]});fill-opacity:.15;stroke:var(--s-${['front', 'cur', 'done'][i]});stroke-width:2` }, 'bg');
        d.text(S, `bl${i}`, (x1 + x2) / 2, 166, `pick ${[2, 1, 3][i]}: ${b[0][1] - b[0][0] + 1 + b[1][1] - b[1][0] + 1} new`, { cls: 'v-axis', anchor: 'middle' });
      });
      halves.forEach(([a], i) => { S.put(`h${i}`, 'rect', { x: X0 - 22, y: row(a) - 18, width: 6 * DX + 44, height: 36, rx: 18, style: 'fill:none;stroke:var(--s-ans);stroke-width:2;stroke-dasharray:6 4' }, 'bg'); d.text(S, `hl${i}`, X0 - 30, row(a) + 5, i ? 'half 2' : 'half 1', { cls: 'v-axis v-txt-green', anchor: 'end' }); });
      for (let e = 1; e <= 14; e++) {
        S.put(`e${e}`, 'g', { cls: 'v-node', pos: [col(e), row(e)] }, 'nodes');
        S.put(`e${e}:c`, 'circle', { parent: `e${e}`, r: 12 });
        S.put(`e${e}:t`, 'text', { parent: `e${e}`, y: 4, 'text-anchor': 'middle', text: e, style: 'font:600 11px var(--mono)' });
      }
    },
  }));
})();
