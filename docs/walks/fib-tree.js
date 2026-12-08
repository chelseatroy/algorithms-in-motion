// The call tree of naive fib(5), drawn call by call, then the same computation memoized.
// This is the picture behind C(n) = 1 + C(n-1) + C(n-2).
(function () {
  const N = 5;
  const W = 660, TOP = 46, DY = 70;

  function naive(n, id = 'r', depth = 0) {
    return { id, n, depth, kids: n >= 2 ? [naive(n - 1, id + 'L', depth + 1), naive(n - 2, id + 'R', depth + 1)] : [] };
  }
  function memoized(n, seen, id = 'r', depth = 0) {
    if (seen.has(n)) return { id, n, depth, kids: [], lookup: true };
    const node = { id, n, depth, kids: n >= 2 ? [memoized(n - 1, seen, id + 'L', depth + 1), memoized(n - 2, seen, id + 'R', depth + 1)] : [] };
    seen.add(n);
    return node;
  }
  const flat = (t) => [t, ...t.kids.flatMap(flat)]; // preorder: the order the calls happen
  function layout(t) {
    const leaves = flat(t).filter((x) => !x.kids.length);
    const gap = (W - 80) / Math.max(1, leaves.length - 1);
    leaves.forEach((x, k) => { x.x = 40 + k * gap; });
    const place = (x) => { x.kids.forEach(place); if (x.kids.length) x.x = (x.kids[0].x + x.kids[x.kids.length - 1].x) / 2; x.y = TOP + x.depth * DY; };
    place(t);
    return t;
  }
  const FULL = layout(naive(N));
  const ALL = flat(FULL);
  const MEMO = layout(memoized(N, new Set()));
  const MALL = flat(MEMO);
  const size = (t) => flat(t).length;

  function trace() {
    const steps = [];
    const seenCount = {};
    steps.push({
      title: `Computing fib(${N}) the naive way`,
      body: `<p>Each circle is one call to <code>fib</code>. To work out fib(${N}), the function calls fib(${N - 1}) and fib(${N - 2}) and adds up what they return.</p>
        <p>Step through the calls in the order Python makes them, and count.</p>`,
      state: { tree: FULL, shown: 1, cur: 'r' },
    });
    seenCount[N] = 1;
    ALL.slice(1).forEach((node, k) => {
      const parent = ALL.find((p) => p.kids.includes(node));
      seenCount[node.n] = (seenCount[node.n] || 0) + 1;
      const times = seenCount[node.n];
      const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth'][times] || `${times}th`;
      steps.push({
        title: `Call ${k + 2}: fib(${node.n})`,
        body: `<p>fib(${parent.n}) calls fib(${node.n}).${node.n < 2 ? ` That's a base case: it returns ${node.n} straight away without calling anything.` : ` That isn't a base case, so it will call fib(${node.n - 1}) and fib(${node.n - 2}) in turn.`}</p>
          ${times > 1 ? `<p>This is the <b>${ord} time</b> fib(${node.n}) has been called. It does exactly the same work as before, because nothing remembers the earlier answer. Dashed circles are repeated work.</p>` : ''}`,
        state: { tree: FULL, shown: k + 2, cur: node.id },
      });
    });
    const L = FULL.kids[0], R = FULL.kids[1];
    steps.push({
      title: `${ALL.length} calls in all. Here's how to count them`,
      body: `<p>Split the tree into three parts:</p>
        <ul><li>the top call, fib(${N}): <b>1</b></li>
        <li>everything under fib(${N - 1}) (blue box): <b>${size(L)}</b> calls</li>
        <li>everything under fib(${N - 2}) (amber box): <b>${size(R)}</b> calls</li></ul>
        <div class="calc">1 + ${size(L)} + ${size(R)} = ${ALL.length}</div>
        <p>Every tree has that shape. If C(n) means the number of calls fib(n) makes, the picture says: <b>C(n) = 1 + C(n−1) + C(n−2)</b>.</p>`,
      state: { tree: FULL, shown: ALL.length, boxes: true },
    });
    steps.push({
      title: 'The count grows like Fibonacci itself',
      body: `<p>That counting rule has the same shape as the Fibonacci rule, so the number of calls grows like the Fibonacci numbers: each time n goes up by one, the tree gets about <b>1.6 times</b> bigger.</p>
        <div class="calc">fib(5): 15 calls<br>fib(10): 177 calls<br>fib(20): 21,891 calls<br>fib(30): 2,692,537 calls</div>`,
      state: { tree: FULL, shown: ALL.length, boxes: true },
    });
    const distinct = new Set(ALL.map((x) => x.n)).size;
    steps.push({
      title: `But only ${distinct} different questions`,
      body: `<p>Look at the dashed circles: fib(3) is computed twice, fib(2) three times, and fib(1) five times. Only <b>${distinct}</b> different values, fib(0) to fib(${N}), are ever asked for. The other ${ALL.length - distinct} calls repeat work that's already been done.</p>`,
      state: { tree: FULL, shown: ALL.length },
    });
    steps.push({
      title: `Memoized: ${MALL.length} calls`,
      body: `<p>Now keep each answer the first time it's computed. A repeated question becomes a <b>lookup</b> (green): it returns the remembered answer and makes no further calls, so its whole subtree disappears.</p>
        <div class="calc">${MALL.filter((x) => !x.lookup).length} computed + ${MALL.filter((x) => x.lookup).length} looked up = ${MALL.length} calls</div>
        <p>For fib(30), that's 31 computed + 28 looked up = 59 calls instead of 2,692,537.</p>`,
      state: { tree: MEMO, shown: MALL.length, memo: true },
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const list = flat(st.tree).slice(0, st.shown);
    const shown = new Set(list.map((x) => x.id));
    const nodes = {}, node = {}, edges = [], edge = {};
    const first = new Set();
    const firstSeen = {};
    flat(st.tree).forEach((x) => { if (!(x.n in firstSeen)) { firstSeen[x.n] = x.id; first.add(x.id); } });
    for (const x of list) {
      nodes[x.id] = { x: x.x, y: x.y, label: `f(${x.n})` };
      node[x.id] = st.memo ? (x.lookup ? 'st-ans' : 'st-done') : first.has(x.id) ? 'st-done' : 'st-bad';
      for (const c of x.kids) if (shown.has(c.id)) { edges.push({ u: x.id, v: c.id }); edge[`${x.id}-${c.id}`] = st.memo && c.lookup ? 'st-ans' : 'st-done'; }
    }
    if (st.cur) node[st.cur] = 'st-cur';
    draw.graph(S, { nodes, edges, r: 22 }, { node, edge }, 'f');
    if (st.boxes) {
      const box = (t, cls, label, key) => {
        const xs = flat(t).map((x) => x.x), ys = flat(t).map((x) => x.y);
        const x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, y0 = Math.min(...ys) - 30, y1 = Math.max(...ys) + 30;
        S.put(`box:${key}`, 'rect', { cls: `v-box ${cls}`, x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, 'bg');
        S.put(`boxl:${key}`, 'text', { cls: `v-title v-txt-${cls} halo`, x: (x0 + x1) / 2, y: y1 + 18, 'text-anchor': 'middle', text: label }, 'labels');
      };
      box(st.tree.kids[0], 'blue', `under f(${N - 1}): ${size(st.tree.kids[0])} calls`, 'L');
      box(st.tree.kids[1], 'amber', `under f(${N - 2}): ${size(st.tree.kids[1])}`, 'R');
    }
    draw.text(S, 'count', W - 16, 26, st.memo ? `${list.length} calls (${list.filter((x) => x.lookup).length} lookups)` : `calls so far: ${list.length}`, { cls: 'v-title', anchor: 'end' });
    return '';
  }

  Walk.define('fib-tree', () => ({ title: 'The calls behind fib(5)', w: W, h: 390, steps: trace(), render, speed: 1300 }));
})();
