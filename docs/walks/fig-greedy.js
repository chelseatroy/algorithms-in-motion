// Pictures and walkthroughs for Greedy Algorithms: Fano's splitting, interval scheduling, coins, Huffman.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ codes: Fano top down, Huffman bottom up

  const COUNTS = [['A', 16], ['B', 6], ['C', 6], ['D', 6], ['E', 5]];
  const TOTAL = COUNTS.reduce((s, [, c]) => s + c, 0);

  // Fano's method, recording each split: sorted by count, cut where the two sides' totals are closest.
  function fano(items, prefix, log) {
    if (items.length === 1) return { [items[0][0]]: prefix };
    const total = items.reduce((s, [, c]) => s + c, 0);
    let best = null, run = 0;
    for (let i = 1; i < items.length; i++) {
      run += items[i - 1][1];
      const diff = Math.abs(total - 2 * run);
      if (!best || diff < best.diff) best = { diff, i, left: run };
    }
    const L = items.slice(0, best.i), R = items.slice(best.i);
    log.push({ prefix, L: L.map((x) => x[0]), R: R.map((x) => x[0]), lt: best.left, rt: total - best.left });
    return { ...fano(L, prefix + '0', log), ...fano(R, prefix + '1', log) };
  }

  Walk.define('reel-fano', () => {
    const log = [], codes = fano(COUNTS, '', log), frames = [];
    const bits = COUNTS.reduce((s, [k, c]) => s + c * codes[k].length, 0);
    frames.push({ codes: {}, msg: [`A message of ${TOTAL} letters.`, 'The bars show how often each letter is used.'] });
    const known = {};
    log.forEach((s) => {
      [...s.L, ...s.R].forEach((k) => { known[k] = codes[k].slice(0, s.prefix.length + 1); });
      frames.push({ codes: { ...known }, split: s, msg: [`Split ${[...s.L, ...s.R].join('')} into ${s.L.join('')} (${s.lt}) and ${s.R.join('')} (${s.rt}):`, 'as near to equal as it goes.', `${s.L.join('')} gets a 0 next, ${s.R.join('')} a 1.`] });
    });
    frames.push({ codes, final: true, msg: [`Done: ${bits} binary digits for the message.`, `A 3-digit code for every letter would use ${TOTAL * 3}.`, 'Is there a code that uses fewer?'] });
    return {
      reel: true, title: 'Fano’s method: split in two, again and again', w: 720, h: 320, maxw: 720, frames, ms: 2200, hold: 6000,
      render({ S }, f) {
        const d = D(), X0 = 40, BW = 60, BY = 250;
        COUNTS.forEach(([k, c], i) => {
          const x = X0 + i * (BW + 14), h = c * 9, inL = f.split && f.split.L.includes(k), inR = f.split && f.split.R.includes(k);
          S.put(`bar${k}`, 'rect', { x, y: BY - h, width: BW, height: h, style: `fill:var(--s-${inL ? 'done' : inR ? 'front' : f.final ? 'ans' : 'idle'}-fill);stroke:var(--s-${inL ? 'done' : inR ? 'front' : f.final ? 'ans' : 'idle'});stroke-width:2` }, 'nodes');
          d.text(S, `bc${k}`, x + BW / 2, BY - h - 8, c, { cls: 'v-axis', anchor: 'middle' });
          d.text(S, `bl${k}`, x + BW / 2, BY + 20, k, { cls: 'v-title', anchor: 'middle' });
          d.text(S, `bk${k}`, x + BW / 2, BY + 42, f.codes[k] || '', { cls: 'v-title mono v-txt-blue', anchor: 'middle' });
        });
        f.msg.forEach((m, i) => d.text(S, `m${i}`, 420, 70 + 26 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // Huffman's method, step by step: take the two smallest, join them, put the join back.
  function huffman(counts) {
    let forest = counts.map(([k, c]) => ({ id: k, c, kids: null }));
    const steps = [], merges = [];
    let nid = 0;
    const snap = (extra) => ({ forest: forest.map((t) => t), merges: merges.slice(), ...extra });
    steps.push({ title: 'Five letters, five one-letter trees', body: `<p>Start with each letter on its own, with its count. Huffman's rule: take the two with the smallest counts, and join them under a new box whose count is their sum. The join stands for “one of these two”. Repeat until there is one tree.</p>`, state: snap({}) });
    while (forest.length > 1) {
      const sorted = forest.slice().sort((a, b) => a.c - b.c || (a.id < b.id ? -1 : 1));
      const [a, b] = sorted;
      const t = { id: `n${nid++}`, c: a.c + b.c, kids: [a, b] };
      forest = forest.filter((x) => x !== a && x !== b).concat([t]);
      merges.push(t.c);
      steps.push({
        title: `Join ${label(a)} (${a.c}) and ${label(b)} (${b.c})`,
        body: `<p>The two smallest counts are ${a.c} and ${b.c}. Join them: the new box counts ${t.c}.</p>` + (forest.length === 1 ? '' : `<p>Left: ${forest.map((x) => x.c).sort((p, q) => p - q).join(', ')}.</p>`),
        state: snap({ cur: t.id }),
      });
    }
    const root = forest[0], codes = {};
    (function walk(t, p) { if (!t.kids) { codes[t.id] = p || '0'; return; } walk(t.kids[0], p + '0'); walk(t.kids[1], p + '1'); })(root, '');
    const bits = counts.reduce((s, [k, c]) => s + c * codes[k].length, 0);
    steps.push({
      title: `Done: ${bits} binary digits`,
      body: `<p>Read each letter's code down from the top: 0 for a left branch, 1 for a right one. ${counts.map(([k]) => `${k} = ${codes[k]}`).join(', ')}.</p><p>The message takes ${counts.map(([k, c]) => `${c} × ${codes[k].length}`).join(' + ')} = <b>${bits}</b> digits, fewer than Fano's 89. Add up the joined boxes' counts, ${merges.join(' + ')}, and you get ${merges.reduce((s, x) => s + x, 0)} too: each join adds one digit to every letter under it.</p>`,
      state: snap({ final: true, codes }),
    });
    return steps;
  }
  const label = (t) => (t.kids ? leaves(t).join('') : t.id);
  const leaves = (t) => (t.kids ? [...leaves(t.kids[0]), ...leaves(t.kids[1])] : [t.id]);

  Walk.define('huffman', () => {
    const steps = huffman(COUNTS);
    return {
      title: 'Huffman’s method: join the two smallest', w: 640, h: 340, steps,
      render({ S }, st) {
        const d = D();
        // lay out each tree in the forest side by side; leaves at the bottom row
        let x = 30;
        const place = (t, depth, pos) => {
          if (!t.kids) { pos[t.id] = [x + 26, 300]; x += 64; return pos[t.id]; }
          const a = place(t.kids[0], depth + 1, pos), b = place(t.kids[1], depth + 1, pos);
          pos[t.id] = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 64];
          return pos[t.id];
        };
        const pos = {};
        const order = st.forest.slice().sort((a, b) => leaves(a)[0].localeCompare(leaves(b)[0]));
        order.forEach((t) => place(t, 0, pos));
        const all = [];
        const collect = (t) => { all.push(t); if (t.kids) t.kids.forEach(collect); };
        order.forEach(collect);
        all.forEach((t) => {
          if (!t.kids) return;
          t.kids.forEach((k, i) => {
            S.put(`e${t.id}${k.id}`, 'line', { x1: pos[t.id][0], y1: pos[t.id][1] + 16, x2: pos[k.id][0], y2: pos[k.id][1] - 16, style: `stroke:var(--s-${t.id === st.cur ? 'cur' : 'idle'});stroke-width:${t.id === st.cur ? 3 : 2}` }, 'edges');
            if (st.final) d.text(S, `b${t.id}${k.id}`, (pos[t.id][0] + pos[k.id][0]) / 2 + (i ? 8 : -8), (pos[t.id][1] + pos[k.id][1]) / 2, i ? '1' : '0', { cls: 'v-title v-txt-blue', anchor: i ? 'start' : 'end' });
          });
        });
        all.forEach((t) => {
          const cls = t.id === st.cur ? 'st-cur' : st.final ? (t.kids ? 'st-done' : 'st-ans') : '';
          d.box(S, `h${t.id}`, pos[t.id][0] - 24, pos[t.id][1] - 16, 48, 32, t.kids ? String(t.c) : `${t.id} ${t.c}`, cls);
          if (st.final && !t.kids) d.text(S, `code${t.id}`, pos[t.id][0], pos[t.id][1] + 34, st.codes[t.id], { cls: 'v-title mono v-txt-green', anchor: 'middle' });
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ interval scheduling: earliest finish first

  const TALKS = [['P', 1, 4], ['Q', 3, 5], ['R', 0, 6], ['S', 5, 7], ['T', 3, 9], ['U', 5, 9], ['V', 6, 10], ['W', 8, 11], ['X', 8, 12], ['Y', 2, 14], ['Z', 12, 16]]
    .map(([id, s, f]) => ({ id, s, f }));

  function scheduleSteps() {
    const order = TALKS.slice().sort((a, b) => a.f - b.f || a.s - b.s), taken = [], skipped = [];
    const steps = [{ title: 'Eleven requests, one room', body: '<p>Each bar is a request to use the room from its start to its finish. Two requests clash if they overlap. The goal: as many requests as possible, none clashing.</p><p>The rule: go through the requests in order of finishing time, earliest first, and take each one that doesn\'t clash with what you\'ve already taken.</p>', state: { taken: [], skipped: [] } }];
    let free = -Infinity;
    order.forEach((t) => {
      if (t.s >= free) {
        taken.push(t.id); free = t.f;
        steps.push({ title: `${t.id} (${t.s}–${t.f}): take it`, body: `<p>Of the requests left, ${t.id} finishes first, at ${t.f}, and it starts at ${t.s}, after the room is free. Take it. The room is now busy until ${t.f}.</p>`, state: { taken: taken.slice(), skipped: skipped.slice(), cur: t.id, free } });
      } else {
        skipped.push(t.id);
        steps.push({ title: `${t.id} (${t.s}–${t.f}): skip it`, body: `<p>${t.id} starts at ${t.s}, before ${free}, when the last request taken finishes. It clashes, so skip it.</p>`, state: { taken: taken.slice(), skipped: skipped.slice(), cur: t.id, bad: true, free } });
      }
    });
    steps.push({ title: `${taken.length} requests: ${taken.join(', ')}`, body: `<p>Earliest finish first took ${taken.length} requests. The next sections prove no choice can fit more.</p>`, state: { taken, skipped, final: true } });
    return steps;
  }

  function drawTalks(S, st, o = {}) {
    const d = D(), X0 = 50, U = 34, Y0 = 40, DY = 24;
    for (let t = 0; t <= 16; t += 2) {
      S.put(`tk${t}`, 'line', { x1: X0 + t * U, y1: Y0 - 12, x2: X0 + t * U, y2: Y0 + TALKS.length * DY, style: 'stroke:var(--s-idle);stroke-width:1;opacity:.5' }, 'bg');
      d.text(S, `tl${t}`, X0 + t * U, Y0 + TALKS.length * DY + 16, t, { cls: 'v-axis', anchor: 'middle' });
    }
    TALKS.forEach((t, i) => {
      const cls = st.cur === t.id ? (st.bad ? 'st-cur' : 'st-front') : st.taken.includes(t.id) ? (st.final ? 'st-ans' : 'st-done') : st.skipped.includes(t.id) ? 'st-skip' : '';
      S.put(`iv${t.id}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + t.s * U, Y0 + i * DY], fadeIn: false }, 'nodes');
      S.put(`iv${t.id}:r`, 'rect', { parent: `iv${t.id}`, width: (t.f - t.s) * U, height: DY - 6, rx: 4, style: st.skipped.includes(t.id) && st.cur !== t.id ? 'opacity:.35' : '' });
      S.put(`iv${t.id}:t`, 'text', { parent: `iv${t.id}`, x: 8, y: DY / 2 + 2, text: t.id, cls: 'mono' });
    });
    if (st.free !== undefined && !st.final && isFinite(st.free)) {
      S.put('free', 'line', { x1: X0 + st.free * U, y1: Y0 - 16, x2: X0 + st.free * U, y2: Y0 + TALKS.length * DY, style: 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:6 4' }, 'edges');
      d.text(S, 'freel', X0 + st.free * U + 4, Y0 - 18, `room free from ${st.free}`, { cls: 'v-axis v-txt-red' });
    }
  }

  Walk.define('interval-scheduling', () => ({
    title: 'Earliest finish first', w: 640, h: 340, steps: scheduleSteps(),
    render({ S }, st) { drawTalks(S, st); return ''; },
  }));

  // The exchange: any best schedule can be changed, one request at a time, into the greedy one.
  Walk.define('fig-exchange', () => ({
    figure: true, title: 'Swap in the earliest finisher: still no clash', w: 700, h: 230, maxw: 700,
    render({ S }) {
      const d = D(), X0 = 140, U = 34;
      const row = (key, y, label, items, hi) => {
        d.text(S, `${key}l`, X0 - 12, y + 16, label, { cls: 'v-cap', anchor: 'end' });
        items.forEach(([id, s, f], i) => {
          S.put(`${key}${i}`, 'g', { cls: `v-cell ${i === hi ? 'st-cur' : 'st-done'}`, pos: [X0 + s * U, y] }, 'nodes');
          S.put(`${key}${i}:r`, 'rect', { parent: `${key}${i}`, width: (f - s) * U - 2, height: 24, rx: 4 });
          S.put(`${key}${i}:t`, 'text', { parent: `${key}${i}`, x: 8, y: 17, text: id, cls: 'mono' });
        });
      };
      row('o', 30, 'some best plan', [['Q', 3, 5], ['S', 5, 7], ['W', 8, 11], ['Z', 12, 16]], 0);
      row('g', 110, 'swap Q for P', [['P', 1, 4], ['S', 5, 7], ['W', 8, 11], ['Z', 12, 16]], 0);
      S.put('ln', 'line', { x1: X0 + 4 * U, y1: 20, x2: X0 + 4 * U, y2: 150, style: 'stroke:var(--s-cur);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
      d.text(S, 'c1', X0, 185, 'P finishes first of all the requests, at 4, no later than Q at 5. So everything after Q', { cls: 'v-cap' });
      d.text(S, 'c2', X0, 207, 'in the plan still starts after P ends. Same number of requests, and no clash.', { cls: 'v-cap' });
    },
  }));

  // ------------------------------------------------------------ where greedy fails: coins

  Walk.define('fig-coins', () => ({
    figure: true, title: 'Making 6 from coins worth 1, 3 and 4', w: 640, h: 200, maxw: 640,
    render({ S }) {
      const d = D();
      const coins = (key, x, y, vals, cls) => vals.forEach((v, i) => {
        S.put(`${key}${i}`, 'g', { cls: `v-node ${cls}`, pos: [x + i * 56, y] }, 'nodes');
        S.put(`${key}${i}:c`, 'circle', { parent: `${key}${i}`, r: 22 });
        S.put(`${key}${i}:t`, 'text', { parent: `${key}${i}`, cls: 'lbl', y: 6, 'text-anchor': 'middle', text: v });
      });
      d.text(S, 'g', 30, 56, 'Biggest coin first:', { cls: 'v-title' });
      coins('g', 250, 50, [4, 1, 1], 'st-cur');
      d.text(S, 'g2', 420, 56, '3 coins', { cls: 'v-cap' });
      d.text(S, 'b', 30, 136, 'Best:', { cls: 'v-title' });
      coins('b', 250, 130, [3, 3], 'st-ans');
      d.text(S, 'b2', 420, 136, '2 coins', { cls: 'v-cap' });
    },
  }));
})();
