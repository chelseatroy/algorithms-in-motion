// Pictures for Network Flow. Flow is drawn after Minard: every pipe is an outline as wide as its capacity, and the
// flow inside it is a band as wide as the flow. A full pipe is a band that fills its outline.
(function () {
  const D = () => Walk.draw;
  const K = 9; // pixels per unit of capacity

  // The small network of the opening and the walkthrough. Greedy pushing gets stuck at 4; the most it can carry is 5.
  const SMALL = {
    nodes: { s: [70, 175], a: [270, 70], b: [270, 280], t: [470, 175] },
    edges: [['s', 'a', 3], ['s', 'b', 2], ['a', 'b', 2], ['a', 't', 2], ['b', 't', 3]],
  };

  // Draw a network's pipes and bands. flow: {"u-v": amount}. hi: {"u-v": class} for edges to pick out.
  function pipes(S, net, flow, o = {}) {
    const d = D();
    const pre = o.prefix || 'p';
    for (const [u, v, c] of net.edges) {
      const k = `${u}-${v}`, [x1, y1] = net.nodes[u], [x2, y2] = net.nodes[v];
      const f = flow[k] || 0, hi = (o.hi && o.hi[k]) || '';
      const color = hi === 'cur' ? 'var(--s-cur)' : hi === 'cut' ? 'var(--s-ans)' : 'var(--s-done)';
      S.put(`${pre}o:${k}`, 'line', { x1, y1, x2, y2, style: `stroke:var(--s-idle);stroke-width:${c * K + 3};stroke-linecap:butt` }, 'bg');
      S.put(`${pre}i:${k}`, 'line', { x1, y1, x2, y2, style: `stroke:var(--s-idle-fill);stroke-width:${c * K};stroke-linecap:butt` }, 'bg');
      S.put(`${pre}f:${k}`, 'line', { x1, y1, x2, y2, style: `stroke:${color};stroke-width:${f * K};stroke-linecap:butt;opacity:0.85;transition:stroke-width .5s` }, 'edges');
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      const off = (c * K) / 2 + 13;
      d.label(S, `${pre}l:${k}`, mx + nx * off * (o.flip && o.flip[k] ? -1 : 1), my + ny * off * (o.flip && o.flip[k] ? -1 : 1) + 4, `${f}/${c}`, hi === 'cur' ? 'v-txt-red' : hi === 'cut' ? 'v-txt-green' : 'v-axis mono');
      // An arrowhead in the middle shows which way the pipe runs.
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len, ax = mx + ux * 8, ay = my + uy * 8;
      S.put(`${pre}a:${k}`, 'path', { d: `M${ax - ux * 13 + nx * 6},${ay - uy * 13 + ny * 6} L${ax},${ay} L${ax - ux * 13 - nx * 6},${ay - uy * 13 - ny * 6}`, style: 'fill:none;stroke:var(--s-idle-fill);stroke-width:3;stroke-linecap:round;stroke-linejoin:round' }, 'labels');
    }
    for (const [n, [x, y]] of Object.entries(net.nodes)) {
      const cls = (o.node && o.node[n]) || '';
      S.put(`${pre}n:${n}`, 'g', { cls: `v-node ${cls}`, pos: [x, y] }, 'nodes');
      S.put(`${pre}n:${n}:c`, 'circle', { parent: `${pre}n:${n}`, r: o.r || 20 });
      S.put(`${pre}n:${n}:t`, 'text', { parent: `${pre}n:${n}`, y: 5, 'text-anchor': 'middle', text: n });
    }
  }
  const total = (net, flow, s) => net.edges.filter(([u]) => u === s).reduce((a, [u, v]) => a + (flow[`${u}-${v}`] || 0), 0);

  // Find paths with room, depth-first; push along each; never undo. (The flooding idea, kept simple.)
  function greedy(net, s, t) {
    const flow = {}, paths = [];
    for (;;) {
      const seen = new Set([s]);
      const go = (u, path) => {
        if (u === t) return path;
        for (const [a, b, c] of net.edges) if (a === u && !seen.has(b) && (flow[`${a}-${b}`] || 0) < c) {
          seen.add(b);
          const p = go(b, [...path, `${a}-${b}`]);
          if (p) return p;
        }
        return null;
      };
      const p = go(s, []);
      if (!p) return { flow, paths };
      const push = Math.min(...p.map((k) => net.edges.find(([a, b]) => `${a}-${b}` === k)[2] - (flow[k] || 0)));
      p.forEach((k) => { flow[k] = (flow[k] || 0) + push; });
      paths.push({ p, push, flow: { ...flow } });
    }
  }

  // Ford–Fulkerson with breadth-first search (Edmonds–Karp), recording each augmenting path. A path may use an
  // edge backwards, which undoes flow on it.
  // depth: true searches depth-first (forward pipes before backward ones), as plain Ford–Fulkerson may.
  function augmenting(net, s, t, depth = false) {
    const flow = {}, steps = [];
    const cap = (k) => net.edges.find(([a, b]) => `${a}-${b}` === k)[2];
    const moves = (u, par) => {
      const out = [];
      for (const [a, b, c] of net.edges) if (a === u && !(b in par) && (flow[`${a}-${b}`] || 0) < c) out.push([b, { from: u, k: `${a}-${b}`, back: false }]);
      for (const [a, b] of net.edges) if (b === u && !(a in par) && (flow[`${a}-${b}`] || 0) > 0) out.push([a, { from: u, k: `${a}-${b}`, back: true }]);
      return out;
    };
    for (;;) {
      const par = { [s]: null };
      if (depth) {
        const go = (u) => { if (u === t) return true; for (const [v, e] of moves(u, par)) { if (v in par) continue; par[v] = e; if (go(v)) return true; } return false; };
        go(s);
      } else {
        const q = [s];
        for (let i = 0; i < q.length && !(t in par); i++) for (const [v, e] of moves(q[i], par)) { if (v in par) continue; par[v] = e; q.push(v); }
      }
      if (!(t in par)) {
        const seen = new Set([s]), q = [s];   // everything reachable through pipes with room
        for (let i = 0; i < q.length; i++) for (const [v] of moves(q[i], Object.fromEntries([...seen].map((x) => [x, 1])))) if (!seen.has(v)) { seen.add(v); q.push(v); }
        return { flow, steps, reach: seen };
      }
      const path = [];
      for (let v = t; par[v]; v = par[v].from) path.unshift({ ...par[v], to: v });
      const push = Math.min(...path.map((e) => (e.back ? flow[e.k] : cap(e.k) - (flow[e.k] || 0))));
      path.forEach((e) => { flow[e.k] = (flow[e.k] || 0) + (e.back ? -push : push); });
      steps.push({ path, push, flow: { ...flow } });
    }
  }

  // The opening: push along whatever path has room, and never take anything back.
  Walk.define('reel-greedy-stuck', () => {
    const { paths } = greedy(SMALL, 's', 't');
    const frames = [{ flow: {}, hi: {}, line: 'Every pipe empty.' }];
    paths.forEach(({ p, push, flow }, i) => {
      const before = i ? paths[i - 1].flow : {};
      frames.push({ flow: before, hi: Object.fromEntries(p.map((k) => [k, 'cur'])), line: `Room along ${[p[0][0], ...p.map((k) => k[2])].join(' → ')}: push ${push}.` });
      frames.push({ flow, hi: {}, line: `Pushed ${push}. Total: ${total(SMALL, flow, 's')}.` });
    });
    const last = paths[paths.length - 1].flow;
    frames.push({ flow: last, hi: {}, line: `No path from s to t has room left.`, end: true });
    return {
      reel: true, title: 'Pushing trains until nothing more fits', w: 680, h: 360, maxw: 680, frames, ms: 1300, hold: 5000,
      render({ S }, f) {
        const d = D();
        pipes(S, SMALL, f.flow, { hi: f.hi, flip: { 'a-b': true } });
        d.label(S, 'line', 260, 344, f.line, f.end ? 'v-txt-red' : 'v-axis');
        d.label(S, 'tot', 515, 120, `carrying: ${total(SMALL, f.flow, 's')}`, f.end ? 'v-txt-red' : '', 'start');
        d.label(S, 'cap1', 515, 160, 'pipe: capacity', 'v-axis', 'start');
        d.label(S, 'cap2', 515, 184, 'band: trains sent', 'v-axis', 'start');
        d.label(S, 'stuck', 515, 230, f.end ? 'stuck' : ' ', 'v-txt-red', 'start');
      },
    };
  });

  // The walkthrough: Ford–Fulkerson on the same network, with each augmenting path, including the one that undoes.
  Walk.define('ford-fulkerson', () => {
    const { steps: aug, flow: final, reach } = augmenting(SMALL, 's', 't', true);
    const fmt = (path) => ['s', ...path.map((e) => e.to)].join(' → ');
    const steps = [{
      title: 'Every pipe empty',
      body: `<p>Each pipe's outline is as wide as its <b>capacity</b>: how many trains a day it can carry. The band inside it is the <b>flow</b>: how many it carries now. The labels say flow/capacity.</p>
        <p>Ford–Fulkerson repeats one move: find a path from s to t with room along it, an <b>augmenting path</b>, and push as much as the tightest pipe allows. The twist is in what counts as room.</p>`,
      state: { flow: {}, hi: {} },
    }];
    let before = {};
    aug.forEach(({ path, push, flow }, i) => {
      const back = path.find((e) => e.back);
      steps.push({
        title: `Path ${i + 1}: ${fmt(path)}`,
        body: back
          ? `<p>Every forward path is full now: this is where greedy pushing got stuck. But there's another kind of room. ${back.k[0]}→${back.k[2]} carries ${before[back.k]}, and sending trains <b>backward</b> along it means carrying less on it: <b>undoing</b> flow.</p>
             <p>So go s → ${back.k[2]}, then back along ${back.k[0]}→${back.k[2]} to ${back.k[0]}, then on to t. The ${push} train${push > 1 ? 's' : ''} that ${push > 1 ? 'were' : 'was'} going ${back.k[0]} → ${back.k[2]} → t now go${push > 1 ? '' : 'es'} ${back.k[0]} → t directly, which frees room for ${push} more from s through ${back.k[2]}.</p>`
          : `<p>This path has room: the tightest pipe along it has ${push} to spare. Push ${push}.</p>`,
        state: { flow: before, hi: Object.fromEntries(path.map((e) => [e.k, 'cur'])) },
      });
      steps.push({
        title: `Pushed ${push}: carrying ${total(SMALL, flow, 's')}`,
        body: back ? `<p>${back.k[0]}→${back.k[2]}'s band shrank from ${before[back.k]} to ${flow[back.k]}, and the total went up by ${push}. Every node still sends out exactly what it takes in.</p>` : `<p>The total leaving s is now ${total(SMALL, flow, 's')}.</p>`,
        state: { flow, hi: {} },
      });
      before = flow;
    });
    const cut = SMALL.edges.filter(([u, v]) => reach.has(u) && !reach.has(v)).map(([u, v]) => `${u}-${v}`);
    steps.push({
      title: `No room anywhere: ${total(SMALL, final, 's')} is the most`,
      body: `<p>No path has room, not even with undoing. Search from s through every pipe with room: it reaches only ${[...reach].join(' and ')}.</p>
        <p>Every pipe from there to the rest is <b>full</b> (green), and they add up to ${cut.map((k) => SMALL.edges.find(([a, b]) => `${a}-${b}` === k)[2]).join(' + ')} = ${total(SMALL, final, 's')}. All trains must cross them, so nothing can carry more than ${total(SMALL, final, 's')}: this flow is the most there is. That's the <b>minimum cut</b>.</p>`,
      state: { flow: final, hi: Object.fromEntries(cut.map((k) => [k, 'cut'])), reach },
    });
    return {
      title: 'Ford–Fulkerson', w: 560, h: 360, steps,
      render({ S }, st) {
        const node = {};
        if (st.reach) st.reach.forEach((n) => { node[n] = 'st-ans'; });
        pipes(S, SMALL, st.flow, { hi: st.hi, flip: { 'a-b': true }, node });
        D().label(S, 'tot', 280, 348, `carrying: ${total(SMALL, st.flow, 's')}`, '');
        return '';
      },
    };
  });

  // A bigger network, after Harris and Ross's rail map: the most it can carry, as bands, and the minimum cut,
  // where every band fills its pipe.
  Walk.define('fig-flow-bands', () => ({
    figure: true, title: 'A maximum flow, and the bottleneck', w: 680, h: 380, maxw: 680,
    render({ S }) {
      const d = D();
      const NET = {
        nodes: { s: [50, 190], a: [180, 80], b: [180, 300], c: [330, 60], d: [330, 190], e: [330, 320], f: [490, 110], g: [490, 280], t: [630, 190] },
        edges: [['s', 'a', 6], ['s', 'b', 6], ['a', 'c', 3], ['a', 'd', 4], ['b', 'd', 2], ['b', 'e', 5], ['c', 'f', 4], ['d', 'f', 3], ['d', 'g', 2], ['e', 'g', 3], ['f', 't', 7], ['g', 't', 6]],
      };
      const { flow, reach } = augmenting(NET, 's', 't');
      const cut = NET.edges.filter(([u, v]) => reach.has(u) && !reach.has(v)).map(([u, v]) => `${u}-${v}`);
      const node = {};
      reach.forEach((n) => { node[n] = 'st-ans'; });
      pipes(S, NET, flow, { hi: Object.fromEntries(cut.map((k) => [k, 'cut'])), node, prefix: 'b', r: 17 });
      d.label(S, 'v', 340, 372, `carrying ${total(NET, flow, 's')}: the green pipes are full, and they add up to ${cut.reduce((a, k) => a + NET.edges.find(([u, v]) => `${u}-${v}` === k)[2], 0)}`, 'v-txt-green');
    },
  }));
})();
