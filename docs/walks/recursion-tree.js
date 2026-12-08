// Recursion trees: add up the work level by level. Then the three shapes behind the master theorem.
(function () {
  const W = 680, X0 = 10, X1 = 500, Y0 = 34, DY = 56;

  function treeSteps() {
    const steps = [];
    for (let shown = 0; shown <= 4; shown++) {
      steps.push({
        title: shown === 0 ? 'One call on 16 numbers' : `Level ${shown}: ${1 << shown} calls on ${16 >> shown} number${16 >> shown > 1 ? 's' : ''} each`,
        body: shown === 0
          ? `<p>Each box is one call to merge sort, labelled with how many numbers it handles. Its own work (not counting the calls it makes) is the merge: about one step per number. So the top call does <b>16</b> steps of merging.</p>`
          : shown < 4
            ? `<p>${1 << shown} boxes, each merging ${16 >> shown} numbers: ${1 << shown} × ${16 >> shown} = <b>16</b> steps on this level too. The boxes get smaller exactly as fast as they multiply.</p>`
            : `<p>The leaves are single numbers: the base case, one step each, 16 in all. Every level does 16 steps.</p>`,
        state: { mode: 'tree', shown },
      });
    }
    steps.push({
      title: '5 levels × 16 steps = 80',
      body: `<p>To total a recursion, <b>add up the levels instead of the calls</b>. Every level costs n (here 16), and halving 16 down to 1 takes 4 halvings, so there are 5 levels.</p>
        <p>For n numbers: n per level, about log₂ n levels, so merge sort does about <b>n log₂ n</b> work.</p>`,
      state: { mode: 'tree', shown: 4, total: true },
    });
    return steps;
  }

  // Each shape: per-level work for a recursion, drawn as bars, widest = the dominant part.
  const SHAPES = [
    { key: 'leaves', a: 4, b: 2, f: 'n', work: (i) => 2 ** i, label: 'work doubles each level down',
      title: 'Shape 1: the leaves do most of the work',
      body: `<p>Suppose each call makes <b>4</b> calls on halves and does n work itself. Level i has 4ⁱ calls of size n/2ⁱ, so its total is 2ⁱ · n: <b>each level is twice the one above</b>.</p>
        <p>The bottom level outweighs everything above it put together, so the total is about the work at the leaves. There are n² leaves here (4 to the power log₂ n), so the total is <b>Θ(n²)</b>.</p>` },
    { key: 'even', a: 2, b: 2, f: 'n', work: () => 1, label: 'every level the same',
      title: 'Shape 2: every level does the same work',
      body: `<p>Merge sort: 2 calls on halves, n work. Every level costs n, so the total is <b>(work per level) × (number of levels)</b> = n × log n = <b>Θ(n log n)</b>.</p>` },
    { key: 'root', a: 2, b: 2, f: 'n²', work: (i) => 2 ** -i, label: 'work halves each level down',
      title: 'Shape 3: the top call does most of the work',
      body: `<p>2 calls on halves, but each call does n² work itself. Level i has 2ⁱ calls of size n/2ⁱ, costing 2ⁱ · (n/2ⁱ)² = n²/2ⁱ: <b>each level is half the one above</b>.</p>
        <p>Halving sums like 1 + ½ + ¼ + … never reach 2, so the total is less than twice the top level: <b>Θ(n²)</b>, the root's own work.</p>` },
  ];

  function shapeSteps() {
    const steps = SHAPES.map((sh) => ({ title: sh.title, body: sh.body, state: { mode: 'shape', which: [sh.key] } }));
    steps.push({
      title: 'Which shape? Compare the top with the bottom',
      body: `<p>Every divide-and-conquer recursion is one of these three. To tell which, compare <b>the top call's own work</b> with <b>the number of leaves</b>. Whichever is bigger wins; if they're about equal, every level ties and you multiply by the number of levels.</p>`,
      state: { mode: 'shape', which: SHAPES.map((s) => s.key) },
    });
    return steps;
  }

  function renderTree({ S, draw }, st) {
    for (let lvl = 0; lvl <= st.shown; lvl++) {
      const count = 1 << lvl, size = 16 >> lvl, span = (X1 - X0) / count;
      const bw = Math.min(46, span - 4);
      for (let k = 0; k < count; k++) {
        const cx = X0 + span * (k + 0.5), y = Y0 + lvl * DY;
        if (lvl > 0) {
          const pcx = X0 + (X1 - X0) / (count / 2) * (Math.floor(k / 2) + 0.5);
          S.put(`te${lvl}:${k}`, 'line', { x1: pcx, y1: y - DY + 30, x2: cx, y2: y, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges');
        }
        S.put(`tn${lvl}:${k}`, 'rect', { x: cx - bw / 2, y, width: bw, height: 30, rx: 6, class: lvl === st.shown && !st.total ? 'v-fill-amber' : 'v-fill-blue', style: `stroke:${lvl === st.shown && !st.total ? 'var(--s-front)' : 'var(--s-done)'};stroke-width:1.5` }, 'nodes');
        S.put(`tt${lvl}:${k}`, 'text', { x: cx, y: y + 20, 'text-anchor': 'middle', class: 'v-title', style: `font-size:${size > 1 ? 14 : 12}px`, text: size }, 'labels');
      }
      draw.text(S, `sum${lvl}`, 520, Y0 + lvl * DY + 20, `${count} × ${size} = 16`, { cls: `v-title ${st.total ? 'v-txt-green' : 'v-txt-blue'}` });
    }
    draw.text(S, 'hdr', 520, 18, 'work on this level', { cls: 'v-cap' });
    if (st.total) draw.text(S, 'tot', 520, Y0 + 5 * DY + 4, 'total 5 × 16 = 80', { cls: 'v-title v-txt-green' });
    return '';
  }

  function renderShapes({ S, draw }, st) {
    const many = st.which.length > 1;
    st.which.forEach((key, idx) => {
      const sh = SHAPES.find((s) => s.key === key);
      const colW = many ? W / 3 : W, cx = colW * idx + colW / 2, maxBar = many ? colW - 30 : 420;
      const LV = 5, vals = Array.from({ length: LV }, (_, i) => sh.work(i)), mx = Math.max(...vals);
      vals.forEach((v, i) => {
        const len = Math.max(6, (v / mx) * maxBar), y = 40 + i * 44;
        S.put(`sb:${key}:${i}`, 'rect', { x: cx - len / 2, y, width: len, height: 30, rx: 6, class: 'v-fill-blue', style: 'stroke:var(--s-done);stroke-width:1.5' }, 'nodes');
        if (!many) draw.text(S, `sl:${key}:${i}`, cx - maxBar / 2 - 14, y + 20, i === 0 ? 'top' : i === LV - 1 ? 'leaves' : `level ${i}`, { cls: 'v-cap', anchor: 'end' });
      });
      const answer = { leaves: 'Θ(n²): the leaves win', even: 'Θ(n log n): a tie', root: 'Θ(n²): the top wins' }[key];
      draw.text(S, `sa:${key}`, cx, 40 + LV * 44 + 14, many ? answer : sh.label, { cls: `v-title ${many ? 'v-txt-green' : 'v-txt-blue'}`, anchor: 'middle' });
      if (many) draw.text(S, `sr:${key}`, cx, 22, `${sh.a} calls on halves, ${sh.f} work`, { cls: 'v-cap', anchor: 'middle' });
    });
    return '';
  }

  Walk.define('recursion-tree', () => ({
    title: 'Recursion trees', w: W, h: 330, stacked: true, speed: 2200,
    steps: [...treeSteps(), ...shapeSteps()],
    render: (ctx, st) => (st.mode === 'tree' ? renderTree(ctx, st) : renderShapes(ctx, st)),
  }));
})();
