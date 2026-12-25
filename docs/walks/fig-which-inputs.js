// Pictures for Which Inputs?: choosing package versions that fit together, and where real inputs land.
(function () {
  const D = () => Walk.draw;

  // The opener: choose a version of each package, newest first, and go back when nothing fits. The frames are a
  // recording of the search itself (the same one as the chapter's install() cell).
  Walk.define('reel-install', () => {
    const P = ['tea', 'spoon', 'cup', 'sugar'], V = 3, frames = [];
    // No cup works with spoon 3, and cup 3 doesn't work with spoon 2.
    const fits = (q, vq, p, vp) => !(P[q] === 'spoon' && P[p] === 'cup') || vp < vq + 1 - (vq === 3 ? 3 : 0);
    const chosen = [], out = P.map(() => new Set());
    let tried = 0;
    const snap = (msg, x = {}) => frames.push({ chosen: chosen.slice(), out: out.map((s) => [...s]), tried, msg, ...x });
    snap('Choose a version of each package.');
    const go = () => {
      const p = chosen.length;
      if (p === P.length) return true;
      for (let v = V; v >= 1; v--) {
        tried++;
        const bad = chosen.findIndex((vq, q) => !fits(q, vq, p, v));
        snap(bad < 0 ? `Try ${P[p]} ${v}. It fits.` : `Try ${P[p]} ${v}. It clashes with ${P[bad]} ${chosen[bad]}.`, { cur: [p, v] });
        if (bad >= 0) { out[p].add(v); continue; }
        chosen.push(v);
        if (go()) return true;
        chosen.pop(); out[p].add(v); out[p + 1].clear();
        snap(`No ${P[p + 1]} fits, so go back and try an older ${P[p]}.`);
      }
      return false;
    };
    go();
    snap(`Everything fits, after ${tried} tries.`, { done: true });
    const W = 120, H = 44, X0 = 90, Y0 = 82;
    return {
      reel: true, title: 'Choosing versions that fit together', w: 660, h: 262, maxw: 660, frames, ms: 1500, hold: 5000,
      render({ S }, f) {
        const d = D();
        d.text(S, 'msg', X0, 28, f.msg, { cls: 'v-title' });
        P.forEach((name, p) => {
          d.text(S, `n${p}`, X0 + W * p + 48, Y0 - 14, name, { cls: 'v-title mono', anchor: 'middle' });
          for (let v = V; v >= 1; v--) {
            const cur = f.cur && f.cur[0] === p && f.cur[1] === v, on = f.chosen[p] === v, gone = f.out[p].includes(v);
            const key = `c${p}-${v}`;
            S.put(key, 'g', { cls: `v-cell ${cur ? 'st-cur' : on ? (f.done ? 'st-ans' : 'st-done') : ''}`, pos: [X0 + W * p, Y0 + (V - v) * (H + 8)], opacity: gone && !cur ? 0.3 : 1 });
            S.put(`${key}:r`, 'rect', { parent: key, width: 96, height: H, rx: 6 });
            S.put(`${key}:t`, 'text', { parent: key, x: 48, y: H / 2 + 5, 'text-anchor': 'middle', text: v, cls: 'mono' });
          }
        });
        d.text(S, 'ct', X0, 254, `${f.tried} ${f.tried === 1 ? 'try' : 'tries'}`, { cls: 'v-cap' });
      },
    };
  });

  // Where real inputs land. Insertion sort runs on samples of 100 numbers from three different sources, and each
  // run's comparison count drops into a histogram. Best and worst case are two marks at the edges; the
  // "average case" is the middle of one particular pile, the one you get if every ordering is equally likely.
  Walk.define('fig-distribution', () => {
    const N = 100, RUNS = 2000, MAXC = (N * (N - 1)) / 2, BIN = 50;
    let seed = 20261214; // fixed, so the picture is the same on every visit
    const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const comparisons = (a) => { // the chapter's insertion sort, counting comparisons
      a = a.slice(); let c = 0;
      for (let j = 1; j < a.length; j++) { const key = a[j]; let i = j - 1; while (i >= 0) { c++; if (a[i] <= key) break; a[i + 1] = a[i]; i--; } a[i + 1] = key; }
      return c;
    };
    const sorted = () => Array.from({ length: N }, (_, i) => i);
    const shuffled = () => { const a = sorted(); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const threeSwaps = () => { const a = sorted(); for (let k = 0; k < 3; k++) { const i = Math.floor(rand() * N), j = Math.floor(rand() * N); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pile = (make) => { const counts = []; for (let r = 0; r < RUNS; r++) counts.push(comparisons(make())); return counts; };
    const random = pile(shuffled), near = pile(threeSwaps), backwards = Array(RUNS).fill(comparisons(sorted().reverse()));
    const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const fmt = (x) => Math.round(x).toLocaleString();
    const piles = { random, near, backwards };
    const steps = [
      { title: 'What best and worst case tell you',
        body: `<p>Sort 100 numbers with insertion sort. The fewest comparisons it can make is <b>${N - 1}</b>, on numbers already in order: the best case. The most is <b>${fmt(MAXC)}</b>, on numbers in reverse order: the worst case. Those two marks are all the best and worst case say. They don't say where your inputs will land between them.</p>`,
        state: { on: [] } },
      { title: 'The "average case": every ordering equally likely',
        body: `<p>The textbook average case assumes every ordering of the 100 numbers is equally likely, as if someone shuffled them. Here are ${RUNS.toLocaleString()} shuffled lists, each sorted and dropped into the chart by its comparison count. They pile up around <b>${fmt(mean(random))}</b>, and not one lands anywhere near either edge.</p><p>That middle is the number "average case" means. It's the average of this one pile, and the pile comes from an assumption: shuffled input.</p>`,
        state: { on: ['random'], cur: 'random' } },
      { title: 'Lists that are nearly in order',
        body: `<p>Now ${RUNS.toLocaleString()} lists that start sorted and then have 3 random pairs swapped (one of the test inputs Tim Peters used for Python's sort). This pile sits around <b>${fmt(mean(near))}</b>, about one ${["","","half","third","quarter","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"][Math.round(mean(random) / mean(near))] || "tenth"} of what the average case predicts.</p>`,
        state: { on: ['random', 'near'], cur: 'near' } },
      { title: 'Lists that arrive backwards',
        body: `<p>Last, lists that arrive in reverse order, like records sorted newest-first being re-sorted oldest-first. Every one costs the full <b>${fmt(MAXC)}</b>. For this data the worst case is the <i>usual</i> case.</p>`,
        state: { on: ['random', 'near', 'backwards'], cur: 'backwards' } },
      { title: 'Same algorithm, three answers',
        body: `<p>Insertion sort didn't change. Only the inputs did, and the cost moved by a factor of ${Math.round(MAXC / mean(near))}. The worst case is a promise that covers all three piles. The average case describes only the middle one. Which pile you're in depends on your data, and the analysis can't tell you that.</p>`,
        state: { on: ['random', 'near', 'backwards'] } },
    ];
    return {
      title: 'Where real inputs land', w: 660, h: 330, stacked: true, speed: 3200, steps,
      render({ S }, st) {
        const d = D();
        const X0 = 40, X1 = 630, Y0 = 250, Y1 = 60, NB = Math.ceil((MAXC + 1) / BIN);
        const px = (c) => X0 + (c / MAXC) * (X1 - X0), bw = (X1 - X0) / NB;
        S.put('ax', 'line', { x1: X0, y1: Y0, x2: X1, y2: Y0, style: 'stroke:var(--muted);stroke-width:1.5' }, 'edges');
        [0, 1000, 2000, 3000, 4000].forEach((c) => d.label(S, `xt${c}`, px(c), Y0 + 20, c.toLocaleString(), ''));
        d.label(S, 'xn', X1, Y0 + 42, 'comparisons to sort 100 numbers →', '', 'end');
        // Best and worst: two marks at the edges, always shown.
        [['bm', N - 1, 'best case: 99', 'start'], ['wm', MAXC, `worst case: ${fmt(MAXC)}`, 'end']].forEach(([k, c, t, a]) => {
          S.put(k, 'line', { x1: px(c), y1: Y1 - 18, x2: px(c), y2: Y0, style: 'stroke:var(--s-ans);stroke-width:2;stroke-dasharray:5 4' }, 'edges');
          d.label(S, `${k}l`, px(c) + (a === 'start' ? 4 : -4), Y1 - 26, t, 'v-txt-green', a);
        });
        // The piles. Each pile's tallest bar has the same height, so a narrow pile and a spread-out one are
        // equally easy to see; the point is where each sits, not how tall.
        const look = { random: ['var(--s-done)', 'var(--s-done-fill)', 'shuffled'], near: ['var(--s-front)', 'var(--s-front-fill)', 'nearly in order'], backwards: ['var(--s-cur)', 'var(--s-cur-fill)', 'backwards'] };
        Object.entries(piles).forEach(([name, xs]) => {
          const bins = Array(NB).fill(0);
          xs.forEach((c) => bins[Math.min(NB - 1, Math.floor(c / BIN))]++);
          const top = Math.max(...bins), on = st.on.includes(name);
          const [stroke, fill, label] = look[name];
          bins.forEach((b, i) => {
            const h = on && b ? Math.max(3, (b / top) * (Y0 - Y1 - 30)) : 0;
            S.put(`${name}${i}`, 'rect', { x: X0 + i * bw + 0.5, y: Y0 - h, width: bw - 1, height: h,
              style: `fill:${fill};stroke:${stroke};stroke-width:1;opacity:${on ? (st.cur && st.cur !== name ? 0.45 : 1) : 0};transition:y .6s, height .6s, opacity .4s` }, 'nodes');
          });
          const m = mean(xs), anchor = { near: 'start', random: 'middle', backwards: 'end' }[name];
          const mx = name === 'near' ? X0 + 4 : name === 'backwards' ? px(m) - 10 : px(m);
          d.label(S, `${name}l`, mx, Y1 + 6, on ? `${label}: ${name === 'backwards' ? 'all' : 'about'} ${fmt(m)}` : '', name === 'near' ? 'v-txt-amber' : name === 'random' ? 'v-txt-blue' : 'v-txt-red', anchor);
        });
        return '';
      },
    };
  });
})();
