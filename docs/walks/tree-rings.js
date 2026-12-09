// The master theorem's three shapes, drawn as tree rings (after Manuel Lima's The Book of Circles).
// The top call is the core; each level of recursion adds a ring around it. Each ring's AREA is that level's
// total work, so a disk's whole area is the total work. (Area, not thickness: an outer ring of the same
// thickness covers more area, which would exaggerate it.) Each ring is cut into one slice per call.
(function () {
  const N = 32, LEVELS = 6;            // n = 32: levels 0..5, sizes 32, 16, 8, 4, 2, 1
  const R = 104, CY = 150, COLW = 240;
  const MAX_SLICES = 64;               // beyond this the slices are too thin to draw

  const TREES = [
    { key: 'leaves', a: 4, f: (s) => s, rec: 'T(n) = 4 T(n/2) + n', say: '4 calls on halves, n work each',
      name: 'thick outer rings', verdict: 'the leaves win: Θ(n²)' },
    { key: 'even', a: 2, f: (s) => s, rec: 'T(n) = 2 T(n/2) + n', say: '2 calls on halves, n work each (merge sort)',
      name: 'even rings', verdict: 'a tie: Θ(n log n)' },
    { key: 'root', a: 2, f: (s) => s * s, rec: 'T(n) = 2 T(n/2) + n²', say: '2 calls on halves, n² work each',
      name: 'a heavy core', verdict: 'the top wins: Θ(n²)' },
  ].map((t) => {
    const levels = Array.from({ length: LEVELS }, (_, i) => {
      const calls = t.a ** i, size = N >> i, each = t.f(size);
      return { calls, size, each, work: calls * each };
    });
    const total = levels.reduce((s, l) => s + l.work, 0);
    let cum = 0;
    levels.forEach((l) => { l.r0 = R * Math.sqrt(cum / total); cum += l.work; l.r1 = R * Math.sqrt(cum / total); });
    return { ...t, levels, total };
  });

  const fmt = (x) => x.toLocaleString();
  const SIDE = ['Left', 'Middle', 'Right'];
  const row = (t, i) => { const l = t.levels[i]; return `<b>${SIDE[TREES.indexOf(t)]}:</b> ${fmt(l.calls)} calls × ${fmt(l.each)} work = ${fmt(l.work)}`; };

  function steps() {
    const out = [];
    out.push({
      title: 'Three recursions on n = 32, as trees',
      body: `<p>A tree adds one ring of wood a year, around everything grown before. These trees add one ring per <b>level of recursion</b>. The core is the top call, the next ring is the calls it makes, and so on out to the leaves.</p>
        <p><b>The area of each ring is the work done on that level</b>, so a tree's whole area is its total work. Each slice of a ring is one call. Here are the three cores: the top call's own work, as a share of each tree's total.</p>`,
      state: { shown: 1 },
    });
    for (let i = 1; i < LEVELS; i++) {
      out.push({
        title: i < LEVELS - 1 ? `Level ${i}: calls on ${N >> i} items each` : `Level ${i}: the leaves`,
        body: i === 1
          ? `<p>Each tree adds a ring for the calls the top call makes. The work on a level is <b>calls × work per call</b>:</p>
             <ul class="tight">${TREES.map((t) => `<li>${row(t, i)}</li>`).join('')}</ul>
             <p>In the left tree the ring is bigger than the core. In the middle it's the same. On the right it's smaller.</p>`
          : i < LEVELS - 1
            ? `<p>Calls multiply and get smaller at the same time. Which one wins decides whether the new ring is bigger or smaller than the last:</p>
               <ul class="tight">${TREES.map((t) => `<li>${row(t, i)}</li>`).join('')}</ul>`
            : `<p>The leaves are calls on 1 item each, the base case:</p>
               <ul class="tight">${TREES.map((t) => `<li>${row(t, i)}</li>`).join('')}</ul>
               <p>The left tree has ${fmt(TREES[0].levels[i].calls)} leaves, too many slices to draw, so its outer rings are shown solid.</p>`,
        state: { shown: i + 1, fresh: i },
      });
    }
    out.push({
      title: 'Three shapes, three answers',
      body: `<p>Same-sized pictures, so you're comparing <b>where the work sits</b>, not how much there is.</p>
        <p><b>Left:</b> each ring doubles, so the outermost ring, the leaves, is about half the whole tree. The leaves win.</p>
        <p><b>Middle:</b> every ring is equal. Total = one ring × the number of rings: n × log n.</p>
        <p><b>Right:</b> each ring halves. The core is about half the tree, and the bark barely shows. The top call wins.</p>`,
      state: { shown: LEVELS, verdict: true },
    });
    return out;
  }

  // An annulus from radius r0 to r1 (a full disk if r0 is 0).
  function ringPath(cx, cy, r0, r1) {
    const circ = (r) => `M${cx + r},${cy} A${r},${r} 0 1 0 ${cx - r},${cy} A${r},${r} 0 1 0 ${cx + r},${cy} Z`;
    return r0 > 0.01 ? `${circ(r1)} ${circ(r0)}` : circ(r1);
  }

  function render({ S, draw }, st) {
    TREES.forEach((t, ti) => {
      const cx = COLW * ti + COLW / 2;
      const dominant = st.verdict ? { leaves: [LEVELS - 1], even: [...Array(LEVELS).keys()], root: [0] }[t.key] : [];
      t.levels.forEach((l, i) => {
        const shown = i < st.shown;
        const tone = !shown ? 'none' : dominant.includes(i) ? 'ans' : i === st.fresh ? 'front' : 'done';
        const fill = { none: 'transparent', ans: 'var(--s-ans-fill)', front: 'var(--s-front-fill)', done: 'var(--s-done-fill)' }[tone];
        const stroke = { none: 'transparent', ans: 'var(--s-ans)', front: 'var(--s-front)', done: 'var(--s-done)' }[tone];
        S.put(`ring:${t.key}:${i}`, 'path', {
          d: ringPath(cx, CY, l.r0, l.r1), 'fill-rule': 'evenodd',
          style: `fill:${fill};fill-opacity:${i % 2 ? 0.55 : 1};stroke:${stroke};stroke-width:1.25;transition:fill .5s, stroke .5s`,
        }, 'nodes');
        // One slice per call: radial lines across the ring.
        const slices = shown && l.calls > 1 && l.calls <= MAX_SLICES ? l.calls : 0;
        let d = '';
        for (let k = 0; k < slices; k++) {
          const ang = -Math.PI / 2 + (2 * Math.PI * k) / l.calls, c = Math.cos(ang), s = Math.sin(ang);
          d += `M${(cx + l.r0 * c).toFixed(1)},${(CY + l.r0 * s).toFixed(1)} L${(cx + l.r1 * c).toFixed(1)},${(CY + l.r1 * s).toFixed(1)} `;
        }
        S.put(`cut:${t.key}:${i}`, 'path', { d: d || 'M0,0', style: `fill:none;stroke:${stroke};stroke-width:0.9;opacity:${slices ? 0.75 : 0}` }, 'top');
      });
      draw.text(S, `rec:${t.key}`, cx, 22, t.rec, { cls: 'v-title mono', anchor: 'middle' });
      draw.text(S, `say:${t.key}`, cx, CY + R + 30, st.verdict ? t.name : '', { cls: 'v-cap', anchor: 'middle' });
      draw.text(S, `ver:${t.key}`, cx, CY + R + 52, st.verdict ? t.verdict : '', { cls: 'v-title v-txt-green', anchor: 'middle' });
    });
    return '';
  }

  Walk.define('tree-rings', () => ({
    title: 'The three shapes as tree rings', w: COLW * 3, h: 320, stacked: true, speed: 2400, steps: steps(), render,
  }));
})();
