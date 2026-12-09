// Breadth-first and depth-first search on the same undirected graph, picked from a select. BFS keeps a queue and
// labels distances; DFS keeps a stack of calls and stamps discovery and finish times. Both are the real runs.
(function () {
  const G = {
    r: 19,
    nodes: {
      s: { x: 60, y: 170 }, a: { x: 180, y: 70 }, b: { x: 180, y: 270, noteBelow: true }, c: { x: 320, y: 170 },
      d: { x: 330, y: 50 }, e: { x: 450, y: 270, noteBelow: true }, f: { x: 470, y: 110 }, g: { x: 600, y: 190 },
    },
    edges: [
      { u: 's', v: 'a' }, { u: 's', v: 'b' }, { u: 'a', v: 'c' }, { u: 'a', v: 'd' }, { u: 'b', v: 'c' },
      { u: 'b', v: 'e' }, { u: 'c', v: 'f' }, { u: 'd', v: 'f' }, { u: 'e', v: 'g' }, { u: 'f', v: 'g' }, { u: 'c', v: 'e' },
    ],
  };
  const ADJ = {};
  Object.keys(G.nodes).forEach((n) => { ADJ[n] = []; });
  G.edges.forEach(({ u, v }) => { ADJ[u].push(v); ADJ[v].push(u); });
  Object.values(ADJ).forEach((l) => l.sort());
  const key = (u, v) => (G.edges.some((e) => e.u === u && e.v === v) ? `${u}-${v}` : `${v}-${u}`);

  function bfs() {
    const dist = { s: 0 }, par = { s: null }, done = new Set(), q = ['s'];
    const steps = [];
    const snap = (x = {}) => ({ mode: 'bfs', dist: { ...dist }, par: { ...par }, done: new Set(done), q: q.slice(), ...x });
    steps.push({
      title: 'Breadth-first: start at s',
      body: `<p>s is 0 links from itself. Put it in a <b>queue</b>: a line where new arrivals join at the back and the next one served comes from the front, like <code>collections.deque</code> with <code>append</code> and <code>popleft</code>.</p>
        <p>The rule: take the node at the front, and send each neighbor not seen before to the back, one link farther away.</p>`,
      state: snap(),
    });
    while (q.length) {
      const u = q.shift();
      steps.push({
        title: `Take ${u} from the front (distance ${dist[u]})`,
        body: `<p>${u} is at the front of the queue. Look at its neighbors: ${ADJ[u].join(', ')}.</p>`,
        state: snap({ cur: u }),
      });
      for (const v of ADJ[u]) {
        if (v in dist) {
          steps.push({
            title: `${v}: already seen`,
            body: `<p>${v} was seen before and already has its distance, ${dist[v]}. Skip it.</p>`,
            state: snap({ cur: u, edge: key(u, v), skip: true }),
          });
          continue;
        }
        dist[v] = dist[u] + 1; par[v] = u; q.push(v);
        steps.push({
          title: `${v}: new, distance ${dist[v]}`,
          body: `<p>${v} hasn't been seen. It's one link past ${u}, so its distance is ${dist[u]} + 1 = <b>${dist[v]}</b>. It joins the back of the queue.</p>`,
          state: snap({ cur: u, edge: key(u, v), fresh: v }),
        });
      }
      done.add(u);
    }
    steps.push({
      title: 'Done: every distance is the fewest links',
      body: `<p>The queue is empty. The blue edges are the <b>BFS tree</b>: follow them back from any node for a shortest chain to s.</p>
        <p>The queue always held nodes in order of distance, at most two distances at a time. So everything at distance 1 was taken before anything at distance 2, and so on: the search went ring by ring.</p>`,
      state: snap({ final: true }),
    });
    return steps;
  }

  function dfs() {
    const disc = {}, fin = {}, par = { s: null }, stack = [];
    let t = 0;
    const steps = [];
    const snap = (x = {}) => ({ mode: 'dfs', disc: { ...disc }, fin: { ...fin }, par: { ...par }, stack: stack.slice(), ...x });
    steps.push({
      title: 'Depth-first: start at s',
      body: `<p>Depth-first search follows one path as far as it goes, then backs up to the last place with an unexplored neighbor. The calls in progress form a <b>stack</b>: the newest is finished first.</p>
        <p>Each node gets two times: when it's first reached (its <b>discovery</b> time) and when everything reachable from it is done (its <b>finish</b> time). The clock ticks once per event.</p>`,
      state: snap(),
    });
    const visit = (u) => {
      disc[u] = ++t; stack.push(u);
      steps.push({
        title: `Discover ${u} at time ${t}`,
        body: `<p>${u} is reached for the first time: discovery time <b>${t}</b>. It goes on top of the stack. Its neighbors, in order: ${ADJ[u].join(', ')}.</p>`,
        state: snap({ cur: u }),
      });
      for (const v of ADJ[u]) {
        if (v in disc) {
          steps.push({
            title: `${v}: already discovered`,
            body: `<p>${v} was discovered at time ${disc[v]}${v in fin ? ` and finished at ${fin[v]}` : ', and it is still on the stack'}. Skip it.</p>`,
            state: snap({ cur: u, edge: key(u, v), skip: true }),
          });
          continue;
        }
        par[v] = u;
        steps.push({
          title: `${v}: new, go deeper`,
          body: `<p>${v} hasn't been discovered. Instead of finishing ${u}'s list first, go to ${v} right away. ${u} waits on the stack.</p>`,
          state: snap({ cur: u, edge: key(u, v), fresh: v }),
        });
        visit(v);
      }
      fin[u] = ++t; stack.pop();
      steps.push({
        title: `Finish ${u} at time ${t}`,
        body: `<p>Every neighbor of ${u} has been dealt with, so ${u} is finished at time <b>${t}</b> and comes off the stack.${stack.length ? ` Back to ${stack[stack.length - 1]}, where we left off.` : ''}</p>`,
        state: snap({ cur: u, finished: u }),
      });
    };
    visit('s');
    steps.push({
      title: 'Done: one deep path, then back up',
      body: `<p>The blue edges are the <b>DFS tree</b>. It's long and thin: s to g along it takes ${(() => { let n = 0; for (let v = 'g'; par[v]; v = par[v]) n++; return n; })()} links, though g is only 3 from s.</p>
        <p>The times nest like parentheses: each node's interval from discovery to finish holds the intervals of everything discovered from it. That nesting is what makes DFS useful for ordering tasks, later in this chapter.</p>`,
      state: snap({ final: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const node = {}, edge = {}, note = {};
    for (const n of Object.keys(G.nodes)) {
      if (st.mode === 'bfs') {
        if (n in st.dist) { note[n] = String(st.dist[n]); node[n] = st.done.has(n) ? 'st-done' : 'st-front'; }
      } else if (n in st.disc) {
        note[n] = `${st.disc[n]}/${n in st.fin ? st.fin[n] : '·'}`;
        node[n] = n in st.fin ? 'st-done' : 'st-front';
      }
      if (st.par[n] && ((st.mode === 'bfs' && n in st.dist) || (st.mode === 'dfs' && n in st.disc))) edge[key(st.par[n], n)] = 'st-done';
    }
    if (st.cur) node[st.cur] = 'st-cur';
    if (st.edge) edge[st.edge] = st.skip ? 'st-cur st-bad' : 'st-cur';
    if (st.final) Object.keys(edge).forEach((k) => { edge[k] = 'st-ans'; });
    draw.graph(S, G, { node, edge, note });
    return st.mode === 'bfs'
      ? draw.chips('Queue, front first:', st.q.map((n) => ({ t: `${n} · ${st.dist[n]}`, cls: n === st.fresh ? 'st-cur' : 'st-front' })))
      : draw.chips('Stack, oldest first:', st.stack.map((n) => ({ t: n, cls: n === st.cur ? 'st-cur' : 'st-front' })));
  }

  const VARIANTS = { bfs: { label: 'Breadth-first search', steps: bfs }, dfs: { label: 'Depth-first search', steps: dfs } };
  Walk.define('bfs-dfs', () => ({
    mount(host, mount) {
      const build = (variant) => {
        const w = mount(host, {
          title: 'Breadth-first and depth-first search', w: 660, h: 340, steps: VARIANTS[variant].steps(), render,
          controls: `<select aria-label="Which search">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}" ${k === variant ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('bfs');
    },
  }));
})();
