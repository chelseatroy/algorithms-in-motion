// Pictures and walkthroughs for Sorting: a card sorter's pockets, decision trees, counting and radix sort.
(function () {
  const D = () => Walk.draw;
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // A card: a small box with its number. pos is its top-left corner.
  function card(S, key, x, y, text, cls = '') {
    S.put(key, 'g', { cls: `v-cell ${cls}`, pos: [x, y] }, 'nodes');
    S.put(`${key}:r`, 'rect', { parent: key, width: 40, height: 26, rx: 4 });
    S.put(`${key}:t`, 'text', { parent: key, x: 20, y: 18, 'text-anchor': 'middle', text, cls: 'mono' });
  }

  // ------------------------------------------------------------ the card sorter: one column, ten pockets

  // The fifteen cards: two-digit numbers from 10 to 49 (the manual's own example used 11 to 23).
  const rnd = mulberry(86);
  const CARDS = Array.from({ length: 15 }, (_, i) => ({ id: i, v: String(10 + Math.floor(rnd() * 40)) }));

  // Run the sorter: one pass per column, in the given order. Each card drops into the pocket for its digit;
  // then the pockets are stacked 0 to 9, each pocket's cards in the order they arrived.
  function sorterSteps(cols, labels) {
    const steps = [];
    let deck = CARDS.slice();
    steps.push({ title: 'Fifteen cards in no order', body: `<p>Each card has a two-digit number punched in it. The sorter reads one column of each card and drops the card in the pocket for that digit. It never looks at two cards at once.</p><p>${labels.plan}</p>`, state: { deck, pockets: null, col: null } });
    cols.forEach((col, pass) => {
      const pockets = Array.from({ length: 10 }, () => []);
      deck.forEach((c, i) => {
        const d = +c.v[col];
        pockets[d].push(c);
        steps.push({
          title: `Pass ${pass + 1}, the ${col ? 'units' : 'tens'} column: card ${i + 1} of ${deck.length}`,
          body: `<p>Card ${c.v} has ${d} in the ${col ? 'units' : 'tens'} column, so it drops into pocket ${d}, behind anything already there.</p>`,
          state: { deck: deck.slice(i + 1), pockets: pockets.map((p) => p.slice()), col, cur: c.id },
        });
      });
      deck = pockets.flat();
      const sorted = deck.every((c, i) => i === 0 || +deck[i - 1].v <= +c.v);
      steps.push({
        title: `Stack the pockets, 0 first`,
        body: `<p>Take the pockets out in order, 0 to 9, keeping each pocket's cards in the order they arrived: ${deck.map((c) => c.v).join(', ')}.</p>` +
          (pass === 0 ? `<p>${labels.mid}</p>` : sorted ? `<p><b>In order.</b> ${labels.done}</p>` : `<p><b>Not in order.</b> ${labels.done}</p>`),
        state: { deck, pockets: null, col: null, final: pass === cols.length - 1, sorted },
      });
    });
    return steps;
  }

  const ORDERS = {
    units: {
      label: 'Units column first (the manual’s way)', cols: [1, 0],
      plan: 'The manual says to sort the units column first, then the tens.',
      mid: 'Now the cards are in order of their units digit. Next pass: the tens column.',
      done: 'Within each tens pocket, the cards arrived in units order, because the first pass left them that way and each pocket keeps the order cards arrive in.',
    },
    tens: {
      label: 'Tens column first', cols: [0, 1],
      plan: 'Try the obvious way first: the tens column, then the units.',
      mid: 'Now the cards are grouped by their tens digit. Next pass: the units column.',
      done: 'The second pass, on the units column, threw away the grouping by tens: the last pass decides the order most, so it has to be the most important column.',
    },
  };

  const PX = 20, PW = 72, PY = 120;
  function renderSorter({ S }, st) {
    const d = D();
    d.text(S, 'hl', 20, 24, 'feed hopper', { cls: 'v-axis' });
    st.deck.forEach((c, i) => card(S, `c${c.id}`, 20 + i * 46, 34, c.v, st.final ? (st.sorted ? 'st-ans' : 'st-cur') : ''));
    for (let p = 0; p < 10; p++) {
      S.put(`pk${p}`, 'rect', { x: PX + p * PW, y: PY, width: PW - 8, height: 200, rx: 6, style: 'fill:none;stroke:var(--s-idle);stroke-width:1.5' }, 'bg');
      d.text(S, `pl${p}`, PX + p * PW + (PW - 8) / 2, PY + 222, `pocket ${p}`, { cls: 'v-axis', anchor: 'middle' });
    }
    if (st.pockets) {
      st.pockets.forEach((pk, p) => pk.forEach((c, k) => card(S, `c${c.id}`, PX + p * PW + 12, PY + 8 + k * 30, c.v, c.id === st.cur ? 'st-cur' : 'st-done')));
      d.text(S, 'col', 20 + 15 * 46, 24, `reading the ${st.col ? 'units' : 'tens'} column`, { cls: 'v-axis', anchor: 'end' });
    }
    return '';
  }

  Walk.define('radix-sort', () => ({
    mount(host, mount) {
      const build = (which) => {
        const o = ORDERS[which];
        const w = mount(host, {
          title: 'A card sorter, one column at a time', w: 740, h: 360, steps: sorterSteps(o.cols, o),
          render: renderSorter,
          controls: `<select aria-label="Which column first">${Object.entries(ORDERS).map(([k, v]) => `<option value="${k}" ${k === which ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('units');
    },
  }));

  // The opener: one pass, on the tens column. Grouped, but not in order.
  Walk.define('reel-sorter', () => {
    const steps = sorterSteps([0], ORDERS.tens);
    const frames = steps.map((s) => s.state);
    frames[frames.length - 1] = { ...frames[frames.length - 1], final: false, grouped: true };
    return {
      reel: true, title: 'What a card sorter does', w: 740, h: 360, maxw: 740, frames, ms: 600, hold: 6000,
      render(ctx, st) {
        renderSorter(ctx, st);
        if (st.grouped) {
          D().text(ctx.S, 'g1', 20, 96, 'Grouped by tens, but in no order inside each group: the sorter read only one column.', { cls: 'v-title' });
        }
      },
    };
  });

  // ------------------------------------------------------------ comparisons, counted

  function counted(algo, a) {
    let n = 0;
    const lt = (x, y) => { n++; return x < y; };
    algo(a.slice(), lt);
    return n;
  }
  const insertion = (a, lt) => { for (let i = 1; i < a.length; i++) { let j = i; while (j > 0 && lt(a[j], a[j - 1])) { [a[j], a[j - 1]] = [a[j - 1], a[j]]; j--; } } return a; };
  const merge = (a, lt) => {
    if (a.length < 2) return a;
    const m = a.length >> 1, L = merge(a.slice(0, m), lt), R = merge(a.slice(m), lt), out = [];
    let i = 0, j = 0;
    while (i < L.length && j < R.length) out.push(lt(R[j], L[i]) ? R[j++] : L[i++]);
    return out.concat(L.slice(i), R.slice(j));
  };
  const quick = (a, lt, rnd) => {
    if (a.length < 2) return a;
    const p = a[Math.floor(rnd() * a.length)], lo = [], hi = [], eq = [];
    for (const x of a) { if (x === p) eq.push(x); else if (lt(x, p)) lo.push(x); else hi.push(x); }
    return [...quick(lo, lt, rnd), ...eq, ...quick(hi, lt, rnd)];
  };
  const log2fact = (n) => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log2(k); return s; };

  Walk.define('fig-compare', () => {
    const r = mulberry(5), n = 1000;
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    const bars = [
      { name: 'insertion sort', v: counted(insertion, a) },
      { name: 'quicksort', v: counted((x, lt) => quick(x, lt, mulberry(9)), a) },
      { name: 'merge sort', v: counted(merge, a) },
    ];
    const bound = Math.round(log2fact(n));
    return {
      figure: true, title: 'Comparisons to sort 1,000 numbers in random order', w: 700, h: 250, maxw: 700,
      render({ S }) {
        const d = D(), X0 = 150, X1 = 640, max = 20000, sx = (v) => X0 + (X1 - X0) * Math.min(v, max) / max;
        bars.forEach((b, i) => {
          const y = 40 + i * 52;
          d.text(S, `n${i}`, X0 - 12, y + 22, b.name, { cls: 'v-cap', anchor: 'end' });
          S.put(`b${i}`, 'rect', { x: X0, y, width: sx(b.v) - X0, height: 32, style: `fill:var(--s-${b.v > max ? 'cur' : 'done'}-fill);stroke:var(--s-${b.v > max ? 'cur' : 'done'});stroke-width:2` }, 'nodes');
          d.text(S, `v${i}`, b.v > max ? X1 - 8 : sx(b.v) + 8, y + 22, b.v > max ? `${b.v.toLocaleString('en-US')} → (off the scale)` : b.v.toLocaleString('en-US'), { cls: 'v-title', anchor: b.v > max ? 'end' : 'start' });
        });
        const bx = sx(bound);
        S.put('bound', 'line', { x1: bx, y1: 26, x2: bx, y2: 200, style: 'stroke:var(--s-ans);stroke-width:3;stroke-dasharray:6 4' }, 'edges');
        d.text(S, 'bl1', bx, 222, `log₂(1000!) ≈ ${bound.toLocaleString('en-US')}`, { cls: 'v-title v-txt-green', anchor: 'middle' });
        d.text(S, 'bl2', bx, 242, 'no comparison sort can always do better', { cls: 'v-axis', anchor: 'middle' });
      },
    };
  });

  // ------------------------------------------------------------ the decision tree for insertion sort on three

  Walk.define('decision-tree', () => {
    const perms = [['a', 'b', 'c'], ['a', 'c', 'b'], ['b', 'a', 'c'], ['b', 'c', 'a'], ['c', 'a', 'b'], ['c', 'b', 'a']];
    // Insertion sort on three items whose true order is `order` (smallest first). Records the questions it asks.
    function run(order) {
      const rank = (x) => order.indexOf(x), path = [];
      const a = ['a', 'b', 'c'];
      for (let i = 1; i < 3; i++) {
        let j = i;
        while (j > 0) {
          const q = `${a[j]} < ${a[j - 1]}?`, yes = rank(a[j]) < rank(a[j - 1]);
          path.push({ q, yes });
          if (!yes) break;
          [a[j], a[j - 1]] = [a[j - 1], a[j]]; j--;
        }
      }
      return { path, out: a.join(' ') };
    }
    // Lay the tree out from the paths: node ids are the yes/no answers so far.
    const nodes = {}, edges = [];
    const runs = perms.map((p) => ({ order: p, ...run(p) }));
    runs.forEach((r) => {
      let id = '';
      r.path.forEach((s) => {
        nodes[id] = { q: s.q };
        const next = id + (s.yes ? 'y' : 'n');
        edges.push([id, next, s.yes]);
        id = next;
      });
      nodes[id] = { leaf: r.out };
    });
    const depth = (id) => id.length;
    const xOf = (id) => { let lo = 0, hi = 1; for (const c of id) { const m = (lo + hi) / 2; if (c === 'y') hi = m; else lo = m; } return (lo + hi) / 2; };
    const W = 720, X = (id) => 20 + (W - 40) * xOf(id), Y = (id) => 40 + 88 * depth(id);
    const uniq = [...new Map(edges.map((e) => [e[0] + '>' + e[1], e])).values()];
    const steps = [{
      title: 'Every way insertion sort can go, on three items',
      body: '<p>Insertion sort on three items a, b and c asks questions like “is b smaller than a?”, and what it asks next depends on the answer. Draw every question as a box, with a branch for each answer, and every finished order as a leaf at the bottom.</p><p>Step through to run it on each of the 6 possible orders.</p>',
      state: { upto: -1 },
    }];
    runs.forEach((r, i) => steps.push({
      title: `True order ${r.order.join(' < ')}: ${r.path.length} questions`,
      body: `<p>If the true order is ${r.order.join(' &lt; ')}, insertion sort asks ${r.path.map((s) => `“${s.q.replace('<', '&lt;')}” (${s.yes ? 'yes' : 'no'})`).join(', then ')}, and ends at the leaf ${r.out}.</p>` +
        (i === 5 ? '<p>6 orders, 6 different leaves. They have to be different: two orders that reached the same leaf would get the same answer, and one of them would be wrong. The longest path, 3 questions, is the most this sort ever asks on three items.</p>' : ''),
      state: { upto: i },
    }));
    return {
      title: 'A decision tree', w: W, h: 340, steps,
      render({ S }, st) {
        const d = D();
        const lit = new Set(), seen = new Set();
        runs.forEach((r, i) => {
          if (i > st.upto) return;
          let id = '';
          seen.add('');
          r.path.forEach((s) => { const nx = id + (s.yes ? 'y' : 'n'); if (i === st.upto) lit.add(id + '>' + nx); seen.add(nx); id = nx; });
        });
        uniq.forEach(([a, b, yes]) => {
          const on = lit.has(a + '>' + b), shown = seen.has(b) || st.upto < 0;
          S.put(`e${a}>${b}`, 'line', { x1: X(a), y1: Y(a) + 14, x2: X(b), y2: Y(b) - 14, style: `stroke:var(--s-${on ? 'cur' : 'idle'});stroke-width:${on ? 3 : 1.5};opacity:${shown ? 1 : 0.35}` }, 'edges');
          d.text(S, `el${a}>${b}`, (X(a) + X(b)) / 2 + (yes ? -10 : 10), (Y(a) + Y(b)) / 2 + 4, yes ? 'yes' : 'no', { cls: 'v-axis', anchor: yes ? 'end' : 'start' });
        });
        Object.entries(nodes).forEach(([id, nd]) => {
          const onPath = [...lit].some((e) => e.split('>')[0] === id || e.split('>')[1] === id);
          const cls = nd.leaf ? (onPath ? 'st-cur' : seen.has(id) ? 'st-ans' : '') : onPath ? 'st-cur' : '';
          d.box(S, `n${id || 'root'}`, X(id) - (nd.leaf ? 34 : 46), Y(id) - 14, nd.leaf ? 68 : 92, 28, nd.leaf || nd.q, cls);
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ why log2(n!) is about n log2 n

  Walk.define('fig-factorial', () => {
    const n = 16;
    return {
      figure: true, title: '16! is a product of 16 numbers; the top 8 are each at least 8', w: 700, h: 260, maxw: 700,
      render({ S }) {
        const d = D(), X0 = 60, BW = 34, Y0 = 210, sc = 10;
        for (let k = 1; k <= n; k++) {
          const top = k > n / 2;
          S.put(`f${k}`, 'rect', { x: X0 + (k - 1) * BW, y: Y0 - k * sc, width: BW - 6, height: k * sc, style: `fill:var(--s-${top ? 'done' : 'idle'}-fill);stroke:var(--s-${top ? 'done' : 'idle'});stroke-width:2` }, 'nodes');
          d.text(S, `fl${k}`, X0 + (k - 1) * BW + (BW - 6) / 2, Y0 + 18, k, { cls: 'v-axis', anchor: 'middle' });
        }
        S.put('half', 'line', { x1: X0 + 8 * BW - 3, y1: Y0 - 8 * sc, x2: X0 + 16 * BW, y2: Y0 - 8 * sc, style: 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:6 4' }, 'edges');
        d.text(S, 'hl', X0 + 16 * BW + 4, Y0 - 8 * sc + 5, '8', { cls: 'v-title v-txt-red' });
        d.text(S, 't1', X0, 30, '16! = 1 × 2 × 3 × ⋯ × 16', { cls: 'v-title' });
        d.text(S, 't2', X0, 54, 'The 8 blue factors are each at least 8, so 16! ≥ 8⁸.', { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ counting sort

  Walk.define('counting-sort', () => {
    const items = [['2', 'Ada'], ['0', 'Bo'], ['3', 'Cy'], ['2', 'Di'], ['1', 'Ed'], ['0', 'Flo'], ['3', 'Gus'], ['2', 'Hal']].map(([k, name], id) => ({ id, k: +k, name }));
    const K = 4, count = Array(K).fill(0), steps = [];
    steps.push({ title: 'Eight cards, keys 0 to 3', body: '<p>Each card has a key from 0 to 3 and a name. Counting sort never compares two keys. First it counts how many cards have each key.</p>', state: { count: count.slice(), out: [], phase: 'count' } });
    items.forEach((it, i) => {
      count[it.k]++;
      steps.push({ title: `Count card ${i + 1}: key ${it.k}`, body: `<p>${it.name}'s key is ${it.k}: add 1 to count[${it.k}].</p>`, state: { count: count.slice(), out: [], phase: 'count', cur: it.id, ck: it.k } });
    });
    const start = []; let s = 0;
    for (let k = 0; k < K; k++) { start.push(s); s += count[k]; }
    steps.push({ title: 'Where each key starts', body: `<p>Add the counts up as you go: key 0 starts at position 0, key 1 after the ${count[0]} zeros, and so on. The starting positions are ${start.join(', ')}.</p>`, state: { count: count.slice(), start: start.slice(), out: [], phase: 'start' } });
    const next = start.slice(), out = Array(items.length).fill(null);
    items.forEach((it, i) => {
      const at = next[it.k]++;
      out[at] = it;
      steps.push({ title: `Place card ${i + 1}: ${it.name}, key ${it.k}`, body: `<p>Key ${it.k}'s next free position is ${at}, so ${it.name} goes there, and key ${it.k}'s next position moves on to ${at + 1}.</p>` + (i === items.length - 1 ? '<p>Cards with the same key, like Ada, Di and Hal, come out in the order they went in. A sort that keeps equal keys in their original order is called <b>stable</b>.</p>' : ''), state: { count: count.slice(), start: start.slice(), next: next.slice(), out: out.slice(), phase: 'place', cur: it.id, done: i === items.length - 1 } });
    });
    return {
      title: 'Counting sort', w: 700, h: 300, steps,
      render({ S }, st) {
        const d = D(), CW = 74;
        d.text(S, 'il', 20, 24, 'cards, in the order given', { cls: 'v-axis' });
        items.forEach((it, i) => {
          const placed = st.out.includes(it);
          d.box(S, `in${it.id}`, 20 + i * (CW + 6), 34, CW, 30, `${it.k} ${it.name}`, it.id === st.cur ? 'st-cur' : placed ? 'st-done' : '');
        });
        d.text(S, 'cl', 20, 104, 'count', { cls: 'v-axis' });
        d.row(S, st.count.map((c, k) => ({ id: k, v: c, cls: st.ck === k && st.phase === 'count' ? 'st-cur' : '' })), { x: 110, y: 88, w: 44, h: 30, prefix: 'cnt', gap: 4, index: true });
        if (st.start) {
          d.text(S, 'sl', 360, 104, st.next ? 'next free position' : 'starts at', { cls: 'v-axis' });
          d.row(S, (st.next || st.start).map((v, k) => ({ id: k, v, cls: st.cur !== undefined && st.phase === 'place' && items[st.cur].k === k ? 'st-front' : '' })), { x: 500, y: 88, w: 40, h: 30, prefix: 'st', gap: 4, index: true });
        }
        d.text(S, 'ol', 20, 178, 'output', { cls: 'v-axis' });
        for (let i = 0; i < items.length; i++) {
          const it = st.out[i];
          d.box(S, `o${i}`, 20 + i * (CW + 6), 188, CW, 30, it ? `${it.k} ${it.name}` : '', it ? (it.id === st.cur ? 'st-cur' : st.done ? 'st-ans' : 'st-done') : '');
          d.text(S, `oi${i}`, 20 + i * (CW + 6) + CW / 2, 236, i, { cls: 'v-axis mono', anchor: 'middle' });
        }
        return '';
      },
    };
  });
})();
