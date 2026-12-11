// Pictures and walkthroughs for Computational Geometry: John Snow's map of the 1854 Broad Street cholera outbreak
// (578 deaths and 13 pumps, as digitized by Rusty Dodson and Waldo Tobler), turns, hulls, a sweep, and Voronoi cells.
(function () {
  const D = () => Walk.draw;
  const PUMPS = [["Oxford Market", 8.651, 17.892], ["Castle St E", 10.985, 18.518], ["Oxford St #1", 13.378, 17.395], ["Oxford St #2", 14.88, 17.81], ["Gt Marlborough", 8.695, 14.905], ["Crown Chapel", 8.864, 12.754], ["Broad St", 12.571, 11.727], ["Warwick", 10.661, 7.429], ["Briddle St", 13.521, 7.958], ["So Soho", 16.435, 9.252], ["Dean St", 18.914, 9.738], ["Coventry St", 16.005, 5.047], ["Vigo St", 8.999, 5.101]];
  const DEATHS = [[13.588,11.096],[9.878,12.559],[14.654,10.18],[15.221,9.993],[13.163,12.963],[13.806,8.889],[13.102,10.561],[11.004,11.867],[15.155,11.705],[11.126,9.644],[11.71,13.59],[12.341,11.482],[10.587,11.867],[14.57,10.577],[16.568,14.323],[9.511,10.672],[13.337,10.706],[15.035,10.195],[15.14,10.04],[10.871,9.823],[12.546,11.983],[11.824,11.798],[12.192,10.384],[13.876,12.75],[12.308,11.851],[10.974,11.854],[10.989,9.759],[13.508,13.34],[10.807,11.661],[12.206,13.643],[13.899,13.988],[12.519,11.615],[15.749,12.651],[12.856,9.896],[12.989,10.168],[13.686,11.406],[13.089,11.117],[13.421,11.082],[14.757,9.368],[13.205,13.169],[9.848,12.533],[12.54,12.005],[13.405,10.245],[14.432,11.62],[15.986,14.186],[10.898,12.014],[12.54,13.414],[15.842,12.38],[16.549,14.349],[11.2,8.587],[15.777,12.172],[11.017,9.783],[11.683,13.582],[11.546,12.279],[11.795,15.077],[13.045,13.882],[14.142,13.133],[14.846,10.011],[12.583,11.011],[14.638,12.921],[12.473,11.215],[14.497,8.744],[9.225,10.836],[17.939,7.189],[11.171,14.734],[9.488,10.706],[10.803,9.933],[16.07,14.112],[10.383,10.568],[13.685,8.985],[15.805,13.928],[12.173,11.809],[11.496,10.735],[15.406,11.193],[15.911,12.207],[10.188,11.918],[14.0,12.775],[16.547,11.393],[17.515,11.229],[13.778,8.865],[14.111,10.56],[14.686,11.456],[12.574,13.439],[11.706,10.365],[14.369,12.55],[15.213,16.959],[15.816,13.898],[13.896,12.721],[15.183,11.589],[13.171,12.932],[12.653,11.264],[15.139,13.202],[12.845,11.61],[13.554,13.175],[14.029,13.075],[15.44,13.278],[14.846,14.869],[10.277,11.367],[10.53,11.629],[9.933,12.306],[14.16,9.239],[13.618,12.549],[14.956,9.84],[15.694,12.381],[9.2,11.972],[16.83,11.394],[13.315,10.315],[10.563,11.582],[8.311,7.203],[13.393,13.038],[14.518,8.716],[16.809,11.427],[14.711,11.918],[10.314,11.386],[13.157,11.152],[9.084,13.216],[15.19,9.975],[8.436,7.394],[15.348,9.82],[13.313,12.379],[13.232,9.732],[12.553,11.547],[13.891,10.953],[13.493,12.514],[15.248,16.973],[11.588,11.093],[9.443,10.767],[11.364,9.603],[11.157,14.775],[11.897,10.23],[15.013,10.215],[13.61,11.495],[14.107,13.603],[10.463,11.21],[10.308,9.463],[13.779,12.696],[13.413,12.428],[12.563,11.046],[15.662,13.936],[13.835,8.909],[13.227,12.339],[15.119,10.067],[13.246,10.514],[14.627,11.421],[14.389,10.293],[15.022,14.112],[13.148,10.595],[13.39,8.816],[11.773,9.525],[16.041,14.354],[10.626,10.93],[14.56,10.6],[9.327,12.168],[14.508,11.5],[10.525,12.318],[13.986,12.801],[10.55,11.602],[10.648,11.707],[15.735,6.09],[11.802,11.16],[11.768,10.269],[11.574,11.129],[15.762,14.02],[10.659,11.679],[13.406,13.285],[11.248,11.452],[15.537,12.761],[14.024,10.708],[13.399,12.457],[14.578,16.189],[15.326,13.433],[14.473,8.778],[11.4,9.888],[12.487,11.177],[13.781,11.161],[10.568,11.028],[10.536,11.01],[14.76,10.752],[14.232,12.041],[13.347,11.976],[10.439,11.807],[12.519,10.582],[15.0,11.993],[10.645,9.883],[13.125,11.132],[10.087,11.47],[11.215,11.436],[12.91,11.737],[12.173,9.966],[12.441,11.281],[11.917,10.202],[11.472,11.384],[11.653,13.57],[12.456,11.509],[14.779,12.313],[14.018,12.749],[12.504,13.399],[9.218,12.333],[10.397,11.306],[12.746,9.155],[9.106,6.344],[8.343,7.137],[15.317,13.568],[11.183,11.418],[11.787,11.192],[12.713,11.301],[11.766,11.23],[12.179,13.635],[12.683,11.284],[13.623,13.388],[8.813,15.134],[12.223,11.338],[16.185,14.291],[12.845,11.61],[13.61,13.428],[12.694,10.215],[15.025,11.855],[13.913,12.693],[13.608,9.075],[12.472,13.011],[9.871,12.404],[17.595,7.336],[11.103,11.112],[16.662,14.404],[9.693,11.01],[13.404,13.004],[13.128,10.581],[13.741,10.078],[11.678,11.129],[13.145,11.819],[13.124,11.849],[12.298,11.88],[14.904,12.763],[11.537,12.588],[12.873,11.624],[11.046,11.232],[15.776,13.988],[12.9,10.339],[12.316,11.512],[9.794,11.772],[12.653,11.264],[12.678,12.055],[15.96,9.162],[11.031,11.88],[14.089,9.338],[11.027,11.746],[14.542,8.685],[15.551,11.28],[9.579,11.781],[15.466,11.097],[14.442,12.16],[11.383,9.91],[13.741,11.312],[11.391,11.034],[16.016,9.072],[9.922,11.863],[10.802,9.687],[12.633,11.623],[9.262,10.663],[13.785,13.816],[13.757,13.796],[14.708,9.97],[15.292,10.05],[14.147,12.423],[13.768,10.094],[10.973,11.345],[12.365,10.484],[14.816,10.042],[15.05,13.614],[15.362,13.455],[12.793,14.312],[11.324,9.795],[10.451,11.777],[11.013,11.211],[13.383,9.456],[10.339,11.396],[9.611,11.807],[14.547,12.273],[11.451,11.418],[12.74,10.739],[14.96,11.969],[12.317,14.832],[12.883,10.784],[15.27,9.14],[15.775,9.567],[13.064,13.85],[12.929,11.706],[15.284,12.108],[13.019,11.79],[12.459,11.249],[15.769,12.954],[14.03,13.356],[12.981,14.373],[13.882,14.635],[10.938,9.725],[16.024,14.01],[15.096,10.094],[13.465,12.568],[11.585,12.293],[10.699,12.002],[16.839,11.602],[13.906,14.602],[13.703,11.113],[13.289,9.632],[15.66,12.369],[15.465,11.227],[10.991,11.197],[15.501,11.116],[11.706,9.638],[12.355,11.443],[11.129,11.53],[9.596,10.939],[8.325,7.167],[14.001,13.34],[13.245,12.998],[15.285,9.338],[15.497,11.243],[15.387,7.33],[16.058,14.32],[12.385,13.695],[12.189,11.789],[15.123,11.688],[13.954,12.862],[9.618,10.913],[16.293,14.338],[12.644,10.648],[10.494,12.875],[13.978,12.833],[15.522,11.265],[10.964,11.183],[13.298,12.916],[13.915,13.566],[13.317,9.644],[12.747,10.713],[15.442,11.208],[15.694,13.879],[13.838,11.056],[11.677,10.476],[16.073,14.291],[12.595,10.985],[15.357,11.294],[16.284,14.36],[12.502,12.066],[15.65,12.904],[11.55,12.564],[14.215,12.068],[16.253,10.093],[13.624,11.204],[12.615,10.355],[11.657,11.172],[8.771,10.943],[10.902,14.7],[11.617,11.054],[13.039,11.241],[13.707,11.296],[11.062,11.757],[14.572,12.291],[10.437,11.564],[13.138,12.284],[11.88,14.162],[13.339,10.338],[9.855,12.176],[12.744,12.847],[9.286,10.631],[11.591,9.539],[13.12,12.316],[11.409,10.997],[13.639,11.508],[11.766,13.612],[16.268,14.382],[8.736,12.052],[15.749,12.161],[12.186,11.402],[14.786,14.094],[13.451,8.861],[15.737,12.941],[11.912,14.172],[12.527,12.785],[14.374,13.077],[12.217,14.141],[15.28,11.422],[11.539,10.755],[9.047,11.207],[10.753,8.844],[14.946,10.105],[13.227,11.91],[13.416,8.835],[14.358,12.037],[12.204,11.37],[12.003,14.569],[13.587,11.605],[8.757,12.023],[13.389,10.971],[12.57,12.798],[15.563,14.175],[12.521,12.032],[12.409,11.35],[12.369,11.416],[13.449,12.601],[12.033,11.369],[9.945,11.839],[12.143,13.632],[14.406,13.096],[15.706,12.927],[13.759,11.142],[11.445,10.931],[13.796,14.169],[15.577,11.304],[14.994,10.245],[14.113,13.12],[13.174,9.836],[13.261,12.966],[10.933,12.032],[12.147,9.952],[13.957,13.883],[11.264,10.802],[13.426,12.968],[13.515,12.488],[14.769,11.958],[12.973,10.95],[12.426,11.318],[12.348,14.776],[13.105,12.351],[14.779,13.2],[9.813,12.502],[14.144,10.574],[12.035,14.585],[16.099,14.237],[12.683,11.284],[14.695,10.127],[8.84,12.134],[10.547,12.327],[12.249,14.158],[11.736,13.599],[8.281,11.568],[12.385,13.218],[16.734,8.448],[15.723,7.178],[16.083,14.26],[14.273,10.467],[9.737,12.359],[13.28,12.941],[16.067,9.97],[14.354,10.352],[13.405,10.941],[14.52,9.03],[14.572,11.389],[13.712,13.944],[16.236,14.199],[16.256,14.416],[12.808,14.283],[13.361,11.948],[11.178,8.616],[11.642,12.173],[14.739,11.94],[9.423,10.794],[9.466,10.739],[15.711,11.608],[14.262,12.491],[14.188,13.433],[11.484,10.419],[15.029,10.362],[13.087,12.379],[10.958,12.043],[11.939,14.175],[13.482,8.887],[14.063,13.09],[10.947,16.486],[14.205,9.438],[10.384,11.159],[15.605,11.315],[11.273,11.461],[13.022,9.61],[13.579,13.142],[11.076,11.642],[14.597,11.404],[15.246,8.63],[13.365,10.364],[16.144,10.905],[14.299,10.432],[16.412,14.397],[12.591,14.978],[13.255,10.819],[10.993,12.062],[10.102,10.65],[15.621,12.556],[14.216,13.445],[13.369,12.516],[10.778,11.648],[13.178,10.612],[13.806,12.638],[11.424,10.968],[12.918,9.794],[13.608,11.072],[13.338,14.331],[12.169,11.437],[14.367,10.326],[8.864,12.108],[15.542,14.21],[14.316,10.407],[10.028,11.283],[13.209,14.262],[10.485,12.456],[9.533,10.645],[10.434,11.194],[10.926,14.624],[13.319,11.024],[12.615,10.952],[13.08,14.201],[11.646,10.457],[13.564,10.072],[13.376,13.067],[13.737,11.13],[10.688,12.459],[12.188,14.138],[13.969,13.322],[14.77,9.211],[15.083,10.122],[16.237,9.914],[15.314,11.446],[12.55,11.075],[14.657,11.439],[12.532,11.105],[10.913,14.671],[15.679,12.914],[11.653,12.623],[9.501,11.545],[13.269,14.8],[13.616,15.328],[13.431,10.263],[13.48,12.539],[11.072,11.105],[12.929,10.933],[12.845,16.019],[15.316,9.794],[12.782,11.342],[9.208,11.082],[14.374,12.003],[15.581,10.921],[10.407,11.178],[12.98,10.661],[13.249,11.872],[10.963,9.746],[13.518,11.009],[9.582,10.583],[14.537,10.628],[12.512,11.142],[10.714,12.471],[13.315,12.877],[9.379,10.963],[13.379,11.919],[13.522,11.14],[13.496,11.039],[13.637,9.099],[14.264,15.623],[9.557,10.616],[14.072,15.51],[12.945,13.788],[15.413,13.808],[13.789,12.662],[11.418,9.856],[12.39,11.378],[12.745,11.318],[13.585,11.482],[14.089,13.102],[15.067,10.149],[15.278,13.55],[14.676,10.15],[13.379,12.489],[12.277,11.911],[14.333,10.374],[12.422,11.567],[12.061,10.303],[12.438,11.537],[15.051,10.174],[17.272,11.634],[12.426,11.914],[15.018,12.516]];
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const BOX = [[7.5, 4], [19.8, 4], [19.8, 19], [7.5, 19]];
  const clip = (poly, a, b) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    const side = (p) => (p[0] - mx) * dx + (p[1] - my) * dy, out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], sp = side(p), sq = side(q);
      if (sp <= 0) out.push(p);
      if (sp * sq < 0) { const t = sp / (sp - sq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    });
    return out;
  };
  const SITES = PUMPS.map((p) => [p[1], p[2]]);
  const CELLS = SITES.map((s, i) => SITES.reduce((cell, t, j) => (j === i ? cell : clip(cell, s, t)), BOX));
  const BROAD = PUMPS.findIndex((p) => p[0] === 'Broad St');
  const nearest = (x, y) => { let b = 0; SITES.forEach((s, i) => { if ((s[0] - x) ** 2 + (s[1] - y) ** 2 < (SITES[b][0] - x) ** 2 + (SITES[b][1] - y) ** 2) b = i; }); return b; };
  const NEAR = DEATHS.map(([x, y]) => nearest(x, y));
  const K = 30, mx = (x) => 10 + (x - 7.5) * K, my = (y) => 10 + (19 - y) * K;
  const pts = (poly) => poly.map(([x, y]) => `${mx(x)},${my(y)}`).join(' ');

  function drawMap(S, { deaths = DEATHS.length, cells = 'none', highlight = false }) {
    S.put('frame', 'rect', { x: 10, y: 10, width: 12.3 * K, height: 15 * K, style: 'fill:none;stroke:var(--s-idle)' }, 'bg');
    if (cells !== 'none') CELLS.forEach((c, i) => {
      if (cells === 'broad' && i !== BROAD) return;
      S.put(`cell${i}`, 'polygon', { points: pts(c), style: `fill:var(--s-${i === BROAD ? 'front' : 'idle'});fill-opacity:${i === BROAD ? 0.25 : 0.06};stroke:var(--s-${i === BROAD ? 'front' : 'idle'});stroke-width:${i === BROAD ? 2.5 : 1.2}` }, 'bg');
    });
    for (let k = 0; k < deaths; k++) S.put(`d${k}`, 'circle', { cx: mx(DEATHS[k][0]), cy: my(DEATHS[k][1]), r: 2.2, style: `fill:var(--s-cur);fill-opacity:${highlight && NEAR[k] !== BROAD ? 0.25 : 0.8}` }, 'nodes');
    PUMPS.forEach(([n, x, y], i) => {
      S.put(`p${i}`, 'rect', { x: mx(x) - 5, y: my(y) - 5, width: 10, height: 10, style: `fill:var(--s-${i === BROAD ? 'ans' : 'done'});stroke:white` }, 'nodes');
      if (i === BROAD) D().text(S, `pl${i}`, mx(x) + 8, my(y) - 8, 'Broad St pump', { cls: 'v-axis' });
    });
  }

  // ------------------------------------------------------------ the opener

  Walk.define('reel-snow', () => {
    const inside = NEAR.filter((i) => i === BROAD).length;
    const frames = [
      { deaths: 0, msg: ['13 public pumps', 'Squares: the pumps people drew', 'their water from. Green: Broad St.'] },
      { deaths: 150, msg: ['Deaths, house by house', 'Each red dot is one death', 'from cholera, late summer 1854.'] },
      { deaths: 350, msg: ['Deaths, house by house', '', ''] },
      { deaths: 578, msg: ['578 deaths', 'Parkes: “nearly in a circle”', 'around the pump. Bad air?'] },
      { deaths: 578, cells: 'broad', highlight: true, msg: ['Closer to Broad St than', `to any other pump: ${inside}`, `of the ${DEATHS.length} deaths.`] },
      { deaths: 578, cells: 'all', highlight: true, msg: ['Every pump’s region', 'Each region: the places closer', 'to its pump than to any other.'] },
    ];
    return {
      reel: true, title: 'Broad Street, 1854', w: 680, h: 470, maxw: 680, frames, ms: 1800, hold: 6000,
      render({ S }, f) {
        drawMap(S, f);
        f.msg.forEach((m, j) => D().text(S, `m${j}`, 400, 180 + 26 * j, m, { cls: j ? 'v-cap' : 'v-title' }));
        D().text(S, 'note', 400, 440, 'Straight-line distance; Snow walked the streets.', { cls: 'v-axis' });
      },
    };
  });

  // ------------------------------------------------------------ orientation

  Walk.define('fig-orient', () => ({
    figure: true, title: 'Which way does a → b → c turn?', w: 660, h: 210, maxw: 660,
    render({ S }) {
      const d = D(), cases = [[[0, 0], [4, 0], [4, 3], 'left turn: positive', 'ans'], [[0, 0], [4, 0], [4, -3], 'right turn: negative', 'cur'], [[0, 0], [4, 0], [7, 0], 'straight: zero', 'done']];
      cases.forEach(([a, b, c, label, st], i) => {
        const X = 30 + i * 220, Y = 95, s = 22, P = ([x, y]) => [X + x * s, Y - y * s];
        const [ax, ay] = P(a), [bx, by] = P(b), [cx, cy] = P(c);
        S.put(`t${i}`, 'polygon', { points: `${ax},${ay} ${bx},${by} ${cx},${cy}`, style: `fill:var(--s-${st});fill-opacity:.2;stroke:none` }, 'bg');
        S.put(`e${i}a`, 'line', { x1: ax, y1: ay, x2: bx, y2: by, 'marker-end': `url(#v-arrow-${st})`, style: `stroke:var(--s-${st});stroke-width:2` }, 'edges');
        S.put(`e${i}b`, 'line', { x1: bx, y1: by, x2: cx, y2: cy, 'marker-end': `url(#v-arrow-${st})`, style: `stroke:var(--s-${st});stroke-width:2` }, 'edges');
        [['a', ax, ay], ['b', bx, by], ['c', cx, cy]].forEach(([n, x, y]) => d.text(S, `l${i}${n}`, n === 'c' && i === 1 ? x + 8 : x - 4, n === 'c' && i === 0 ? y - 6 : n === 'c' && i === 1 ? y + 4 : y + 16, n, { cls: 'v-axis mono' }));
        d.text(S, `c${i}`, X, 198, label, { cls: 'v-cap' });
      });
    },
  }));

  // ------------------------------------------------------------ monotone chain on the 13 pumps

  Walk.define('convex-hull', () => {
    const P = SITES.map((s, i) => [...s, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const steps = [];
    steps.push({ title: 'Sort the 13 pumps left to right', body: '<p>Andrew’s method builds the lower half of the hull left to right, then the upper half right to left. Each point is pushed on a chain once; while the last two points and the new one don’t turn left, pop the last point.</p>', state: { lower: [], upper: [], cur: null, popped: null } });
    const half = (seq, which, other) => {
      const chain = [];
      seq.forEach((p) => {
        while (chain.length >= 2 && orient(chain[chain.length - 2], chain[chain.length - 1], p) <= 0) {
          const q = chain.pop();
          steps.push({ title: `${which}: pop ${PUMPS[q[2]][0]}`, body: `<p>${PUMPS[chain[chain.length - 1][2]][0]} → ${PUMPS[q[2]][0]} → ${PUMPS[p[2]][0]} turns right (or goes straight), so ${PUMPS[q[2]][0]} can’t be a corner.</p>`, state: { [which]: [...chain], [other]: steps[steps.length - 1].state[other], cur: p[2], popped: q[2] } });
        }
        chain.push(p);
        steps.push({ title: `${which}: push ${PUMPS[p[2]][0]}`, body: `<p>${chain.length < 3 ? 'Too few points to turn yet.' : 'A left turn: keep it, for now.'}</p>`, state: { [which]: [...chain], [other]: steps[steps.length - 1].state[other], cur: p[2], popped: null } });
      });
      return chain;
    };
    const lower = half(P, 'lower', 'upper');
    half([...P].reverse(), 'upper', 'lower');
    steps.forEach((s) => { if (!s.state.lower && lower) s.state.lower = s.state.lower || []; });
    const last = steps[steps.length - 1];
    last.title = 'The hull'; last.body = `<p>Join the halves, dropping each one’s last point (the other’s first). The pumps’ hull has ${last.state.upper.length + lower.length - 2} corners. Each pump was pushed once and popped at most once, so after sorting this takes time proportional to n.</p>`;
    return {
      title: 'Andrew’s monotone chain', w: 400, h: 470, steps,
      render({ S }, st) {
        S.put('frame', 'rect', { x: 10, y: 10, width: 12.3 * K, height: 15 * K, style: 'fill:none;stroke:var(--s-idle)' }, 'bg');
        ['lower', 'upper'].forEach((w) => { const c = st[w] || []; if (c.length > 1) S.put(`ch-${w}`, 'polyline', { points: c.map(([x, y]) => `${mx(x)},${my(y)}`).join(' '), style: `fill:none;stroke:var(--s-${w === 'lower' ? 'done' : 'front'});stroke-width:2.5` }, 'edges'); });
        SITES.forEach(([x, y], i) => S.put(`p${i}`, 'circle', { cx: mx(x), cy: my(y), r: 7, style: `fill:var(--s-${i === st.popped ? 'cur' : i === st.cur ? 'ans' : 'idle'})` }, 'nodes'));
        return '';
      },
    };
  });

  // ------------------------------------------------------------ Shamos and Hoey's sweep

  Walk.define('sweep', () => {
    const SEG = [[[1, 2], [9, 3]], [[2, 6], [7, 5]], [[3, 4], [11, 4.5]], [[5, 7.5], [12, 7]], [[8, 6.5], [13, 2]], [[10, 1], [14, 1.5]]];
    const names = 'ABCDEF';
    const cross = (i, j) => { const [p, q] = SEG[i], [r, s] = SEG[j]; return orient(p, q, r) * orient(p, q, s) < 0 && orient(r, s, p) * orient(r, s, q) < 0; };
    const yAt = (i, x) => { const [[x1, y1], [x2, y2]] = SEG[i]; return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1); };
    const ev = []; SEG.forEach(([p, q], i) => { ev.push([p[0], 0, i]); ev.push([q[0], 1, i]); }); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const steps = [{ title: 'Six segments. Do any two cross?', body: '<p>Checking every pair is 15 checks here, and n × (n − 1) / 2 in general. Instead, sweep a vertical line from left to right, keeping the segments it cuts in order from bottom to top.</p>', state: { x: 0, active: [], pair: null, found: false } }];
    let active = [], found = null;
    for (const [x, kind, i] of ev) {
      if (found) break;
      let pairs = [];
      if (kind === 0) { const ys = active.map((j) => yAt(j, x)); let pos = ys.filter((y) => y < yAt(i, x)).length; active.splice(pos, 0, i); if (pos > 0) pairs.push([active[pos - 1], i]); if (pos + 1 < active.length) pairs.push([i, active[pos + 1]]); }
      else { const pos = active.indexOf(i); active.splice(pos, 1); if (pos > 0 && pos < active.length) pairs.push([active[pos - 1], active[pos]]); }
      const hit = pairs.find(([a, b]) => cross(a, b));
      const what = kind === 0 ? `${names[i]} starts. Insert it in order, and check it against its new neighbours` : `${names[i]} ends. Remove it; the two segments it separated are now neighbours, so check them`;
      const checked = pairs.map(([a, b]) => names[a] + ' and ' + names[b]).join(', ');
      steps.push({ title: `x = ${x}: ${names[i]} ${kind === 0 ? 'starts' : 'ends'}`, body: `<p>${what}${checked ? `: ${checked}` : ' (none)'}.${hit ? ` <b>${names[hit[0]]} and ${names[hit[1]]} cross.</b>` : ''}</p><p>Order on the line, bottom to top: ${active.map((j) => names[j]).join(', ') || '(empty)'}.</p>`, state: { x, active: [...active], pair: hit || pairs[pairs.length - 1] || null, found: !!hit } });
      if (hit) found = hit;
    }
    return {
      title: 'Shamos and Hoey’s sweep', w: 560, h: 260, steps,
      render({ S }, st) {
        const d = D(), X = (x) => 20 + x * 36, Y = (y) => 230 - y * 26;
        SEG.forEach(([p, q], i) => {
          const on = st.active.includes(i), inPair = st.pair && st.pair.includes(i);
          S.put(`s${i}`, 'line', { x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]), style: `stroke:var(--s-${inPair ? (st.found ? 'cur' : 'ans') : on ? 'done' : 'idle'});stroke-width:${inPair ? 4 : 2.5}` }, 'edges');
          d.text(S, `n${i}`, X(p[0]) - 14, Y(p[1]) + 5, names[i], { cls: 'v-axis mono' });
        });
        S.put('line', 'line', { x1: X(st.x), y1: 10, x2: X(st.x), y2: 245, style: 'stroke:var(--s-front);stroke-width:2;stroke-dasharray:5 4' }, 'nodes');
        return '';
      },
    };
  });

  // ------------------------------------------------------------ Voronoi and Delaunay

  Walk.define('fig-voronoi', () => {
    const inCircle = (a, b, c, d) => { const m = [a, b, c].map((p) => { const x = p[0] - d[0], y = p[1] - d[1]; return [x, y, x * x + y * y]; }); return m[0][0] * (m[1][1] * m[2][2] - m[2][1] * m[1][2]) - m[0][1] * (m[1][0] * m[2][2] - m[2][0] * m[1][2]) + m[0][2] * (m[1][0] * m[2][1] - m[2][0] * m[1][1]); };
    const edges = new Set(), n = SITES.length;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
      let [A, B, C] = [a, b, c]; const o = orient(SITES[A], SITES[B], SITES[C]); if (!o) continue; if (o < 0) [B, C] = [C, B];
      let ok = true; for (let e = 0; e < n && ok; e++) if (e !== a && e !== b && e !== c && inCircle(SITES[A], SITES[B], SITES[C], SITES[e]) > 0) ok = false;
      if (ok) [[a, b], [b, c], [a, c]].forEach(([u, v]) => edges.add(u + '-' + v));
    }
    return {
      figure: true, title: 'Voronoi cells of the 13 pumps, and the Delaunay triangulation', w: 680, h: 470, maxw: 680,
      render({ S }) {
        drawMap(S, { deaths: 578, cells: 'all', highlight: true });
        [...edges].forEach((e) => { const [u, v] = e.split('-').map(Number); S.put(`del${e}`, 'line', { x1: mx(SITES[u][0]), y1: my(SITES[u][1]), x2: mx(SITES[v][0]), y2: my(SITES[v][1]), style: 'stroke:var(--s-done);stroke-width:1.5;stroke-dasharray:5 4' }, 'edges'); });
        const d = D();
        ['Solid lines: Voronoi cells. Each', 'is the region closer to its pump', 'than to any other.', '', 'Dashed: Delaunay edges, joining', 'pumps whose cells share a side.', `${edges.size} edges, no two crossing.`].forEach((m, j) => d.text(S, `m${j}`, 400, 160 + 24 * j, m, { cls: 'v-cap' }));
      },
    };
  });
})();
