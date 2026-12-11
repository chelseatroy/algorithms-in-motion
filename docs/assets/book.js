// The book: contents, routing (#chapter-slug), and the interactive pieces of a chapter page.
(function () {
  const here = document.currentScript.src;
  const ROOT = here.slice(0, here.lastIndexOf('/assets/') + 1);

  // ------------------------------------------------------------ contents
  // ready: written. Others show their plan, so the whole scope of the book is visible.
  const PARTS = [
    { name: 'Foundations', blurb: 'How to tell that an algorithm is right, and how fast it is.' },
    { name: 'Design Techniques', blurb: 'Ways to build an algorithm: split the problem, flip coins, or fill in a table.' },
    { name: 'Data Structures for Speed', blurb: 'The parts inside fast algorithms, and the promises each one makes about time.' },
    { name: 'Graphs', blurb: 'Searching, routing, connecting and pushing flow through networks.' },
    { name: 'Optimization', blurb: 'The best answer under constraints, as a walk around a many-sided shape.' },
    { name: 'Hard Problems', blurb: 'What no one knows how to solve fast, how to prove it, and what to do instead.' },
    { name: 'Beyond the Basics', blurb: 'Text, data streams and shapes: algorithms that industry leans on.' },
  ];
  // part: index into PARTS. adv: from the advanced course, so a reader of the first course can skip it.
  const CHAPTERS = [
    { slug: 'history', part: -1, front: true, title: 'A Tree-Ring History', blurb: 'The stories behind the book’s algorithms, placed in time: who needed each answer, and which ideas unlocked which.', walks: [] },

    { slug: 'reasoning', part: 0, title: 'Reasoning About Algorithms', blurb: 'Loop invariants, proofs of correctness, and asymptotic growth.', stories: ['2006: the binary search bug in Java’s library: the midpoint overflowed on very large arrays (company)'], walks: ['insertion-sort', 'fig-reasoning'],
      plan: ['Insertion sort, traced with its loop invariant', 'Big-O, Ω and Θ as "eventually, up to a constant"', 'Watching n log n, n² and 2ⁿ race'] },
    { slug: 'stable-matching', part: 0, title: 'Stable Matching', blurb: 'Gale–Shapley: proposals and rejections until no pair would rather run off together.', stories: ['1962: Gale and Shapley’s stable matching (people)', 'The medical residency match, and Shapley and Roth’s 2012 Nobel prize: the match was run for hospitals'], walks: ['gale-shapley'],
      plan: ['Gale–Shapley, proposal by proposal', 'Why it always ends, and why the result is stable', 'Who the algorithm favors: proposers get their best stable partner', 'The medical residency match'] },

    { slug: 'divide-and-conquer', part: 1, title: 'Divide and Conquer', blurb: 'Merge sort, recurrences, the recursion tree and the master theorem.', walks: ['merge-sort', 'recursion-tree', 'tree-rings', 'fig-dc'],
      plan: ['Merge sort, split and merge animated', 'Recursion trees: where the work lives', 'The master theorem as three tree shapes', 'Karatsuba multiplication', 'Closest pair of points'] },
    { slug: 'fft', part: 1, adv: true, title: 'The Fast Fourier Transform', blurb: 'Multiplying polynomials in O(n log n) by evaluating them at the roots of unity.', stories: ['1965: Cooley and Tukey’s FFT, motivated partly, by Cooley’s own later account, by detecting Soviet nuclear tests (government + company): check against a source other than Cooley', '1805: Gauss’s unpublished version'], walks: ['fft-butterfly'],
      plan: ['Polynomials as coefficients and as values', 'Roots of unity, drawn on the circle', 'The FFT’s divide and conquer, as a butterfly', 'Multiplying big numbers with the FFT'] },
    { slug: 'randomized', part: 1, title: 'Randomized Algorithms', blurb: 'Quicksort, quickselect, and reasoning about expected running time.', stories: ['1946–49: the Monte Carlo method at Los Alamos (government). Ulam’s story of thinking of it on a car ride is his own recollection. Documented: Klara von Neumann wrote the code, in her handwriting, for the first Monte Carlo run on ENIAC in April 1948, and ran it and later runs (Haigh, Priestley and Rope, IEEE Annals of the History of Computing, 2014: https://www.tomandmaria.com/Tom/Writing/LosAlamosBetsOnENIAC.pdf)'], walks: ['partition', 'sort-multiples', 'quicksort-pairs', 'quickselect', 'fig-randomized'] },
    { slug: 'sorting', part: 1, title: 'Sorting', blurb: 'Why no comparison sort beats n log n, and how counting and radix sort get around it by not comparing.', stories: ['1890: Hollerith’s tabulating machines for the US census, the start of punched-card sorting and an ancestor of radix sort (government)', '2015: formal verification finds a bug in Timsort, Python’s sort (people; arrow to Reasoning)'], walks: ['decision-tree', 'radix-sort'],
      plan: ['Insertion, merge and quicksort side by side', 'The decision tree: every comparison sort is one', 'Why the tree needs height n log n', 'Counting sort', 'Radix sort, digit by digit', 'Which sort to reach for'] },
    { slug: 'greedy', part: 1, title: 'Greedy Algorithms', blurb: 'Take the best-looking choice and never look back, and the exchange argument that proves when that works.', stories: ['1952: Huffman coding (people). The term-paper-instead-of-the-final story is Huffman’s own, told to Scientific American in 1991; documented: his 1952 paper, and that Fano’s own earlier method (Shannon–Fano) wasn’t always optimal'], walks: ['interval-scheduling', 'huffman'],
      plan: ['Interval scheduling: earliest finish first', 'Where greedy fails: coins and knapsacks', 'The exchange argument', 'Huffman coding'] },
    { slug: 'dynamic-programming', part: 1, title: 'Dynamic Programming', blurb: 'Subproblems, recurrences and tables: edit distance and knapsack, cell by cell.', stories: ['1950s: Bellman at RAND names “dynamic programming,” by his own 1984 account to hide that he was doing mathematics (government). Treat as his story only: Dreyfus (Operations Research, 2002) dates the start differently, and check whether the Secretary of Defense he blames was even in office yet', '1976: Hunt and McIlroy’s diff, dynamic programming on text (company)'], walks: ['fib-tree', 'fig-dp', 'edit-distance', 'knapsack'] },
    { slug: 'advanced-dp', part: 1, adv: true, title: 'Advanced Dynamic Programming', blurb: 'Knuth’s optimization and divide-and-conquer optimization.', walks: ['dc-opt'],
      plan: ['Monotone optimal split points', 'Divide-and-conquer optimization', 'Knuth’s optimization for optimal BSTs'] },

    { slug: 'hashing', part: 2, title: 'Hashing', blurb: 'Hash tables, collisions and load factor, and why a random hash function stops a flood.', walks: ['fig-hashing'] },
    { slug: 'search-trees', part: 2, title: 'Search Trees', blurb: 'Binary search trees, keeping them balanced, and the B-trees under databases.', stories: ['1970: Bayer and McCreight’s B-trees at Boeing’s research labs, for indexes too big for memory (company)'], walks: ['bst', 'rotations'],
      plan: ['Binary search tree insert, find and delete', 'How sorted input ruins an unbalanced tree', 'Rotations, and red–black or AVL rebalancing', 'B-trees: wide nodes for slow disks'] },
    { slug: 'heaps', part: 2, title: 'Heaps', blurb: 'Priority queues: the smallest item always on top, in O(log n) per push and pop.', walks: ['dijkstra', 'heap', 'fig-heaps'] },
    { slug: 'union-find', part: 2, title: 'Union–Find', blurb: 'Which group is this in? Union by rank and path compression.', walks: ['union-find', 'fig-union-find'] },
    { slug: 'advanced-data-structures', part: 2, adv: true, title: 'Advanced Data Structures', blurb: 'Skip lists, segment trees, tries and advanced hashing.', walks: ['skip-list', 'segment-tree'],
      plan: ['Skip list search, lane by lane', 'Segment tree range queries and updates', 'Tries for prefix search', 'Cuckoo hashing'] },

    { slug: 'graph-search', part: 3, title: 'Graph Search', blurb: 'BFS, DFS, topological order and strongly connected components.', walks: ['fig-graph-search', 'bfs-dfs', 'toposort'],
      plan: ['BFS and DFS side by side on the same graph', 'DFS discovery/finish times and edge types', 'Topological sort from finish times', 'Kosaraju’s strongly connected components'] },
    { slug: 'shortest-paths', part: 3, title: 'Shortest Paths', blurb: 'Dijkstra’s growing frontier, Bellman–Ford’s rounds, and negative cycles.', stories: ['1968: A* for the Shakey robot at SRI'], walks: ['fig-sp', 'dijkstra', 'bellman-ford'] },
    { slug: 'mst', part: 3, title: 'Minimum Spanning Trees', blurb: 'The cut property, Kruskal and Prim.', stories: ['1959: Dijkstra’s paper also solves the spanning-tree problem (arrow from Shortest routes)'], walks: ['fig-mst'],
      plan: ['The cut property, as a draggable cut', 'Kruskal with union–find', 'Prim with a priority queue', 'Kruskal and Prim on the same graph'] },
    { slug: 'network-flow', part: 3, title: 'Network Flow', blurb: 'Residual graphs, augmenting paths, and max-flow = min-cut.', walks: ['fig-network-flow'],
      plan: ['Ford–Fulkerson: augmenting paths in the residual graph', 'Why undoing flow is necessary', 'The min cut that certifies the max flow', 'Bipartite matching as flow'] },

    { slug: 'linear-programming', part: 4, title: 'Linear Programming', blurb: 'Stigler’s cheapest diet: feasible regions, corners, and the simplex method’s walk downhill.', walks: ['fig-linear-programming'] },
    { slug: 'advanced-lp', part: 4, adv: true, title: 'Advanced Linear Programming', blurb: 'Duality, integer programs, and rounding.', stories: ['1939: Kantorovich’s plywood-trust problem in the USSR, linear programming before Dantzig (government)', '1984: Karmarkar’s interior-point method at Bell Labs, which was patented (company)', '1960: Ailsa Land and Alison Doig’s branch and bound for integer programs, Econometrica 28(3) (people): verify affiliation and funding'], walks: ['lp-rounding'],
      plan: ['Primal and dual side by side', 'Weak and strong duality', 'Integer programs and the integrality gap', 'Vertex cover by LP rounding'] },

    { slug: 'np-completeness', part: 5, title: 'NP-Completeness', blurb: 'P, NP, certificates and polynomial-time reductions.', stories: ['1954: Dantzig, Fulkerson and Johnson solve a 49-city traveling-salesman tour at RAND with linear programming: arrows to Linear Programming and to Prim’s 48 capitals'], walks: ['certificate'],
      plan: ['Checking a certificate vs. finding one', 'What a reduction promises, in both directions', 'A first reduction: Independent Set ≤ Vertex Cover', 'The NP-complete family tree'] },
    { slug: 'reductions', part: 5, adv: true, title: 'Intractability and Reductions', blurb: 'Building hard instances out of gadgets: 3SAT to Vertex Cover and friends.', walks: ['fig-red', 'three-sat-vc', 'is-vc-clique', 'karp-tree'] },
    { slug: 'approximation', part: 5, adv: true, title: 'Approximation Algorithms', blurb: 'Provably-close answers: k-center, metric TSP and set cover.', walks: ['k-center', 'tsp-mst'],
      plan: ['Greedy k-center and its factor-2 proof', 'Metric TSP by doubling an MST', 'Greedy set cover and the H(n) bound'] },

    { slug: 'number-theory', part: 6, adv: true, title: 'Number-Theoretic Algorithms', blurb: 'Euclid’s gcd, fast modular exponentiation, RSA and the Miller–Rabin primality test.', stories: ['1977: RSA (people), and GCHQ’s earlier, secret discovery of public-key cryptography, made public in 1997 (government)'], walks: ['euclid', 'mod-exp'],
      plan: ['Euclid’s algorithm, step by step', 'Modular arithmetic on a clock', 'Fast exponentiation by repeated squaring', 'RSA, end to end', 'Miller–Rabin: a randomized primality test'] },
    { slug: 'strings', part: 6, adv: true, title: 'String Algorithms', blurb: 'KMP’s failure function, Rabin–Karp fingerprints, and Aho–Corasick.', stories: ['1968: Thompson’s regular-expression search at Bell Labs, which went into grep (company)', '1975: Aho–Corasick, built into the search program for the Bell Labs technical libraries’ citation index (company)'], walks: ['fig-str', 'kmp', 'rabin-karp', 'kmp-arcs'] },
    { slug: 'streaming', part: 6, adv: true, title: 'Online and Streaming Algorithms', blurb: 'Counting, heavy hitters and sketches with tiny memory; potential functions.', walks: ['misra-gries', 'count-min'],
      plan: ['Morris’s approximate counter', 'Potential functions: the doubling array', 'Misra–Gries heavy hitters', 'Count–Min sketch', 'Bloom filters', 'Multiplicative weights'] },
    { slug: 'geometry', part: 6, adv: true, title: 'Computational Geometry', blurb: 'Convex hulls, sweep lines, Voronoi diagrams and Delaunay triangulations.', walks: ['convex-hull', 'sweep'],
      plan: ['Orientation tests', 'Andrew’s monotone chain convex hull', 'Sweep-line segment intersection', 'Voronoi diagrams and Delaunay triangulations'] },
  ];
  let READY = new Set(['history', 'reasoning', 'divide-and-conquer', 'randomized', 'hashing', 'heaps', 'union-find', 'graph-search', 'mst', 'network-flow', 'dynamic-programming', 'shortest-paths', 'linear-programming', 'reductions', 'strings']);

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } },
  };
  const numbered = () => {
    const out = {};
    PARTS.forEach((p, k) => CHAPTERS.filter((c) => c.part === k).forEach((c, i) => { out[c.slug] = `${k + 1}.${i + 1}`; }));
    return out;
  };
  const NUM = numbered();
  const eyebrow = (c) => c.front ? 'Front matter' : `Part ${c.part + 1} · ${esc(PARTS[c.part].name)} · chapter ${NUM[c.slug]}${c.adv ? ' · Advanced' : ''}`;
  // Old addresses that still work.
  const MOVED = { 'data-structures': 'hashing' };

  // ------------------------------------------------------------ math

  function math(root) {
    if (!window.renderMathInElement) return;
    try {
      renderMathInElement(root, {
        delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
        throwOnError: false,
      });
    } catch (e) { /* leave TeX visible */ }
  }

  // ------------------------------------------------------------ contents rail

  function renderToc(current) {
    const toc = document.getElementById('toc');
    let html = `<a class="home" href="#" ${current ? '' : 'aria-current="page"'}>Contents</a>`;
    html += '<h3>Front matter</h3><ol>' + CHAPTERS.filter((c) => c.front).map((c) =>
      `<li><a href="#${c.slug}" ${c.slug === current ? 'aria-current="page"' : ''}><span class="n"></span><span class="t">${esc(c.title)}</span></a></li>`).join('') + '</ol>';
    for (const [k, p] of PARTS.entries()) {
      html += `<h3><a class="part-link" href="#part-${k + 1}" ${current === 'part-' + (k + 1) ? 'aria-current="page"' : ''}>Part ${k + 1}<b>${esc(p.name)}</b></a></h3><ol>`;
      for (const c of CHAPTERS.filter((c) => c.part === k)) {
        html += `<li class="${READY.has(c.slug) ? '' : 'planned'}"><a href="#${c.slug}" ${c.slug === current ? 'aria-current="page"' : ''}>` +
          `<span class="n">${NUM[c.slug]}</span><span class="t">${esc(c.title)}${c.adv ? ' <i class="adv">Advanced</i>' : ''}</span></a></li>`;
      }
      html += '</ol>';
    }
    toc.innerHTML = html;
  }

  // ------------------------------------------------------------ pages

  function home() {
    const part = (p, k) => `<section class="volume"><h2><a href="#part-${k + 1}">${esc(p.name)}</a></h2><p class="meta">Part ${k + 1} · ${esc(p.blurb)}</p><ul class="chapters">` +
      CHAPTERS.filter((c) => c.part === k).map((c) => `<li><a href="#${c.slug}"><span class="n">${NUM[c.slug]}</span>` +
        `<span><span class="t">${esc(c.title)}${c.adv ? ' <i class="adv">Advanced</i>' : ''}</span><span class="b">${esc(c.blurb)}</span></span>` +
        `<span class="pill ${READY.has(c.slug) ? 'ready' : ''}">${READY.has(c.slug) ? 'Ready' : 'Planned'}</span></a></li>`).join('') +
      '</ul></section>';
    return `<div class="page wide">
      <div class="cover">
        <div>
          <p class="eyebrow">A walkthrough-first algorithms book</p>
          <h1>Algorithms in Motion</h1>
          <p class="lede">Every algorithm in this book runs in front of you, one step at a time, with the reasoning written beside each step. Step forward, step back, predict what happens next, then run the Python yourself.</p>
          <div class="legend" aria-label="Colour key">
            <span><i class="idle"></i>not reached yet</span><span><i class="front"></i>frontier: being considered</span>
            <span><i class="cur"></i>happening right now</span><span><i class="done"></i>finished</span><span><i class="ans"></i>part of the answer</span>
          </div>
          <p style="color:var(--muted);font-size:15px;margin:0">The colours mean the same thing in every walkthrough in the book.</p>
        </div>
        <div class="hero" id="hero"></div>
      </div>
      <div class="how">
        <div><b>Walk through it</b>Each walkthrough is the real algorithm, run and recorded. Step with the buttons or the arrow keys, or press Play.</div>
        <div><b>Predict, then check</b>Yellow cards ask you to commit to a guess before the book shows you. Guessing wrong first is how it sticks.</div>
        <div><b>Run it</b>Code cells run Python right in the page. Edit them, break them, and try your own inputs.</div>
      </div>
      <p class="adv-note">Chapters marked <i class="adv">Advanced</i> go beyond a first course in algorithms.</p>
      <section class="volume front"><h2>Front matter</h2><ul class="chapters">${CHAPTERS.filter((c) => c.front).map((c) =>
        `<li><a href="#${c.slug}"><span class="n"></span><span><span class="t">${esc(c.title)}</span><span class="b">${esc(c.blurb)}</span></span><span class="pill ready">Ready</span></a></li>`).join('')}</ul></section>
      <div class="volumes">${PARTS.map(part).join('')}</div>
    </div>`;
  }

  // A part's opening page: its slices of the tree-ring history, then its chapters.
  function partPage(k) {
    const p = PARTS[k];
    const chapters = CHAPTERS.filter((c) => c.part === k);
    const hasStories = typeof SLICES !== 'undefined' && SLICES.some((x) => x.part === k + 1);
    const history = hasStories ? `<p>Where this part's problems came from: its slices of the <a href="#history">tree-ring history</a>. Each ring is a decade, each dot a story told in one of the chapters below. Click a dot to read it.</p>
      <div class="embed" data-embed="embeds/history-rings.html?part=${k + 1}&title=${encodeURIComponent('Part ' + (k + 1) + ': ' + p.name)}" data-title="Tree-ring history of ${esc(p.name)}"></div>`
      : `<p>None of this part's chapters tells its history yet, so it has no slices in the <a href="#history">tree-ring history</a> so far.</p>`;
    return `<div class="page wide part-page"><p class="eyebrow">Part ${k + 1}</p><h1>${esc(p.name)}</h1>
      <p class="lede">${esc(p.blurb)}</p>
      ${history}
      <ul class="chapters">${chapters.map((c) => `<li><a href="#${c.slug}"><span class="n">${NUM[c.slug]}</span>` +
        `<span><span class="t">${esc(c.title)}${c.adv ? ' <i class="adv">Advanced</i>' : ''}</span><span class="b">${esc(c.blurb)}</span></span>` +
        `<span class="pill ${READY.has(c.slug) ? 'ready' : ''}">${READY.has(c.slug) ? 'Ready' : 'Planned'}</span></a></li>`).join('')}</ul></div>`;
  }

  function plannedPage(c) {
    return `<div class="page"><p class="eyebrow">${eyebrow(c)}</p><h1>${esc(c.title)}</h1>
      <p class="lede">${esc(c.blurb)}</p>
      <div class="planned-box"><h3>This chapter isn’t written yet</h3><p>It's planned with these walkthroughs and sections:</p>
      <ul>${(c.plan || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      ${c.stories && c.stories.length ? `<h3>History for the tree rings</h3><p>Events to add to the <a href="#history">tree-ring history</a> when this chapter is written, once each is checked against a primary source:</p><ul>${c.stories.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p>The finished chapters show what each one will look like: try <a href="#dynamic-programming">Dynamic Programming</a> or <a href="#reductions">Intractability and Reductions</a>.</p></div></div>`;
  }

  // Reading order for Previous / Next: the front matter, then each part's opening page before its chapters.
  const ORDER = [
    ...CHAPTERS.filter((c) => c.front).map((c) => ({ slug: c.slug, title: c.title, label: 'Front matter' })),
    ...PARTS.flatMap((p, k) => [{ slug: `part-${k + 1}`, title: p.name, label: `Part ${k + 1}` },
      ...CHAPTERS.filter((c) => c.part === k).map((c) => ({ slug: c.slug, title: c.title, label: NUM[c.slug] }))]),
  ];
  function pager(slug) {
    const i = ORDER.findIndex((x) => x.slug === slug);
    const p = ORDER[i - 1], n = ORDER[i + 1];
    return `<nav class="pager" aria-label="Chapters">${p ? `<a class="prev" href="#${p.slug}"><span>Previous · ${p.label}</span>${esc(p.title)}</a>` : ''}` +
      `${n ? `<a class="next" href="#${n.slug}"><span>Next · ${n.label}</span>${esc(n.title)}</a>` : ''}</nav>`;
  }

  const loaded = {};
  // Every file the page loads carries the build's version, so a browser never mixes old and new files.
  const V = '?v=' + encodeURIComponent((document.querySelector('meta[name=build]') || {}).content || '');
  function loadScript(src) {
    src += V;
    if (!loaded[src]) {
      loaded[src] = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => resolve(); // a missing walk shows a note rather than breaking the page
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }

  let routeToken = 0;
  async function route() {
    const token = ++routeToken;
    let slug = decodeURIComponent(location.hash.slice(1));
    if (MOVED[slug]) { slug = MOVED[slug]; history.replaceState(null, '', '#' + slug); }
    const main = document.getElementById('main');
    const c = CHAPTERS.find((x) => x.slug === slug);
    document.body.classList.remove('toc-open');
    const pm = /^part-(\d+)$/.exec(slug);
    if (pm && PARTS[pm[1] - 1]) {
      if (window.__heroTimer) { window.__heroTimer.stop(); window.__heroTimer = null; }
      renderToc(slug);
      const k = pm[1] - 1;
      await loadScript(ROOT + 'embeds/history-rings-data.js');
      if (token !== routeToken) return;
      main.innerHTML = partPage(k) + pager(slug);
      document.title = `${PARTS[k].name} · Algorithms in Motion`;
      enhance(main, slug);
      window.scrollTo(0, 0);
      return;
    }
    renderToc(c ? c.slug : null);
    if (!c) {
      main.innerHTML = home();
      document.title = 'Algorithms in Motion';
      await loadScript(ROOT + 'walks/dijkstra.js');
      if (token !== routeToken) return;
      const hero = document.getElementById('hero');
      if (hero && window.Walk && Walk.has('dijkstra-hero')) {
        if (window.__heroTimer) window.__heroTimer.stop();
        window.__heroTimer = Walk.loop(hero, Walk.def('dijkstra-hero'), 1300);
      }
      window.scrollTo(0, 0);
      return;
    }
    if (window.__heroTimer) { window.__heroTimer.stop(); window.__heroTimer = null; }
    document.title = `${c.title} · Algorithms in Motion`;
    if (!READY.has(c.slug)) {
      main.innerHTML = plannedPage(c) + pager(c.slug);
      window.scrollTo(0, 0);
      return;
    }
    main.innerHTML = '<p class="eyebrow">Loading the chapter…</p>';
    let html;
    try {
      const r = await fetch(ROOT + 'chapters/' + c.slug + '.html' + V);
      if (!r.ok) throw new Error(r.status);
      html = await r.text();
    } catch (e) {
      main.innerHTML = `<div class="page"><h1>${esc(c.title)}</h1><p>This chapter couldn't be loaded (${esc(e.message)}).</p></div>`;
      return;
    }
    if (token !== routeToken) return;
    main.innerHTML = `<article class="page prose"><p class="eyebrow">${eyebrow(c)}</p>` +
      html + '</article>' + pager(c.slug);
    window.scrollTo(0, 0);
    await Promise.all((c.walks || []).map((w) => loadScript(ROOT + 'walks/' + w + '.js')));
    if (token !== routeToken) return;
    enhance(main, c.slug);
  }

  // A whole page copied in from elsewhere (embeds/), shown in a frame that grows to fit it. Same origin, so
  // the frame can be measured directly; it carries the build version like every other file.
  function embed(host) {
    const f = document.createElement('iframe');
    f.className = 'embed-frame';
    f.title = host.dataset.title || 'Interactive';
    f.loading = 'lazy';
    f.src = ROOT + host.dataset.embed + (host.dataset.embed.includes('?') ? '&' : '?') + V.slice(1);
    const fit = () => { try { f.style.height = f.contentDocument.documentElement.scrollHeight + 'px'; } catch (e) { /* not same origin */ } };
    f.onload = () => {
      fit();
      try { new ResizeObserver(fit).observe(f.contentDocument.body); } catch (e) { /* older browser: the first fit stands */ }
    };
    host.appendChild(f);
  }

  function enhance(root, chapter) {
    root.querySelectorAll('[data-embed]').forEach(embed);
    root.querySelectorAll('[data-walk]').forEach((host) => {
      const name = host.dataset.walk;
      if (window.Walk && Walk.has(name)) {
        try { Walk.build(name, host); } catch (e) { host.textContent = 'This walkthrough failed to start: ' + e.message; console.error(e); }
      } else host.innerHTML = `<p class="note">The walkthrough “${esc(name)}” didn't load.</p>`;
    });
    math(root);
    setUpPredictions(root, chapter);
    setUpQuizzes(root);
    Py.setUp(root, chapter);
  }

  // ------------------------------------------------------------ predict, then check

  function setUpPredictions(root, chapter) {
    root.querySelectorAll('.predict').forEach((card, n) => {
      const key = `aim-predict:${chapter}:${card.dataset.key || n}`;
      const q = card.innerHTML;
      const reveal = card.querySelector('.reveal');
      reveal.remove();
      card.innerHTML = `<p class="lab">Predict, then check</p><div class="q"></div>
        <textarea aria-label="Your prediction" placeholder="Write your prediction before you look…"></textarea>
        <div class="row"><button type="button" class="btn primary lock">Lock in my prediction</button></div>`;
      const qd = card.querySelector('.q');
      qd.innerHTML = q;
      qd.querySelector('.reveal')?.remove();
      card.appendChild(reveal);
      const ta = card.querySelector('textarea');
      const lock = card.querySelector('.lock');
      const again = document.createElement('button');
      again.type = 'button'; again.className = 'btn'; again.textContent = 'Try again';
      reveal.appendChild(again);
      const show = (locked) => {
        reveal.hidden = !locked; ta.readOnly = locked; lock.hidden = locked;
        lock.disabled = !ta.value.trim();
      };
      const saved = store.get(key);
      if (saved !== null) { ta.value = saved; show(true); } else show(false);
      ta.addEventListener('input', () => { lock.disabled = !ta.value.trim(); });
      lock.addEventListener('click', () => { store.set(key, ta.value); show(true); math(reveal); });
      again.addEventListener('click', () => { store.del(key); show(false); ta.focus(); });
    });
  }

  // ------------------------------------------------------------ check yourself

  function setUpQuizzes(root) {
    root.querySelectorAll('.quiz').forEach((quiz) => {
      const opts = [...quiz.querySelectorAll('.opt')];
      const why = document.createElement('div');
      why.className = 'why'; why.setAttribute('aria-live', 'polite');
      quiz.appendChild(why);
      // Optional <div class="after" hidden>: shown once the reader has picked an answer (e.g. a picture of it).
      const after = quiz.querySelector(':scope > .after');
      if (after) quiz.appendChild(after);
      const lab = document.createElement('p');
      lab.className = 'lab'; lab.textContent = 'Check yourself';
      quiz.prepend(lab);
      opts.forEach((o) => {
        o.type = 'button';
        o.addEventListener('click', () => {
          opts.forEach((x) => x.classList.remove('right', 'wrong'));
          const ok = o.hasAttribute('data-right');
          o.classList.add(ok ? 'right' : 'wrong');
          why.innerHTML = `<span class="verdict">${ok ? 'Yes.' : 'Not quite.'}</span> ${o.dataset.why || ''}`;
          math(why);
          if (after) after.hidden = false;
        });
      });
    });
  }

  // ------------------------------------------------------------ Python syntax colours

  const KEYWORDS = new Set(('and as assert async await break class continue def del elif else except finally for from global if ' +
    'import in is lambda nonlocal not or pass raise return try while with yield match case').split(' '));
  const CONSTANTS = new Set(['True', 'False', 'None']);
  const BUILTINS = new Set(('abs all any bin bool bytes chr dict divmod enumerate filter float format frozenset getattr hasattr hash ' +
    'hex id input int isinstance iter len list map max min next object ord pow print range repr reversed round set slice sorted ' +
    'str sum super tuple type zip self cls ValueError TypeError KeyError IndexError Exception AssertionError').split(' '));
  const TQ = '"""', TS = "'''";
  const TOKEN = new RegExp([
    '(#[^\\n]*)',                                                                         // 1 comment
    `([rRbBfFuU]{0,2}(?:${TQ}[\\s\\S]*?(?:${TQ}|$)|${TS}[\\s\\S]*?(?:${TS}|$)))`,          // 2 triple-quoted string
    `([rRbBfFuU]{0,2}(?:"(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?))`,              // 3 string
    '(@[A-Za-z_][\\w.]*)',                                                                // 4 decorator
    '\\b(\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b',                                    // 5 number
    '\\b([A-Za-z_]\\w*)\\b',                                                              // 6 name
  ].join('|'), 'g');

  function highlight(code) {
    let out = '', last = 0, prevWord = '';
    const span = (cls, text) => `<span class="${cls}">${esc(text)}</span>`;
    for (const m of code.matchAll(TOKEN)) {
      out += esc(code.slice(last, m.index));
      last = m.index + m[0].length;
      if (m[1]) out += span('tk-c', m[1]);
      else if (m[2] || m[3]) out += span('tk-s', m[0]);
      else if (m[4]) out += span('tk-d', m[4]);
      else if (m[5]) out += span('tk-n', m[5]);
      else {
        const w = m[6];
        if (prevWord === 'def' || prevWord === 'class') out += span('tk-f', w);
        else if (KEYWORDS.has(w)) out += span('tk-k', w);
        else if (CONSTANTS.has(w)) out += span('tk-n', w);
        else if (BUILTINS.has(w)) out += span('tk-b', w);
        else out += esc(w);
        prevWord = w;
        continue;
      }
      prevWord = '';
    }
    return out + esc(code.slice(last));
  }

  // ------------------------------------------------------------ runnable Python

  const Py = {
    worker: null, ready: null, n: 0, waiting: new Map(), outs: new Map(),
    start() {
      if (this.worker) return this.ready;
      this.worker = new Worker(ROOT + 'assets/py-worker.js' + V);
      this.ready = new Promise((res, rej) => { this._res = res; this._rej = rej; });
      this.worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') this._res();
        else if (m.type === 'failed') this._rej(new Error(m.error));
        else if (m.type === 'status') document.querySelectorAll('.py .state[data-busy]').forEach((s) => { s.textContent = m.text; });
        else if (m.type === 'out') { const o = this.outs.get(m.id); if (o) o(m.text, m.err); }
        else if (m.type === 'done') { const w = this.waiting.get(m.id); this.waiting.delete(m.id); if (w) w(m.ok); }
      };
      this.worker.onerror = (e) => this._rej(new Error(e.message || 'Python could not start'));
      this.worker.postMessage({ type: 'init' });
      return this.ready;
    },
    run(ns, code, onOut) {
      const id = ++this.n;
      this.outs.set(id, onOut);
      return new Promise((res) => { this.waiting.set(id, res); this.worker.postMessage({ type: 'run', id, ns, code }); });
    },
    setUp(root, chapter) {
      root.querySelectorAll('.py').forEach((cell, k) => {
        const src = cell.querySelector('textarea.src');
        const tests = cell.querySelector('.tests')?.textContent || '';
        const solution = cell.querySelector('.solution')?.textContent || '';
        const original = src.value;
        const bar = document.createElement('div');
        bar.className = 'py-bar';
        bar.innerHTML = `<span class="ttl"></span><span class="state"></span>` +
          `<button type="button" class="btn primary run">▶ Run</button><button type="button" class="btn reset">Reset</button>` +
          (solution ? '<button type="button" class="btn sol">Show a solution</button>' : '');
        bar.querySelector('.ttl').textContent = cell.dataset.title || (cell.classList.contains('exercise') ? 'Your turn' : 'Python');
        cell.prepend(bar);
        const out = document.createElement('pre');
        out.className = 'out';
        cell.appendChild(out);
        const state = bar.querySelector('.state');
        // Colours: a highlighted copy of the code sits under a transparent textarea and follows its scrolling.
        const ed = document.createElement('div');
        ed.className = 'ed';
        const hl = document.createElement('pre');
        hl.className = 'hl';
        hl.setAttribute('aria-hidden', 'true');
        src.before(ed);
        ed.append(hl, src);
        const sync = () => { hl.scrollTop = src.scrollTop; hl.scrollLeft = src.scrollLeft; };
        const paint = () => { hl.innerHTML = highlight(src.value) + '\n'; sync(); };
        src.addEventListener('scroll', sync);
        const fit = () => { src.style.height = 'auto'; src.style.height = Math.min(src.scrollHeight + 4, 640) + 'px'; paint(); };
        fit();
        src.spellcheck = false;
        src.addEventListener('input', fit);
        src.addEventListener('keydown', (e) => {
          if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); src.setRangeText('    ', src.selectionStart, src.selectionEnd, 'end'); }
          if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); go(); }
        });
        const go = async () => {
          out.textContent = '';
          state.dataset.busy = '';
          state.textContent = Py.worker ? 'Running…' : 'Starting Python (about 10 seconds the first time)…';
          try { await Py.start(); } catch (e) {
            delete state.dataset.busy; state.textContent = '';
            out.innerHTML = `<span class="err">Python couldn't start in this browser: ${esc(e.message)}</span>`;
            return;
          }
          state.textContent = 'Running…';
          const write = (t, err) => {
            const span = document.createElement('span');
            if (err) span.className = 'err';
            if (/^All tests passed/.test(t)) span.className = 'pass';
            span.textContent = t;
            out.appendChild(span);
          };
          const code = src.value + (tests ? '\n\n' + tests : '');
          const ok = await Py.run(chapter, code, write);
          delete state.dataset.busy;
          state.textContent = ok ? '✓ ran' : /^✗ Not yet/.test(out.textContent) ? 'not yet' : 'error';
          if (ok && !out.textContent) out.innerHTML = '<span style="color:var(--muted)">(no output)</span>';
        };
        bar.querySelector('.run').addEventListener('click', go);
        bar.querySelector('.reset').addEventListener('click', () => { src.value = original; fit(); out.textContent = ''; state.textContent = ''; });
        bar.querySelector('.sol')?.addEventListener('click', () => { src.value = solution.replace(/^\n/, ''); fit(); });
      });
    },
  };

  // ------------------------------------------------------------ start

  window.Book = { math, highlight, CHAPTERS, ready: (slugs) => { READY = new Set(slugs); } };
  document.querySelector('.toc-toggle').addEventListener('click', () => {
    document.body.classList.toggle('toc-open');
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('load', () => math(document.getElementById('main')));
  route();
})();
