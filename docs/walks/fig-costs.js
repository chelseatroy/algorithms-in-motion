// Pictures and walkthroughs for What Basic Operations Cost: lists, linked lists, stacks and queues.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ the opener: check every item against all the others
  Walk.define('reel-catalog', () => {
    const N = 16, frames = [];
    for (let n = 0; n <= N; n++) frames.push({ n, checks: (n * (n - 1)) / 2 });
    const C = 15, X0 = 40, Y0 = 18;
    return {
      reel: true, title: 'Checking each new item against everything before it', w: 660, h: 280, maxw: 660, frames, ms: 600, hold: 4500,
      render({ S }, f) {
        for (let i = 0; i < f.n; i++) for (let j = 0; j <= i; j++) {
          const me = i === j;
          S.put(`c${i}-${j}`, 'rect', { x: X0 + j * C, y: Y0 + i * C, width: C - 2, height: C - 2, rx: 2, style: `fill:var(${me ? '--s-done' : i === f.n - 1 ? '--s-cur' : '--s-front'})` }, 'nodes');
        }
        D().text(S, 't1', 330, 90, `${f.n} item${f.n === 1 ? '' : 's'} loaded`, { cls: 'v-title' });
        D().text(S, 't2', 330, 118, `${f.n > 1 ? f.n - 1 : 0} checks for this one`, { cls: 'v-cap' });
        D().text(S, 't3', 330, 142, `${f.checks} checks so far`, { cls: 'v-cap' });
      },
    };
  });

  // ------------------------------------------------------------ an array: slot i is one multiplication away
  Walk.define('fig-array', () => ({
    figure: true, title: 'Eight slots in a row in memory', w: 660, h: 170, maxw: 660,
    render({ S }) {
      const d = D(), W = 74, X = 34, Y = 58;
      [...'ABCDEFGH'].forEach((c, i) => {
        d.box(S, `b${i}`, X + W * i, Y, W - 6, 42, c, i === 5 ? 'st-cur' : '');
        d.text(S, `a${i}`, X + W * i + (W - 6) / 2, Y + 62, 1000 + 8 * i, { cls: 'v-axis mono', anchor: 'middle' });
        d.text(S, `i${i}`, X + W * i + (W - 6) / 2, Y - 10, `slot ${i}`, { cls: 'v-axis', anchor: 'middle' });
      });
      d.text(S, 'calc', X, 24, 'Where is slot 5?  1000 + 8 × 5 = 1040', { cls: 'v-title' });
      d.text(S, 'ad', X, Y + 92, 'Addresses in memory. Each slot takes up 8 bytes.', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ adding at the end, then at the front
  Walk.define('list-insert', () => {
    const CAP = 8, steps = [];
    let a = [...'ABCDE'].map((v) => ({ id: v, v })), writes = 0;
    const slots = () => { const s = Array(CAP).fill(null); a.forEach((x, i) => { s[i] = x; }); return s; };
    const snap = (s, x = {}) => ({ slots: s.slice(), writes, ...x });
    steps.push({ title: 'Five items, eight slots', body: '<p>A Python list keeps some empty slots at the end. Count the slots that get written to.</p>', state: snap(slots()) });
    a.push({ id: 'F', v: 'F' }); writes = 1;
    steps.push({ title: 'append("F"): one write', body: '<p>The next empty slot is right there at the end. Nothing else moves. With five items or five million, it\'s one write.</p>', state: snap(slots(), { hot: 'F' }) });
    writes = 0;
    const s = slots();
    steps.push({ title: 'Now insert(0, "G")', body: '<p>G has to go in slot 0, but A is there, and the items have to stay in a row with no gaps. So everything has to shift right by one, starting from the far end. Count again, from 0.</p>', state: snap(s) });
    for (let i = a.length - 1; i >= 0; i--) {
      s[i + 1] = s[i]; s[i] = null; writes++;
      steps.push({ title: `Shift ${s[i + 1].v} right`, body: `<p>${s[i + 1].v} moves from slot ${i} to slot ${i + 1}. That's write ${writes}.</p>`, state: snap(s, { hot: s[i + 1].id }) });
    }
    s[0] = { id: 'G', v: 'G' }; writes++;
    steps.push({ title: `insert(0, "G"): ${writes} writes`, body: `<p>Slot 0 is free at last, and G goes in. One item added, ${writes} slots written: one for each item already there, plus G. In a list of five million, it would be five million and one.</p>`, state: snap(s, { hot: 'G' }) });
    return {
      title: 'The end is cheap, the front is not', w: 640, h: 170, steps, speed: 1300,
      render({ S }, st) {
        const d = D(), W = 70, X = 40, Y = 60;
        for (let i = 0; i < CAP; i++) {
          S.put(`e${i}`, 'rect', { x: X + W * i, y: Y, width: W - 6, height: 44, rx: 6, style: 'fill:none;stroke:var(--s-idle);stroke-width:1.5;stroke-dasharray:4 4' }, 'bg');
          d.text(S, `i${i}`, X + W * i + (W - 6) / 2, Y + 64, i, { cls: 'v-axis mono', anchor: 'middle' });
        }
        st.slots.forEach((x, i) => { if (x) d.box(S, `x${x.id}`, X + W * i, Y, W - 6, 44, x.v, x.id === st.hot ? 'st-cur' : 'st-done'); });
        d.text(S, 'w', X, 34, `slots written: ${st.writes}`, { cls: 'v-title' });
      },
    };
  });

  // ------------------------------------------------------------ what appending costs when a full list doubles
  Walk.define('fig-grow', () => ({
    figure: true, title: 'The cost of each append, in writes', w: 640, h: 270, maxw: 640,
    render({ S }) {
      const d = D(), X = 60, Y = 220, W = 17, U = 10;
      let cap = 1, total = 0;
      for (let n = 1; n <= 32; n++) {
        const copy = n > cap ? n - 1 : 0;
        if (copy) cap *= 2;
        total += copy + 1;
        if (copy) S.put(`c${n}`, 'rect', { x: X + W * (n - 1), y: Y - U - copy * U, width: W - 4, height: copy * U, style: 'fill:var(--s-front)' }, 'nodes');
        S.put(`w${n}`, 'rect', { x: X + W * (n - 1), y: Y - U, width: W - 4, height: U - 1, style: 'fill:var(--s-done)' }, 'nodes');
        if (copy || n === 1) d.text(S, `l${n}`, X + W * (n - 1) + (W - 4) / 2, Y + 18, n, { cls: 'v-axis', anchor: 'middle' });
      }
      if (total !== 63) throw new Error(`fig-grow: ${total}`);
      d.text(S, 'x', X, Y + 40, 'which append (1st to 32nd)', { cls: 'v-axis' });
      d.text(S, 't1', X, 30, '32 appends: 32 writes (blue) + 31 copies (amber) = 63', { cls: 'v-title' });
      d.text(S, 't2', X, 54, 'Fewer than 2 per append, on average.', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ a linked list
  Walk.define('fig-linked', () => ({
    figure: true, title: 'A linked list, before and after adding X', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const d = D(), W = 46, xs = [40, 180, 320, 460];
      const node = (k, x, y, t, cls) => d.box(S, k, x, y, W, 38, t, cls);
      [['a', 30], ['b', 130]].forEach(([p, y]) => {
        [...'ABCD'].forEach((c, i) => {
          node(`${p}${c}`, xs[i], y, c, 'st-done');
          if (i < 3 && !(p === 'b' && i === 1)) d.arrow(S, `${p}l${i}`, xs[i] + W, y + 19, xs[i + 1] - 4, y + 19, '');
        });
      });
      node('bX', 250, 200, 'X', 'st-cur');
      d.arrow(S, 'n1', xs[1] + 36, 169, 254, 198, 'st-cur');
      d.arrow(S, 'n2', 297, 206, xs[2] + 14, 171, 'st-cur');
      d.text(S, 't1', 535, 54, 'before', { cls: 'v-cap' });
      d.text(S, 't2', 535, 154, 'after', { cls: 'v-cap' });
      d.text(S, 't3', 390, 224, 'two links written, nothing moved', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ the same items through a stack and a queue
  Walk.define('stack-queue', () => {
    const ops = ['A', 'B', 'C', null, 'D', null, null, null], steps = [];
    let st = [], qu = [], so = [], qo = [];
    const snap = (x = {}) => ({ st: st.slice(), qu: qu.slice(), so: so.slice(), qo: qo.slice(), ...x });
    steps.push({ title: 'The same items, two rules', body: '<p>Both start empty. Items go in at the right-hand end of each. The only difference is which item comes out.</p>', state: snap() });
    ops.forEach((x) => {
      if (x) {
        st.push(x); qu.push(x);
        steps.push({ title: `Put in ${x}`, body: `<p>${x} joins both, at the end.</p>`, state: snap({ hot: x }) });
      } else {
        const a = st.pop(), b = qu.shift();
        so.push(a); qo.push(b);
        steps.push({ title: 'Take one out', body: `<p>The stack gives back ${a}, the <b>last</b> one that went in. The queue gives back ${b}, the one that has waited longest: the <b>first</b> one in.</p>`, state: snap() });
      }
    });
    steps.push({ title: 'Same items in, different order out', body: `<p>Stack: ${so.join(', ')}. Queue: ${qo.join(', ')}, the order they went in.</p>`, state: snap({ end: true }) });
    return {
      title: 'A stack and a queue', w: 640, h: 230, steps,
      render({ S }, f) {
        const d = D(), W = 46;
        [['s', 'Stack', f.st, f.so, 34], ['q', 'Queue', f.qu, f.qo, 138]].forEach(([k, name, now, out, y]) => {
          d.text(S, `${k}n`, 30, y + 26, name, { cls: 'v-title' });
          S.put(`${k}b`, 'rect', { x: 100, y: y - 6, width: 4 * W + 10, height: 52, rx: 8, style: 'fill:none;stroke:var(--s-idle);stroke-width:2' }, 'bg');
          now.forEach((x, i) => d.box(S, `${k}${x}`, 107 + W * i, y, W - 6, 40, x, x === f.hot ? 'st-cur' : 'st-done'));
          d.text(S, `${k}o`, 350, y + 26, 'came out:', { cls: 'v-cap' });
          out.forEach((x, i) => d.box(S, `${k}${x}`, 425 + W * i, y, W - 6, 40, x, 'st-ans'));
        });
      },
    };
  });
})();
