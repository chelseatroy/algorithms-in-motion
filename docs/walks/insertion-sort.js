// Insertion sort, with its loop invariant drawn: the left part of the array is always sorted.
(function () {
  const START = [7, 3, 9, 1, 6, 2];
  const W = 66, X0 = 60, Y = 150;

  function trace() {
    const a = START.map((v, k) => ({ id: k, v }));
    const steps = [];
    let comps = 0, shifts = 0;
    const snap = (x = {}) => ({ a: a.map((c) => ({ ...c })), comps, shifts, ...x });
    steps.push({
      title: 'Sort these six numbers',
      body: `<p>Insertion sort works the way many people sort a hand of cards: take the next card and slide it left into place among the cards already in order.</p>
        <p>The blue region is the part that is <b>already sorted</b>. At the start that's just the first number on its own, and a single number is always in order.</p>`,
      state: snap({ sorted: 1 }),
    });
    for (let j = 1; j < a.length; j++) {
      const key = a[j];
      steps.push({
        title: `Pick up ${key.v}`,
        body: `<p>Everything left of position ${j} is sorted (blue). Lift out the next number, <b>${key.v}</b>, and find where it belongs in the blue part.</p>`,
        state: snap({ sorted: j, key: key.id, lifted: true, hole: j }),
      });
      let i = j - 1;
      while (i >= 0) {
        comps++;
        if (a[i].v > key.v) {
          a[i + 1] = a[i];
          shifts++;
          a[i] = key; // the key travels with the hole, so it's drawn above it
          steps.push({
            title: `${a[i + 1].v} > ${key.v}: shift ${a[i + 1].v} right`,
            body: `<p>${a[i + 1].v} is bigger than ${key.v}, so it moves one place right to make room.</p>`,
            state: snap({ sorted: j + 1, key: key.id, lifted: true, cmp: a[i + 1].id }),
          });
          i--;
        } else {
          steps.push({
            title: `${a[i].v} ≤ ${key.v}: stop`,
            body: `<p>${a[i].v} is not bigger than ${key.v}, and everything left of it is smaller still (the blue part is sorted). So ${key.v} goes right after ${a[i].v}.</p>`,
            state: snap({ sorted: j + 1, key: key.id, lifted: true, cmp: a[i].id, stop: true }),
          });
          break;
        }
      }
      if (i < 0) {
        steps.push({
          title: `Nothing left to compare: ${key.v} goes first`,
          body: `<p>${key.v} is smaller than everything in the blue part, so it goes at the very front.</p>`,
          state: snap({ sorted: j + 1, key: key.id, lifted: true }),
        });
      }
      steps.push({
        title: `Drop ${key.v} in: the first ${j + 1} are sorted`,
        body: `<p>Put ${key.v} down. The blue part has grown by one and is still in order. That's the <b>loop invariant</b>: before every round, the first j numbers are sorted. Each round keeps it true and makes the sorted part one longer.</p>`,
        state: snap({ sorted: j + 1, key: key.id }),
      });
    }
    steps.push({
      title: `Sorted: ${comps} comparisons, ${shifts} shifts`,
      body: `<p>When the loop ends, the "sorted part" is the whole array, so the whole array is sorted. The invariant has turned into the answer.</p>
        <p>The amount of work depends on the input: each shift fixes one pair of numbers that was out of order. Already-sorted input needs no shifts at all; reversed input needs the most.</p>`,
      state: snap({ sorted: a.length, done: true }),
    });
    return steps;
  }

  function render({ S, draw }, st) {
    const items = st.a.map((c, k) => ({
      id: c.id, v: c.v,
      dy: st.lifted && c.id === st.key ? -76 : 0,
      cls: st.done ? 'st-ans' : c.id === st.key ? 'st-cur' : c.id === st.cmp ? 'st-front' : k < st.sorted ? 'st-done' : '',
    }));
    S.put('region', 'rect', { x: X0 - 7, y: Y - 7, width: Math.max(0, st.sorted * W + 4), height: 66, rx: 12, cls: `v-region ${st.done ? 'green' : 'blue'}` }, 'bg');
    draw.row(S, items, { x: X0, y: Y, w: W - 8, h: 54, gap: 8, prefix: 'ins', index: true });
    draw.text(S, 'rl', X0 - 4, Y + 98, st.done ? 'all sorted' : `sorted part: the first ${st.sorted}`, { cls: st.done ? 'v-title v-txt-green' : 'v-title v-txt-blue' });
    draw.text(S, 'cnt', 470, 30, `comparisons ${st.comps} · shifts ${st.shifts}`, { cls: 'v-cap', anchor: 'end' });
    return '';
  }

  Walk.define('insertion-sort', () => ({ title: 'Insertion sort and its invariant', w: 480, h: 280, steps: trace(), render, speed: 1500 }));
})();
