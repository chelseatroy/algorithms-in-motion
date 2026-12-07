// Knuth–Morris–Pratt: first the failure function (borders of each prefix), then the search, where the
// text pointer never moves backward.
(function () {
  const P = 'ABABAC', T = 'ABABABABACAB';
  const W = 40, X0 = 70;

  function failure(p) {
    const pi = Array(p.length).fill(0);
    let k = 0;
    for (let q = 1; q < p.length; q++) {
      while (k > 0 && p[k] !== p[q]) k = pi[k - 1];
      if (p[k] === p[q]) k++;
      pi[q] = k;
    }
    return pi;
  }
  const PI = failure(P);

  function trace() {
    const steps = [];
    steps.push({
      title: 'Where naive search wastes its work',
      body: `<p>We're looking for <b>${P}</b> in <b>${T}</b>. Naive search tries every alignment and compares from scratch. After a mismatch it slides the pattern one place and starts over, re-reading text it has already seen.</p>
        <p>KMP never re-reads the text. When a mismatch happens after matching some characters, it already knows what those characters were (they're the pattern's own prefix), so it can work out in advance how far to shift.</p>
        <p>That advance work is the <b>failure function</b> π. First we compute it, using only the pattern.</p>`,
      state: { phase: 'pi', q: -1 },
    });
    for (let q = 0; q < P.length; q++) {
      const k = PI[q];
      const pre = P.slice(0, q + 1);
      steps.push({
        title: `π[${q}] = ${k}: the border of "${pre}"`,
        body: q === 0
          ? `<p>π[q] is the length of the longest <b>proper</b> prefix of <b>${P.slice(0, 1)}</b>… that is also a suffix of it. A single letter has no proper prefix that is also a suffix, so π[0] = 0.</p>`
          : k
            ? `<p>Slide a copy of "${pre}" right until its start lines up with the end of the original. The longest overlap that agrees is <b>"${pre.slice(0, k)}"</b>, of length ${k}.</p>
              <p>Meaning: if we've matched "${pre}" and then hit a mismatch, the last ${k} text characters we saw are already a match for the first ${k} characters of the pattern. We can continue from there instead of starting over.</p>`
            : `<p>No proper prefix of "${pre}" is also a suffix. ${pre.slice(0, q).includes(pre[q]) ? 'No overlap of the slid copy agrees.' : `A border would have to end in ${pre[q]}, and ${pre[q]} doesn't appear earlier in the pattern.`} So π[${q}] = 0. After a mismatch here, we start the pattern over.</p>`,
        state: { phase: 'pi', q, k },
      });
    }
    // The search
    let q = 0, comps = 0;
    for (let i = 0; i < T.length; i++) {
      for (;;) {
        comps++;
        const s = i - q;
        if (P[q] === T[i]) {
          steps.push({
            title: `Compare text[${i}] with pattern[${q}]: ${T[i]} = ${P[q]}`,
            body: `<p>Match. ${q + 1} pattern character${q ? 's' : ''} now matched at alignment ${s}.</p>${q + 1 === P.length ? '' : '<p class="aside">The text pointer i moves right. It never moves left in KMP.</p>'}`,
            state: { phase: 'search', i, q, s, ok: true, comps },
          });
          q++;
          break;
        } else if (q > 0) {
          const nq = PI[q - 1];
          steps.push({
            title: `Mismatch: text[${i}] = ${T[i]}, pattern[${q}] = ${P[q]}`,
            body: `<p>We had matched "${P.slice(0, q)}". Its border is π[${q - 1}] = <b>${nq}</b>, so the last ${nq} text characters already match "${P.slice(0, nq)}".</p>
              <p>Shift the pattern right by ${q - nq}, so that its first ${nq} characters line up under them, and compare pattern[${nq}] with the <b>same</b> text character. No text character is read twice.</p>`,
            state: { phase: 'search', i, q, s, bad: true, next: nq, comps },
          });
          q = nq;
        } else {
          steps.push({
            title: `Mismatch at the first pattern character`,
            body: `<p>text[${i}] = ${T[i]} doesn't match pattern[0] = ${P[0]}, and nothing is matched yet, so the pattern moves on by one together with i.</p>`,
            state: { phase: 'search', i, q, s, bad: true, comps },
          });
          break;
        }
      }
      if (q === P.length) {
        steps.push({
          title: `Found ${P} at position ${i - P.length + 1}`,
          body: `<p>All ${P.length} characters matched. KMP made <b>${comps}</b> character comparisons to get here, and i only ever moved right.</p>
            <p>The total is at most \\(2n\\) comparisons for a text of length \\(n\\), plus \\(O(m)\\) to build π, so KMP runs in \\(O(n + m)\\). Naive search can take \\(O(nm)\\): try the text AAAA…AB with the pattern AAAB.</p>`,
          state: { phase: 'search', i, q: P.length - 1, s: i - P.length + 1, found: true, comps },
        });
        break;
      }
    }
    return steps;
  }

  function cells(S, key, str, x, y, cls) {
    Walk.draw.row(S, [...str].map((ch, k) => ({ id: k, v: ch, cls: cls(k) })), { x, y, w: W - 4, h: 36, gap: 4, prefix: key });
  }

  function render({ S, draw }, st) {
    if (st.phase === 'pi') {
      draw.text(S, 'l1', 14, 92, 'P', { cls: 'v-title mono' });
      cells(S, 'pat', P, X0, 70, (k) => (st.q < 0 ? '' : k <= st.q ? (k >= st.q - st.k + 1 && st.k ? 'st-ans' : 'st-done') : 'st-bad'));
      for (let k = 0; k < P.length; k++) S.put(`pix:${k}`, 'text', { cls: 'v-axis mono', x: X0 + k * W + 18, y: 128, 'text-anchor': 'middle', text: k }, 'labels');
      if (st.q >= 1) {
        const shift = st.q + 1 - st.k;
        draw.text(S, 'l2', 14, 192, 'copy', { cls: 'v-cap' });
        cells(S, 'cp', P.slice(0, st.q + 1), X0 + shift * W, 170, (k) => (k < st.k ? 'st-ans' : 'st-done'));
      }
      if (st.q >= 0) {
        draw.text(S, 'pit', 14, 268, 'π', { cls: 'v-title mono' });
        cells(S, 'pi', PI.slice(0, st.q + 1).map(String).join(''), X0, 246, (k) => (k === st.q ? 'st-cur' : 'st-done'));
      }
      return '';
    }
    draw.text(S, 'lt', 14, 92, 'text', { cls: 'v-cap' });
    cells(S, 'txt', T, X0, 70, (k) => {
      if (k === st.i) return st.bad ? 'st-cur' : st.found ? 'st-ans' : 'st-front';
      if (st.found && k >= st.s && k <= st.i) return 'st-ans';
      if (k >= st.s && k < st.i) return 'st-done';
      return k < st.i ? 'st-bad' : '';
    });
    for (let k = 0; k < T.length; k++) S.put(`tix:${k}`, 'text', { cls: 'v-axis mono', x: X0 + k * W + 18, y: 124, 'text-anchor': 'middle', text: k }, 'labels');
    draw.text(S, 'lp', 14, 172, 'pattern', { cls: 'v-cap' });
    // The pattern row keeps its cells' identities, so the whole row slides when the alignment changes.
    draw.row(S, [...P].map((ch, k) => ({
      id: k, v: ch,
      cls: st.found ? 'st-ans' : k === st.q ? (st.bad ? 'st-cur' : 'st-front') : k < st.q ? 'st-done' : '',
    })), { x: X0 + st.s * W, y: 150, w: W - 4, h: 36, gap: 4, prefix: 'pat' });
    draw.ptr(S, 'i', X0 + st.i * W + 18, 66, 'i');
    draw.text(S, 'cmp', 14, 250, `comparisons so far: ${st.comps}`, { cls: 'v-cap' });
    if (st.bad && st.next !== undefined) draw.text(S, 'nx', 14, 272, `next: compare pattern[${st.next}] with text[${st.i}]`, { cls: 'v-cap' });
    return draw.chips('π:', PI.map((v, k) => ({ t: `${P[k]} ${v}`, cls: st.bad && k === st.q - 1 ? 'st-cur' : '' })));
  }

  Walk.define('kmp', () => ({ title: 'Knuth–Morris–Pratt', w: 580, h: 290, steps: trace(), render, speed: 1700 }));
})();
