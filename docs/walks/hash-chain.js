// A hash table with chaining, using Java's string hash (31 × h + next character). It starts with 4 buckets
// and doubles when the keys outnumber the buckets. Two inputs: ordinary words, and a flood of keys glued
// together from "Aa" and "BB", which have the same hash, so every flood key lands in the same bucket.
(function () {
  const VARIANTS = {
    ordinary: { label: 'Ordinary keys', keys: ['cat', 'dog', 'fox', 'hen', 'owl', 'bee', 'yak', 'cod'] },
    flood: { label: 'A flood of colliding keys', keys: ['AaAaAa', 'AaAaBB', 'AaBBAa', 'AaBBBB', 'BBAaAa', 'BBAaBB', 'BBBBAa', 'BBBBBB'] },
  };
  const javaHash = (s) => { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) >>> 0; return h; };
  const fmt = (x) => x.toLocaleString('en-US');

  function trace(variant) {
    const keys = VARIANTS[variant].keys;
    let m = 4;
    let buckets = Array.from({ length: m }, () => []);
    let comps = 0;
    const steps = [];
    const snap = (x = {}) => ({ buckets: buckets.map((c) => [...c]), m, comps, n: buckets.flat().length, ...x });

    steps.push({
      title: variant === 'flood' ? 'Eight keys an attacker chose' : 'Eight ordinary keys',
      body: (variant === 'flood'
        ? `<p>These eight keys are every way to glue three pieces together, each piece either <b>Aa</b> or <b>BB</b>. They look harmless.</p>`
        : `<p>A hash table stores keys in <b>buckets</b>. A hash function turns each key into a number, and the number, taken mod the bucket count, says which bucket.</p>`) +
        `<p>The table starts with <b>4 buckets</b>. Each bucket holds a list, called a <b>chain</b>, of the keys that landed there. When the keys outnumber the buckets, the table doubles.</p>`,
      state: snap(),
    });

    for (const k of keys) {
      const h = javaHash(k), b = h % m;
      const chain = buckets[b];
      const before = comps;
      comps += chain.length; // compare with every key already in the chain, to rule out a duplicate
      const checked = [...chain];
      chain.push(k);
      steps.push({
        title: `Insert "${k}": bucket ${b}`,
        body: `<p>hash("${k}") = ${fmt(h)}, and ${fmt(h)} mod ${m} = <b>${b}</b>.</p>` +
          (checked.length === 0
            ? `<p>Bucket ${b} is empty, so "${k}" goes straight in. <b>No comparisons.</b></p>`
            : `<p>Bucket ${b} already holds ${checked.length === 1 ? 'a key' : `${checked.length} keys`}. Before adding "${k}", the table must check it isn't already there: <b>${checked.length} comparison${checked.length > 1 ? 's' : ''}</b>${variant === 'flood' && checked.length > 1 ? ', one more than last time' : ''}.</p>`),
        state: snap({ cur: k, curB: b, checked, hashLine: `hash("${k}") = ${fmt(h)} → ${fmt(h)} mod ${m} = ${b}`, added: comps - before }),
      });
      if (buckets.flat().length > m) {
        const oldM = m;
        m *= 2;
        const all = buckets.flat();
        buckets = Array.from({ length: m }, () => []);
        for (const x of all) buckets[javaHash(x) % m].push(x);
        steps.push({
          title: `Too full: double to ${m} buckets`,
          body: `<p>${all.length} keys in ${oldM} buckets: the chains are getting long. Double the bucket count to <b>${m}</b> and put every key back, using hash mod ${m} this time.</p>` +
            (variant === 'flood'
              ? `<p>It doesn't help. Every key has the <b>same hash</b>, ${fmt(h)}, not just the same bucket. Any bucket count gives them all the same remainder, so they all move together.</p>`
              : `<p>Keys that shared a bucket mostly move apart, because their hashes differ: only the remainder mod 4 was the same. Doubling costs one pass over the keys, but it happens rarely enough that each insert pays only a constant share of it on average.</p>`),
          state: snap({ hashLine: `load: ${all.length} keys ÷ ${m} buckets` }),
        });
      }
    }
    const longest = Math.max(...buckets.map((c) => c.length));
    steps.push({
      title: variant === 'flood' ? `${comps} comparisons, all in one chain` : `Done: ${comps} comparison${comps === 1 ? '' : 's'}`,
      body: variant === 'flood'
        ? `<p>Every insert had to walk the whole chain: 0 + 1 + 2 + … + 7 = <b>${comps} comparisons</b>. That's n × (n − 1) ÷ 2, the same growth as insertion sort at its worst. Seven buckets sit empty.</p><p>With 2,048 such keys, it's about 2 million comparisons instead of about 1,500.</p>`
        : `<p>8 keys, 8 buckets. The longest chain has ${longest} keys, and the whole job took <b>${comps} comparison${comps === 1 ? '' : 's'}</b>.</p><p>That's what a hash table is for: each insert or lookup checks only the few keys in one short chain.</p>`,
      state: snap({ final: true, hashLine: variant === 'flood' ? 'every key: hash = 1,952,508,096' : '' }),
    });
    return steps;
  }

  const BX = 30, BY = 96, RH = 36, CW = 68, CG = 6;
  function render({ S, draw }, st) {
    draw.text(S, 'hl', 16, 28, st.hashLine || '', { cls: 'v-title mono' });
    draw.text(S, 'cnt', 16, 52, `keys n = ${st.n} · buckets m = ${st.m} · comparisons: ${st.comps}`, { cls: 'v-cap' });
    for (let b = 0; b < 8; b++) {
      if (b < st.m) {
        const cls = b === st.curB ? 'st-cur' : '';
        draw.box(S, `bk${b}`, BX, BY + b * RH, 34, RH - 6, String(b), cls);
      }
    }
    st.buckets.forEach((chain, b) => {
      chain.forEach((k, i) => {
        let cls = 'st-done';
        if (k === st.cur) cls = 'st-cur';
        else if (st.checked && st.checked.includes(k)) cls = 'st-front';
        if (st.final) cls = 'st-done';
        S.put(`k:${k}`, 'g', { cls: `v-cell ${cls}`, pos: [BX + 46 + i * (CW + CG), BY + b * RH] }, 'nodes');
        S.put(`k:${k}:r`, 'rect', { parent: `k:${k}`, width: CW, height: RH - 6, rx: 5 });
        S.put(`k:${k}:t`, 'text', { parent: `k:${k}`, x: CW / 2, y: (RH - 6) / 2 + 5, 'text-anchor': 'middle', text: k });
        S.put(`ka:${b}:${i}`, 'line', { cls: 'v-arrow', x1: BX + (i ? 46 + i * (CW + CG) - CG : 34), y1: BY + b * RH + (RH - 6) / 2, x2: BX + 46 + i * (CW + CG) - 1, y2: BY + b * RH + (RH - 6) / 2 }, 'edges');
      });
    });
    draw.text(S, 'bl', BX + 17, BY - 10, 'bucket', { cls: 'v-axis', anchor: 'middle' });
    return '';
  }

  Walk.define('hash-chain', () => ({
    mount(host, mount) {
      const build = (variant) => {
        const w = mount(host, {
          title: 'A hash table, filling up', w: 680, h: 396, steps: trace(variant), render,
          controls: `<select aria-label="Which keys">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}" ${k === variant ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('ordinary');
    },
  }));
})();
