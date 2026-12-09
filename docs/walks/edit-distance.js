// Edit distance, filling the DP table one cell at a time and then tracing back an alignment.
(function () {
  const A = 'BREAD', B = 'BEARD';
  const CW = 62, CH = 46, X0 = 92, Y0 = 70;

  function trace() {
    const m = A.length, n = B.length;
    const D = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
    const steps = [];
    const snap = (x = {}) => ({ D: D.map((r) => r.slice()), ...x });
    steps.push({
      title: `How many edits turn ${A} into ${B}?`,
      body: `<p>An <b>edit</b> is inserting a letter, deleting a letter, or substituting one letter for another. The edit distance is the fewest edits needed.</p>
        <p>The subproblem: <b>D[i][j]</b> = the edit distance between the first <i>i</i> letters of ${A} and the first <i>j</i> letters of ${B}. Row <i>i</i> is labelled with the <i>i</i>-th letter of ${A}, and column <i>j</i> with the <i>j</i>-th letter of ${B}. The answer will be the bottom-right cell, D[${m}][${n}].</p>`,
      state: snap(),
    });
    for (let j = 0; j <= n; j++) D[0][j] = j;
    steps.push({
      title: 'Base case: the top row',
      body: `<p>Row 0 compares the <i>empty</i> prefix of ${A} with the first <i>j</i> letters of ${B}. The only way is to insert all <i>j</i> letters, so D[0][j] = j.</p>`,
      state: snap({ hlRow: 0 }),
    });
    for (let i = 0; i <= m; i++) D[i][0] = i;
    steps.push({
      title: 'Base case: the left column',
      body: `<p>Column 0 turns the first <i>i</i> letters of ${A} into the empty string: delete all <i>i</i> of them, so D[i][0] = i.</p>
        <p>Now every other cell can be filled from three neighbours that are already known: the one above, the one to the left, and the one diagonally up-left.</p>`,
      state: snap({ hlCol: 0 }),
    });
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const a = A[i - 1], b = B[j - 1];
        const del = D[i - 1][j] + 1, ins = D[i][j - 1] + 1, sub = D[i - 1][j - 1] + (a === b ? 0 : 1);
        const best = Math.min(del, ins, sub);
        D[i][j] = best;
        const pick = [];
        if (sub === best) pick.push(a === b ? 'match' : 'substitute');
        if (del === best) pick.push('delete');
        if (ins === best) pick.push('insert');
        const first = i === 1 && j <= 2;
        steps.push({
          title: `D[${i}][${j}]: ${A.slice(0, i)} → ${B.slice(0, j)}`,
          body: `${first ? `<p>Look at the last letters: <b>${a}</b> (end of ${A.slice(0, i)}) and <b>${b}</b> (end of ${B.slice(0, j)}). The last edit in the best solution is one of three things:</p>` :
            `<p>Last letters: <b>${a}</b> and <b>${b}</b>${a === b ? ', the same letter' : ''}.</p>`}
            <div class="calc">↖ ${a === b ? 'match' : `substitute ${a}→${b}`}: ${D[i - 1][j - 1]} + ${a === b ? 0 : 1} = ${sub}<br>↑ delete ${a}: ${D[i - 1][j]} + 1 = ${del}<br>← insert ${b}: ${D[i][j - 1]} + 1 = ${ins}</div>
            <p>The smallest is <b>${best}</b> (${pick.join(' or ')}).</p>`,
          state: snap({ cur: [i, j], deps: [[i - 1, j - 1, `↘ +${a === b ? 0 : 1}`], [i - 1, j, '↓ +1'], [i, j - 1, '→ +1']] }),
        });
      }
    }
    // Trace back one optimal alignment, preferring the diagonal.
    let i = m, j = n;
    const path = [[i, j]], ops = [];
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) {
        ops.unshift(A[i - 1] === B[j - 1] ? { t: 'match', a: A[i - 1], b: B[j - 1] } : { t: 'sub', a: A[i - 1], b: B[j - 1] }); i--; j--;
      } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { ops.unshift({ t: 'del', a: A[i - 1], b: '–' }); i--; }
      else { ops.unshift({ t: 'ins', a: '–', b: B[j - 1] }); j--; }
      path.unshift([i, j]);
    }
    const words = { match: 'keep', sub: 'substitute', del: 'delete', ins: 'insert' };
    steps.push({
      title: `The answer: ${D[m][n]} edits`,
      body: `<p>The bottom-right cell says the edit distance is <b>${D[m][n]}</b>. Notice that a naive letter-by-letter comparison would make 3 substitutions (R→E, E→A, A→R). The table found something cheaper.</p>
        <p>To find <i>which</i> edits, start at the corner and walk backward, each time stepping to a neighbour that could have produced the current value. The green path is one such walk.</p>
        <p>You've been watching it build all along: the faint arrows in the gaps show which neighbour each cell's number came from. The path just follows them home from the corner.</p>`,
      state: snap({ path }),
    });
    steps.push({
      title: 'Reading the path as an alignment',
      body: `<p>Each step of the path is one operation: ↖ keep or substitute, ↑ delete, ← insert.</p>
        <div class="calc">${ops.map((o) => o.a).join(' ')}<br>${ops.map((o) => (o.t === 'match' ? '|' : o.t === 'sub' ? '*' : ' ')).join(' ')}<br>${ops.map((o) => o.b).join(' ')}</div>
        <p>${ops.filter((o) => o.t !== 'match').map((o) => `${words[o.t]} ${o.t === 'ins' ? o.b : o.a}`).join(', ')}: ${D[m][n]} edits. Delete the R after B, keep E and A, then insert an R before D.</p>`,
      state: snap({ path, ops }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const m = A.length, n = B.length;
    const onPath = new Set((st.path || []).map(([i, j]) => `${i},${j}`));
    const isDep = new Set((st.deps || []).map(([i, j]) => `${i},${j}`));
    draw.grid(S, {
      x: X0, y: Y0, w: CW, h: CH, rows: m + 1, cols: n + 1,
      val: (i, j) => (st.D[i][j] === null ? '' : st.D[i][j]),
      cls: (i, j) => {
        if (st.cur && st.cur[0] === i && st.cur[1] === j) return 'st-cur';
        if (onPath.has(`${i},${j}`)) return 'st-ans';
        if (isDep.has(`${i},${j}`)) return 'st-front';
        if ((st.hlRow === 0 && i === 0) || (st.hlCol === 0 && j === 0)) return 'st-front';
        return st.D[i][j] === null ? '' : 'st-done';
      },
      colLabels: ['ε', ...B], rowLabels: ['ε', ...A],
    });
    draw.text(S, 'capc', X0 + ((n + 1) * CW) / 2, 26, `${B}  →`, { cls: 'v-title', anchor: 'middle' });
    draw.text(S, 'capr', 26, Y0 + ((m + 1) * CH) / 2, `${A}`, { cls: 'v-title', anchor: 'middle' }).setAttribute('transform', `rotate(-90 26 ${Y0 + ((m + 1) * CH) / 2})`);
    const ctr = (i, j) => [X0 + j * CW + (CW - 2) / 2, Y0 + i * CH + (CH - 2) / 2];
    // A faint layer of arrows (after Tufte's layering): every filled cell shows which neighbour its value
    // came from, drawn across the edge they share. Glance and you see numbers; look closer and you can trace
    // where any number came from. The traceback at the end is just following these arrows home.
    const onPathEdge = (i, j, pi, pj) => onPath.has(`${i},${j}`) && onPath.has(`${pi},${pj}`);
    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        let from = null;
        if (st.D[i][j] !== null && (i || j)) {
          const v = st.D[i][j];
          if (i && j && st.D[i - 1][j - 1] !== null && st.D[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1) === v) from = [i - 1, j - 1];
          else if (i && st.D[i - 1][j] !== null && st.D[i - 1][j] + 1 === v) from = [i - 1, j];
          else if (j && st.D[i][j - 1] !== null && st.D[i][j - 1] + 1 === v) from = [i, j - 1];
        }
        let d = 'M0,0';
        if (from) {
          const [pi, pj] = from, ex = X0 + j * CW - 1, ey = Y0 + i * CH - 1;  // the shared edge or corner
          const dx = j - pj, dy = i - pi, L = 9;
          const x1 = (dx ? ex : X0 + j * CW + (CW - 2) / 2) - dx * L, y1 = (dy ? ey : Y0 + i * CH + (CH - 2) / 2) - dy * L;
          const x2 = x1 + dx * 2 * L, y2 = y1 + dy * 2 * L;
          const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
          d = `M${x1},${y1} L${x2},${y2} M${x2 - 5 * ux - 3 * uy},${y2 - 5 * uy + 3 * ux} L${x2},${y2} L${x2 - 5 * ux + 3 * uy},${y2 - 5 * uy - 3 * ux}`;
        }
        const strong = from && onPathEdge(i, j, from[0], from[1]);
        S.put(`why:${i}:${j}`, 'path', { d, style: `fill:none;stroke-linecap:round;stroke-linejoin:round;stroke:var(--s-${strong ? 'ans' : 'idle'});stroke-width:${strong ? 2.5 : 1.5};opacity:${from ? (strong ? 1 : 0.8) : 0}` }, 'top');
      }
    }
    if (st.cur) {
      for (const [i, j, lab] of st.deps) {
        S.put(`dep:${i}:${j}`, 'text', { cls: 'v-deplab', x: X0 + j * CW + 4, y: Y0 + i * CH + 11, text: lab }, 'top');
      }
    }
    if (st.ops) {
      st.ops.forEach((o, k) => {
        const x = 506 + k * 26;
        draw.text(S, `al:a:${k}`, x, 120, o.a, { cls: 'v-title mono', anchor: 'middle' });
        draw.text(S, `al:m:${k}`, x, 146, o.t === 'match' ? '|' : o.t === 'sub' ? '*' : '', { cls: 'v-cap mono', anchor: 'middle' });
        draw.text(S, `al:b:${k}`, x, 172, o.b, { cls: 'v-title mono', anchor: 'middle' });
      });
    }
    return '';
  }

  Walk.define('edit-distance', () => ({ title: 'Edit distance, cell by cell', w: 660, h: 356, steps: trace(), render, speed: 1500 }));
})();
