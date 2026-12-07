// An explorer rather than a step-through: pick nodes and see one set wear three hats at once.
// S is independent in G  ⇔  V∖S is a vertex cover of G  ⇔  S is a clique in the complement of G.
(function () {
  const ids = ['1', '2', '3', '4', '5', '6'];
  const ring = (cx, cy, R) => Object.fromEntries(ids.map((id, k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / ids.length;
    return [id, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }];
  }));
  const E = [['1', '2'], ['2', '3'], ['3', '4'], ['4', '5'], ['5', '6'], ['6', '1'], ['1', '4']];
  const has = (a, b) => E.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
  const comp = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { if (!has(a, b)) comp.push([a, b]); }));
  const G = { nodes: ring(165, 176, 100), edges: E.map(([u, v]) => ({ u, v })), r: 20 };
  const H = { nodes: ring(495, 176, 100), edges: comp.map(([u, v]) => ({ u, v })), r: 20 };

  function mount(host) {
    host.classList.add('walk');
    host.innerHTML = `
      <div class="walk-head"><h4>One set, three problems</h4><span class="count">click nodes to choose a set S</span></div>
      <div class="walk-body"><div><div class="walk-stage"><svg viewBox="0 0 660 330" role="img" aria-label="A graph G and its complement, side by side"></svg></div></div>
      <div class="walk-text" aria-live="polite"><h5>Your set S</h5><div class="b"></div></div></div>
      <div class="walk-controls"><button type="button" data-a="clear">Clear</button><button type="button" data-a="best" class="primary">Show a largest independent set</button>
      <span class="keys">Click or tap a node in either drawing. Tab to a node and press Enter or Space.</span></div>`;
    const svg = host.querySelector('svg');
    const St = new Walk.Stage(svg);
    const body = host.querySelector('.b');
    const S = new Set();
    function update() {
      St.begin();
      const node = {}, nodeH = {}, edge = {}, edgeH = {};
      ids.forEach((id) => { if (S.has(id)) { node[id] = 'st-ans'; nodeH[id] = 'st-ans'; } else node[id] = 'st-done'; });
      const inside = E.filter(([u, v]) => S.has(u) && S.has(v));
      const uncovered = E.filter(([u, v]) => S.has(u) && S.has(v)); // edges with both ends in S are missed by V∖S
      E.forEach(([u, v]) => { edge[`${u}-${v}`] = S.has(u) && S.has(v) ? 'st-cur' : 'st-done'; });
      comp.forEach(([u, v]) => { if (S.has(u) && S.has(v)) edgeH[`${u}-${v}`] = 'st-ans'; });
      Walk.draw.graph(St, G, { node, edge }, 'G');
      Walk.draw.graph(St, H, { node: nodeH, edge: edgeH }, 'H');
      Walk.draw.text(St, 'tG', 165, 26, 'G', { cls: 'v-title', anchor: 'middle' });
      Walk.draw.text(St, 'tH', 495, 26, 'complement of G', { cls: 'v-title', anchor: 'middle' });
      Walk.draw.text(St, 'cG', 165, 322, 'green: S · blue: V∖S', { cls: 'v-cap', anchor: 'middle' });
      Walk.draw.text(St, 'cH', 495, 322, 'edges where G has none', { cls: 'v-cap', anchor: 'middle' });
      St.end();
      svg.querySelectorAll('.v-node').forEach((g) => {
        g.style.cursor = 'pointer';
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
      });
      const list = [...S].sort().join(', ') || 'empty';
      const rest = ids.filter((x) => !S.has(x)).join(', ') || 'empty';
      const k = S.size;
      const ok = !inside.length;
      const missingH = [];
      [...S].forEach((a, i, arr) => arr.slice(i + 1).forEach((b) => { if (has(a, b)) missingH.push(`${a}–${b}`); }));
      body.innerHTML = `<p>S = {${list}}, so V∖S = {${rest}}. |S| = ${k}, |V∖S| = ${6 - k}.</p>
        <p><span class="tick ${ok ? 'yes' : 'no'}">${ok ? '✓' : '✗'}</span> <b>S is ${ok ? '' : 'not '}an independent set in G</b>${ok ? ': no edge of G joins two nodes of S.' : `: edge ${inside.map(([u, v]) => `${u}–${v}`).join(', ')} joins two nodes of S (red).`}</p>
        <p><span class="tick ${ok ? 'yes' : 'no'}">${ok ? '✓' : '✗'}</span> <b>V∖S is ${ok ? '' : 'not '}a vertex cover of G</b>${ok ? ': every edge has an end outside S.' : `: ${uncovered.map(([u, v]) => `${u}–${v}`).join(', ')} has both ends in S, so V∖S misses it.`}</p>
        <p><span class="tick ${ok ? 'yes' : 'no'}">${ok ? '✓' : '✗'}</span> <b>S is ${ok ? '' : 'not '}a clique in the complement</b>${ok ? ': every pair in S is joined there (green).' : `: the complement has no edge ${missingH.join(', ')}.`}</p>
        <p class="aside">The three ticks always agree. Change S and watch them change together.${ok && k === 3 ? ' Size 3 is the most this graph allows. Can you prove there is no independent set of size 4?' : ''}</p>`;
    }
    svg.addEventListener('click', (e) => {
      const g = e.target.closest('.v-node');
      if (!g) return;
      const id = g.querySelector('text').textContent;
      S.has(id) ? S.delete(id) : S.add(id);
      update();
    });
    svg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const g = e.target.closest('.v-node');
      if (!g) return;
      e.preventDefault();
      const id = g.querySelector('text').textContent;
      S.has(id) ? S.delete(id) : S.add(id);
      update();
      // Keep focus on the same node after the redraw.
      [...svg.querySelectorAll('.v-node')].find((x) => x.querySelector('text').textContent === id && x.closest('svg') === svg)?.focus();
    });
    host.querySelector('[data-a=clear]').onclick = () => { S.clear(); update(); };
    host.querySelector('[data-a=best]').onclick = () => { S.clear(); ['2', '4', '6'].forEach((x) => S.add(x)); update(); };
    S.add('1'); S.add('3');
    update();
  }

  Walk.define('is-vc-clique', () => ({ mount: (host) => mount(host) }));
})();
