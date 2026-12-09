// Recursion trees: add up the work level by level. (The three shapes behind the master theorem are in tree-rings.js.)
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

  Walk.define('recursion-tree', () => ({
    title: 'Recursion trees', w: W, h: 330, stacked: true, speed: 2200,
    steps: treeSteps(),
    render: renderTree,
  }));
})();
