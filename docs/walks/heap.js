// A binary min-heap, drawn twice: as a tree, and as the list it really is. Pushes sift up; a pop moves the
// last item to the root and sifts it down. Every value keeps its own key, so a swap animates in both views.
(function () {
  const PUSHES = [5, 8, 3, 9, 6, 1, 7, 4];
  const POPS = 2;
  const W = 660;
  const LEVEL_Y = [56, 120, 184, 248];
  const slotXY = (i) => {
    const d = Math.floor(Math.log2(i + 1)), first = 2 ** d - 1, span = 2 ** d;
    return { x: ((i - first + 0.5) / span) * 560 + 50, y: LEVEL_Y[d] };
  };

  function trace() {
    const a = []; // [{id, v}]
    let nextId = 0, comps = 0;
    const steps = [];
    const snap = (x = {}) => ({ a: a.map((c) => ({ ...c })), comps, ...x });
    steps.push({
      title: 'A heap: smallest on top',
      body: `<p>A <b>min-heap</b> keeps one rule: <b>every parent is no bigger than its children</b>. So the smallest item is always at the top, ready to take.</p>
        <p>It's stored in a plain list. The tree is just a way to look at the list: item <i>i</i>'s children are at positions 2<i>i</i> + 1 and 2<i>i</i> + 2.</p>`,
      state: snap(),
    });

    const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
    for (const v of PUSHES) {
      a.push({ id: nextId++, v });
      let i = a.length - 1;
      steps.push({
        title: `Push ${v}: add it at the end`,
        body: `<p>Put ${v} in the first free spot: position ${i}, the end of the list${i ? `, which is a child of position ${(i - 1) >> 1}` : ''}. That keeps the tree's shape full, level by level.</p>` +
          (i ? `<p>Now ${v} may be smaller than its parent. Fix that by <b>sifting up</b>.</p>` : ''),
        state: snap({ cur: a[i].id }),
      });
      while (i > 0) {
        const p = (i - 1) >> 1;
        comps++;
        if (a[p].v <= a[i].v) {
          steps.push({
            title: `${a[p].v} ≤ ${v}: stop`,
            body: `<p>The parent, ${a[p].v}, is no bigger than ${v}. The rule holds everywhere again, so the push is done.</p>`,
            state: snap({ cur: a[i].id, cmp: a[p].id }),
          });
          break;
        }
        const pv = a[p].v, pid = a[p].id;
        swap(i, p);
        i = p;
        steps.push({
          title: `${v} < ${pv}: swap up`,
          body: `<p>${v} is smaller than its parent ${pv}, so they swap. ${v} moves up a level, to position ${i}.</p>` +
            (i === 0 ? `<p>${v} has reached the top: it's the new smallest item.</p>` : ''),
          state: snap({ cur: a[i].id, cmp: pid }),
        });
      }
    }
    steps.push({
      title: `${PUSHES.length} items, ${comps} comparisons`,
      body: `<p>Each push climbed at most from the bottom to the top: at most one comparison per level. A heap of n items has about log₂ n levels, so a push costs <b>O(log n)</b>.</p>
        <p>Notice the list isn't sorted. The heap promises only that each parent beats its children, and that's enough to keep the smallest on top.</p>`,
      state: snap(),
    });

    for (let k = 0; k < POPS; k++) {
      const top = a[0];
      const last = a.pop();
      if (a.length) a[0] = last;
      steps.push({
        title: `Pop: take ${top.v} from the top`,
        body: `<p>The smallest item is at position 0: <b>${top.v}</b>. Take it.</p>
          <p>That leaves a hole at the top. Fill it with the <b>last</b> item, ${last.v}, so the tree stays full. Then ${last.v} is probably too big for the top. Fix that by <b>sifting down</b>.</p>`,
        state: snap({ cur: last.id, out: top }),
      });
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        if (l >= a.length) {
          steps.push({ title: `${last.v} has no children: stop`, body: `<p>${last.v} reached the bottom row. The rule holds again.</p>`, state: snap({ cur: last.id, out: top }) });
          break;
        }
        let c = l;
        if (r < a.length) { comps++; if (a[r].v < a[l].v) c = r; }
        comps++;
        if (a[c].v >= a[i].v) {
          steps.push({
            title: `${last.v} ≤ ${a[c].v}: stop`,
            body: `<p>${last.v}'s smaller child is ${a[c].v}, which isn't smaller than ${last.v}. The rule holds again, so the pop is done.</p>`,
            state: snap({ cur: last.id, cmp: a[c].id, out: top }),
          });
          break;
        }
        const cv = a[c].v, cid = a[c].id;
        swap(i, c);
        i = c;
        steps.push({
          title: `Swap ${last.v} down with ${cv}`,
          body: `<p>Compare the two children and pick the <b>smaller</b>, ${cv}. It's smaller than ${last.v}, so they swap. The smaller child is the right one to move up: it's no bigger than its sibling, so it can be the sibling's parent.</p>`,
          state: snap({ cur: last.id, cmp: cid, out: top }),
        });
      }
    }
    steps.push({
      title: 'Push and pop: both O(log n)',
      body: `<p>A pop also travels one path, top to bottom, with two comparisons per level. So both operations take <b>O(log n)</b> time, while the smallest item is always one look away.</p>
        <p>That's a <b>priority queue</b>: Dijkstra's algorithm uses one to find the closest unfinished vertex, and Prim's uses one to find the cheapest edge.</p>`,
      state: snap({ final: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const nodes = {}, edges = [], node = {};
    st.a.forEach((c, i) => {
      nodes[c.id] = { ...slotXY(i), label: c.v };
      if (i) edges.push({ u: st.a[(i - 1) >> 1].id, v: c.id, key: `s${i}` });
      node[c.id] = c.id === st.cur ? 'st-cur' : c.id === st.cmp ? 'st-front' : st.final || (st.cur === undefined) ? 'st-done' : '';
    });
    draw.graph(S, { nodes, edges, r: 20 }, { node }, 'h');
    const items = st.a.map((c) => ({ id: c.id, v: c.v, cls: node[c.id] }));
    draw.row(S, items, { x: 60, y: 300, w: 52, h: 40, gap: 16, prefix: 'ha', index: true });
    draw.text(S, 'al', 16, 326, 'list', { cls: 'v-axis' });
    draw.text(S, 'cmp', W - 12, 24, `comparisons: ${st.comps}`, { cls: 'v-cap', anchor: 'end' });
    if (st.out) {
      S.put('out', 'g', { cls: 'v-cell st-ans', pos: [16, 12] }, 'nodes');
      S.put('out:r', 'rect', { parent: 'out', width: 120, height: 32, rx: 5 });
      S.put('out:t', 'text', { parent: 'out', x: 60, y: 21, 'text-anchor': 'middle', text: `popped: ${st.out.v}` });
    }
    return '';
  }

  Walk.define('heap', () => ({ title: 'A min-heap: push and pop', w: W, h: 370, steps: trace(), render, speed: 1700 }));
})();
