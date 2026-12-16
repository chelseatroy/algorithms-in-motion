// Pictures for the Reductions chapter's formulas.
(function () {
  const D = () => Walk.draw;

  // A ≤p B: f sends yes-instances to yes-instances and no-instances to no-instances.
  Walk.define('fig-reduction', () => ({
    figure: true, title: 'What a reduction from A to B does', w: 640, h: 300, maxw: 640,
    render({ S }) {
      const d = D();
      d.region(S, 'A', { x: 30, y: 40, width: 220, height: 200, rx: 18 }, 'gray');
      d.region(S, 'Ay', { x: 42, y: 52, width: 196, height: 84, rx: 12 }, 'green');
      d.region(S, 'B', { x: 390, y: 40, width: 220, height: 200, rx: 18 }, 'gray');
      d.region(S, 'By', { x: 402, y: 52, width: 196, height: 84, rx: 12 }, 'green');
      d.label(S, 'At', 140, 30, 'instances of A', '');
      d.label(S, 'Bt', 500, 30, 'instances of B', '');
      d.label(S, 'Ay2', 140, 72, 'yes', 'v-txt-green');
      d.label(S, 'By2', 500, 72, 'yes', 'v-txt-green');
      d.label(S, 'An', 140, 228, 'no', '');
      d.label(S, 'Bn', 500, 228, 'no', '');
      const dot = (k, x, y, t, cls) => { d.box(S, k, x - 24, y - 15, 48, 30, t, cls); };
      dot('x1', 140, 104, 'x', 'st-ans');
      dot('x2', 140, 180, 'x′', 'st-done');
      dot('f1', 500, 104, 'f(x)', 'st-ans');
      dot('f2', 500, 180, 'f(x′)', 'st-done');
      d.curve(S, 'm1', 'M168,104 C260,84 380,84 472,100', 'green');
      d.curve(S, 'm2', 'M168,180 C260,200 380,200 470,182', 'blue');
      d.label(S, 'fl', 320, 80, 'f keeps yes as yes', 'v-txt-green');
      d.label(S, 'fl2', 320, 214, 'and no as no', 'v-txt-blue');
      d.label(S, 'foot', 320, 284, 'If B can be solved fast: x → f(x) → solve B → that’s the answer for x.', '');
    },
  }));

  // SAT → 3SAT: splitting a long clause into a chain that passes a "baton" y.
  Walk.define('sat3-chain', () => {
    const L = ['ℓ₁', 'ℓ₂', 'ℓ₃', 'ℓ₄', 'ℓ₅'];
    // the chain for a 5-literal clause: (ℓ1 ∨ ℓ2 ∨ y1)(¬y1 ∨ ℓ3 ∨ y2)(¬y2 ∨ ℓ4 ∨ ℓ5)
    const clauses = [['ℓ₁', 'ℓ₂', 'y₁'], ['¬y₁', 'ℓ₃', 'y₂'], ['¬y₂', 'ℓ₄', 'ℓ₅']];
    const evalLit = (lit, val) => (lit[0] === '¬' ? !val[lit.slice(1)] : !!val[lit]);
    const scen = [
      { title: 'One long clause becomes a chain of three', trueL: null, y: null,
        body: '<p>The clause (ℓ₁ ∨ ℓ₂ ∨ ℓ₃ ∨ ℓ₄ ∨ ℓ₅) has five literals. Split it into three clauses of three, linked by two new variables y₁ and y₂. Each y is like a baton: a clause that holds it can hand the job of being satisfied on to the next clause.</p>' },
      { title: 'If ℓ₃ is true, the chain can be satisfied', trueL: 'ℓ₃', y: { 'y₁': true, 'y₂': false },
        body: '<p>The middle clause is satisfied by ℓ₃. Set y₁ = true to satisfy the first clause, and y₂ = false so that ¬y₂ satisfies the last one. Every clause is green.</p><p>The same trick works whichever ℓ is true: set the y’s before it to true and the y’s after it to false.</p>' },
      { title: 'If ℓ₅ is true, pass the baton all the way down', trueL: 'ℓ₅', y: { 'y₁': true, 'y₂': true },
        body: '<p>Now only the last clause has a true ℓ. Set y₁ = true for the first clause and y₂ = true for the middle one. The last clause is satisfied by ℓ₅ itself.</p>' },
      { title: 'If every ℓ is false, some clause always fails', trueL: 'none', y: { 'y₁': true, 'y₂': true },
        body: '<p>With no true ℓ, the first clause forces y₁ = true. Then the middle clause has ¬y₁ false and ℓ₃ false, so it forces y₂ = true. Now the last clause is (¬y₂ ∨ ℓ₄ ∨ ℓ₅) = (false ∨ false ∨ false). It fails.</p><p>Setting the y’s any other way breaks an earlier clause instead. So the chain is satisfiable <b>exactly when</b> the original clause was.</p>' },
    ];
    return {
      title: 'Splitting a long clause', w: 660, h: 210, stacked: true, speed: 3000,
      steps: scen.map((x) => ({ title: x.title, body: x.body, state: x })),
      render({ S, draw }, st) {
        const val = Object.assign({}, st.y || {});
        L.forEach((l) => { val[l] = st.trueL === l; });
        draw.text(S, 'orig', 330, 30, '(ℓ₁ ∨ ℓ₂ ∨ ℓ₃ ∨ ℓ₄ ∨ ℓ₅)', { cls: 'v-title', anchor: 'middle' });
        clauses.forEach((c, k) => {
          const x0 = 30 + k * 212;
          const sat = st.trueL !== null && c.some((lit) => evalLit(lit, val));
          const cls = st.trueL === null ? 'st-done' : sat ? 'st-ans' : 'st-cur';
          S.put(`cl${k}`, 'rect', { x: x0, y: 70, width: 192, height: 66, rx: 12, cls: `v-region ${cls === 'st-ans' ? 'green' : cls === 'st-cur' ? 'red' : 'blue'}` }, 'bg');
          c.forEach((lit, j) => {
            const known = st.trueL !== null;
            const t = known ? evalLit(lit, val) : null;
            draw.box(S, `l${k}${j}`, x0 + 10 + j * 60, 86, 54, 34, lit, known ? (t ? 'st-ans' : '') : '');
            if (known) S.put(`v${k}${j}`, 'text', { cls: `v-cap ${t ? 'v-txt-green' : ''}`, x: x0 + 37 + j * 60, y: 152, 'text-anchor': 'middle', text: t ? 'true' : 'false' }, 'labels');
          });
          if (k < 2) draw.arrow(S, `h${k}`, x0 + 186, 103, x0 + 220, 103, 'amber');
        });
        if (st.y) draw.text(S, 'ys', 330, 192, `y₁ = ${st.y['y₁']}, y₂ = ${st.y['y₂']}`, { cls: 'v-title mono', anchor: 'middle' });
        return '';
      },
    };
  });

  // Tseitin for an AND gate: which rows of the truth table each clause rules out.
  Walk.define('fig-and-gate', () => ({
    figure: true, title: 'Clauses that say g = a AND b', w: 640, h: 330, maxw: 640,
    render({ S }) {
      const d = D();
      // the gate
      S.put('gate', 'path', { d: 'M60,90 L100,90 A40,40 0 0 1 100,170 L60,170 Z', class: 'v-region blue' }, 'nodes');
      d.label(S, 'and', 92, 135, 'AND', 'v-txt-blue');
      d.arrow(S, 'ia', 10, 110, 58, 110, '');
      d.arrow(S, 'ib', 10, 150, 58, 150, '');
      d.arrow(S, 'og', 142, 130, 190, 130, '');
      d.label(S, 'a', 18, 102, 'a', '', 'start');
      d.label(S, 'b', 18, 142, 'b', '', 'start');
      d.label(S, 'g', 170, 122, 'g', '');
      // the truth table
      const x0 = 250, y0 = 50, rh = 30;
      ['a', 'b', 'g', 'is g = a AND b?'].forEach((h, k) => S.put(`th${k}`, 'text', { cls: 'v-title', x: x0 + [0, 40, 80, 130][k], y: y0 - 12, text: h }, 'labels'));
      const why = { '001': '(¬g ∨ a) rules this out', '011': '(¬g ∨ a) rules this out', '101': '(¬g ∨ b) rules this out', '110': '(g ∨ ¬a ∨ ¬b) rules this out' };
      let k = 0;
      for (const a of [0, 1]) for (const b of [0, 1]) for (const g of [0, 1]) {
        const ok = g === (a & b);
        const y = y0 + k * rh;
        S.put(`row${k}`, 'rect', { x: x0 - 10, y: y - 2, width: 380, height: rh - 4, rx: 6, class: `v-region ${ok ? 'green' : 'red'}`, style: 'stroke-dasharray:none;stroke-width:1' }, 'bg');
        [a, b, g].forEach((v, j) => S.put(`c${k}${j}`, 'text', { cls: 'mono', x: x0 + j * 40 + 4, y: y + 18, text: v }, 'labels'));
        S.put(`w${k}`, 'text', { cls: ok ? 'v-txt-green' : 'v-txt-red', x: x0 + 130, y: y + 18, text: ok ? 'yes: allowed' : `no: ${why[`${a}${b}${g}`]}`, style: 'font-size:14px' }, 'labels');
        k++;
      }
    },
  }));
  // Hamiltonian Cycle → TSP: edges of G cost 1, missing edges cost 2, budget n.
  Walk.define('fig-ham-tsp', () => ({
    figure: true, title: 'Turning a graph into a TSP instance', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const d = D();
      const pos = (cx) => ({ A: { x: cx - 80, y: 60 }, B: { x: cx + 80, y: 60 }, C: { x: cx + 80, y: 190, noteBelow: true }, D: { x: cx - 80, y: 190, noteBelow: true } });
      const gE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']];
      d.graph(S, { nodes: pos(140), edges: gE.map(([u, v]) => ({ u, v })) }, { node: { A: 'st-done', B: 'st-done', C: 'st-done', D: 'st-done' } }, 'g');
      const all = [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1], ['A', 'C', 1, 0, 30], ['B', 'D', 2, 0, 30]];
      const tour = new Set(['A-B', 'B-C', 'C-D', 'D-A']);
      const edge = {};
      all.forEach(([u, v]) => { edge[`${u}-${v}`] = tour.has(`${u}-${v}`) ? 'st-ans' : ''; });
      // Diagonals cross in the middle, so their weights are placed by hand near their top ends.
      d.graph(S, { nodes: pos(490), edges: all.map(([u, v, w, b, off]) => ({ u, v, w: off ? undefined : w })) }, { node: { A: 'st-ans', B: 'st-ans', C: 'st-ans', D: 'st-ans' }, edge }, 't');
      const p = pos(490), at = (u, v, f) => [p[u].x + (p[v].x - p[u].x) * f, p[u].y + (p[v].y - p[u].y) * f];
      [['A', 'C', '1'], ['B', 'D', '2']].forEach(([u, v, w]) => {
        const [x, y] = at(u, v, 0.27);
        S.put(`dw${u}${v}`, 'rect', { x: x - 9, y: y - 10, width: 18, height: 20, rx: 5, style: 'fill:var(--zone2)' }, 'labels');
        S.put(`dt${u}${v}`, 'text', { cls: 'mono', x, y: y + 5, 'text-anchor': 'middle', text: w, style: 'font-size:13px;fill:var(--muted)' }, 'labels');
      });
      d.label(S, 'gl', 140, 26, 'the graph G (n = 4)', '');
      d.label(S, 'tl', 490, 26, 'TSP: edge of G = 1, missing edge = 2', '');
      d.arrow(S, 'to', 262, 125, 362, 125, 'amber');
      d.label(S, 'tot', 490, 244, 'tour A→B→C→D→A: 1+1+1+1 = 4 ≤ n', 'v-txt-green');
    },
  }));

  // The opener: a coloring problem rewritten, one condition at a time, as a logic puzzle (Karp's own example).
  Walk.define('reel-rewrite', () => {
    const P = { A: [60, 70], B: [210, 70], C: [210, 220], D: [60, 220] };
    const E = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']];
    const COL = { A: 'red', B: 'blue', C: 'green', D: 'blue' }, VAR = { red: '--s-cur', blue: '--s-done', green: '--s-ans' };
    E.forEach(([u, v]) => { if (COL[u] === COL[v]) throw new Error('reel-rewrite: not a coloring'); });
    const lines = [...Object.keys(P).map((v) => ({ v, t: `${v} is red, or ${v} is blue, or ${v} is green.` })), ...E.map((e) => ({ e, t: `${e[0]} and ${e[1]} aren't both red, or both blue, or both green.` }))];
    const frames = [...Array(lines.length + 1).keys()].map((n) => ({ n }));
    frames.push({ n: lines.length, end: true });
    return {
      reel: true, title: 'A coloring problem, rewritten as conditions', w: 660, h: 290, maxw: 660, frames, ms: 900, hold: 6000,
      render({ S }, f) {
        const d = D(), now = f.n && !f.end ? lines[f.n - 1] : {};
        E.forEach((e, i) => S.put(`e${i}`, 'line', { x1: P[e[0]][0], y1: P[e[0]][1], x2: P[e[1]][0], y2: P[e[1]][1], style: now.e === e ? 'stroke:var(--s-front);stroke-width:6' : 'stroke:var(--s-idle);stroke-width:2.5' }, 'edges'));
        Object.entries(P).forEach(([v, pos]) => {
          S.put(`n${v}`, 'g', { cls: `v-node ${now.v === v ? 'st-front' : ''}`, pos }, 'nodes');
          S.put(`n${v}:c`, 'circle', { parent: `n${v}`, r: 20, style: f.end ? `fill:var(${VAR[COL[v]]}-fill);stroke:var(${VAR[COL[v]]});stroke-width:4` : '' });
          S.put(`n${v}:t`, 'text', { parent: `n${v}`, cls: 'lbl', y: 5, 'text-anchor': 'middle', text: v });
        });
        lines.slice(0, f.n).forEach((l, i) => d.text(S, `t${i}`, 275, 40 + 25 * i, l.t, { cls: 'v-cap' }));
        d.text(S, 'end', 275, 275, f.end ? 'A is red, B and D blue, C green: every condition holds.' : '', { cls: 'v-axis' });
      },
    };
  });
})();
