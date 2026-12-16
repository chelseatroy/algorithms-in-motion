// Pictures and walkthroughs for Recursion and Induction: the Tower of Hanoi and a stack of waiting calls.
(function () {
  const D = () => Walk.draw;

  // Every call to the recursive solution, in order, and the moves it makes. Pegs are 0, 1, 2.
  function solve(n, from, to, spare, out = [], depth = 0) {
    if (n === 0) return out;
    out.push({ call: [n, from, to, spare], depth });
    solve(n - 1, from, spare, to, out, depth + 1);
    out.push({ move: n, from, to, by: [n, from, to, spare], depth });
    solve(n - 1, spare, to, from, out, depth + 1);
    return out;
  }
  function tower(S, pegs, o) {
    const d = D(), { X, Y, gap, w, n } = o, H = 22;
    [0, 1, 2].forEach((p) => {
      S.put(`peg${p}`, 'line', { x1: X + gap * p, y1: Y - H * n - 18, x2: X + gap * p, y2: Y, style: 'stroke:var(--muted);stroke-width:4' }, 'bg');
      d.text(S, `pl${p}`, X + gap * p, Y + 20, `peg ${p + 1}`, { cls: 'v-axis', anchor: 'middle' });
    });
    S.put('base', 'line', { x1: X - gap / 2, y1: Y, x2: X + 2.5 * gap, y2: Y, style: 'stroke:var(--muted);stroke-width:4' }, 'bg');
    pegs.forEach((stack, p) => stack.forEach((disk, i) => {
      const dw = 30 + (w - 30) * (n === 1 ? 1 : (disk - 1) / (n - 1)), cls = o.cls(disk);
      S.put(`d${disk}`, 'g', { cls: `v-cell ${cls}`, pos: [X + gap * p - dw / 2, Y - H * (i + 1)] }, 'nodes');
      S.put(`d${disk}:r`, 'rect', { parent: `d${disk}`, width: dw, height: H - 2, rx: 7 });
      S.put(`d${disk}:t`, 'text', { parent: `d${disk}`, x: dw / 2, y: 15, 'text-anchor': 'middle', text: disk });
    }));
  }
  function play(pegs, m) {
    const next = pegs.map((s) => s.slice()), disk = next[m.from].pop(), top = next[m.to][next[m.to].length - 1];
    if (disk !== m.move || (top !== undefined && top < disk)) throw new Error('hanoi: illegal move');
    next[m.to].push(disk);
    return next;
  }

  // ------------------------------------------------------------ the opener: four disks
  Walk.define('reel-hanoi', () => {
    const N = 4, frames = [];
    let pegs = [[4, 3, 2, 1], [], []], count = 0;
    frames.push({ pegs, count });
    solve(N, 0, 1, 2).filter((x) => x.move).forEach((m) => { pegs = play(pegs, m); count++; frames.push({ pegs, count, disk: m.move }); });
    if (count !== 15) throw new Error('reel-hanoi: expected 15 moves');
    frames[frames.length - 1].end = true;
    return {
      reel: true, title: 'Moving a tower of four disks', w: 660, h: 210, maxw: 660, frames, ms: 800, hold: 4500,
      render({ S }, f) {
        tower(S, f.pegs, { X: 110, Y: 170, gap: 160, w: 130, n: N, cls: (k) => (f.end ? 'st-ans' : k === f.disk ? 'st-cur' : 'st-done') });
        D().text(S, 'c', 540, 100, `${f.count} move${f.count === 1 ? '' : 's'}`, { cls: 'v-title' });
      },
    };
  });

  // ------------------------------------------------------------ the recursive solution, call by call
  Walk.define('hanoi', () => {
    const N = 3, log = solve(N, 0, 1, 2), steps = [];
    let pegs = [[3, 2, 1], [], []], count = 0, open = [];
    const P = (p) => `peg ${p + 1}`, small = (n) => (n === 1 ? 'the top disk' : `the top ${n} disks`);
    steps.push({
      title: 'Three disks, from peg 1 to peg 2',
      body: '<p>The function <code>move(n, start, end, spare)</code> moves the top n disks from one peg to another. Below the pegs is every call that hasn\'t finished, the first one at the top. The last one in the list is the one running now.</p>',
      state: { pegs, count, open: [] },
    });
    log.forEach((x) => {
      open = open.slice(0, x.depth);
      if (x.call) {
        const [n, a, b, c] = x.call;
        open.push(x.call);
        steps.push({
          title: `move(${n}, ${a + 1}, ${b + 1}, ${c + 1}) is called`,
          body: n === 1
            ? `<p>Move one disk from ${P(a)} to ${P(b)}. There's nothing on top of it to clear away: the call with 0 disks does nothing.</p>`
            : `<p>Move ${small(n)} from ${P(a)} to ${P(b)}. Three jobs:</p><ol><li>Move ${small(n - 1)} out of the way, to ${P(c)}.</li><li>Move disk ${n} to ${P(b)}.</li><li>Move ${small(n - 1)} from ${P(c)} onto it.</li></ol><p>Jobs 1 and 3 are the same kind of problem, one disk smaller.</p>`,
          state: { pegs, count, open: open.slice() },
        });
      } else {
        open.push(x.by);
        pegs = play(pegs, x);
        count++;
        steps.push({
          title: `Disk ${x.move} goes to ${P(x.to)}`,
          body: `<p>This is the middle job of <code>move(${x.by.map((v, i) => (i ? v + 1 : v)).join(', ')})</code>. ${x.move === N ? 'The biggest disk moves once, when all the others are out of the way on the spare peg.' : `Every disk smaller than ${x.move} that was in the way has already been moved.`}</p>`.replace('Every disk smaller than 1 that was in the way has already been moved.', 'Disk 1 is the smallest, so nothing is ever in its way.'),
          state: { pegs, count, open: open.slice(), disk: x.move },
        });
      }
    });
    if (count !== 7) throw new Error('hanoi: expected 7 moves');
    steps.push({ title: 'Done, in 7 moves', body: '<p>3 moves to clear the top two disks, 1 for the biggest, and 3 to put the two back on top: 3 + 1 + 3 = 7. Nobody planned all seven. Each call planned three jobs and left two of them to smaller calls.</p>', state: { pegs, count, open: [], end: true } });
    return {
      title: 'The tower, call by call', w: 640, h: 330, steps,
      render({ S }, st) {
        tower(S, st.pegs, { X: 120, Y: 130, gap: 180, w: 140, n: N, cls: (k) => (st.end ? 'st-ans' : k === st.disk ? 'st-cur' : 'st-done') });
        D().text(S, 'ct', 620, 24, `moves: ${st.count}`, { cls: 'v-title', anchor: 'end' });
        st.open.forEach((c, i) => D().box(S, `f${i}`, 40 + 26 * i, 180 + 42 * i, 210, 34, `move(${c.map((v, k) => (k ? v + 1 : v)).join(', ')})`, i === st.open.length - 1 ? 'st-cur' : 'st-front'));
      },
    };
  });

  // ------------------------------------------------------------ calls waiting on calls
  Walk.define('call-stack', () => {
    const A = [3, 1, 4], steps = [], show = (a) => `[${a.join(', ')}]`;
    const frames = [];
    const snap = () => ({ frames: frames.map((f) => ({ ...f })) });
    steps.push({ title: 'total([3, 1, 4])', body: '<p>Each box will be one call to <code>total</code>. A call that needs an answer from another call has to stop and wait for it.</p>', state: snap() });
    (function total(a) {
      const me = { a: show(a), say: '', cls: 'st-cur' };
      if (frames.length) frames[frames.length - 1].cls = 'st-front';
      frames.push(me);
      if (!a.length) {
        me.say = 'returns 0'; me.cls = 'st-ans';
        steps.push({ title: 'The list is empty: return 0', body: '<p>This is the <b>base case</b>. An empty list adds up to 0, and no more calls are needed. Nothing has been added up yet: every other call is still waiting.</p>', state: snap() });
        frames.pop();
        return 0;
      }
      me.say = `${a[0]} + ?`;
      steps.push({ title: `total(${show(a)}) calls total(${show(a.slice(1))})`, body: `<p>The answer is ${a[0]} plus the total of the rest. This call doesn't know the total of the rest, so it asks, and waits.</p>`, state: snap() });
      const rest = total(a.slice(1));
      me.say = `${a[0]} + ${rest} = ${a[0] + rest}`; me.cls = 'st-ans';
      steps.push({ title: `total(${show(a)}) returns ${a[0] + rest}`, body: `<p>The call below it came back with ${rest}. Now this one can finish: ${a[0]} + ${rest} = ${a[0] + rest}.</p>`, state: snap() });
      frames.pop();
      return a[0] + rest;
    })(A);
    return {
      title: 'Calls waiting for calls', w: 620, h: 270, steps,
      render({ S }, st) {
        st.frames.forEach((f, i) => {
          D().box(S, `c${i}`, 40 + 24 * i, 24 + 58 * i, 210, 42, `total(${f.a})`, f.cls);
          D().text(S, `s${i}`, 275 + 24 * i, 51 + 58 * i, f.say, { cls: 'v-title' });
        });
      },
    };
  });

  // ------------------------------------------------------------ M(n) = 2 × M(n − 1) + 1
  Walk.define('fig-hanoi-count', () => ({
    figure: true, title: 'Each tower is two of the one before, plus one move', w: 640, h: 250, maxw: 640,
    render({ S }) {
      const d = D(), C = 14, X = 90;
      let m = 0;
      for (let n = 1; n <= 5; n++) {
        const y = 24 + 42 * (n - 1);
        d.text(S, `l${n}`, X - 14, y + 18, `${n} disk${n > 1 ? 's' : ''}`, { cls: 'v-axis', anchor: 'end' });
        if (m) {
          d.box(S, `a${n}`, X, y, m * C - 2, 26, m, 'st-done');
          d.box(S, `b${n}`, X + (m + 1) * C, y, m * C - 2, 26, m, 'st-done');
        }
        S.put(`o${n}`, 'rect', { x: X + m * C, y, width: C - 2, height: 26, rx: 3, style: 'fill:var(--s-cur)' }, 'nodes');
        m = 2 * m + 1;
        d.text(S, `t${n}`, X + m * C + 10, y + 18, `${m}`, { cls: 'v-title' });
      }
      if (m !== 31) throw new Error('fig-hanoi-count');
    },
  }));
})();
