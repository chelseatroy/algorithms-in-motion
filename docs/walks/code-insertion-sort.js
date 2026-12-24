// Insertion sort's code, one line at a time, from a recording of the real run (tools/trace.py). The line to
// watch is the assert, which checks the loop invariant at the start of every pass.
(function () {
  const LOOP = 3, ASSERT = 5, KEY = 6, WHILE = 8, SHIFT = 9, DROP = 11, RETURN = 12;
  const W = 62, X0 = 56, Y = 92;
  const list = (xs) => `[${xs.join(', ')}]`;

  function steps(T) {
    const out = [];
    let shifts = 0;
    T.events.forEach((e, n) => {
      const v = e.after, { a, j, i, key } = v;
      const add = (title, body, state) => out.push({ line: e.line, title, body, state: { a, j, i, key, ...state } });
      if (e.line === LOOP && T.events[n + 1].line !== RETURN) {
        shifts = 0;
        add(`Pass ${j} begins: j is ${j}`, `<p>This pass will put <code>a[${j}]</code>, which is ${a[j]}, where it belongs among the numbers to its left.</p>`, { sorted: j, key: undefined, i: undefined });
      } else if (e.line === ASSERT) {
        const why = j === 1
          ? 'One number is always in order, so the invariant <b>starts true</b>.'
          : `The last pass <b>kept it true</b>, and the part in order is now ${j} numbers long.`;
        add(j === 1 ? 'Is the first number in order?' : `Are the first ${j} numbers in order?`,
          `<p>Everything left of j should match its own sorted copy:</p><div class="calc">a[:${j}]         → ${list(a.slice(0, j))}<br>sorted(a[:${j}]) → ${list([...a.slice(0, j)].sort((x, y) => x - y))}</div><p>They match. ${why}</p>`,
          { sorted: j, key: undefined, i: undefined, check: true });
      } else if (e.line === KEY) {
        add(`Save ${key} in key`, `<p>The numbers to its left may need its spot, so we keep a copy of ${key}.</p>`, { sorted: j, i: undefined });
      } else if (e.line === WHILE && shifts === 0) {
        const go = a[i] > key;
        add(go ? `${a[i]} > ${key}, so ${a[i]} has to move` : `${a[i]} isn't bigger than ${key}, so stop`,
          go ? `<p>${a[i]} is bigger than ${key}, so it belongs to the right of ${key}.</p>` : `<p>The numbers left of j are in order, so everything before ${a[i]} is no bigger than ${a[i]}. We don't have to look at any of it.</p>`,
          { sorted: j, cmp: i });
      } else if (e.line === SHIFT) {
        shifts++;
        const last = T.events.slice(n + 1).find((x) => x.line === SHIFT || x.line === DROP).line === DROP;
        if (shifts === 1) {
          add(`Copy ${a[i]} one place right`, `<p>The list holds ${a[i]} twice for a moment, and ${key} is safe in <code>key</code>. The invariant can break in the middle of a pass. It only has to be true when the next pass starts.</p>`, { moved: i + 1 });
        } else if (last) {
          add('The same lines run again for each bigger number', `<p>Every number left of j was bigger than ${key}, so each one has moved one place right.</p>`, { moved: i + 1 });
        }
      } else if (e.line === DROP) {
        add(shifts ? `Put ${key} in the gap` : `${key} stays where it was`, `<p>Now the first ${j + 1} numbers are in order: ${list(a.slice(0, j + 1))}. ${j + 1 < a.length ? "That's what the next pass needs to be true when it starts." : "That's every number in the list."}</p>`, { sorted: j + 1, dropped: i + 1, i: undefined });
      } else if (e.line === RETURN) {
        add('The whole list is in order', `<p>There's no pass ${j + 1}, so the <code>assert</code> never checks the finished list. It doesn't have to: the last pass left the first ${a.length} numbers in order, and ${a.length} is all of them. That's how the invariant <b>gives the answer</b>.</p>`, { sorted: a.length, done: true, key: undefined, i: undefined, j: undefined });
      }
    });
    return out;
  }

  function render({ S, draw }, st) {
    const cx = (k) => X0 + k * W + (W - 8) / 2;
    if (st.sorted) S.put('region', 'rect', { x: X0 - 7, y: Y - 6, width: st.sorted * W + 6, height: 57, rx: 12, cls: `v-region ${st.done ? 'green' : 'blue'}` }, 'bg');
    draw.row(S, st.a.map((v, k) => ({
      id: k, v, cls: st.done ? 'st-ans' : k === st.dropped ? 'st-cur' : k === st.cmp || k === st.moved ? 'st-front' : k < (st.sorted || 0) ? 'st-done' : '',
    })), { x: X0, y: Y, w: W - 8, h: 46, gap: 8, prefix: 'c', index: false });
    st.a.forEach((_, k) => draw.text(S, `ix${k}`, cx(k), Y + 66, k, { cls: 'v-axis mono', anchor: 'middle' }));
    if (st.key !== undefined) {
      draw.text(S, 'kl', X0, 41, 'key', { cls: 'v-title mono' });
      draw.box(S, 'kb', X0 + 38, 16, 46, 38, st.key, 'st-cur');
    }
    if (st.j !== undefined) draw.ptr(S, 'j', cx(st.j), Y + 74, 'j', { below: true });
    if (st.i !== undefined && st.i >= 0) draw.ptr(S, 'i', cx(st.i), Y - 12, 'i', { cls: 'alt' });
    if (st.check || st.done) draw.text(S, 'ok', 300, 41, st.done ? '✓ all in order' : st.sorted === 1 ? '✓ first number in order' : `✓ first ${st.sorted} in order`, { cls: `v-title ${st.done ? 'v-txt-green' : 'v-txt-blue'}`, anchor: 'end' });
    return '';
  }

  Walk.define('code-insertion-sort', () => {
    const T = Walk.trace('insertion-sort');
    return { title: 'Insertion sort, line by line', code: T.source, first: T.first, keyLine: ASSERT, w: 350, h: 196, steps: steps(T), render, speed: 3200 };
  });
})();
