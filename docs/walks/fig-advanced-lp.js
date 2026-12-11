// Pictures and walkthroughs for Advanced Linear Programming.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ the tanker problem
  // A small whole-number problem, made up for this chapter: x large tankers and y small ones.
  // Maximize 8x + 5y (thousands of pounds) subject to 9x + 5y <= 45 (loading hours) and x + y <= 6 (crews).
  const P = [8, 5];
  const RULES = [
    { a: [9, 5], b: 45, name: 'loading hours', short: '9x + 5y ≤ 45' },
    { a: [1, 1], b: 6, name: 'crews', short: 'x + y ≤ 6' },
  ];
  const profit = (x, y) => P[0] * x + P[1] * y;
  const obeys = (x, y, box) => x >= box.lo[0] - 1e-9 && y >= box.lo[1] - 1e-9 && x <= box.hi[0] + 1e-9 && y <= box.hi[1] + 1e-9 &&
    RULES.every((r) => r.a[0] * x + r.a[1] * y <= r.b + 1e-9);
  const FULL = { lo: [0, 0], hi: [Infinity, Infinity] };

  // The best point of the linear program inside a box (bounds on x and y), by checking every corner:
  // with two amounts, a corner is where two of the lines cross.
  function lp2(box) {
    const lines = RULES.map((r) => ({ a: r.a, b: r.b }));
    for (const j of [0, 1]) {
      const e = j ? [0, 1] : [1, 0];
      lines.push({ a: e, b: box.lo[j] });
      if (box.hi[j] < Infinity) lines.push({ a: e, b: box.hi[j] });
    }
    let best = null;
    for (let i = 0; i < lines.length; i++) for (let k = i + 1; k < lines.length; k++) {
      const [p, q] = [lines[i], lines[k]], det = p.a[0] * q.a[1] - p.a[1] * q.a[0];
      if (Math.abs(det) < 1e-12) continue;
      const x = (p.b * q.a[1] - p.a[1] * q.b) / det, y = (p.a[0] * q.b - p.b * q.a[0]) / det;
      if (obeys(x, y, box) && (!best || profit(x, y) > best.v + 1e-9)) best = { x, y, v: profit(x, y) };
    }
    return best;
  }

  // Every whole-number plan that obeys both rules.
  const WHOLE = [];
  for (let x = 0; x <= 6; x++) for (let y = 0; y <= 7; y++) if (obeys(x, y, FULL)) WHOLE.push([x, y]);

  // Drawing: K pixels to a tanker; the origin at (OX, OY).
  const OX = 62, OY = 320, K = 40;
  const px = (x, y) => [OX + K * x, OY - K * y];
  const num = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2).replace(/0$/, ''));

  // Clip the polygon `poly` to the side of a line where a·p <= b.
  function clip(poly, a, b) {
    const out = [], f = (p) => b - (a[0] * p[0] + a[1] * p[1]);
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp >= -1e-12) out.push(p);
      if ((fp >= -1e-12) !== (fq >= -1e-12)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    });
    return out;
  }
  function regionOf(box) {
    let poly = [[0, 0], [6.6, 0], [6.6, 7.4], [0, 7.4]];
    for (const r of RULES) poly = clip(poly, r.a, r.b);
    poly = clip(poly, [-1, 0], -box.lo[0]); poly = clip(poly, [0, -1], -box.lo[1]);
    if (box.hi[0] < Infinity) poly = clip(poly, [1, 0], box.hi[0]);
    if (box.hi[1] < Infinity) poly = clip(poly, [0, 1], box.hi[1]);
    return poly;
  }
  const pathOf = (poly) => (poly.length ? 'M' + poly.map((p) => px(...p).join(',')).join(' L') + ' Z' : 'M0,0');

  // The axes, both rules, the region and the whole-number dots. o.dots: {"x,y": cls}; o.region: false to hide.
  function plot(S, o = {}) {
    const d = D();
    if (o.region !== false) S.put('region', 'path', { d: pathOf(regionOf(FULL)), cls: 'v-region blue', style: 'stroke:none;opacity:.55' }, 'bg');
    S.put('ax', 'line', { x1: OX, y1: OY, x2: OX + K * 6.6, y2: OY, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
    S.put('ay', 'line', { x1: OX, y1: OY, x2: OX, y2: OY - K * 7.4, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
    for (let t = 0; t <= 6; t++) d.text(S, `xt${t}`, OX + K * t, OY + 18, t, { cls: 'v-axis', anchor: 'middle' });
    for (let t = 1; t <= 7; t++) d.text(S, `yt${t}`, OX - 9, OY - K * t + 4, t, { cls: 'v-axis', anchor: 'end' });
    d.text(S, 'xl', OX + K * 6.6, OY + 36, 'x, large tankers →', { cls: 'v-axis', anchor: 'end' });
    d.text(S, 'yl', OX + 8, OY - K * 7.4 + 4, '↑ y, small tankers', { cls: 'v-axis' });
    // The two rules, met exactly.
    const seg = (key, p, q) => S.put(key, 'line', { x1: px(...p)[0], y1: px(...p)[1], x2: px(...q)[0], y2: px(...q)[1], style: 'stroke:var(--ink);stroke-width:1.5;opacity:.7' }, 'edges');
    seg('hours', [5, 0], [(45 - 5 * 7.4) / 9, 7.4]);
    seg('crews', [6, 0], [0, 6]);
    if (o.ruleLabels !== false) {
      d.label(S, 'hl', px(5.05, 0.5)[0], px(5.05, 0.5)[1], 'hours: 9x + 5y ≤ 45', 'v-axis', 'start');
      d.label(S, 'cl', px(1.3, 5.3)[0], px(1.3, 5.3)[1] - 6, 'crews: x + y ≤ 6', 'v-axis', 'start');
    }
    for (let x = 0; x <= 6; x++) for (let y = 0; y <= 7; y++) {
      const inside = obeys(x, y, FULL), cls = (o.dots && o.dots[`${x},${y}`]) || '';
      const [cx, cy] = px(x, y);
      const fill = cls === 'ans' ? 'var(--s-ans)' : cls === 'cur' ? 'var(--s-cur)' : cls === 'done' ? 'var(--s-done)' : cls === 'front' ? 'var(--s-front)' : inside ? 'var(--ink)' : 'none';
      S.put(`dot${x},${y}`, 'circle', { cx, cy, r: cls ? 6 : inside ? 3.5 : 2.5, style: `fill:${fill};stroke:${inside || cls ? 'none' : 'var(--s-idle)'};stroke-width:1.2` }, 'top');
    }
  }
  const star = (S, key, x, y, cls) => {
    const [cx, cy] = px(x, y);
    S.put(key, 'path', { d: `M${cx},${cy - 9} L${cx + 9},${cy} L${cx},${cy + 9} L${cx - 9},${cy} Z`, style: `fill:var(--s-${cls}-fill);stroke:var(--s-${cls});stroke-width:2.5` }, 'top');
  };

  // ------------------------------------------------------------ the opening reel: round, or check every plan

  Walk.define('reel-rounding', () => {
    const top = lp2(FULL), frames = [];
    frames.push({ msg: ['Whole numbers of tankers:', 'the dots in the blue region'], lp: false });
    frames.push({ msg: [`If fractions were allowed:`, `x = ${num(top.x)}, y = ${num(top.y)}, earning ${num(top.v)}`], lp: true });
    frames.push({ msg: ['Round to the nearest:', 'x = 4, y = 2 needs 46 hours.', 'It breaks the hours rule.'], lp: true, try: [4, 2], bad: true });
    frames.push({ msg: ['Round both down:', `x = 3, y = 2 earns ${profit(3, 2)}.`], lp: true, try: [3, 2] });
    // Then check every whole-number plan, one at a time, keeping the best.
    let best = null;
    const seen = [];
    for (const [x, y] of WHOLE) {
      seen.push(`${x},${y}`);
      if (!best || profit(x, y) > profit(...best)) best = [x, y];
      frames.push({ msg: ['Check every whole plan:', `x = ${x}, y = ${y} earns ${profit(x, y)}`, `best so far: ${profit(...best)}`], lp: true, scan: seen.slice(), cur: [x, y], best: best.slice() });
    }
    frames.push({ msg: ['The best whole plan:', `x = ${best[0]}, y = ${best[1]}, earning ${profit(...best)}.`, 'Nowhere near the rounded answers.'], lp: true, scan: seen.slice(), best: best.slice(), end: true });
    return {
      reel: true, title: 'Rounding the answer, or checking every plan', w: 660, h: 360, maxw: 660, frames, ms: 420, hold: 5000,
      render({ S }, f) {
        const d = D(), dots = {};
        (f.scan || []).forEach((k) => { dots[k] = 'done'; });
        if (f.try) dots[f.try.join(',')] = f.bad ? 'cur' : 'front';
        if (f.cur) dots[f.cur.join(',')] = 'cur';
        if (f.best) dots[f.best.join(',')] = 'ans';
        plot(S, { dots });
        if (f.lp) star(S, 'lpstar', top.x, top.y, 'front');
        if (f.try && f.bad) S.put('ring', 'circle', { cx: px(...f.try)[0], cy: px(...f.try)[1], r: 11, style: 'fill:none;stroke:var(--s-cur);stroke-width:2;stroke-dasharray:3 3' }, 'top');
        f.msg.forEach((m, i) => d.text(S, `m${i}`, 390, 70 + 26 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
        d.text(S, 'k1', 390, 230, '◆ the answer with fractions', { cls: 'v-axis' });
        d.text(S, 'k2', 390, 252, '● plans checked so far', { cls: 'v-axis v-txt-blue' });
        d.text(S, 'k3', 390, 274, '● best whole plan so far', { cls: 'v-axis v-txt-green' });
      },
    };
  });

  // ------------------------------------------------------------ duality: fences parallel to the profit line

  const TRIES = [
    { u: 1, v: 0, why: 'The hours rule alone. Its left side, 9x + 5y, is at least 8x + 5y for any plan with x ≥ 0, so profit is at most 45.' },
    { u: 0, v: 8, why: 'Eight copies of the crews rule: 8x + 8y ≤ 48. That covers 8x on the x side and 5y with room to spare, so profit is at most 48. Worse than 45.' },
    { u: 0.5, v: 1, why: 'Half the hours rule plus the crews rule: 5.5x + 3.5y ≤ 28.5. That doesn\'t cover 8x + 5y: the plan x = 5, y = 0 earns 40, more than 28.5. A multiplier pair proves a bound only if the combined rule has at least 8 x\'s and 5 y\'s.' },
    { u: 0.5, v: 3.5, why: 'Half the hours rule plus three and a half crews rules: 8x + 6y ≤ 43.5. Enough x\'s and y\'s, so profit is at most 43.5. Better than 45.' },
    { u: 0.75, v: 1.25, why: 'Three quarters of the hours rule plus one and a quarter crews rules: exactly 8x + 5y ≤ 41.25. The fence touches the region at the corner x = 3.75, y = 2.25, which earns exactly 41.25. No pair of multipliers can do better, because that plan really earns 41.25.' },
  ];
  const combo = (u, v) => ({ cx: 9 * u + v, cy: 5 * u + v, rhs: 45 * u + 6 * v });
  const valid = (u, v) => { const c = combo(u, v); return c.cx >= 8 - 1e-9 && c.cy >= 5 - 1e-9; };

  // The dual plane: u (pounds per loading hour) across, v (per crew) up.
  const DX = 410, DY = 320, KU = 180, KV = 30;
  const dpx = (u, v) => [DX + KU * u, DY - KV * v];

  Walk.define('dual-fences', () => {
    const steps = [{
      title: 'How much can a plan earn?',
      body: '<p>Fractions allowed, the best plan earns 41.25. But suppose you hadn\'t found it. Could you still prove that <i>no</i> plan earns more than some amount, without trying them all?</p><p>Yes: multiply each rule by a number that isn\'t negative, and add. Every plan that obeys both rules obeys the sum too. If the sum has at least 8 x\'s and at least 5 y\'s, its right side caps the profit. Call the two numbers u (for hours) and v (for crews).</p>',
      state: {},
    }];
    TRIES.forEach((t, k) => {
      const c = combo(t.u, t.v), ok = valid(t.u, t.v);
      steps.push({
        title: ok ? `u = ${num(t.u)}, v = ${num(t.v)}: profit is at most ${num(c.rhs)}` : `u = ${num(t.u)}, v = ${num(t.v)}: proves nothing`,
        body: `<p>${t.why}</p>`,
        state: { k, best: k === TRIES.length - 1 },
      });
    });
    steps.push({
      title: 'Two problems, one answer',
      body: '<p>Finding the best multipliers is itself a linear program, on the right: make 45u + 6v as small as possible, subject to 9u + v ≥ 8 and 5u + v ≥ 5, with u and v at least zero. It\'s called the <b>dual</b>. Its answer, 41.25, is the same as the best plan\'s. That\'s no coincidence: it always happens.</p>',
      state: { k: TRIES.length - 1, best: true, end: true },
    });
    return {
      title: 'Proving a bound with multipliers', w: 660, h: 360, steps,
      render({ S }, st) {
        const d = D();
        plot(S, { ruleLabels: false });
        const top = lp2(FULL);
        star(S, 'lpstar', top.x, top.y, st.best ? 'ans' : 'front');
        // The fence: the combined rule's line, when it covers the profit, drawn parallel to the profit line.
        const tried = st.k === undefined ? [] : TRIES.slice(0, st.k + 1);
        if (st.k !== undefined) {
          const t = TRIES[st.k], c = combo(t.u, t.v);
          if (valid(t.u, t.v)) {
            // 8x + 5y = rhs, from the x axis to the y axis (clipped to the drawing).
            const a = [Math.min(c.rhs / 8, 6.6), 0], b = [0, Math.min(c.rhs / 5, 7.4)];
            const p = c.rhs / 8 > 6.6 ? [6.6, (c.rhs - 8 * 6.6) / 5] : a, q = c.rhs / 5 > 7.4 ? [(c.rhs - 5 * 7.4) / 8, 7.4] : b;
            S.put('fence', 'line', { x1: px(...p)[0], y1: px(...p)[1], x2: px(...q)[0], y2: px(...q)[1], style: `stroke:var(--s-${st.best ? 'ans' : 'front'});stroke-width:3;stroke-dasharray:8 6` }, 'top');
            d.label(S, 'fl', 150, 58, `fence: 8x + 5y = ${num(c.rhs)}`, st.best ? 'v-txt-green' : 'v-txt-amber', 'start');
          } else {
            // The combined rule's own line, which cuts through the region.
            const p = [c.rhs / c.cx, 0], q = [0, c.rhs / c.cy];
            S.put('fence', 'line', { x1: px(...p)[0], y1: px(...p)[1], x2: px(...q)[0], y2: px(...q)[1], style: 'stroke:var(--s-cur);stroke-width:3;stroke-dasharray:3 5' }, 'top');
            d.label(S, 'fl', 150, 58, `5.5x + 3.5y = 28.5 cuts the region`, 'v-txt-red', 'start');
            const [cx, cy] = px(5, 0);
            S.put('ring', 'circle', { cx, cy, r: 11, style: 'fill:none;stroke:var(--s-cur);stroke-width:2;stroke-dasharray:3 3' }, 'top');
          }
        }
        // The dual plane, with its own region: every (u, v) whose combined rule covers the profit.
        let poly = [[0, 0], [1.25, 0], [1.25, 9.4], [0, 9.4]];
        poly = clip(poly, [-9, -1], -8); poly = clip(poly, [-5, -1], -5);
        S.put('dregion', 'path', { d: 'M' + poly.map((p) => dpx(...p).join(',')).join(' L') + ' Z', cls: 'v-region green', style: 'stroke:none;opacity:.45' }, 'bg');
        S.put('dax', 'line', { x1: DX, y1: DY, x2: DX + KU * 1.25, y2: DY, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
        S.put('day', 'line', { x1: DX, y1: DY, x2: DX, y2: DY - KV * 9.4, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
        [0, 0.5, 1].forEach((u) => d.text(S, `du${u}`, dpx(u, 0)[0], DY + 18, u, { cls: 'v-axis', anchor: 'middle' }));
        [2, 4, 6, 8].forEach((v) => d.text(S, `dv${v}`, DX - 8, dpx(0, v)[1] + 4, v, { cls: 'v-axis', anchor: 'end' }));
        d.text(S, 'dxl', DX + KU * 1.25, DY + 36, 'u, per hour →', { cls: 'v-axis', anchor: 'end' });
        d.text(S, 'dyl', DX + 8, DY - KV * 9.4 + 4, '↑ v, per crew', { cls: 'v-axis' });
        d.label(S, 'dreg', dpx(0.85, 6.5)[0], dpx(0.85, 6.5)[1], 'multipliers that', 'v-txt-green', 'middle');
        d.label(S, 'dreg2', dpx(0.85, 6.5)[0], dpx(0.85, 6.5)[1] + 16, 'prove a bound', 'v-txt-green', 'middle');
        tried.forEach((t, i) => {
          const [cx, cy] = dpx(t.u, t.v), last = i === tried.length - 1, ok = valid(t.u, t.v);
          const color = !ok ? 'cur' : last && st.best ? 'ans' : last ? 'front' : 'done';
          S.put(`dt${i}`, 'circle', { cx, cy, r: last ? 6.5 : 4.5, style: `fill:var(--s-${color});stroke:none;opacity:${ok ? 1 : 0.7}` }, 'top');
          d.label(S, `dtl${i}`, cx + 9, cy + 4, ok ? num(combo(t.u, t.v).rhs) : '✗', '', 'start');
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ branch and bound, run on the tanker problem

  function bbSteps() {
    const nodes = [], steps = [];
    let best = null;
    const say = (b) => {
      const parts = [];
      for (const [j, n] of [[0, 'x'], [1, 'y']]) {
        if (b.lo[j] > 0) parts.push(`${n} ≥ ${b.lo[j]}`);
        if (b.hi[j] < Infinity) parts.push(`${n} ≤ ${b.hi[j]}`);
      }
      return parts.length ? parts.join(', ') : 'no extra rules';
    };
    const snapshot = () => nodes.map((n) => ({ id: n.id, parent: n.parent, cls: n.cls, label: n.label, edge: n.edge }));
    function visit(box, parent, edge) {
      const node = { id: nodes.length, parent, edge, box, cls: 'st-cur', label: '' };
      nodes.push(node);
      const r = lp2(box);
      const where = parent === null ? 'the whole problem' : `the box with ${say(box)}`;
      if (!r) {
        node.label = 'none'; node.cls = 'st-bad';
        steps.push({ title: `${say(box)}: no plan at all`, body: `<p>Solve the linear program for ${where}. Nothing obeys every rule: with ${say(box)}, the loading hours run out. This box holds no plan. Cross it off.</p>`, state: { tree: snapshot(), box, best, cur: node.id } });
        return;
      }
      node.label = num(r.v);
      if (best && r.v <= best.v + 1e-9) {
        node.cls = 'st-bad';
        steps.push({ title: `${say(box)}: at most ${num(r.v)}, so skip it`, body: `<p>Solve the linear program for ${where}: the best it can do, even with fractions, is <b>${num(r.v)}</b>. The best whole plan so far already earns ${num(best.v)}. Nothing in this box can beat it, so there's no need to look inside. That's the <b>bound</b>.</p>`, state: { tree: snapshot(), box, lp: r, best, cur: node.id } });
        return;
      }
      const whole = [r.x, r.y].map((t) => Math.abs(t - Math.round(t)) < 1e-9);
      if (whole[0] && whole[1]) {
        best = { x: Math.round(r.x), y: Math.round(r.y), v: r.v };
        nodes.forEach((m) => { if (m.cls === 'st-ans') m.cls = 'st-done'; });   // the old best is superseded
        node.cls = 'st-ans';
        steps.push({ title: `${say(box)}: a whole plan, ${num(r.v)}`, body: `<p>Solve the linear program for ${where}. Its best point is x = ${num(r.x)}, y = ${num(r.y)}: whole numbers already. It earns <b>${num(r.v)}</b>, the best whole plan found so far. Nothing else in this box can beat it, since the linear program allowed fractions and still found nothing better.</p>`, state: { tree: snapshot(), box, lp: r, best, cur: node.id } });
        return;
      }
      const j = whole[0] ? 1 : 0, n = j ? 'y' : 'x', v = j ? r.y : r.x, f = Math.floor(v);
      node.cls = 'st-done';
      steps.push({
        title: `${parent === null ? 'Start' : say(box)}: ${n} = ${num(v)}, split`,
        body: `<p>Solve the linear program for ${where}: the best point is x = ${num(r.x)}, y = ${num(r.y)}, earning ${num(r.v)}. That's a bound: no whole plan in it earns more. But ${n} = ${num(v)} isn't a whole number.</p><p><b>Branch:</b> split into two boxes, one with ${n} ≤ ${f} and one with ${n} ≥ ${f + 1}. No whole plan lies strictly between ${f} and ${f + 1}, so the split loses none.</p>`,
        state: { tree: snapshot(), box, lp: r, best, cur: node.id, split: { j, f } },
      });
      const hi = box.hi.slice(); hi[j] = f;
      visit({ lo: box.lo.slice(), hi }, node.id, `${n} ≤ ${f}`);
      const lo = box.lo.slice(); lo[j] = f + 1;
      visit({ lo, hi: box.hi.slice() }, node.id, `${n} ≥ ${f + 1}`);
    }
    visit(FULL, null, '');
    steps.push({
      title: `Done: ${best.x} large and ${best.y} small, ${num(best.v)}`,
      body: `<p>Every box has been settled: split, crossed off, or capped by its bound. The best whole plan is <b>x = ${best.x}, y = ${best.y}, earning ${num(best.v)}</b>, and the tree is the proof that nothing beats it. It solved ${nodes.length} linear programs, and never looked at most of the ${WHOLE.length} whole plans one by one.</p>`,
      state: { tree: snapshot(), box: FULL, best, end: true },
    });
    return steps;
  }
  // Tree layout: leaves spread left to right in the order visited; parents centred over their children.
  function layout(tree) {
    const kids = {}, pos = {};
    tree.forEach((n) => { if (n.parent !== null) (kids[n.parent] = kids[n.parent] || []).push(n.id); });
    let leaf = 0;
    const place = (id, depth) => {
      const ch = kids[id] || [];
      if (!ch.length) pos[id] = { x: leaf++, depth };
      else { ch.forEach((c) => place(c, depth + 1)); pos[id] = { x: (pos[ch[0]].x + pos[ch[ch.length - 1]].x) / 2, depth }; }
    };
    if (tree.length) place(0, 0);
    return pos;
  }
  Walk.define('branch-and-bound', () => {
    const steps = bbSteps();
    // Lay out every step with the full tree's leaf count, so nodes keep their places as the tree grows.
    const finalPos = layout(steps[steps.length - 1].state.tree);
    const leaves = Math.max(...Object.values(finalPos).map((p) => p.x)) + 1;
    const TX0 = 400, TX1 = 640, TY0 = 50, TDY = 78;
    const tx = (p) => TX0 + (TX1 - TX0) * (leaves === 1 ? 0.5 : p.x / (leaves - 1));
    return {
      title: 'Branch and bound on the tanker problem', w: 660, h: 360, steps,
      render({ S }, st) {
        const d = D(), dots = {};
        if (st.best) dots[`${st.best.x},${st.best.y}`] = 'ans';
        plot(S, { dots, ruleLabels: false });
        // The current box: shade the part of the region inside it.
        if (!st.end) S.put('box', 'path', { d: pathOf(regionOf(st.box)), cls: 'v-region amber', style: 'stroke-width:2.5;opacity:.75' }, 'bg');
        else S.put('box', 'path', { d: 'M0,0', style: 'display:none' }, 'bg');
        // Lines for the box's extra rules.
        for (const j of [0, 1]) {
          for (const [k, val] of [['lo', st.box.lo[j]], ['hi', st.box.hi[j]]]) {
            if (st.end || (k === 'lo' && val === 0) || val === Infinity) continue;
            const [a, b] = j === 0 ? [px(val, 0), px(val, 7.4)] : [px(0, val), px(6.6, val)];
            S.put(`cut${j}${k}`, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: 'stroke:var(--s-front);stroke-width:2;stroke-dasharray:6 4' }, 'edges');
          }
        }
        if (st.lp) star(S, 'lpstar', st.lp.x, st.lp.y, 'cur');
        // The tree.
        const pos = finalPos;
        st.tree.forEach((n) => {
          if (n.parent === null) return;
          const a = pos[n.parent], b = pos[n.id];
          S.put(`te${n.id}`, 'line', { x1: tx(a), y1: TY0 + a.depth * TDY + 17, x2: tx(b), y2: TY0 + b.depth * TDY - 17, style: 'stroke:var(--s-idle);stroke-width:2' }, 'edges');
          const mx = (tx(a) + tx(b)) / 2, my = TY0 + (a.depth + b.depth) / 2 * TDY;
          d.label(S, `tel${n.id}`, mx + (b.x < a.x ? -6 : 6), my + 4, n.edge, 'v-axis', b.x < a.x ? 'end' : 'start');
        });
        st.tree.forEach((n) => {
          const p = pos[n.id], cls = n.id === st.cur ? (n.cls === 'st-done' ? 'st-cur' : n.cls) : n.cls;
          S.put(`tn${n.id}`, 'g', { cls: `v-node ${cls}`, pos: [tx(p), TY0 + p.depth * TDY] }, 'nodes');
          S.put(`tn${n.id}:c`, 'circle', { parent: `tn${n.id}`, r: 17, style: n.id === st.cur ? 'stroke-width:4' : null });
          S.put(`tn${n.id}:t`, 'text', { parent: `tn${n.id}`, cls: 'lbl', y: 4.5, 'text-anchor': 'middle', text: n.label, style: 'font-size:12px' });
        });
        return D().chips('Best whole plan so far:', st.best ? [{ t: `x = ${st.best.x}, y = ${st.best.y}: ${num(st.best.v)}`, cls: 'st-ans' }] : []);
      },
    };
  });

  // ------------------------------------------------------------ vertex cover by rounding

  const VC = {
    nodes: { a: { x: 70, y: 70 }, b: { x: 70, y: 230, noteBelow: true }, c: { x: 200, y: 150 }, d: { x: 340, y: 150 }, e: { x: 450, y: 60 }, f: { x: 450, y: 240, noteBelow: true }, g: { x: 590, y: 240 } },
    edges: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['d', 'f'], ['f', 'g']],
  };
  const IDS = Object.keys(VC.nodes);
  const half = (v) => (v === 0.5 ? '½' : String(v));
  // The relaxation's best values. Its best point can always be taken with every value 0, ½ or 1, so trying
  // all 3^7 such choices finds it exactly.
  function vcLP() {
    let best = null;
    const vals = [0, 0.5, 1], n = IDS.length;
    for (let code = 0; code < 3 ** n; code++) {
      const x = {}; let c = code;
      IDS.forEach((id) => { x[id] = vals[c % 3]; c = Math.floor(c / 3); });
      if (!VC.edges.every(([u, v]) => x[u] + x[v] >= 1)) continue;
      const tot = IDS.reduce((s, id) => s + x[id], 0);
      if (!best || tot < best.tot) best = { x, tot };
    }
    return best;
  }
  function vcBest() {
    let best = null;
    for (let m = 0; m < 1 << IDS.length; m++) {
      const set = IDS.filter((_, i) => m & (1 << i));
      if (VC.edges.every(([u, v]) => set.includes(u) || set.includes(v)) && (!best || set.length < best.length)) best = set;
    }
    return best;
  }
  Walk.define('lp-rounding', () => {
    const { x, tot } = vcLP(), rounded = IDS.filter((id) => x[id] >= 0.5), best = vcBest();
    const ek = ([u, v]) => `${u}-${v}`;
    const steps = [
      { title: 'Cover every edge with as few points as possible', body: '<p>Pick points so that every line touches at least one picked point: a <b>vertex cover</b>. For a big graph this is one of the hard problems of Part 6, and no fast exact method is known.</p><p>As a whole-number program: one amount per point, 1 for picked and 0 for not; for each line, its two ends add up to at least 1; make the total as small as possible.</p>', state: {} },
      { title: `Allow fractions: total ${num(tot)}`, body: `<p>Now let each amount be anything from 0 to 1. That's a linear program, and it's fast to solve. Its best answer is on the points: some are ½. The total is <b>${num(tot)}</b>.</p><p>No real cover can use fewer than ${num(tot)} points, because a real cover is one of the answers the linear program was allowed to pick.</p>`, state: { vals: true } },
      { title: 'Every line has an end worth at least ½', body: '<p>Each line\'s two ends add up to at least 1, so at least one end is ½ or more. That holds for every line, whatever the linear program\'s answer was.</p>', state: { vals: true, half: true } },
      { title: `Round: keep everything ½ or more. ${rounded.length} points`, body: `<p>Pick every point whose amount is ½ or more. By the last step, that touches every line: it's a cover, with <b>${rounded.length}</b> points.</p><p>Rounding at most doubles each amount (½ becomes 1), so the cover has at most 2 × ${num(tot)} = ${num(2 * tot)} points.</p>`, state: { vals: true, pick: rounded } },
      { title: `The best cover has ${best.length}`, body: `<p>Checking all ${2 ** IDS.length} sets of points finds the best cover: <b>${best.length}</b> points. The rounded cover's ${rounded.length} is between ${best.length} and ${num(2 * tot)}, as promised.</p><p>For a graph too big to check every set, the promise still holds: the rounded cover is never more than twice the best.</p>`, state: { vals: true, pick: rounded, best } },
    ];
    return {
      title: 'Vertex cover by rounding', w: 660, h: 300, steps,
      render({ S }, st) {
        const node = {}, edge = {}, note = {};
        IDS.forEach((id) => {
          if (st.vals) note[id] = half(x[id]);
          if (st.half) node[id] = x[id] >= 0.5 ? 'st-front' : '';
          if (st.pick) node[id] = st.pick.includes(id) ? 'st-done' : '';
        });
        if (st.half || st.pick) VC.edges.forEach((e) => { edge[ek(e)] = 'st-done'; });
        D().graph(S, { nodes: Object.fromEntries(IDS.map((id) => [id, { ...VC.nodes[id], label: id }])), edges: VC.edges.map(([u, v]) => ({ u, v })), r: 20 }, { node, edge, note });
        const chips = [];
        if (st.vals) chips.push(D().chips('Fractions:', [{ t: `total ${num(tot)}`, cls: 'st-front' }]));
        if (st.pick) chips.push(D().chips('Rounded cover:', [{ t: `${st.pick.length} points: ${st.pick.join(', ')}`, cls: 'st-done' }]));
        if (st.best) chips.push(D().chips('Best cover:', [{ t: `${st.best.length} points: ${st.best.join(', ')}`, cls: 'st-ans' }]));
        return chips.join('');
      },
    };
  });

  // The integrality gap, in its smallest case: a triangle.
  Walk.define('fig-triangle-gap', () => ({
    figure: true, title: 'A triangle: fractions need 1.5, a real cover needs 2', w: 560, h: 225, maxw: 560,
    render({ S }) {
      const d = D(), tri = (dx, vals, cls) => {
        const nodes = { a: { x: dx + 110, y: 40, label: 'a' }, b: { x: dx + 40, y: 150, label: 'b' }, c: { x: dx + 180, y: 150, label: 'c' } };
        d.graph(S, { nodes, edges: [{ u: 'a', v: 'b' }, { u: 'b', v: 'c' }, { u: 'a', v: 'c' }], r: 19 }, { node: cls, note: vals, notePos: 'below' }, `t${dx}`);
      };
      tri(0, { a: '½', b: '½', c: '½' }, { a: 'st-front', b: 'st-front', c: 'st-front' });
      tri(320, { a: '1', b: '1', c: '0' }, { a: 'st-done', b: 'st-done' });
      d.label(S, 'l1', 110, 216, 'fractions: ½ + ½ + ½ = 1.5', '', 'middle');
      d.label(S, 'l2', 430, 216, 'whole: at least 2', '', 'middle');
    },
  }));
})();
