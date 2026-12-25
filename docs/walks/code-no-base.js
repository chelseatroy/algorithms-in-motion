// total() with its base case deleted, one line at a time, from a recording of the real run (tools/trace.py,
// which follows every nested call here). The line to watch is the only one left: it reads nums[0].
(function () {
  const list = (xs) => `[${xs.join(', ')}]`;

  function steps(T) {
    const out = [], frames = [];
    const add = (line, title, body) => out.push({ line, title, body, state: { frames: frames.map((f) => ({ ...f })) } });
    let failed = false;
    T.events.forEach((e) => {
      const nums = e.vars.nums, me = frames[e.depth];
      if (e.kind === 'call') {
        if (e.depth) frames[e.depth - 1].cls = 'st-front';
        frames.push({ name: `total(${list(nums)})`, cls: 'st-cur', say: '' });
        if (!e.depth) add(e.line, `total(${list(nums)}) starts`, '<p>The two lines of the base case used to come next. Now there\'s only the starred line.</p>');
        if (!nums.length) add(e.line, 'total([]) starts', '<p>The base case would have stopped here and returned 0. Without it, nothing asks whether the list is empty, so this call goes on to the starred line like all the others.</p>');
      } else if (e.kind === 'line' && nums.length) {
        me.say = `${nums[0]} + ?`;
        add(e.line, `nums[0] is ${nums[0]}, so it calls total(${list(nums.slice(1))})`, `<p>It has its first number. To add the rest, it needs <code>total(${list(nums.slice(1))})</code>, so it stops here and waits.</p>`);
      } else if (e.kind === 'error') {
        me.cls = 'st-bad'; me.say = e.error;
        if (!failed) add(e.line, 'nums[0] fails: there is no first item', `<p>Python reads <code>nums[0]</code> before it does anything else on this line, and an empty list doesn't have one:</p><div class="calc">${e.error}: ${e.message}</div>`);
        else if (!e.depth) add(e.line, 'The waiting calls fail too', '<p>Each one was waiting for a number to add, and it got an error instead. So the error passes up through all of them, and the program stops. Python\'s error message lists these same calls, with the one that failed at the bottom. (It shortens repeats.)</p><p>Put the base case back, and <code>total([])</code> returns 0. Then every waiting call can finish.</p>');
        failed = true;
      }
    });
    return out;
  }

  Walk.define('code-no-base', () => {
    const T = Walk.trace('no-base');
    return {
      title: 'total without its base case, line by line', code: T.source, first: T.first, keyLine: 2, w: 350, h: 216, steps: steps(T), speed: 3200,
      render({ S, draw }, st) {
        st.frames.forEach((f, i) => {
          draw.box(S, `c${i}`, 14 + 16 * i, 12 + 50 * i, 160, 38, f.name, f.cls);
          draw.text(S, `s${i}`, 188 + 16 * i, 37 + 50 * i, f.say, { cls: `v-title ${f.cls === 'st-bad' ? 'v-txt-red' : ''}` });
        });
        return '';
      },
    };
  });
})();
