// Runs a chapter's Python cells in Pyodide, off the main thread. Cells in one chapter share a namespace,
// the way cells in one notebook do. Messages in: {type:'init'}, {type:'run', id, ns, code}.
// Messages out: {type:'ready'|'failed'|'status'}, {type:'out', id, text, err}, {type:'done', id, ok}.
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.29.0/full/';
let py = null;
let current = 0;
const spaces = {};
const queue = [];
let busy = false;

async function boot() {
  postMessage({ type: 'status', text: 'Loading Python…' });
  importScripts(PYODIDE + 'pyodide.js');
  py = await loadPyodide({ indexURL: PYODIDE });
  py.setStdout({ batched: (t) => postMessage({ type: 'out', id: current, text: t + '\n' }) });
  py.setStderr({ batched: (t) => postMessage({ type: 'out', id: current, text: t + '\n', err: true }) });
  postMessage({ type: 'ready' });
}

async function run(msg) {
  current = msg.id;
  if (!spaces[msg.ns]) spaces[msg.ns] = py.globals.get('dict')();
  const ns = spaces[msg.ns];
  let ok = true;
  try {
    await py.loadPackagesFromImports(msg.code);
    await py.runPythonAsync(msg.code, { globals: ns });
  } catch (e) {
    ok = false;
    // Show the last frames of a traceback: the user's own lines, not Pyodide's internals.
    const text = String(e.message || e);
    const lines = text.split('\n');
    const start = lines.findIndex((l) => l.includes('File "<exec>"'));
    postMessage({ type: 'out', id: msg.id, err: true, text: (start >= 0 ? 'Traceback (most recent call last):\n' + lines.slice(start).join('\n') : text) });
  }
  postMessage({ type: 'done', id: msg.id, ok });
}

onmessage = async (e) => {
  queue.push(e.data);
  if (busy) return;
  busy = true;
  while (queue.length) {
    const m = queue.shift();
    try {
      if (m.type === 'init') await boot();
      else if (m.type === 'run') await run(m);
    } catch (err) {
      postMessage({ type: 'failed', error: String(err.message || err) });
      if (m.type === 'run') postMessage({ type: 'done', id: m.id, ok: false });
    }
  }
  busy = false;
};
