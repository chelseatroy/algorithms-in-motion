// Pictures for the String Algorithms chapter's formulas.
(function () {
  const D = () => Walk.draw;
  const letters = (S, key, str, x, y, cls) => [...str].forEach((ch, k) => D().box(S, `${key}${k}`, x + k * 44, y, 40, 38, ch, cls(k)));

  // A border: a prefix that is also a suffix.
  Walk.define('fig-border', () => ({
    figure: true, title: 'The border of ABABA', w: 600, h: 210, maxw: 600,
    render({ S }) {
      const d = D();
      const x0 = 150;
      letters(S, 'a', 'ABABA', x0, 70, (k) => (k < 3 ? 'st-ans' : ''));
      letters(S, 'b', 'ABABA', x0 + 2 * 44, 140, (k) => (k < 3 ? 'st-ans' : ''));
      d.label(S, 'l1', x0 - 14, 95, 'ABABA', '', 'end');
      d.label(S, 'l2', x0 + 2 * 44 - 14, 165, 'slid copy', '', 'end');
      d.label(S, 'pre', x0 + 64, 56, 'prefix ABA', 'v-txt-green');
      d.label(S, 'suf', x0 + 2 * 44 + 64, 202, 'lines up with the suffix ABA', 'v-txt-green');
      d.label(S, 'pi', 520, 40, 'π = 3', 'v-txt-green');
    },
  }));

  // Why KMP is linear: two markers that only move right.
  Walk.define('fig-kmp-linear', () => ({
    figure: true, title: 'Two things that only move right', w: 620, h: 200, maxw: 620,
    render({ S }) {
      const d = D();
      letters(S, 't', 'ABABABABAC', 40, 60, (k) => (k >= 2 && k < 5 ? 'st-done' : k === 5 ? 'st-cur' : ''));
      letters(S, 'p', 'ABABAC', 40 + 2 * 44, 124, (k) => (k < 3 ? 'st-done' : k === 3 ? 'st-cur' : ''));
      d.ptr(S, 'i', 40 + 5 * 44 + 20, 56, 'i = where we read the text');
      d.label(S, 's', 40 + 2 * 44 + 20, 186, 's = where the pattern starts', 'v-txt-blue', 'start');
      S.put('sm', 'path', { d: `M${40 + 2 * 44 + 20},172 l-6,-10 l12,0 z`, class: 'v-txt-blue', style: 'fill:var(--s-done)' }, 'top');
    },
  }));

  // A fingerprint: digits times place values, then the remainder.
  Walk.define('fig-hash', () => ({
    figure: true, title: 'The fingerprint of 265', w: 620, h: 190, maxw: 620,
    render({ S }) {
      const d = D();
      [['2', '× 100', '200'], ['6', '× 10', '60'], ['5', '× 1', '5']].forEach(([dig, place, val], k) => {
        const x = 40 + k * 80;
        d.box(S, `d${k}`, x, 40, 56, 40, dig, 'st-done');
        d.label(S, `p${k}`, x + 28, 104, place, 'v-txt-blue');
        d.label(S, `v${k}`, x + 28, 140, val, '');
      });
      d.label(S, 'plus', 160, 172, '200 + 60 + 5 = 265', '');
      d.arrow(S, 'ar', 290, 60, 360, 60, 'amber');
      d.box(S, 'n', 370, 40, 64, 40, '265', 'st-front');
      d.label(S, 'div', 520, 54, '265 ÷ 11 = 24', '');
      d.label(S, 'rem', 520, 76, 'remainder 1', 'v-txt-green');
      d.box(S, 'fp', 470, 100, 100, 40, '≡ 1', 'st-ans');
      d.label(S, 'fpl', 520, 166, 'the fingerprint', 'v-txt-green');
    },
  }));

  // The rolling update: 401 → 017 in three moves.
  Walk.define('fig-roll', () => ({
    figure: true, title: 'Sliding the window from 401 to 017', w: 640, h: 170, maxw: 640,
    render({ S }) {
      const d = D();
      const stages = [['401', 'the window'], ['01', 'drop the 4: − 400'], ['010', 'shift left: × 10'], ['017', 'add the 7: + 7']];
      stages.forEach(([num, cap], k) => {
        const x = 20 + k * 158;
        d.box(S, `s${k}`, x, 50, 110, 44, num, k === 3 ? 'st-ans' : k === 0 ? 'st-done' : 'st-front');
        d.label(S, `c${k}`, x + 55, 124, cap, k === 3 ? 'v-txt-green' : '');
        if (k < 3) d.arrow(S, `a${k}`, x + 116, 72, x + 152, 72, 'amber');
      });
      d.label(S, 'note', 320, 158, 'Three arithmetic steps, however long the window is.', '');
    },
  }));
})();
