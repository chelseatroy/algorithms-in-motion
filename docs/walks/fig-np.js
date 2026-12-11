// Pictures and walkthroughs for NP-Completeness: the 1954 RAND tour, checking against finding, and finding by asking.
(function () {
  const D = () => Walk.draw;

  // The 49 cities of Dantzig, Fulkerson and Johnson (1954), in the order of their optimal tour: cities 1 to 40,
  // then A to G, then 41 and 42. Positions are approximate latitude and longitude.
  const CITIES = [
    ['Manchester', 42.99, -71.46], ['Montpelier', 44.26, -72.58], ['Detroit', 42.33, -83.05], ['Cleveland', 41.50, -81.69],
    ['Charleston', 38.35, -81.63], ['Louisville', 38.25, -85.76], ['Indianapolis', 39.77, -86.16], ['Chicago', 41.88, -87.63],
    ['Milwaukee', 43.04, -87.91], ['Minneapolis', 44.98, -93.27], ['Pierre', 44.37, -100.35], ['Bismarck', 46.81, -100.78],
    ['Helena', 46.59, -112.04], ['Seattle', 47.61, -122.33], ['Portland, Ore.', 45.52, -122.68], ['Boise', 43.62, -116.21],
    ['Salt Lake City', 40.76, -111.89], ['Carson City', 39.16, -119.77], ['Los Angeles', 34.05, -118.24], ['Phoenix', 33.45, -112.07],
    ['Santa Fe', 35.69, -105.94], ['Denver', 39.74, -104.99], ['Cheyenne', 41.14, -104.82], ['Omaha', 41.26, -95.93],
    ['Des Moines', 41.59, -93.62], ['Kansas City', 39.10, -94.58], ['Topeka', 39.05, -95.68], ['Oklahoma City', 35.47, -97.52],
    ['Dallas', 32.78, -96.80], ['Little Rock', 34.75, -92.29], ['Memphis', 35.15, -90.05], ['Jackson', 32.30, -90.18],
    ['New Orleans', 29.95, -90.07], ['Birmingham', 33.52, -86.80], ['Atlanta', 33.75, -84.39], ['Jacksonville', 30.33, -81.66],
    ['Columbia', 34.00, -81.03], ['Raleigh', 35.78, -78.64], ['Richmond', 37.54, -77.44], ['Washington', 38.91, -77.04],
    ['Baltimore', 39.29, -76.61], ['Wilmington', 39.74, -75.55], ['Philadelphia', 39.95, -75.17], ['Newark', 40.74, -74.17],
    ['New York', 40.71, -74.01], ['Hartford', 41.76, -72.67], ['Providence', 41.82, -71.41], ['Boston', 42.36, -71.06],
    ['Portland, Me.', 43.66, -70.26],
  ];
  const at = ([, lat, lon]) => [20 + (lon + 125) * 9.4, 16 + (49.5 - lat) * 12.5];
  const factorialHalf = (n) => { let x = 1; for (let k = 2; k < n; k++) x *= k; return x / 2; };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sci = (x) => { const e = Math.floor(Math.log10(x)); return `${(x / 10 ** e).toFixed(1)} × 10${String(e).split('').map((c) => SUP[+c]).join('')}`; };

  // ------------------------------------------------------------ the opener: 49 cities, and how many tours

  Walk.define('reel-49', () => {
    const frames = [];
    [5, 10, 20, 35, 49].forEach((n) => frames.push({ n, tour: 0, msg: [`${n} cities: ${n <= 10 ? factorialHalf(n).toLocaleString('en-US') : sci(factorialHalf(n))} possible tours`, n === 49 ? 'One per state, plus Washington, D.C.' : 'Each new city multiplies the count.'] }));
    for (let k = 7; k <= 49; k += 7) frames.push({ n: 49, tour: k, msg: ['The tour Dantzig, Fulkerson and Johnson', k < 49 ? 'found, by hand, city by city.' : 'proved shortest: 12,345 miles.'] });
    return {
      reel: true, title: 'The 49 cities of 1954', w: 760, h: 330, maxw: 760, frames, ms: 1200, hold: 6000,
      render({ S }, f) {
        const d = D();
        // Show the first n cities in an order that spreads over the map, not along the tour.
        const order = CITIES.map((c, i) => i).sort((a, b) => ((a * 17) % 49) - ((b * 17) % 49));
        const shown = new Set(order.slice(0, f.n));
        for (let i = 0; i < f.tour; i++) {
          const [x1, y1] = at(CITIES[i]), [x2, y2] = at(CITIES[(i + 1) % 49]);
          if (i + 1 < f.tour || f.tour === 49) S.put(`e${i}`, 'line', { x1, y1, x2, y2, style: 'stroke:var(--s-ans);stroke-width:2.5' }, 'edges');
        }
        CITIES.forEach((c, i) => {
          if (!shown.has(i)) return;
          const [x, y] = at(c);
          S.put(`c${i}`, 'circle', { cx: x, cy: y, r: 4.5, style: `fill:var(--s-${i < f.tour ? 'ans' : 'cur'})` }, 'nodes');
        });
        f.msg.forEach((m, j) => d.text(S, `m${j}`, 20, 296 + 22 * j, m, { cls: j ? 'v-cap' : 'v-title' }));
      },
    };
  });

  // ------------------------------------------------------------ checking against finding

  Walk.define('fig-growth', () => {
    const NS = [5, 10, 20, 30, 49];
    return {
      figure: true, title: 'Steps to check a tour, and tours to look through', w: 720, h: 280, maxw: 720,
      render({ S }) {
        const d = D(), X0 = 120, MAXW = 440, top = 61, scale = (v) => (MAXW * Math.log10(v)) / top;
        d.text(S, 'h1', X0, 20, 'bar lengths on a log scale: each step of 10 cities makes the yellow bars far longer', { cls: 'v-axis' });
        NS.forEach((n, i) => {
          const y = 36 + i * 46;
          d.text(S, `n${i}`, X0 - 10, y + 22, `${n} cities`, { cls: 'v-axis', anchor: 'end' });
          const c = n, f = factorialHalf(n);
          S.put(`bc${i}`, 'rect', { x: X0, y, width: Math.max(3, scale(c)), height: 15, rx: 2, style: 'fill:var(--s-ans)' }, 'nodes');
          d.text(S, `vc${i}`, X0 + Math.max(3, scale(c)) + 6, y + 12, `check: ${n} steps`, { cls: 'v-axis' });
          S.put(`bf${i}`, 'rect', { x: X0, y: y + 18, width: Math.max(3, scale(f)), height: 15, rx: 2, style: 'fill:var(--s-front)' }, 'nodes');
          d.text(S, `vf${i}`, X0 + Math.max(3, scale(f)) + 6, y + 30, `tours: ${f < 1e6 ? f.toLocaleString('en-US') : sci(f)}`, { cls: 'v-axis' });
        });
      },
    };
  });

  // ------------------------------------------------------------ checking a certificate, step by step

  const SIX = [[10, 20], [60, 10], [100, 40], [90, 90], [40, 100], [5, 65]];
  const dist6 = SIX.map((p) => SIX.map((q) => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]))));
  Walk.define('certificate', () => {
    const tour = [0, 1, 2, 3, 4, 5], L = 300, steps = [];
    steps.push({ title: `Is there a tour of length at most ${L}?`, body: `<p>Someone hands you a certificate: the tour ${tour.join(' → ')} → 0. First check it's a tour: every city exactly once. Then add up its links.</p>`, state: { k: 0, total: 0 } });
    let total = 0;
    for (let k = 1; k <= 6; k++) {
      const a = tour[k - 1], b = tour[k % 6]; total += dist6[a][b];
      steps.push({ title: `Link ${a} → ${b}: ${dist6[a][b]}`, body: `<p>Running total ${total}.${k === 6 ? ` That's at most ${L}, so the answer is yes, and the certificate proves it. Six additions: checking takes about n steps.` : ''}</p>`, state: { k, total } });
    }
    steps.push({ title: 'Finding is another matter', body: `<p>Checking needed one tour. Finding one of length at most ${L} without a certificate means, as far as anyone knows, searching: for 6 cities that's ${factorialHalf(6)} tours, for 49 it's ${sci(factorialHalf(49))}. A “no” answer has no obvious certificate at all.</p>`, state: { k: 6, total, done: true } });
    return {
      title: 'Checking a certificate', w: 460, h: 260, steps,
      render({ S }, st) {
        const X = (p) => 60 + p[0] * 3, Y = (p) => 20 + p[1] * 2.1;
        for (let k = 0; k < st.k; k++) {
          const a = SIX[tour[k]], b = SIX[tour[(k + 1) % 6]];
          S.put(`e${k}`, 'line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), style: `stroke:var(--s-${k === st.k - 1 && !st.done ? 'cur' : 'ans'});stroke-width:3` }, 'edges');
          S.put(`w${k}`, 'text', { x: (X(a) + X(b)) / 2 + 6, y: (Y(a) + Y(b)) / 2 - 4, text: dist6[tour[k]][tour[(k + 1) % 6]], style: 'font:600 12px var(--mono);fill:var(--s-ans)' }, 'nodes');
        }
        SIX.forEach((p, i) => {
          S.put(`c${i}`, 'g', { cls: 'v-node', pos: [X(p), Y(p)] }, 'nodes');
          S.put(`c${i}:c`, 'circle', { parent: `c${i}`, r: 13 });
          S.put(`c${i}:t`, 'text', { parent: `c${i}`, y: 5, 'text-anchor': 'middle', text: i, cls: 'mono' });
        });
        D().text(S, 'tot', 20, 250, `total so far: ${st.total}`, { cls: 'v-title' });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ finding a tour by asking yes-or-no questions

  Walk.define('decide-find', () => {
    const P = [[10, 10], [80, 20], [95, 80], [50, 100], [5, 70]], n = P.length;
    const dist = P.map((p) => P.map((q) => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]))));
    const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    const TOURS = perms([1, 2, 3, 4]).map((r) => [0, ...r]);
    const key = (i, j) => `${Math.min(i, j)}-${Math.max(i, j)}`;
    const len = (t, banned) => t.reduce((s, c, i) => { const o = t[(i + 1) % n]; return s + (banned.has(key(c, o)) ? 1e9 : dist[c][o]); }, 0);
    const ask = (L, banned) => TOURS.some((t) => len(t, banned) <= L);
    const upper = dist.reduce((s, r) => s + Math.max(...r), 0);
    const steps = [{ title: 'Only yes-or-no answers', body: `<p>Suppose all you have is something that answers “is there a tour of length at most L, avoiding these links?” Can you find the tour itself? First the length: every tour is at most ${upper}, so binary search between 0 and ${upper}.</p>`, state: { banned: [], kept: [] } }];
    let lo = 0, hi = upper;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2), yes = ask(mid, new Set());
      steps.push({ title: `At most ${mid}? ${yes ? 'Yes' : 'No'}`, body: `<p>${yes ? `So the shortest is ${mid} or less.` : `So the shortest is more than ${mid}.`} Now it's between ${yes ? lo : mid + 1} and ${yes ? mid : hi}.</p>`, state: { banned: [], kept: [] } });
      if (yes) hi = mid; else lo = mid + 1;
    }
    const best = lo, banned = new Set(), kept = [];
    steps.push({ title: `The shortest tour has length ${best}`, body: '<p>Now find which links it uses. Ban each link in turn, and ask whether a tour of that length still exists without it.</p>', state: { banned: [], kept: [] } });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      banned.add(key(i, j));
      const yes = ask(best, banned);
      if (!yes) { banned.delete(key(i, j)); kept.push(key(i, j)); }
      steps.push({ title: `Ban ${i}–${j}? ${yes ? 'Still yes: keep it banned' : 'No: it’s needed'}`, body: yes ? `<p>A tour of length ${best} exists without ${i}–${j}, so leave it out.</p>` : `<p>Without ${i}–${j}, no tour of length ${best} is left: every remaining shortest tour uses it. Unban it.</p>`, state: { banned: [...banned], kept: [...kept], cur: key(i, j) } });
    }
    steps[steps.length - 1].body += `<p>The ${n} links never banned form a shortest tour. ${steps.length - 2} questions in all: about log₂ of ${upper}, plus one per link.</p>`;
    return {
      title: 'Finding a tour with yes-or-no questions', w: 380, h: 260, steps,
      render({ S }, st) {
        const X = (p) => 40 + p[0] * 2.8, Y = (p) => 20 + p[1] * 2.1;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const k = key(i, j), isBan = st.banned.includes(k), isKept = st.kept.includes(k);
          const col = k === st.cur ? 'cur' : isKept ? 'ans' : 'idle';
          S.put(`e${k}`, 'line', { x1: X(P[i]), y1: Y(P[i]), x2: X(P[j]), y2: Y(P[j]), style: `stroke:var(--s-${col});stroke-width:${isKept || k === st.cur ? 3 : 1.5};${isBan ? 'opacity:.15;stroke-dasharray:4 4' : ''}` }, 'edges');
        }
        P.forEach((p, i) => {
          S.put(`c${i}`, 'g', { cls: 'v-node', pos: [X(p), Y(p)] }, 'nodes');
          S.put(`c${i}:c`, 'circle', { parent: `c${i}`, r: 13 });
          S.put(`c${i}:t`, 'text', { parent: `c${i}`, y: 5, 'text-anchor': 'middle', text: i, cls: 'mono' });
        });
        return '';
      },
    };
  });

  // ------------------------------------------------------------ P, NP, NP-complete

  Walk.define('fig-classes', () => ({
    figure: true, title: 'P, NP and NP-complete, as far as anyone knows', w: 700, h: 300, maxw: 700,
    render({ S }) {
      const d = D();
      S.put('np', 'ellipse', { cx: 250, cy: 150, rx: 230, ry: 130, style: 'fill:var(--s-front);fill-opacity:.16;stroke:var(--s-front);stroke-width:2' }, 'bg');
      S.put('p', 'ellipse', { cx: 170, cy: 160, rx: 120, ry: 80, style: 'fill:var(--s-ans);fill-opacity:.18;stroke:var(--s-ans);stroke-width:2' }, 'bg');
      S.put('npc', 'ellipse', { cx: 390, cy: 150, rx: 70, ry: 95, style: 'fill:var(--s-cur);fill-opacity:.16;stroke:var(--s-cur);stroke-width:2' }, 'bg');
      d.text(S, 'lnp', 250, 40, 'NP: a “yes” has a certificate you can check fast', { cls: 'v-title', anchor: 'middle' });
      d.text(S, 'lp', 170, 120, 'P: solvable fast', { cls: 'v-title', anchor: 'middle' });
      ['sorting', 'shortest paths', 'max flow', 'matching'].forEach((t, i) => d.text(S, `p${i}`, 170, 146 + 20 * i, t, { cls: 'v-cap', anchor: 'middle' }));
      d.text(S, 'lc', 390, 92, 'NP-complete', { cls: 'v-title', anchor: 'middle' });
      ['SAT, 3SAT', 'tour ≤ L', 'vertex cover', 'clique'].forEach((t, i) => d.text(S, `c${i}`, 390, 122 + 22 * i, t, { cls: 'v-cap', anchor: 'middle' }));
      d.text(S, 'n1', 500, 130, 'Solve any one of the red', { cls: 'v-cap' });
      d.text(S, 'n2', 500, 152, 'problems fast, and every', { cls: 'v-cap' });
      d.text(S, 'n3', 500, 174, 'NP problem is fast: P = NP.', { cls: 'v-cap' });
    },
  }));
})();
