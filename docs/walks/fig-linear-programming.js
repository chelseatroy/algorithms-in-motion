// Pictures and walkthroughs for Linear Programming.
(function () {
  const D = () => Walk.draw;

  // ------------------------------------------------------------ the opening reel: diets tried at random

  // Stigler's 77 foods (amounts per dollar) and his nine daily needs, from assets/stigler.py.
  const FOODS = [["Wheat Flour (Enriched)",[44.7,1411,2,365,0,55.4,33.3,441,0]],["Macaroni",[11.6,418,0.7,54,0,3.2,1.9,68,0]],["Wheat Cereal (Enriched)",[11.8,377,14.4,175,0,14.4,8.8,114,0]],["Corn Flakes",[11.4,252,0.1,56,0,13.5,2.3,68,0]],["Corn Meal",[36.0,897,1.7,99,30.9,17.4,7.9,106,0]],["Hominy Grits",[28.6,680,0.8,80,0,10.6,1.6,110,0]],["Rice",[21.2,460,0.6,41,0,2,4.8,60,0]],["Rolled Oats",[25.3,907,5.1,341,0,37.1,8.9,64,0]],["White Bread (Enriched)",[15.0,488,2.5,115,0,13.8,8.5,126,0]],["Whole Wheat Bread",[12.2,484,2.7,125,0,13.9,6.4,160,0]],["Rye Bread",[12.4,439,1.1,82,0,9.9,3,66,0]],["Pound Cake",[8.0,130,0.4,31,18.9,2.8,3,17,0]],["Soda Crackers",[12.5,288,0.5,50,0,0,0,0,0]],["Milk",[6.1,310,10.5,18,16.8,4,16,7,177]],["Evaporated Milk (can)",[8.4,422,15.1,9,26,3,23.5,11,60]],["Butter",[10.8,9,0.2,3,44.2,0,0.2,2,0]],["Oleomargarine",[20.6,17,0.6,6,55.8,0.2,0,0,0]],["Eggs",[2.9,238,1.0,52,18.6,2.8,6.5,1,0]],["Cheese (Cheddar)",[7.4,448,16.4,19,28.1,0.8,10.3,4,0]],["Cream",[3.5,49,1.7,3,16.9,0.6,2.5,0,17]],["Peanut Butter",[15.7,661,1.0,48,0,9.6,8.1,471,0]],["Mayonnaise",[8.6,18,0.2,8,2.7,0.4,0.5,0,0]],["Crisco",[20.1,0,0,0,0,0,0,0,0]],["Lard",[41.7,0,0,0,0.2,0,0.5,5,0]],["Sirloin Steak",[2.9,166,0.1,34,0.2,2.1,2.9,69,0]],["Round Steak",[2.2,214,0.1,32,0.4,2.5,2.4,87,0]],["Rib Roast",[3.4,213,0.1,33,0,0,2,0,0]],["Chuck Roast",[3.6,309,0.2,46,0.4,1,4,120,0]],["Plate",[8.5,404,0.2,62,0,0.9,0,0,0]],["Liver (Beef)",[2.2,333,0.2,139,169.2,6.4,50.8,316,525]],["Leg of Lamb",[3.1,245,0.1,20,0,2.8,3.9,86,0]],["Lamb Chops (Rib)",[3.3,140,0.1,15,0,1.7,2.7,54,0]],["Pork Chops",[3.5,196,0.2,30,0,17.4,2.7,60,0]],["Pork Loin Roast",[4.4,249,0.3,37,0,18.2,3.6,79,0]],["Bacon",[10.4,152,0.2,23,0,1.8,1.8,71,0]],["Ham, smoked",[6.7,212,0.2,31,0,9.9,3.3,50,0]],["Salt Pork",[18.8,164,0.1,26,0,1.4,1.8,0,0]],["Roasting Chicken",[1.8,184,0.1,30,0.1,0.9,1.8,68,46]],["Veal Cutlets",[1.7,156,0.1,24,0,1.4,2.4,57,0]],["Salmon, Pink (can)",[5.8,705,6.8,45,3.5,1,4.9,209,0]],["Apples",[5.8,27,0.5,36,7.3,3.6,2.7,5,544]],["Bananas",[4.9,60,0.4,30,17.4,2.5,3.5,28,498]],["Lemons",[1.0,21,0.5,14,0,0.5,0,4,952]],["Oranges",[2.2,40,1.1,18,11.1,3.6,1.3,10,1998]],["Green Beans",[2.4,138,3.7,80,69,4.3,5.8,37,862]],["Cabbage",[2.6,125,4.0,36,7.2,9,4.5,26,5369]],["Carrots",[2.7,73,2.8,43,188.5,6.1,4.3,89,608]],["Celery",[0.9,51,3.0,23,0.9,1.4,1.4,9,313]],["Lettuce",[0.4,27,1.1,22,112.4,1.8,3.4,11,449]],["Onions",[5.8,166,3.8,59,16.6,4.7,5.9,21,1184]],["Potatoes",[14.3,336,1.8,118,6.7,29.4,7.1,198,2522]],["Spinach",[1.1,106,0,138,918.4,5.7,13.8,33,2755]],["Sweet Potatoes",[9.6,138,2.7,54,290.7,8.4,5.4,83,1912]],["Peaches (can)",[3.7,20,0.4,10,21.5,0.5,1,31,196]],["Pears (can)",[3.0,8,0.3,8,0.8,0.8,0.8,5,81]],["Pineapple (can)",[2.4,16,0.4,8,2,2.8,0.8,7,399]],["Asparagus (can)",[0.4,33,0.3,12,16.3,1.4,2.1,17,272]],["Green Beans (can)",[1.0,54,2,65,53.9,1.6,4.3,32,431]],["Pork and Beans (can)",[7.5,364,4,134,3.5,8.3,7.7,56,0]],["Corn (can)",[5.2,136,0.2,16,12,1.6,2.7,42,218]],["Peas (can)",[2.3,136,0.6,45,34.9,4.9,2.5,37,370]],["Tomatoes (can)",[1.3,63,0.7,38,53.2,3.4,2.5,36,1253]],["Tomato Soup (can)",[1.6,71,0.6,43,57.9,3.5,2.4,67,862]],["Peaches, Dried",[8.5,87,1.7,173,86.8,1.2,4.3,55,57]],["Prunes, Dried",[12.8,99,2.5,154,85.7,3.9,4.3,65,257]],["Raisins, Dried",[13.5,104,2.5,136,4.5,6.3,1.4,24,136]],["Peas, Dried",[20.0,1367,4.2,345,2.9,28.7,18.4,162,0]],["Lima Beans, Dried",[17.4,1055,3.7,459,5.1,26.9,38.2,93,0]],["Navy Beans, Dried",[26.9,1691,11.4,792,0,38.4,24.6,217,0]],["Coffee",[0,0,0,0,0,4,5.1,50,0]],["Tea",[0,0,0,0,0,0,2.3,42,0]],["Cocoa",[8.7,237,3,72,0,2,11.9,40,0]],["Chocolate",[8.0,77,1.3,39,0,0.9,3.4,14,0]],["Sugar",[34.9,0,0,0,0,0,0,0,0]],["Corn Syrup",[14.7,0,0.5,74,0,0,0,5,0]],["Molasses",[9.0,0,10.3,244,0,1.9,7.5,146,0]],["Strawberry Preserves",[6.4,11,0.4,7,0.2,0.2,0.4,3,0]]];
  const NEEDS = [["calories",3],["protein",70],["calcium",0.8],["iron",12],["vitamin A",5],["thiamine (B1)",1.8],["riboflavin (B2)",2.7],["niacin",18],["ascorbic acid (C)",75]];

  // A small seeded random generator, so the reel shows the same diets every time.
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Pick 3 foods at random, in random shares, and buy just enough of the mix to meet all nine needs.
  function randomDiet(rand) {
    const picks = new Set();
    while (picks.size < 3) picks.add(Math.floor(rand() * FOODS.length));
    const mix = [...picks].map((j) => ({ j, share: rand() }));
    const got = NEEDS.map((_, i) => mix.reduce((s, m) => s + m.share * FOODS[m.j][1][i], 0));
    if (Math.min(...got) <= 0) return null;                       // nothing here has, say, vitamin C
    const scale = Math.max(...NEEDS.map(([, need], i) => need / got[i]));
    const perDay = mix.map((m) => ({ name: FOODS[m.j][0], dollars: m.share * scale }));
    return { foods: perDay, cost: 365 * perDay.reduce((s, f) => s + f.dollars, 0) };
  }

  Walk.define('reel-diets', () => {
    const rand = rng(7), frames = [], tries = [];
    let best = null, n = 0, misses = 0;
    while (tries.length < 20000) {
      n++;
      const d = randomDiet(rand);
      if (!d) { misses++; continue; }
      tries.push(d.cost);
      if (!best || d.cost < best.cost) best = d;
      const k = tries.length;
      if (k <= 24 || [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].includes(k)) frames.push({ k, cur: k === 20000 ? best : d, best, all: tries.slice(), end: k === 20000 });
    }
    // Cost axis on a log scale, $25 to $2,500, so that $50 and $1,000 both have room.
    const X0 = 40, X1 = 620, LO = 25, HI = 2500, x = (c) => X0 + (X1 - X0) * Math.log(Math.min(Math.max(c, LO), HI) / LO) / Math.log(HI / LO);
    return {
      reel: true, title: 'Diets picked at random', w: 660, h: 300, maxw: 660, frames, ms: 650, hold: 5000,
      render({ S }, f) {
        const d = D();
        d.label(S, 'h', X0, 28, f.end ? 'after 20,000 diets, the cheapest found:' : `diet ${f.k.toLocaleString('en-US')}`, '', 'start');
        f.cur.foods.forEach((food, i) => {
          d.text(S, `f${i}`, X0, 58 + 22 * i, `${food.name}: $${(365 * food.dollars).toFixed(2)} a year`, { cls: 'v-cap mono' });
        });
        d.text(S, 'cost', X0, 58 + 22 * 3 + 6, `meets all nine needs for $${f.cur.cost.toFixed(2)} a year`, { cls: 'v-title' });
        // A strip of every diet tried so far, by cost: dots pile up into a histogram.
        const Y = 250, bins = {};
        S.put('axis', 'line', { x1: X0, y1: Y, x2: X1, y2: Y, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges');
        for (const c of [25, 50, 100, 250, 500, 1000, 2500]) {
          S.put(`tk${c}`, 'line', { x1: x(c), y1: Y, x2: x(c), y2: Y + 5, style: 'stroke:var(--s-idle)' }, 'edges');
          d.text(S, `tl${c}`, x(c), Y + 20, c === HI ? `$${c.toLocaleString('en-US')}+` : `$${c.toLocaleString('en-US')}`, { cls: 'v-axis', anchor: 'middle' });
        }
        // Stigler's own diet, for comparison.
        S.put('stig', 'line', { x1: x(39.93), y1: Y - 30, x2: x(39.93), y2: Y + 5, style: 'stroke:var(--ink);stroke-width:1.5;stroke-dasharray:3 3' }, 'edges');
        d.text(S, 'stigl', x(39.93) - 4, Y - 36, 'Stigler: $39.93', { cls: 'v-axis', anchor: 'middle' });
        f.all.forEach((c) => { const b = Math.round(x(c) / 4); bins[b] = (bins[b] || 0) + 1; });
        const tallest = Math.max(...Object.values(bins));
        Object.entries(bins).forEach(([b, k]) => {
          const hgt = Math.max(2, 90 * Math.sqrt(k / tallest));
          S.put(`b${b}`, 'rect', { x: b * 4 - 1.5, y: Y - hgt, width: 3, height: hgt, style: 'fill:var(--s-done);opacity:.55' }, 'edges');
        });
        S.put('curdot', 'circle', { cx: x(f.cur.cost), cy: Y, r: 5, style: 'fill:var(--s-cur)' }, 'top');
        S.put('bestmk', 'line', { x1: x(f.best.cost), y1: Y - 104, x2: x(f.best.cost), y2: Y, style: 'stroke:var(--s-ans);stroke-width:2.5' }, 'top');
        const right = x(f.best.cost) < 430;
        d.label(S, 'bestl', x(f.best.cost) + (right ? 6 : -6), Y - 92, `cheapest so far: $${f.best.cost.toFixed(2)}`, 'v-txt-green', right ? 'start' : 'end');
      },
    };
  });

  // ------------------------------------------------------------ two foods, three needs

  // Cents a day spent on peanut butter (x) and on white bread (y). What one cent buys, from Stigler's table.
  const NEED2 = [
    { name: 'protein', a: [6.61, 4.88], b: 70, unit: 'g' },
    { name: 'iron', a: [0.48, 1.15], b: 12, unit: 'mg' },
    { name: 'thiamine', a: [0.096, 0.138], b: 1.8, unit: 'mg' },
  ];
  const LINES = [...NEED2, { name: 'x ≥ 0', a: [1, 0], b: 0 }, { name: 'y ≥ 0', a: [0, 1], b: 0 }];
  const ok = (p) => LINES.every((c) => c.a[0] * p[0] + c.a[1] * p[1] >= c.b - 1e-9);
  // The corners: wherever two of the lines cross at a point that meets every need.
  const CORNERS = [];
  for (let i = 0; i < LINES.length; i++) for (let j = i + 1; j < LINES.length; j++) {
    const [a, b] = [LINES[i], LINES[j]], det = a.a[0] * b.a[1] - a.a[1] * b.a[0];
    if (Math.abs(det) < 1e-12) continue;
    const p = [(a.b * b.a[1] - a.a[1] * b.b) / det, (a.a[0] * b.b - a.b * b.a[0]) / det];
    if (ok(p)) CORNERS.push({ p, on: [a.name, b.name], cost: p[0] + p[1] });
  }
  CORNERS.sort((u, v) => u.p[0] - v.p[0]);         // along the edge of the region, left to right

  // Drawing: 11 pixels to a cent; the origin at (70, 290).
  const OX = 70, OY = 300, K = 11, MAXC = 27;
  const px = ([x, y]) => [OX + K * x, OY - K * y];
  const fmt = (c) => c.toFixed(2);

  // The region of diets that meet every need, cut off at the edge of the drawing.
  function regionPolygon() {
    let poly = [[0, 0], [MAXC, 0], [MAXC, MAXC * 0.92], [0, MAXC * 0.92]];
    for (const c of NEED2) {
      const out = [], f = (p) => c.a[0] * p[0] + c.a[1] * p[1] - c.b;
      poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
        if (fp >= 0) out.push(p);
        if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
      });
      poly = out;
    }
    return poly;
  }
  // Where a need's line enters and leaves the drawing, for drawing it and placing its label.
  function lineEnds(c) {
    const pts = [];
    const ymax = MAXC * 0.92;
    if (c.a[1]) { pts.push([0, c.b / c.a[1]]); pts.push([MAXC, (c.b - c.a[0] * MAXC) / c.a[1]]); }
    if (c.a[0]) { pts.push([c.b / c.a[0], 0]); pts.push([(c.b - c.a[1] * ymax) / c.a[0], ymax]); }
    const inside = pts.filter(([x, y]) => x >= -1e-9 && x <= MAXC + 1e-9 && y >= -1e-9 && y <= ymax + 1e-9);
    inside.sort((p, q) => p[0] - q[0]);
    return [inside[0], inside[inside.length - 1]];
  }

  function base(S, o = {}) {
    const d = D();
    const poly = regionPolygon().map(px);
    S.put('region', 'path', { d: 'M' + poly.map((p) => p.join(',')).join(' L') + ' Z', cls: 'v-region blue', style: 'stroke:none;opacity:.8' }, 'bg');
    // Axes.
    S.put('ax', 'line', { x1: OX, y1: OY, x2: OX + K * MAXC + 6, y2: OY, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
    S.put('ay', 'line', { x1: OX, y1: OY, x2: OX, y2: OY - K * MAXC * 0.92 - 6, style: 'stroke:var(--ink);stroke-width:1.5' }, 'edges');
    for (let c = 0; c <= 25; c += 5) {
      d.text(S, `xt${c}`, OX + K * c, OY + 18, `${c}¢`, { cls: 'v-axis', anchor: 'middle' });
      if (c) d.text(S, `yt${c}`, OX - 8, OY - K * c + 4, `${c}¢`, { cls: 'v-axis', anchor: 'end' });
    }
    d.text(S, 'xl', OX + K * MAXC, OY + 36, 'peanut butter, cents a day →', { cls: 'v-axis', anchor: 'end' });
    d.text(S, 'yl', OX + 10, OY - K * MAXC * 0.92 + 6, '↑ white bread, cents a day', { cls: 'v-axis' });
    // The three needs, each labelled on its own line.
    const place = { protein: 0.1, iron: 0.88, thiamine: 0.3 };
    NEED2.forEach((c) => {
      const [p, q] = lineEnds(c).map(px);
      S.put(`ln-${c.name}`, 'line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], style: 'stroke:var(--ink);stroke-width:1.6;opacity:.75' }, 'edges');
      const t = place[c.name], lx = p[0] + t * (q[0] - p[0]), ly = p[1] + t * (q[1] - p[1]);
      if (o.lineLabels !== false) d.label(S, `ll-${c.name}`, lx + 4, ly - 7, `${c.name} ≥ ${c.b} ${c.unit}`, 'v-axis', 'start');
    });
    if (o.corners !== false) CORNERS.forEach((c, i) => {
      const [x, y] = px(c.p);
      S.put(`cn${i}`, 'circle', { cx: x, cy: y, r: 6, style: `fill:${(o.cornerFill && o.cornerFill[i]) || 'var(--s-idle-fill)'};stroke:${(o.cornerStroke && o.cornerStroke[i]) || 'var(--ink)'};stroke-width:2` }, 'top');
    });
  }

  Walk.define('fig-lp-region', () => ({
    figure: true, title: 'Diets of peanut butter and bread that meet three needs', w: 660, h: 350, maxw: 660,
    render({ S }) {
      base(S);
      D().label(S, 'inside', OX + K * 17, OY - K * 17, 'every diet in here meets all three', 'v-txt-blue', 'middle');
    },
  }));

  // Sliding the cost line: every diet on the dashed line costs c cents a day.
  function costLine(S, c, cls) {
    // x + y = c, inside the drawing.
    const p = [Math.max(0, c - MAXC * 0.92), Math.min(c, MAXC * 0.92)], q = [Math.min(c, MAXC), Math.max(0, c - MAXC)];
    const [a, b] = [px(p), px(q)];
    S.put('cost', 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: `stroke:var(--s-${cls});stroke-width:3;stroke-dasharray:8 6` }, 'top');
    D().label(S, 'costl', OX + K * 26, OY - K * 21, `dashed line: every diet costing ${fmt(c)}¢`, `v-txt-${cls === 'cur' ? 'red' : cls === 'ans' ? 'green' : 'amber'}`, 'end');
  }
  function slideSteps() {
    const best = CORNERS.reduce((m, c) => (c.cost < m.cost ? c : m));
    const touches = (c) => c >= best.cost - 1e-9;
    const steps = [{
      title: 'Every diet on a line costs the same',
      body: `<p>The dashed line is every diet that costs exactly 20 cents a day: 20 cents of peanut butter and none of bread, none of peanut butter and 20 of bread, 10 of each, and everything between. Part of it runs through the blue region, so some 20-cent diets meet all three needs.</p><p>A cheaper price makes a parallel line closer to the corner at 0. Slide it down and watch where it last touches the region.</p>`,
      state: { c: 20 },
    }];
    for (const c of [16, 14, best.cost, 12]) {
      if (Math.abs(c - best.cost) < 1e-9) {
        steps.push({ title: `At ${fmt(c)}¢ the line just touches`, body: `<p>At ${fmt(c)} cents a day, the line touches the region at a single point: the corner where the protein line crosses the thiamine line. That diet is <b>${fmt(best.p[0])}¢ of peanut butter and ${fmt(best.p[1])}¢ of bread</b> a day.</p><p>Any cheaper line misses the region entirely, so this is the cheapest diet that meets all three needs.</p>`, state: { c, best: true } });
      } else if (touches(c)) {
        steps.push({ title: `${c}¢ a day: still possible`, body: `<p>At ${c} cents a day, part of the line is still inside the blue region: there are ${c}-cent diets that meet all three needs.</p>`, state: { c } });
      } else {
        steps.push({ title: `${c}¢ a day: impossible`, body: `<p>At ${c} cents a day, the line misses the region completely. No mix of peanut butter and bread that cheap meets all three needs.</p>`, state: { c, miss: true } });
      }
    }
    return { steps, best };
  }
  Walk.define('lp-2d', () => {
    const { steps, best } = slideSteps();
    return {
      title: 'Sliding the cost line', w: 660, h: 350, steps,
      render({ S }, st) {
        const i = CORNERS.indexOf(best);
        base(S, st.best ? { cornerFill: { [i]: 'var(--s-ans-fill)' }, cornerStroke: { [i]: 'var(--s-ans)' } } : {});
        costLine(S, st.c, st.best ? 'ans' : st.miss ? 'cur' : 'front');
        return '';
      },
    };
  });

  // ------------------------------------------------------------ the simplex method's walk

  function simplexSteps() {
    // Start at the corner on the peanut-butter axis: buy only peanut butter, just enough for every need.
    let at = CORNERS.length - 1;
    const seen = [at];
    const name = (c) => `${fmt(c.p[0])}¢ peanut butter, ${fmt(c.p[1])}¢ bread`;
    const steps = [{
      title: 'Start at a corner',
      body: `<p>Start at any corner. This one buys only peanut butter: ${fmt(CORNERS[at].p[0])} cents' worth a day meets all three needs, because it's just enough iron. It costs <b>${fmt(CORNERS[at].cost)}¢</b> a day.</p><p>Two edges leave every corner here. The simplex method looks only at those.</p>`,
      state: { at, seen: seen.slice() },
    }];
    for (;;) {
      const nbr = [at - 1, at + 1].filter((k) => k >= 0 && k < CORNERS.length);
      const rays = at === CORNERS.length - 1 ? ['along the axis, buying more peanut butter: the cost only goes up'] : at === 0 ? ['up the axis, buying more bread: the cost only goes up'] : [];
      const down = nbr.filter((k) => CORNERS[k].cost < CORNERS[at].cost - 1e-9);
      const said = nbr.map((k) => `toward ${name(CORNERS[k])}, the cost ${CORNERS[k].cost < CORNERS[at].cost ? 'goes down' : 'goes up'} (${fmt(CORNERS[k].cost)}¢ at the far end)`).concat(rays);
      if (!down.length) {
        steps.push({ title: `No edge goes downhill: done`, body: `<p>From here, ${said.join('; and ')}.</p><p>Every way out costs more, so this corner is the cheapest diet anywhere in the region, not just among its neighbors. The next section shows why that's safe to conclude.</p>`, state: { at, seen: seen.slice(), look: nbr, final: true } });
        break;
      }
      const next = down.reduce((m, k) => (CORNERS[k].cost < CORNERS[m].cost ? k : m));
      steps.push({ title: 'Look along each edge', body: `<p>From this corner: ${said.join('; ')}.</p><p>Walk along the edge that goes downhill, to the next corner.</p>`, state: { at, seen: seen.slice(), look: nbr, go: next } });
      at = next; seen.push(at);
      steps.push({ title: `${fmt(CORNERS[at].cost)}¢ a day`, body: `<p>The next corner is where the ${CORNERS[at].on.filter((s) => !s.includes('≥ 0')).join(' line crosses the ')} line: ${name(CORNERS[at])}, for <b>${fmt(CORNERS[at].cost)}¢</b> a day.</p>`, state: { at, seen: seen.slice() } });
    }
    return steps;
  }
  Walk.define('simplex-walk', () => ({
    title: 'The simplex method, corner to corner', w: 660, h: 350, steps: simplexSteps(),
    render({ S }, st) {
      const fill = {}, stroke = {};
      st.seen.forEach((k) => { fill[k] = 'var(--s-done-fill)'; stroke[k] = 'var(--s-done)'; });
      (st.look || []).forEach((k) => { fill[k] = 'var(--s-front-fill)'; stroke[k] = 'var(--s-front)'; });
      fill[st.at] = st.final ? 'var(--s-ans-fill)' : 'var(--s-cur-fill)';
      stroke[st.at] = st.final ? 'var(--s-ans)' : 'var(--s-cur)';
      base(S, { cornerFill: fill, cornerStroke: stroke, lineLabels: false });
      // The path walked so far.
      st.seen.slice(1).forEach((k, i) => {
        const [a, b] = [px(CORNERS[st.seen[i]].p), px(CORNERS[k].p)];
        S.put(`walk${i}`, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: 'stroke:var(--s-done);stroke-width:5;opacity:.8' }, 'edges');
      });
      (st.look || []).forEach((k) => {
        const [a, b] = [px(CORNERS[st.at].p), px(CORNERS[k].p)];
        S.put(`look${k}`, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: `stroke:var(--s-front);stroke-width:${k === st.go ? 5 : 3}` }, 'edges');
      });
      CORNERS.forEach((c, k) => {
        const [x, y] = px(c.p);
        if (st.seen.includes(k) || (st.look || []).includes(k)) D().label(S, `cl${k}`, x + 10, y - 8, `${fmt(c.cost)}¢`, k === st.at && st.final ? 'v-txt-green' : '', 'start');
      });
      return D().chips('Corners visited:', st.seen.map((k) => ({ t: `${fmt(CORNERS[k].cost)}¢`, cls: k === st.at ? (st.final ? 'st-ans' : 'st-cur') : 'st-done' })));
    },
  }));

  // Why a corner: along any straight edge the cost changes at a steady rate, so it is lowest at one end.
  Walk.define('fig-edge-cost', () => ({
    figure: true, title: 'Cost along one edge', w: 660, h: 200, maxw: 660,
    render({ S }) {
      const d = D(), a = CORNERS[CORNERS.length - 1], b = CORNERS[CORNERS.length - 2];
      const X0 = 90, X1 = 570, Y = 150, yc = (c) => Y - (c - 14) * 9;
      S.put('ax', 'line', { x1: X0, y1: Y, x2: X1, y2: Y, style: 'stroke:var(--s-idle);stroke-width:1.5' }, 'edges');
      for (let t = 0; t <= 4; t++) {
        const s = t / 4, cost = a.cost + s * (b.cost - a.cost), x = X0 + s * (X1 - X0);
        S.put(`p${t}`, 'circle', { cx: x, cy: yc(cost), r: 5, style: `fill:${t === 0 || t === 4 ? 'var(--ink)' : 'var(--s-front)'}` }, 'top');
        d.text(S, `c${t}`, x, yc(cost) - 12, `${fmt(cost)}¢`, { cls: 'v-cap mono', anchor: 'middle' });
      }
      S.put('ln', 'line', { x1: X0, y1: yc(a.cost), x2: X1, y2: yc(b.cost), style: 'stroke:var(--s-front);stroke-width:2.5' }, 'edges');
      d.text(S, 'l0', X0, Y + 22, 'only peanut butter', { cls: 'v-axis', anchor: 'middle' });
      d.text(S, 'l1', X1, Y + 22, 'the next corner', { cls: 'v-axis', anchor: 'middle' });
      d.text(S, 'mid', (X0 + X1) / 2, Y + 22, 'diets on the edge between them', { cls: 'v-axis', anchor: 'middle' });
    },
  }));
})();
