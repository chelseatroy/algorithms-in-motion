// The walkthrough engine. A walkthrough is a list of steps, each with a title, some narration and a
// `state`. A chapter's walk script builds the steps by running the real algorithm and recording what it
// does, then supplies a render(ctx, state) that draws one state. Drawing goes through a keyed Stage, so an
// element that exists in two consecutive states is updated in place and its colour and position animate.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const defs = {};

  // ------------------------------------------------------------ keyed SVG stage

  class Stage {
    constructor(svg) {
      this.svg = svg;
      this.els = new Map();
      this.layers = {};
      const d = document.createElementNS(NS, 'defs');
      d.innerHTML = ['idle', 'front', 'cur', 'done', 'ans'].map((s) =>
        `<marker id="v-arrow-${s}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse">` +
        `<path d="M0,0 L10,5 L0,10 z" style="fill:var(--s-${s})"/></marker>`).join('');
      svg.appendChild(d);
      for (const name of ['bg', 'edges', 'nodes', 'labels', 'top']) {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'layer-' + name);
        svg.appendChild(g);
        this.layers[name] = g;
      }
    }
    begin() { this.live = new Set(); }
    // put(key, tag, attrs, opts): create or update the element called `key`. attrs are SVG attributes,
    // except: cls (class), pos ([x, y]: animated translate), text, html (inner markup), parent (a key).
    put(key, tag, attrs = {}, layer = 'nodes') {
      let el = this.els.get(key);
      if (!el || el.tagName !== tag) {
        if (el) el.remove();
        el = document.createElementNS(NS, tag);
        const parent = attrs.parent ? this.els.get(attrs.parent) : this.layers[layer];
        if (attrs.pos) { el.style.transform = `translate(${attrs.pos[0]}px, ${attrs.pos[1]}px)`; }
        if (attrs.fadeIn !== false) {
          el.style.opacity = '0';
          requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = ''; }));
        }
        parent.appendChild(el);
        this.els.set(key, el);
      }
      el.classList.remove('fade-out');
      this.live.add(key);
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'parent' || k === 'fadeIn') continue;
        if (k === 'cls') el.setAttribute('class', v);
        else if (k === 'pos') continue; // applied last, so a style attribute can't wipe it
        else if (k === 'text') { if (el.textContent !== String(v)) el.textContent = v; }
        else if (k === 'html') { if (el.innerHTML !== v) el.innerHTML = v; }
        else if (v === null || v === undefined) el.removeAttribute(k);
        else el.setAttribute(k, v);
      }
      if (attrs.pos) el.style.transform = `translate(${attrs.pos[0]}px, ${attrs.pos[1]}px)`;
      return el;
    }
    end() {
      for (const [key, el] of this.els) {
        if (this.live.has(key)) continue;
        this.els.delete(key);
        el.classList.add('fade-out');
        setTimeout(() => el.remove(), 360);
      }
    }
  }

  // ------------------------------------------------------------ drawing helpers

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const draw = {
    esc,
    // A graph. G = {nodes: {id: {x, y, label?}}, edges: [{u, v, w?, key?}], directed?, r?}
    // st = {node: {id: cls}, edge: {key: cls}, note: {id: text}, notePos: 'above'|'below', edgeLabel: {key: text}}
    graph(S, G, st = {}, prefix = 'g') {
      const r = G.r || 19;
      for (const e of G.edges) {
        const key = e.key || `${e.u}-${e.v}`;
        const a = G.nodes[e.u], b = G.nodes[e.v];
        const cls = (st.edge && st.edge[key]) || '';
        const state = cls.replace('st-', '') || 'idle';
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        let x1 = a.x + ux * r, y1 = a.y + uy * r, x2 = b.x - ux * (r + (G.directed ? 3 : 0)), y2 = b.y - uy * (r + (G.directed ? 3 : 0));
        const bend = e.bend || 0;
        S.put(`${prefix}e:${key}`, 'g', { cls: `v-edge ${cls}` }, 'edges');
        if (bend) {
          const mx = (a.x + b.x) / 2 - uy * bend, my = (a.y + b.y) / 2 + ux * bend;
          S.put(`${prefix}e:${key}:l`, 'path', {
            parent: `${prefix}e:${key}`, d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`,
            'marker-end': G.directed ? `url(#v-arrow-${state === 'bad' ? 'idle' : state})` : null,
          });
        } else {
          S.put(`${prefix}e:${key}:l`, 'line', {
            parent: `${prefix}e:${key}`, x1, y1, x2, y2,
            'marker-end': G.directed ? `url(#v-arrow-${state === 'bad' ? 'idle' : state})` : null,
          });
        }
        const label = st.edgeLabel && st.edgeLabel[key] !== undefined ? st.edgeLabel[key] : e.w;
        if (label !== undefined && label !== null && label !== '') {
          const off = e.labelOff || 0;
          let mx = (a.x + b.x) / 2 - uy * (off + bend * 0.5), my = (a.y + b.y) / 2 + ux * (off + bend * 0.5);
          const t = String(label), w = 9 + t.length * 8;
          S.put(`${prefix}e:${key}:wb`, 'rect', { parent: `${prefix}e:${key}`, cls: 'wt', x: mx - w / 2, y: my - 10, width: w, height: 20, rx: 6 });
          S.put(`${prefix}e:${key}:wt`, 'text', { parent: `${prefix}e:${key}`, x: mx, y: my + 4.5, 'text-anchor': 'middle', text: t });
        }
      }
      for (const [id, n] of Object.entries(G.nodes)) {
        const cls = (st.node && st.node[id]) || '';
        S.put(`${prefix}n:${id}`, 'g', { cls: `v-node ${cls}`, pos: [n.x, n.y] }, 'nodes');
        S.put(`${prefix}n:${id}:c`, 'circle', { parent: `${prefix}n:${id}`, r });
        S.put(`${prefix}n:${id}:t`, 'text', { parent: `${prefix}n:${id}`, cls: 'lbl', y: 5, 'text-anchor': 'middle', text: n.label ?? id });
        const note = st.note && st.note[id];
        if (note !== undefined && note !== null && note !== '') {
          const below = (n.noteBelow ?? (st.notePos === 'below'));
          S.put(`${prefix}n:${id}:note`, 'text', {
            parent: `${prefix}n:${id}`, cls: 'v-note', y: below ? r + 17 : -r - 8, 'text-anchor': 'middle', text: note,
          });
        }
      }
    },
    // A row of cells. items: [{id, v, cls?}] (id keeps a value's cell across steps so swaps animate).
    row(S, items, o) {
      const { x = 0, y = 0, w = 44, h = 40, prefix = 'r', gap = 0 } = o;
      items.forEach((it, i) => {
        const id = it.id ?? i;
        S.put(`${prefix}c:${id}`, 'g', { cls: `v-cell ${it.cls || ''}`, pos: [x + i * (w + gap), y + (it.dy || 0)] }, 'nodes');
        S.put(`${prefix}c:${id}:r`, 'rect', { parent: `${prefix}c:${id}`, width: w, height: h, rx: 5 });
        S.put(`${prefix}c:${id}:t`, 'text', { parent: `${prefix}c:${id}`, x: w / 2, y: h / 2 + 5, 'text-anchor': 'middle', text: it.v });
      });
      if (o.index) {
        items.forEach((_, i) => S.put(`${prefix}ix:${i}`, 'text', {
          cls: 'v-axis mono', x: x + i * (w + gap) + w / 2, y: y + h + 16, 'text-anchor': 'middle', text: (o.indexBase ?? 0) + i,
        }, 'labels'));
      }
    },
    // A pointer (small triangle and a name) above or below a cell.
    ptr(S, key, xc, y, label, o = {}) {
      const below = !!o.below;
      S.put(`p:${key}`, 'g', { cls: `v-ptr ${o.cls || ''}`, pos: [xc, y] }, 'top');
      S.put(`p:${key}:a`, 'path', { parent: `p:${key}`, d: below ? 'M-6,8 L6,8 L0,0 z' : 'M-6,-8 L6,-8 L0,0 z' });
      S.put(`p:${key}:t`, 'text', { parent: `p:${key}`, y: below ? 22 : -12, 'text-anchor': 'middle', text: label });
    },
    // A table of cells. o: {x, y, w, h, rows, cols, val(i,j), cls(i,j), rowLabels, colLabels}
    grid(S, o) {
      const { x = 0, y = 0, w = 40, h = 34, prefix = 't' } = o;
      for (let i = 0; i < o.rows; i++) {
        for (let j = 0; j < o.cols; j++) {
          const v = o.val(i, j);
          S.put(`${prefix}:${i}:${j}`, 'g', { cls: `v-cell ${o.cls ? o.cls(i, j) : ''}`, pos: [x + j * w, y + i * h], fadeIn: false }, 'nodes');
          S.put(`${prefix}:${i}:${j}:r`, 'rect', { parent: `${prefix}:${i}:${j}`, width: w - 2, height: h - 2, rx: 4 });
          S.put(`${prefix}:${i}:${j}:t`, 'text', { parent: `${prefix}:${i}:${j}`, x: (w - 2) / 2, y: h / 2 + 4, 'text-anchor': 'middle', text: v ?? '' });
        }
      }
      (o.colLabels || []).forEach((l, j) => S.put(`${prefix}:cl:${j}`, 'text', { cls: 'v-axis mono', x: x + j * w + w / 2 - 1, y: y - 8, 'text-anchor': 'middle', text: l }, 'labels'));
      (o.rowLabels || []).forEach((l, i) => S.put(`${prefix}:rl:${i}`, 'text', { cls: 'v-axis mono', x: x - 8, y: y + i * h + h / 2 + 4, 'text-anchor': 'end', text: l }, 'labels'));
    },
    text(S, key, x, y, text, o = {}) {
      return S.put(key, 'text', { x, y, cls: o.cls || 'v-cap', 'text-anchor': o.anchor || 'start', text }, o.layer || 'labels');
    },
    // Figure helpers: a labelled box, an arrow, a haloed label, a dashed region.
    box(S, key, x, y, w, h, text, cls = '', layer = 'nodes') {
      S.put(key, 'g', { cls: `v-cell ${cls}`, pos: [x, y] }, layer);
      S.put(`${key}:r`, 'rect', { parent: key, width: w, height: h, rx: 6 });
      S.put(`${key}:t`, 'text', { parent: key, x: w / 2, y: h / 2 + 5, 'text-anchor': 'middle', text, cls: 'mono' });
    },
    arrow(S, key, x1, y1, x2, y2, cls = '') { return S.put(key, 'line', { cls: `v-arrow ${cls}`, x1, y1, x2, y2 }, 'edges'); },
    curve(S, key, d, cls = '') { return S.put(key, 'path', { cls: `v-arrow ${cls}`, d }, 'edges'); },
    label(S, key, x, y, text, cls = '', anchor = 'middle') { return S.put(key, 'text', { cls: `v-title halo ${cls}`, x, y, 'text-anchor': anchor, text }, 'labels'); },
    region(S, key, attrs, cls) { return S.put(key, attrs.rx !== undefined && attrs.ry !== undefined && attrs.cx !== undefined ? 'ellipse' : 'rect', { ...attrs, cls: `v-region ${cls}` }, 'bg'); },
    // HTML chips for a side panel: [{t, cls}]
    chips(label, items) {
      return `<div class="chips"><span class="k">${esc(label)}</span>` +
        (items.length ? items.map((c) => `<span class="chip ${c.cls || ''}">${esc(c.t)}</span>`).join('') : '<span class="k">(empty)</span>') + '</div>';
    },
  };

  // ------------------------------------------------------------ the widget

  // Highlighted source, one element per line, so a code walkthrough can light one up. A string that runs over
  // several lines is closed at each line's end and reopened on the next.
  function codeLines(def) {
    let open = '';
    const src = window.Book ? window.Book.highlight(def.code) : esc(def.code);
    return src.split('\n').map((l, k) => {
      const line = open + l;
      const tags = line.match(/<span class="[^"]*">|<\/span>/g) || [];
      const last = tags[tags.length - 1];
      open = last && last !== '</span>' ? last : '';
      const n = k + (def.first || 1), star = n === def.keyLine;
      return `<span class="ln${star ? ' key' : ''}" data-n="${n}"><i>${star ? '★' : n}</i>${line}${open ? '</span>' : ''}\n</span>`;
    }).join('');
  }

  function mount(host, def) {
    const steps = def.steps;
    host.classList.add('walk');
    if (def.stacked) host.classList.add('stacked');
    if (def.code) host.classList.add('has-code');
    const stage = `<div class="walk-stage"><svg viewBox="0 0 ${def.w} ${def.h}" role="img"></svg></div><div class="walk-side"></div>`;
    const words = '<div class="walk-text" aria-live="polite"><h5></h5><div class="b"></div></div>';
    host.tabIndex = 0;
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', def.title + ' walkthrough. Use the left and right arrow keys to step.');
    host.innerHTML = `
      <div class="walk-head"><h4></h4><span class="count"></span></div>
      <div class="walk-body">
        ${def.code ? `<div class="walk-code"><pre>${codeLines(def)}</pre>${def.keyLine ? '<p class="key-note"><b>★</b> the line to watch</p>' : ''}</div><div>${stage}${words}</div>` : `<div>${stage}</div>${words}`}
      </div>
      <div class="walk-controls">
        <button type="button" data-a="prev">← Back</button>
        <button type="button" data-a="play" class="primary">▶ Play</button>
        <button type="button" data-a="next">Next →</button>
        <input type="range" min="0" max="${steps.length - 1}" value="0" aria-label="Step">
        ${def.controls || ''}
        <span class="keys">← → keys work too</span>
      </div>`;
    host.querySelector('h4').textContent = def.title;
    const svg = host.querySelector('svg');
    svg.setAttribute('aria-label', def.title);
    const S = new Stage(svg);
    const side = host.querySelector('.walk-side');
    const count = host.querySelector('.count');
    const h5 = host.querySelector('h5');
    const body = host.querySelector('.walk-text .b');
    const range = host.querySelector('input[type=range]');
    const prev = host.querySelector('[data-a=prev]');
    const next = host.querySelector('[data-a=next]');
    const play = host.querySelector('[data-a=play]');
    const lines = [...host.querySelectorAll('.walk-code .ln')];
    let i = 0, timer = null;

    function show(k) {
      i = Math.max(0, Math.min(steps.length - 1, k));
      const s = steps[i];
      S.begin();
      const extra = def.render({ S, draw, svg }, s.state, i);
      S.end();
      side.innerHTML = extra || '';
      lines.forEach((l) => l.classList.toggle('on', +l.dataset.n === s.line));
      count.textContent = `Step ${i + 1} of ${steps.length}`;
      h5.textContent = s.title;
      body.innerHTML = s.body;
      if (window.Book) {
        window.Book.math(body);
        body.querySelectorAll('code').forEach((c) => { c.innerHTML = window.Book.highlight(c.textContent); });
      }
      range.value = i;
      prev.disabled = i === 0;
      next.disabled = i === steps.length - 1;
      if (i === steps.length - 1) stop();
    }
    function stop() { clearInterval(timer); timer = null; play.textContent = '▶ Play'; }
    function start() {
      if (i === steps.length - 1) show(0);
      play.textContent = '❚❚ Pause';
      timer = setInterval(() => show(i + 1), def.speed || 1900);
    }
    prev.onclick = () => { stop(); show(i - 1); };
    next.onclick = () => { stop(); show(i + 1); };
    play.onclick = () => (timer ? stop() : start());
    range.oninput = () => { stop(); show(+range.value); };
    host.onkeydown = (e) => {
      if (e.target.closest('select, input[type=text], textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); show(i + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); show(i - 1); }
    };
    // Keep the controls still: reserve room for the tallest step's text (and side panel), so the
    // Back / Next buttons never move out from under a resting cursor. Re-measured when the width
    // changes or late fonts and math arrive.
    const textEl = host.querySelector('.walk-text');
    function reserve() {
      const tw = textEl.clientWidth, sw = side.clientWidth;
      if (!tw) return;
      const hidden = { position: 'absolute', visibility: 'hidden', left: '0', top: '0', minHeight: '0', pointerEvents: 'none' };
      const tc = textEl.cloneNode(true);
      tc.removeAttribute('aria-live');
      Object.assign(tc.style, hidden, { width: tw + 'px' });
      const sc = document.createElement('div');
      sc.className = side.className;
      Object.assign(sc.style, hidden, { width: (sw || tw) + 'px' });
      host.append(tc, sc);
      const tsvg = document.createElementNS(NS, 'svg');
      const tS = new Stage(tsvg);
      const tb = tc.querySelector('.b'), th5 = tc.querySelector('h5');
      let th = 0, sh = 0;
      steps.forEach((st, k) => {
        th5.textContent = st.title;
        tb.innerHTML = st.body;
        if (window.Book) {
          window.Book.math(tb);
          tb.querySelectorAll('code').forEach((c) => { c.innerHTML = window.Book.highlight(c.textContent); });
        }
        th = Math.max(th, Math.ceil(tc.getBoundingClientRect().height)); // round up: offsetHeight rounds, and 0.4px still moves the buttons
        try {
          tS.begin();
          const extra = def.render({ S: tS, draw, svg: tsvg }, st.state, k);
          tS.end();
          sc.innerHTML = extra || '';
          sh = Math.max(sh, extra ? Math.ceil(sc.getBoundingClientRect().height) : 0);
        } catch (e) { /* a render that needs the live page: just skip the side panel */ }
      });
      tc.remove();
      sc.remove();
      textEl.style.minHeight = th + 'px';
      side.style.minHeight = sh ? sh + 'px' : '';
      side.classList.toggle('reserved', !!sh);
    }
    let lastW = 0;
    new ResizeObserver(() => { const w = host.clientWidth; if (w && w !== lastW) { lastW = w; reserve(); } }).observe(host);
    if (document.fonts) document.fonts.ready.then(reserve);
    window.addEventListener('load', reserve, { once: true });

    if (def.onMount) def.onMount(host, { show: () => show(i) });
    show(0);
    reserve();
    return { show, stop, host };
  }

  // A static figure: one drawing and a caption (from the host's data-caption), for explaining a formula.
  function figure(host, def) {
    host.classList.add('vfig');
    host.innerHTML = `<svg viewBox="0 0 ${def.w} ${def.h}" role="img"></svg>`;
    const svg = host.querySelector('svg');
    svg.setAttribute('aria-label', def.title || 'Figure');
    if (def.maxw) svg.style.maxWidth = def.maxw + 'px';
    const S = new Stage(svg);
    S.begin(); def.render({ S, draw, svg }, def.state); S.end();
    if (host.dataset.caption) {
      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.innerHTML = host.dataset.caption;
      host.appendChild(cap);
      if (window.Book) window.Book.math(cap);
    }
  }


  // A player for frames without narration: a chapter's opening reel, or the cover. Back / Play / Next and a
  // frame counter, steady like a walkthrough's. It starts playing when it comes on screen, holds the last
  // frame, then starts over; once the reader steps or pauses, it waits for them. With reduced motion it
  // shows the last frame and waits.
  function player(host, def, o = {}) {
    const frames = def.frames, last = frames.length - 1;
    host.classList.add(o.cls || 'vfig', 'reel');
    host.tabIndex = 0;
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', (def.title || 'Animation') + '. Use the left and right arrow keys to step.');
    host.innerHTML = `<svg viewBox="0 0 ${def.w} ${def.h}" role="img"></svg>
      <div class="reel-bar"><button type="button" data-a="prev">← Back</button><button type="button" data-a="play" class="primary">❚❚ Pause</button><button type="button" data-a="next">Next →</button><span class="count"></span></div>`;
    const svg = host.querySelector('svg');
    svg.setAttribute('aria-label', def.title || 'Animation');
    if (def.maxw) svg.style.maxWidth = def.maxw + 'px';
    const [prev, play, next] = ['prev', 'play', 'next'].map((a) => host.querySelector(`[data-a=${a}]`));
    const count = host.querySelector('.count');
    const S = new Stage(svg);
    const ms = def.ms || 160, hold = def.hold || 3500;
    let i = 0, timer = null, visible = false, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(k) {
      i = Math.max(0, Math.min(last, k));
      S.begin(); def.render({ S, draw, svg }, frames[i], i); S.end();
      count.textContent = `Frame ${i + 1} of ${frames.length}`;
      prev.disabled = i === 0;
      next.disabled = i === last;
      label();
    }
    const label = () => { play.textContent = timer ? '❚❚ Pause' : i === last ? '↻ Play again' : '▶ Play'; };
    function stop() { clearTimeout(timer); timer = null; label(); }
    function tick() {
      if (!host.isConnected) return stop();
      if (i === last) show(0); else show(i + 1);
      timer = setTimeout(tick, i === last ? hold : ms);
      label();
    }
    function start() { if (timer) return; timer = setTimeout(tick, i === last ? 400 : ms); label(); }
    prev.onclick = () => { auto = false; stop(); show(i - 1); };
    next.onclick = () => { auto = false; stop(); show(i + 1); };
    play.onclick = () => { if (timer) { auto = false; stop(); } else { if (i === last) show(0); start(); } };
    host.onkeydown = (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.onclick(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.onclick(); }
    };
    show(auto ? 0 : last);
    new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting);
      if (visible && auto) start(); else if (!visible && timer) { clearTimeout(timer); timer = null; label(); }
    }, { threshold: 0.4 }).observe(host);
    if (host.dataset.caption) {
      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.innerHTML = host.dataset.caption;
      host.appendChild(cap);
      if (window.Book) window.Book.math(cap);
    }
    return { stop: () => { auto = false; stop(); } };
  }
  const reel = (host, def) => player(host, def);

  // The cover: a walkthrough's steps played as frames, with the same controls.
  function loop(host, def, ms = 1400) {
    return player(host, { ...def, frames: def.steps.map((s) => s.state), ms, hold: ms * 2.5, render: (c, st, k) => def.render(c, st, k) }, { cls: 'cover-reel' });
  }

  // Recordings of real Python runs, written by tools/trace.py.
  const traces = {};

  window.Walk = {
    trace(name, data) { if (data) traces[name] = data; return traces[name]; },
    define(name, fn) { defs[name] = fn; },
    has(name) { return name in defs; },
    build(name, host) {
      const def = defs[name]();
      if (def.mount) return def.mount(host, mount);
      if (def.reel) return reel(host, def);
      if (def.figure) return figure(host, def);
      return mount(host, def);
    },
    def(name) { return defs[name](); },
    mount, loop, draw, Stage,
  };
})();
