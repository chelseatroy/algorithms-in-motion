// Rabin–Karp: slide a window, update its fingerprint in O(1), and only compare characters when
// fingerprints agree. With a deliberately small modulus, one agreement is a false alarm.
(function () {
  const T = '604017223265', P = '265';
  const B = 10, Q = 11, m = P.length;
  const W = 40, X0 = 40;
  const mod = (a) => ((a % Q) + Q) % Q;
  const HI = mod(B ** (m - 1)); // 10^(m-1) mod q

  function trace() {
    const steps = [];
    const ph = mod(+P);
    let h = mod(+T.slice(0, m));
    let hits = 0, compares = 0;
    steps.push({
      title: 'Compare numbers, not strings',
      body: `<p>Read the pattern <b>${P}</b> as a number and keep only its remainder mod q = ${Q}. That remainder is its <b>fingerprint</b>:</p>
        <div class="calc">${P} mod ${Q} = ${ph}</div>
        <p>Then slide a window of ${m} digits across the text and compare fingerprints. Different fingerprints prove the strings differ. Equal fingerprints only <i>suggest</i> a match, so we then check character by character.</p>
        <p class="aside">Real implementations use a large prime q. A tiny q = ${Q} makes the false alarms easy to see.</p>`,
      state: { s: 0, h, ph, intro: true },
    });
    for (let s = 0; s + m <= T.length; s++) {
      if (s > 0) {
        const out = +T[s - 1], inn = +T[s + m - 1];
        const nh = mod(B * (h - out * HI) + inn);
        const calc = `(${B} × (${h} − ${out} × ${HI}) + ${inn}) mod ${Q} = ${nh}`;
        h = nh;
        const eq = h === ph;
        let body = `<p>Slide one place: drop <b>${out}</b> on the left, add <b>${inn}</b> on the right. The new fingerprint comes from the old one in constant time:</p><div class="calc">${calc}</div>`;
        let kind = '';
        if (eq) {
          hits++;
          const real = T.slice(s, s + m) === P;
          compares += m;
          kind = real ? 'match' : 'spurious';
          body += real
            ? `<p>${h} = ${ph}: the fingerprints agree, so check the characters: ${T.slice(s, s + m)} = ${P}. A <b>real match</b> at position ${s}.</p>`
            : `<p>${h} = ${ph}: the fingerprints agree, but the characters are ${T.slice(s, s + m)}, not ${P}. A <b>spurious hit</b>: ${+T.slice(s, s + m)} and ${P} have the same remainder mod ${Q}. Checking the characters cost ${m} comparisons for nothing.</p>`;
        } else body += `<p>${h} ≠ ${ph}, so this window can't be the pattern. Move on without comparing any characters.</p>`;
        steps.push({ title: `Window at ${s}: ${T.slice(s, s + m)} → fingerprint ${h}`, body, state: { s, h, ph, kind } });
      } else {
        steps.push({
          title: `Window at 0: ${T.slice(0, m)} → fingerprint ${h}`,
          body: `<p>The first window is computed directly: ${T.slice(0, m)} mod ${Q} = ${h}. Since ${h} ≠ ${ph}, it isn't a match.</p>`,
          state: { s: 0, h, ph },
        });
      }
    }
    steps.push({
      title: `${T.length - m + 1} windows, ${hits} fingerprint hits, ${compares} character comparisons`,
      body: `<p>Each slide costs \\(O(1)\\), so scanning is \\(O(n)\\) plus the cost of checking hits. With a random large prime q, a spurious hit happens with probability about \\(1/q\\) per window, so the expected time is \\(O(n + m)\\).</p>
        <p>Where Rabin–Karp shines: searching for <b>many patterns at once</b> (put all their fingerprints in a hash set), and 2-D or plagiarism-style matching where a rolling fingerprint is natural.</p>`,
      state: { s: T.length - m, h, ph, done: true },
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const matchAt = T.indexOf(P);
    draw.row(S, [...T].map((ch, k) => {
      let cls = '';
      if (k >= st.s && k < st.s + m) cls = st.kind === 'match' || (st.done && false) ? 'st-ans' : st.kind === 'spurious' ? 'st-cur' : 'st-front';
      else if (st.done && k >= matchAt && k < matchAt + m) cls = 'st-ans';
      else if (k < st.s) cls = 'st-done';
      return { id: k, v: ch, cls };
    }), { x: X0, y: 76, w: W - 4, h: 38, gap: 4, prefix: 'txt', index: true });
    // The window bracket slides along.
    S.put('win', 'rect', { x: 0, y: 0, width: m * W, height: 50, rx: 9, pos: [X0 - 4 + st.s * W, 70], style: 'fill:none;stroke:var(--cobalt);stroke-width:2.5;stroke-dasharray:6 4' }, 'top');
    draw.text(S, 'wl', X0, 50, 'text', { cls: 'v-cap' });
    const eq = st.h === st.ph;
    S.put('fp', 'g', { cls: `v-cell ${eq ? (st.kind === 'spurious' ? 'st-cur' : 'st-ans') : 'st-front'}`, pos: [X0 + st.s * W + (m * W) / 2 - 60, 160] }, 'nodes');
    S.put('fp:r', 'rect', { parent: 'fp', width: 120, height: 40, rx: 8 });
    S.put('fp:t', 'text', { parent: 'fp', x: 60, y: 26, 'text-anchor': 'middle', text: `window ≡ ${st.h}` });
    S.put('pp', 'g', { cls: 'v-cell st-done', pos: [X0 + st.s * W + (m * W) / 2 - 60, 236] }, 'nodes');
    S.put('pp:r', 'rect', { parent: 'pp', width: 120, height: 40, rx: 8 });
    S.put('pp:t', 'text', { parent: 'pp', x: 60, y: 26, 'text-anchor': 'middle', text: `${P} ≡ ${st.ph}` });
    S.put('eqs', 'text', { cls: 'v-title', x: 0, y: 0, pos: [X0 + st.s * W + (m * W) / 2, 226], 'text-anchor': 'middle', text: eq ? '=' : '≠' }, 'labels');
    draw.text(S, 'mq', 470, 296, `mod q = ${Q}`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  Walk.define('rabin-karp', () => ({ title: 'Rabin–Karp fingerprints', w: 520, h: 306, steps: trace(), render, speed: 1800 }));
})();
