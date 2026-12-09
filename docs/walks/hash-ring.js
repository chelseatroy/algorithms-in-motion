// The hash ring: a hash table's array bent into a ring, after the Hash Ring activity in Chelsea Troy's
// python-exercises. The hash counts its way around the ring, lap after lap, and the remainder picks the bucket.
// Five variants, each made by running the real algorithm: chaining, open addressing with +1, open addressing
// with CPython's jump, deleting (the broken trail and tombstones), and a flood that survives a resize.
// Strings use a small stand-in hash (0–999) so the laps can be counted: Java's string hash, mod 1000.
(function () {
  const javaHash = (s) => { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) >>> 0; return h; };
  const hashOf = (k) => (typeof k === 'number' ? k : javaHash(k) % 1000);
  const q = (k) => (typeof k === 'number' ? String(k) : `'${k}'`);
  const TOMB = { tomb: true };
  const WORDS = ['greeting', 'thanking', 'thanks', 'farewell', 'goodbye'];
  const FLOOD = ['AaAaAa', 'AaAaBB', 'AaBBAa', 'AaBBBB', 'BBAaAa', 'BBAaBB', 'BBBBAa', 'BBBBBB'];
  const VARIANTS = {
    chain: { label: 'Round the ring, then chaining' },
    linear: { label: 'Open addressing: the next one (+1)' },
    jump: { label: 'Open addressing: Python’s jump' },
    delete: { label: 'Deleting: the broken trail' },
    flood: { label: 'A flood, and a resize' },
  };

  // ------------------------------------------------------------ the runs
  function trace(variant) {
    let m = 8;
    let slots = Array(m).fill(null);            // open addressing: a key, TOMB, or null
    let chains = Array.from({ length: m }, () => []); // chaining
    const chaining = variant === 'chain' || variant === 'flood';
    const steps = [];
    const snap = (x = {}) => ({ m, chaining, slots: slots.slice(), chains: chains.map((c) => [...c]), ...x });
    const lapText = (k, h) => `hash(${q(k)}) = ${h}. That's ${Math.floor(h / m)} lap${Math.floor(h / m) === 1 ? '' : 's'} of ${m}, with <b>${h % m}</b> left over → bucket ${h % m}.`;
    const topLine = (k, h) => `hash(${q(k)}) = ${h} → ${h} % ${m} = ${h % m}`;

    if (variant === 'chain') {
      steps.push({
        title: 'A dict is an array of buckets',
        body: `<p>Under every Python <code>dict</code> is a plain, fixed-size array. Each slot is called a <b>bucket</b>. So how does <code>d["greeting"]</code> find the right bucket right away, without searching?</p>
          <p>Bend the array into a ring. The hash gives a big number. The number counts its way around the ring, lap after lap. Wherever it stops, the <b>remainder</b> <code>hash % size</code>, is the bucket.</p>`,
        state: snap({ top: '8 buckets, numbered 0 to 7' }),
      });
      for (let lap = 1; lap <= 8; lap++) {
        steps.push({
          title: `65 in 8 buckets: lap ${lap}`,
          body: lap === 1
            ? `<p>Numbers hash to themselves, just like in Python: <code>hash(65)</code> is 65. Count 65 steps around a ring of 8. One lap is 8 steps, and brings you back to bucket 0.</p>`
            : `<p>Lap ${lap}: ${lap} × 8 = <b>${lap * 8}</b> steps so far, and we're back at bucket 0 again.${lap === 8 ? ' That leaves 65 − 64 = 1 step.' : ''}</p>`,
          state: snap({ laps: lap, at: 0, top: `hash(65) = 65 · steps so far: ${lap * 8}` }),
        });
      }
      steps.push({
        title: '…then 1 step more: bucket 1',
        body: `<p>8 laps of 8 is 64, plus 1 more step lands in <b>bucket 1</b>. That's all <code>65 % 8</code> means: the steps left over after the whole laps.</p>
          <p>Same hash, new size, different remainder: in a ring of 16 buckets, 65 would be 4 laps and 1 step.</p>`,
        state: snap({ laps: 8, at: 1, landed: 1, top: 'hash(65) = 65 → 65 % 8 = 1' }),
      });
    } else if (variant === 'flood') {
      steps.push({
        title: 'Keys that share a hash',
        body: `<p>These keys are glued together from "Aa" and "BB", which have the same Java hash, so every key here has the same hash. With chaining, each one hangs off the same bucket.</p>`,
        state: snap({ top: '8 buckets, chaining' }),
      });
    } else {
      steps.push({
        title: variant === 'delete' ? 'Two keys, one trail' : 'Every key lives in the array itself',
        body: variant === 'delete'
          ? `<p>Open addressing with +1 probing. 'greeting' and 'thanks' both hash to bucket 1, so 'thanks' will probe one bucket over. Then we delete 'greeting'.</p>`
          : `<p><b>Open addressing</b> has no lists. Every key lives in the array itself. If its bucket is taken, it <b>probes</b>: it tries another bucket by a fixed rule until one is empty. Finding it later means following the same trail.</p>
            <p>${variant === 'linear' ? 'The rule here is the simplest one: try the next bucket (+1).' : 'The rule here is Python’s jump: <code>perturb &gt;&gt;= 5</code>, then <code>i = (5 × i + 1 + perturb) % size</code>.'}</p>`,
        state: snap({ top: `8 buckets, open addressing (${variant === 'jump' ? 'Python’s jump' : '+1'})` }),
      });
    }

    // Open-addressing trail for a key: the buckets it visits, in order.
    const trail = (h, rule) => {
      const out = [];
      let i = h % m, perturb = h;
      for (let t = 0; t < 4 * m; t++) {
        out.push(i);
        if (rule === 'jump') { perturb >>= 5; i = (5 * i + 1 + perturb) % m; } else i = (i + 1) % m;
      }
      return out;
    };

    const insertChain = (k) => {
      const h = hashOf(k), b = h % m, checked = [...chains[b]];
      chains[b].push(k);
      steps.push({
        title: checked.length ? `Collision! ${q(k)} wants bucket ${b} too` : `Insert ${q(k)}: bucket ${b}`,
        body: `<p>${lapText(k, h)}</p>` + (checked.length
          ? `<p>${checked.map(q).join(' and ')} ${checked.length > 1 ? 'are' : 'is'} already there. With <b>separate chaining</b>, colliding keys form a list hanging off the bucket. A dict can't hold a key twice, so first check each key on the chain: <b>${checked.length} check${checked.length > 1 ? 's' : ''}</b>. Then add ${q(k)} to the end.</p>`
          : `<p>Bucket ${b} is empty: store it there.</p>`),
        state: snap({ cur: k, curB: b, checked, top: topLine(k, h) }),
      });
    };

    const insertOpen = (k, rule) => {
      const h = hashOf(k), tr = trail(h, rule), seen = [];
      let firstTomb = -1;
      for (const i of tr) {
        if (slots[i] === null) break;
        if (slots[i] === TOMB) { if (firstTomb < 0) firstTomb = i; seen.push(i); continue; }
        seen.push(i);
      }
      const end = tr[seen.length];
      const at = firstTomb >= 0 ? firstTomb : end;
      const probes = tr.indexOf(at);
      const wasTomb = firstTomb >= 0;
      // Show the search, then the store.
      if (seen.length) {
        let note;
        if (wasTomb) note = `<p>Bucket ${firstTomb} holds a <b>tombstone</b>. Why not drop ${q(k)} in right away? Because ${q(k)} might already be further along the trail, and storing it here would put it in the dict twice. So remember the tombstone, but keep going: ${seen.filter((i) => i !== firstTomb).map((i) => `bucket ${i} holds ${q(slots[i])}`).join(', ')}, then bucket ${end} is empty. ${q(k)} isn't in the dict.</p>`;
        else note = `<p>Bucket ${tr[0]} is taken by ${q(slots[tr[0]])}, so ${q(k)} <b>probes</b>: ${seen.map((i) => `bucket ${i} is taken`).join(', ')}, then bucket ${end} is empty.</p>`;
        steps.push({
          title: `${q(k)} wants bucket ${tr[0]}: ${slots[tr[0]] === TOMB ? 'a tombstone' : 'taken'}`,
          body: `<p>${lapText(k, h)}</p>${note}`,
          state: snap({ cur: k, probed: seen, curB: tr[0], top: topLine(k, h) }),
        });
      }
      slots[at] = k;
      const cluster = rule === 'linear' && probes >= 2;
      steps.push({
        title: wasTomb ? `Tombstone reused: ${q(k)} in bucket ${at}` : `${q(k)} stored in bucket ${at}`,
        body: (seen.length ? '' : `<p>${lapText(k, h)}</p>`) +
          (wasTomb ? `<p>Now ${q(k)} can move into the tombstone's bucket, ${at}: the whole trail has been searched.</p>`
            : `<p>Bucket ${at} is empty → stored${probes ? ` (${probes} probe${probes === 1 ? '' : 's'} away from home)` : ''}.</p>`) +
          (cluster ? `<p>Those full neighbors in a row are a <b>cluster</b>. Any key that lands anywhere in a cluster has to walk to the end of it, and the cluster grows. Clusters keep growing with +1 probing.</p>` : '') +
          (rule === 'jump' && probes ? `<p>Python's jump mixes in more of the hash every step, so the trail scatters around the ring instead of piling up next door.</p>` : ''),
        state: snap({ cur: k, landed: at, probed: seen, top: topLine(k, h) }),
      });
    };

    const growIfFull = (n) => {
      if (n <= (2 * m) / 3) return;
      const old = m;
      m *= 2;
      const keys = chains.flat();
      chains = Array.from({ length: m }, () => []);
      for (const k of keys) chains[hashOf(k) % m].push(k);
      steps.push({
        title: `${n} keys in ${old} buckets: resize to ${m}`,
        body: `<p>More than 2/3 full, so, like CPython, the table grows: a new array of ${m} buckets, and every key is re-hashed into it. Same hash, new size, so usually a different remainder.</p>
          <p>Not here. These keys share their whole hash, not just a bucket, so they all move <b>together</b>, to bucket ${hashOf(keys[0]) % m}. Resizing can't break up a flood.</p>`,
        state: snap({ top: `hash = ${hashOf(keys[0])} → ${hashOf(keys[0])} % ${m} = ${hashOf(keys[0]) % m}` }),
      });
    };

    if (variant === 'chain') {
      WORDS.forEach(insertChain);
      steps.push({
        title: 'Finding a key means walking its chain',
        body: `<p>To find 'goodbye', hash it, go to bucket 1, and check the chain node by node: 'greeting' ✗, 'thanks' ✗, 'goodbye' ✓. Three checks.</p>
          <p>If every key landed in one bucket, a lookup would be a linear search, <b>O(n)</b>. Switch to “A flood” to see that.</p>`,
        state: snap({ checked: ['greeting', 'thanks'], cur: 'goodbye', curB: 1, top: "find 'goodbye': bucket 1, check the chain" }),
      });
    } else if (variant === 'flood') {
      FLOOD.forEach((k, n) => { insertChain(k); growIfFull(n + 1); });
      steps.push({
        title: '0 + 1 + 2 + … + 7 = 28 checks',
        body: `<p>Every insert checked every key before it. A lookup in this table is a linear search, <b>O(n)</b>, and filling it is <b>O(n²)</b>: the same shape as the opening's 2,048 keys and 2 million comparisons.</p>`,
        state: snap({ top: 'one chain holds every key' }),
      });
    } else if (variant === 'delete') {
      insertOpen('greeting', 'linear');
      insertOpen('thanks', 'linear');
      const saved = slots.slice();
      slots[1] = null;
      steps.push({
        title: "Delete 'greeting' by emptying its bucket?",
        body: `<p>Suppose deleting just empties bucket 1. (Uh oh: is anyone's trail running through here?)</p>`,
        state: snap({ cur: null, emptied: 1, top: "del d['greeting']: empty bucket 1" }),
      });
      steps.push({
        title: "Now find 'thanks': the trail is broken",
        body: `<p>'thanks' hashes to bucket 1. Bucket 1 is empty → stop. Not in the dict.</p><p>…but 'thanks' IS in the dict, in bucket 2! An empty bucket broke the trail that leads to it.</p>`,
        state: snap({ probed: [1], bad: 'thanks', top: "find 'thanks': bucket 1 is empty → stop" }),
      });
      slots = saved;
      slots[1] = TOMB;
      steps.push({
        title: 'Leave a tombstone instead',
        body: `<p>Mark it deleted instead of deleting it. A <b>tombstone</b> says: something used to be here, so keep going.</p>
          <p>Find 'thanks' again: bucket 1 is a tombstone, keep going; bucket 2 holds 'thanks' ✓.</p>`,
        state: snap({ probed: [1], landed: 2, top: "find 'thanks': tombstone → keep going → found" }),
      });
      insertOpen('goodbye', 'linear');
      steps.push({
        title: 'When do tombstones go away?',
        body: `<p>When the array is <b>resized</b>. Every key gets re-hashed into a brand-new array, so every trail is rebuilt from scratch, and the tombstones are no longer needed. Until then they take up space: we spend space to keep lookups correct.</p>
          <p>Separate chaining doesn't need tombstones: unlink the node and stitch the list back together.</p>`,
        state: snap({ top: 'tombstones last until the next resize' }),
      });
    } else {
      WORDS.forEach((k) => insertOpen(k, variant));
      steps.push({
        title: variant === 'linear' ? 'One cluster, four buckets long' : 'Scattered around the ring',
        body: variant === 'linear'
          ? `<p>Five keys, and four of them sit in one run of full buckets, 0 to 3. A new key that lands anywhere in it has to walk to the end. A bad enough cluster is a linear search, just like a long chain: O(n).</p><p>Switch to “Python’s jump” and watch the same keys.</p>`
          : `<p>The same five keys. 'thanks' and 'goodbye' collided just as before, but their trails jumped to buckets 7 and 6 instead of piling up next to bucket 1.</p><p>Once <code>perturb</code> shifts down to 0, <code>5 × i + 1</code> still reaches every bucket, as long as the size is a power of 2. That's one reason a CPython dict's array size is always a power of 2.</p>`,
        state: snap({ top: variant === 'linear' ? 'a cluster: buckets 0, 1, 2, 3' : 'no clusters' }),
      });
    }
    return steps;
  }

  // ------------------------------------------------------------ drawing
  const W = 740, H = 420, CX = 235, CY = 230, R = 140;
  function render({ S, draw }, st) {
    const m = st.m, big = m > 8;
    const bw = big ? 36 : 78, bh = big ? 22 : 28;
    const pos = (i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / m; return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), a }; };
    draw.text(S, 'top', 16, 26, st.top || '', { cls: 'v-title mono' });
    S.put('ring', 'circle', { cx: CX, cy: CY, r: R, style: 'fill:none;stroke:var(--line);stroke-width:2' }, 'bg');
    // Laps, drawn as rings inside the ring (one per lap), and where the count stopped.
    for (let l = 1; l <= 8; l++) if (st.laps >= l) S.put(`lap${l}`, 'circle', { cx: CX, cy: CY, r: 22 + l * 9, style: 'fill:none;stroke:var(--s-front);stroke-width:2;opacity:.75' }, 'bg');
    if (st.laps) draw.label(S, 'lapc', CX, CY + 5, `${st.laps} lap${st.laps > 1 ? 's' : ''}`, 'v-txt-amber');
    else draw.label(S, 'lapc', CX, CY + 5, `hash % ${m}`, 'v-axis');
    for (let i = 0; i < 16; i++) {
      if (i >= m) continue;
      const p = pos(i);
      const v = st.chaining ? null : st.slots[i];
      let cls = '';
      if (v && v !== TOMB) cls = 'st-done';
      if (v === TOMB) cls = 'st-bad';
      if (st.probed && st.probed.includes(i)) cls = 'st-front';
      if (st.chaining && st.curB === i) cls = 'st-cur';
      if (st.landed === i) cls = 'st-cur';
      if (st.at === i && st.laps && st.landed === undefined) cls = 'st-front';
      if (st.emptied === i) cls = 'st-cur';
      const text = st.chaining ? (st.chains[i].length ? `${st.chains[i].length}` : '') : v === TOMB ? '† tombstone' : v ? (big ? '•' : v) : '';
      S.put(`b${i}`, 'g', { cls: `v-cell ${cls}`, pos: [p.x - bw / 2, p.y - bh / 2] }, 'nodes');
      S.put(`b${i}:r`, 'rect', { parent: `b${i}`, width: bw, height: bh, rx: 6 });
      S.put(`b${i}:t`, 'text', { parent: `b${i}`, x: bw / 2, y: bh / 2 + 5, 'text-anchor': 'middle', text, style: v === TOMB ? 'font-size:11px' : big ? 'font-size:11px' : 'font-size:13px' });
      const off = R + Math.abs(Math.cos(p.a)) * bw / 2 + Math.abs(Math.sin(p.a)) * bh / 2 + 12;
      const lx = CX + off * Math.cos(p.a), ly = CY + off * Math.sin(p.a) + 4;
      draw.text(S, `bn${i}`, lx, ly, String(i), { cls: 'v-axis mono', anchor: 'middle' });
    }
    // Chains: one row per non-empty bucket, to the right of the ring.
    if (st.chaining) {
      const rows = st.chains.map((c, b) => ({ c, b })).filter((r) => r.c.length);
      const CW = 62, X0 = 500;
      let y = 70;
      rows.forEach(({ c, b }) => {
        draw.text(S, `rl${b}`, X0 - 10, y + 18, `bucket ${b}`, { cls: 'v-axis mono', anchor: 'end' });
        c.forEach((k, n) => {
          const col = n % 3, row = Math.floor(n / 3);
          let cls = 'st-done';
          if (k === st.cur) cls = 'st-cur';
          else if (st.checked && st.checked.includes(k)) cls = 'st-front';
          S.put(`k:${k}`, 'g', { cls: `v-cell ${cls}`, pos: [X0 + col * (CW + 6), y + row * 34] }, 'nodes');
          S.put(`k:${k}:r`, 'rect', { parent: `k:${k}`, width: CW, height: 28, rx: 5 });
          S.put(`k:${k}:t`, 'text', { parent: `k:${k}`, x: CW / 2, y: 19, 'text-anchor': 'middle', text: k, style: 'font-size:11.5px' });
        });
        y += Math.ceil(c.length / 3) * 34 + 14;
      });
    } else if (st.bad) {
      draw.text(S, 'bad', 470, 90, `'${st.bad}' is still in bucket 2,`, { cls: 'v-title v-txt-red' });
      draw.text(S, 'bad2', 470, 112, 'but the search stopped at bucket 1.', { cls: 'v-title v-txt-red' });
    }
    return '';
  }

  Walk.define('hash-ring', () => ({
    mount(host, mount) {
      const build = (variant) => {
        const w = mount(host, {
          title: 'The hash ring', w: W, h: H, steps: trace(variant), render, speed: 1900,
          controls: `<select aria-label="Which table">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}" ${k === variant ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`,
        });
        host.querySelector('select').onchange = (e) => build(e.target.value);
        return w;
      };
      return build('chain');
    },
  }));
})();
