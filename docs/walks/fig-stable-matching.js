// Pictures and walkthroughs for Stable Matching. Hospitals are capital letters, students are digits.
(function () {
  const D = () => Walk.draw;
  const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Pairs (h, s) who both prefer each other to the partners they have. match: {h: s}.
  function blocking(hp, sp, match) {
    const inv = {};
    Object.entries(match).forEach(([h, s]) => { inv[s] = h; });
    const out = [];
    for (const h of Object.keys(hp)) for (const s of hp[h]) {
      if (hp[h].indexOf(s) < hp[h].indexOf(match[h]) && sp[s].indexOf(h) < sp[s].indexOf(inv[s])) out.push([h, s]);
    }
    return out;
  }

  // A column of people, each with a preference list beside it. marks: {letter: 'struck'|'held'|'final'}.
  function person(S, key, x, y, label, cls, prefs, listX, marks = {}) {
    S.put(key, 'g', { cls: `v-node ${cls}`, pos: [x, y] }, 'nodes');
    S.put(`${key}:c`, 'circle', { parent: key, r: 17 });
    S.put(`${key}:t`, 'text', { parent: key, cls: 'lbl', y: 5, 'text-anchor': 'middle', text: label });
    prefs.forEach((p, i) => {
      const m = marks[p];
      const fill = m === 'held' ? 'var(--s-done)' : m === 'final' ? 'var(--s-ans)' : m === 'cur' ? 'var(--s-cur)' : m === 'struck' ? 'var(--s-idle)' : 'var(--ink)';
      S.put(`${key}:p${i}`, 'text', {
        x: listX + 22 * i, y: y + 5, 'text-anchor': 'middle', text: p, cls: 'v-axis',
        style: `font:600 14px var(--mono);fill:${fill};${m === 'struck' ? 'text-decoration:line-through;opacity:.6' : ''}`,
      }, 'labels');
    });
  }
  const link = (S, key, a, b, style) => S.put(key, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style }, 'edges');

  // ------------------------------------------------------------ the opener: offers with no time to think

  Walk.define('reel-scramble', () => {
    const N = 6, H = 'ABCDEF'.split(''), St = '123456'.split('');
    const rnd = mulberry(11);
    const hp = {}, sp = {};
    H.forEach((h) => { hp[h] = shuffle(St, rnd); });
    St.forEach((s) => { sp[s] = shuffle(H, rnd); });
    const next = Object.fromEntries(H.map((h) => [h, 0])), match = {}, taken = {}, frames = [];
    frames.push({ match: {}, msg: ['Six hospitals, six students.', 'Each ranks the other side.'] });
    while (Object.keys(match).length < N) {
      const open = H.filter((h) => !match[h]);
      const h = open[Math.floor(rnd() * open.length)], s = hp[h][next[h]++];
      if (!taken[s]) {
        match[h] = s; taken[s] = h;
        frames.push({ match: { ...match }, offer: [h, s], yes: true, msg: [`${h} offers a place to student ${s}.`, `${s} has no offer, and must answer now:`, `yes. (${s} ranks ${h} number ${sp[s].indexOf(h) + 1}.)`] });
      } else {
        frames.push({ match: { ...match }, offer: [h, s], yes: false, msg: [`${h} offers a place to student ${s}.`, `${s} has already said yes to ${taken[s]},`, 'so says no.'] });
      }
    }
    const bad = blocking(hp, sp, match);
    frames.push({ match: { ...match }, bad, end: true, msg: ['Every place is filled. But:', ...bad.flatMap(([h, s]) => [`${h} got ${match[h]}, and likes ${s} better.`, `${s} got ${taken[s]}, and likes ${h} better.`])] });
    const HX = 110, SX = 330, Y0 = 48, DY = 52, py = (i) => Y0 + DY * i;
    const hpos = (h) => [HX, py(H.indexOf(h))], spos = (s) => [SX, py(St.indexOf(s))];
    return {
      reel: true, title: 'Offers with no time to think', w: 660, h: 360, maxw: 660, frames, ms: 900, hold: 6000,
      render({ S }, f) {
        const d = D();
        d.text(S, 'hh', HX, 18, 'Hospitals', { cls: 'v-axis', anchor: 'middle' });
        d.text(S, 'sh', SX, 18, 'Students', { cls: 'v-axis', anchor: 'middle' });
        const inv = {};
        Object.entries(f.match).forEach(([h, s]) => { inv[s] = h; });
        H.forEach((h) => {
          const cls = f.offer && f.offer[0] === h ? 'st-cur' : f.match[h] ? 'st-done' : '';
          person(S, `h${h}`, ...hpos(h), h, cls, [], 0);
        });
        St.forEach((s) => {
          const cls = f.offer && f.offer[1] === s ? 'st-cur' : inv[s] ? 'st-done' : '';
          person(S, `s${s}`, ...spos(s), s, cls, [], 0);
        });
        Object.entries(f.match).forEach(([h, s]) => link(S, `m${h}`, [HX + 17, hpos(h)[1]], [SX - 17, spos(s)[1]], 'stroke:var(--s-done);stroke-width:3'));
        if (f.offer && !f.yes) {
          const [h, s] = f.offer;
          link(S, 'offer', [HX + 17, hpos(h)[1]], [SX - 17, spos(s)[1]], 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:4 4');
        }
        (f.bad || []).forEach(([h, s], i) => link(S, `bad${i}`, [HX + 17, hpos(h)[1]], [SX - 17, spos(s)[1]], 'stroke:var(--s-cur);stroke-width:3;stroke-dasharray:8 5'));
        f.msg.forEach((m, i) => d.text(S, `msg${i}`, 395, 60 + 24 * i, m, { cls: i ? 'v-cap' : 'v-title' }));
        d.text(S, 'k1', 395, 280, '— agreed', { cls: 'v-axis v-txt-blue' });
        d.text(S, 'k2', 395, 302, '- - - not matched, but both would switch', { cls: 'v-axis v-txt-red' });
      },
    };
  });

  // ------------------------------------------------------------ Gale–Shapley, proposal by proposal

  // Four hospitals and four students. This market has three stable matchings, so who proposes matters.
  const HP = { A: ['2', '1', '3', '4'], B: ['2', '3', '1', '4'], C: ['3', '1', '4', '2'], D: ['3', '1', '2', '4'] };
  const SP = { 1: ['D', 'A', 'B', 'C'], 2: ['D', 'C', 'A', 'B'], 3: ['A', 'D', 'B', 'C'], 4: ['A', 'D', 'B', 'C'] };

  // Run the algorithm: the free proposer earliest in the alphabet (or lowest number) proposes next.
  function galeShapley(P, R, pName, rName) {
    const ps = Object.keys(P).sort(), next = Object.fromEntries(ps.map((p) => [p, 0])), held = {}, steps = [];
    const struck = Object.fromEntries(ps.map((p) => [p, []]));
    const snap = (extra) => ({ held: { ...held }, struck: Object.fromEntries(ps.map((p) => [p, struck[p].slice()])), next: { ...next }, ...extra });
    steps.push({
      title: `${pName.cap} propose`,
      body: `<p>Each side has ranked the other: the lists beside each circle, best first. Any ${pName.one} with no offer held proposes to the best ${rName.one} it hasn't asked yet. A ${rName.one} holds on to the best offer it has had so far and turns down the rest. Holding isn't saying yes: it can still trade up.</p>`,
      state: snap({}),
    });
    let count = 0;
    for (;;) {
      const p = ps.find((x) => !Object.values(held).includes(x));
      if (!p) break;
      const r = P[p][next[p]++], cur = held[r], rank = (x) => R[r].indexOf(x);
      count++;
      if (cur === undefined) {
        held[r] = p;
        steps.push({ title: `${p} proposes to ${r}: held`, body: `<p>${p}'s best choice not yet asked is ${r}. ${r} holds no offer, so it holds ${p}'s.</p>`, state: snap({ prop: [p, r], ok: true }) });
      } else if (rank(p) < rank(cur)) {
        held[r] = p; struck[cur].push(r);
        steps.push({ title: `${p} proposes to ${r}: ${r} trades up`, body: `<p>${r} is holding ${cur}'s offer, but ranks ${p} (number ${rank(p) + 1}) above ${cur} (number ${rank(cur) + 1}). So ${r} trades up and lets ${cur} go. ${cur} crosses ${r} off and is free again.</p>`, state: snap({ prop: [p, r], ok: true, dumped: cur }) });
      } else {
        struck[p].push(r);
        steps.push({ title: `${p} proposes to ${r}: turned down`, body: `<p>${r} is holding ${cur}'s offer and ranks ${cur} (number ${rank(cur) + 1}) above ${p} (number ${rank(p) + 1}). So ${r} turns ${p} down. ${p} crosses ${r} off and will try its next choice.</p>`, state: snap({ prop: [p, r], ok: false }) });
      }
    }
    const match = {};
    Object.entries(held).forEach(([r, p]) => { match[p] = r; });
    const pr = ps.map((p) => P[p].indexOf(match[p]) + 1), rr = Object.keys(R).sort().map((r) => R[r].indexOf(held[r]) + 1);
    steps.push({
      title: `Done after ${count} proposals`,
      body: `<p>Every ${pName.one} has an offer held, so the held offers become final. There's no ${pName.one} and ${rName.one} left who would both drop their matches for each other: that's what <b>stable</b> means, and the next section proves it always comes out that way.</p><p>Look at the ranks each side got. ${pName.cap} got choices ${pr.join(', ')}; ${rName.many} got choices ${rr.join(', ')}. Now switch who proposes, above, and compare.</p>`,
      state: snap({ final: true }),
    });
    return steps;
  }

  const SIDES = {
    hospitals: { P: HP, R: SP, pName: { cap: 'Hospitals', one: 'hospital', many: 'hospitals' }, rName: { cap: 'Students', one: 'student', many: 'students' }, label: 'Hospitals propose' },
    students: { P: SP, R: HP, pName: { cap: 'Students', one: 'student', many: 'students' }, rName: { cap: 'Hospitals', one: 'hospital', many: 'hospitals' }, label: 'Students propose' },
  };

  Walk.define('gale-shapley', () => ({
    mount(host, mount) {
      const build = (side) => {
        const { P, R, pName, rName } = SIDES[side];
        const ps = Object.keys(P).sort(), rs = Object.keys(R).sort();
        const PX = 170, RX = 430, Y0 = 70, DY = 62, py = (i) => Y0 + DY * i;
        const w = mount(host, {
          title: 'Gale–Shapley', w: 660, h: 320, steps: galeShapley(P, R, pName, rName),
          render({ S }, st) {
            const d = D();
            d.text(S, 'ph', PX, 26, `${pName.cap} (propose)`, { cls: 'v-axis', anchor: 'middle' });
            d.text(S, 'rh', RX, 26, rName.cap, { cls: 'v-axis', anchor: 'middle' });
            const holder = st.held;
            ps.forEach((p, i) => {
              const marks = {};
              st.struck[p].forEach((r) => { marks[r] = 'struck'; });
              const mine = Object.keys(holder).find((r) => holder[r] === p);
              if (mine) marks[mine] = st.final ? 'final' : 'held';
              if (st.prop && st.prop[0] === p) marks[st.prop[1]] = st.ok ? 'held' : 'cur';
              const cls = st.final ? 'st-ans' : st.prop && st.prop[0] === p ? 'st-cur' : st.dumped === p ? 'st-front' : mine ? 'st-done' : '';
              person(S, `p${p}`, PX, py(i), p, cls, P[p], 30, marks);
            });
            rs.forEach((r, i) => {
              const marks = {};
              if (holder[r]) marks[holder[r]] = st.final ? 'final' : 'held';
              if (st.prop && st.prop[1] === r && !st.ok) marks[st.prop[0]] = 'cur';
              if (st.dumped && st.prop && st.prop[1] === r) marks[st.dumped] = 'struck';
              const cls = st.final ? 'st-ans' : st.prop && st.prop[1] === r ? 'st-cur' : holder[r] ? 'st-done' : '';
              person(S, `r${r}`, RX, py(i), r, cls, R[r], 495, marks);
            });
            const at = (p, r) => [[PX + 17, py(ps.indexOf(p))], [RX - 17, py(rs.indexOf(r))]];
            Object.entries(holder).forEach(([r, p]) => link(S, `h${r}`, ...at(p, r), `stroke:var(--s-${st.final ? 'ans' : 'done'});stroke-width:3`));
            if (st.prop && !st.ok) link(S, 'prop', ...at(...st.prop), 'stroke:var(--s-cur);stroke-width:2.5;stroke-dasharray:4 4');
            return '';
          },
          controls: `<select aria-label="Who proposes">${Object.entries(SIDES).map(([k, v]) => `<option value="${k}" ${k === side ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('hospitals');
    },
  }));

  // ------------------------------------------------------------ at most n × n proposals

  Walk.define('fig-proposals', () => {
    const steps = galeShapley(HP, SP, SIDES.hospitals.pName, SIDES.hospitals.rName), last = steps[steps.length - 1].state;
    const hs = Object.keys(HP).sort(), C = 46, X0 = 150, Y0 = 46;
    return {
      figure: true, title: 'Every proposal crosses off one square', w: 560, h: 250, maxw: 560,
      render({ S }) {
        const d = D();
        [1, 2, 3, 4].forEach((k) => d.text(S, `c${k}`, X0 + C * (k - 0.5), Y0 - 12, `${k}${['st', 'nd', 'rd', 'th'][k - 1]}`, { cls: 'v-axis', anchor: 'middle' }));
        d.text(S, 'ct', X0 + 2 * C, Y0 - 30, 'choice', { cls: 'v-axis', anchor: 'middle' });
        hs.forEach((h, i) => {
          d.text(S, `r${h}`, X0 - 14, Y0 + C * i + C / 2 + 5, `hospital ${h}`, { cls: 'v-axis', anchor: 'end' });
          const asked = last.next[h];
          HP[h].forEach((s, k) => {
            const cls = k === asked - 1 ? 'st-ans' : k < asked ? 'st-done' : '';
            S.put(`b${h}${k}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + C * k, Y0 + C * i] }, 'nodes');
            S.put(`b${h}${k}:r`, 'rect', { parent: `b${h}${k}`, width: C - 4, height: C - 4, rx: 5 });
            S.put(`b${h}${k}:t`, 'text', { parent: `b${h}${k}`, x: (C - 4) / 2, y: (C - 4) / 2 + 5, 'text-anchor': 'middle', text: s });
          });
        });
        const n = hs.reduce((t, h) => t + last.next[h], 0);
        d.text(S, 'n1', X0 + 4 * C + 20, Y0 + 40, `${n} proposals`, { cls: 'v-title' });
        d.text(S, 'n2', X0 + 4 * C + 20, Y0 + 64, `out of at most`, { cls: 'v-cap' });
        d.text(S, 'n3', X0 + 4 * C + 20, Y0 + 86, `4 × 4 = 16`, { cls: 'v-cap' });
      },
    };
  });
})();
