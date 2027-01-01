/* A binary heap, as its list and as its tree. Index i has children 2i + 1 and 2i + 2.
 *
 *   input: {order: "max-heap" | "min-heap", heap: [...], insert: [12, 5]}    ask "list": put each in the last place and let it rise
 *          {order, heap: [...], last: 95}                                     ask "before": undo the insert that ended with this value
 *          {order, heap: [...]}                                               ask "could be last": which values can have been the last insert
 *          {order, lists: [[...], ...]}                                       ask "is a heap": test each parent against its children */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("heap", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const up = i => (i - 1) >> 1, words = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
  function run(input, ask) {
    const max = input.order === "max-heap", states = [];
    if (!max && input.order !== "min-heap") throw new Error('cannot read the order "' + input.order + '"');
    const beats = (a, b) => (max ? a > b : a < b), bigger = max ? "larger" : "smaller";
    const bad = l => l.findIndex((v, i) => i && beats(v, l[up(i)]));
    const add = (say, s) => states.push(Object.assign({ say, marks: {}, tel: [] }, s, { list: s.list.slice() }));
    const check = l => { if (l.length < 2 || l.length > 15) throw new Error("a heap of " + l.length + " cannot be drawn"); };
    let answer, title;
    if (input.lists) {
      title = "Is each parent " + (max ? "at least" : "at most") + " its children?";
      const ok = [];
      input.lists.forEach((l, k) => {
        check(l);
        const i = bad(l), good = i < 0;
        if (good) ok.push(l);
        add(good ? "[" + l.join(", ") + "]: every parent is " + (max ? "at least" : "at most") + " as large as its children. It is a " + input.order + "." : "[" + l.join(", ") + "]: " + l[i] + " sits under " + l[up(i)] + " but is " + bigger + ". Not a " + input.order + ".",
          { list: l, good, child: good ? undefined : l[i], parent: good ? undefined : l[up(i)], n: k + 1, marks: good ? {} : { [i]: "trap", [up(i)]: "trap" }, head: "List " + (k + 1), tel: [["Heaps found", ok.length], ["Lists tested", k + 1]] });
      });
      answer = ok.map(l => l.join(", ")).join(" | ");
      states.ok = ok;
    } else {
      const heap = input.heap.slice();
      check(heap.concat(input.insert || []));
      if (bad(heap) >= 0) throw new Error("the list is not a " + input.order);
      const trail = n => { const t = []; for (let i = n - 1; ; i = up(i)) { t.push(i); if (!i) return t; } };
      if (input.insert) {
        title = "Put it last, then let it rise";
        add("The " + input.order + " to start from.", { list: heap, head: "Start", tel: [["Values", heap.length]] });
        for (const v of input.insert) {
          let i = heap.push(v) - 1;
          const passed = [];
          add(v + " goes in the last place, index " + i + ".", { list: heap, key: v, at: i, passed: [], marks: { [i]: "accent" }, head: "Insert " + v, ask: "Does " + v + " rise?", tel: [["Index of " + v, i], ["Swaps", 0]] });
          while (i && beats(v, heap[up(i)])) {
            const p = up(i), w = heap[p];
            heap[i] = w; heap[p] = v; passed.push(w);
            add(v + " is " + bigger + " than its parent " + w + ", so they swap.", { list: heap, key: v, at: p, over: w, passed: passed.slice(), marks: { [i]: "trap", [p]: "accent" }, head: "Insert " + v, tel: [["Index of " + v, p], ["Swaps", passed.length]] });
            i = p;
          }
          add(i ? v + " stays: its parent " + heap[up(i)] + " is not " + (max ? "smaller" : "larger") + "." : v + " has reached the root.", { list: heap, key: v, at: i, passed: passed.slice(), sits: true, under: i ? heap[up(i)] : undefined, marks: { [i]: "example" }, head: "Insert " + v, tel: [["Index of " + v, i], ["Swaps", passed.length]] });
        }
        answer = heap.join(", ");
      } else {
        const t = trail(heap.length), vals = t.map(i => heap[i]), on = Object.fromEntries(t.map(i => [i, "accent"]));
        add("The heap has " + heap.length + " values, so the last insert started at index " + (heap.length - 1) + ".", { list: heap, head: "The last place", marks: { [heap.length - 1]: "accent" }, tel: [["Last index", heap.length - 1]] });
        add("From there a value can only rise through its parents: " + words(vals) + ". Nothing else moved.", { list: heap, trail: vals, places: t, marks: on, head: "The way up", tel: [["On the way", vals.length]] });
        /* undo the insert that ended at a place on the way: what is below it on the way goes back up one */
        const undo = place => { const l = heap.slice(), k = t.indexOf(place); for (let j = k; j > 0; j--) l[t[j]] = heap[t[j - 1]]; l.pop(); return l; };
        if (ask === "before") {
          title = "Undo the last insert";
          const place = heap.indexOf(input.last), k = t.indexOf(place);
          if (k < 0 || heap.lastIndexOf(input.last) !== place) throw new Error(input.last + " cannot have been the last insert");
          const l = heap.slice();
          for (let j = k; j > 0; j--) {
            l[t[j]] = l[t[j - 1]];
            l[t[j - 1]] = "";
            add(l[t[j]] + " goes back up from index " + t[j - 1] + " to index " + t[j] + ".", { list: l, back: l[t[j]], was: t[j - 1], to: t[j], marks: { [t[j]]: "example", [t[j - 1]]: "accent" }, head: "Take " + input.last + " out", tel: [["Moved back", k - j + 1]] });
          }
          const old = undo(place);
          if (bad(old) >= 0) throw new Error("undoing it does not leave a heap");
          add("The last place goes. Before the insert the heap was [" + old.join(", ") + "].", { list: old, done: true, head: "Before", tel: [["Values", old.length]] });
          answer = old.join(", ");
        } else if (ask === "could be last") {
          title = "Which value can have come last?";
          const can = [];
          for (const i of t) {
            const old = undo(i), good = bad(old) < 0;
            if (good) can.push(heap[i]);
            add(heap[i] + (good ? " can be the last: without it the rest is a " + input.order + "." : " cannot be the last: without it " + old[bad(old)] + " sits under " + old[up(bad(old))] + "."), { list: heap, tried: heap[i], good, old, marks: Object.assign({}, on, { [i]: good ? "example" : "trap" }), head: "Was it " + heap[i] + "?", tel: [["Can be the last", can.length]] });
          }
          const off = heap.filter(v => !vals.includes(v));
          add("Only " + words(can) + " can be the last. The others are off the way up.", { list: heap, done: true, off, marks: Object.fromEntries(t.filter(i => can.includes(heap[i])).map(i => [i, "example"])), head: "The result", tel: [["Can be the last", can.length]] });
          states.can = can;
          answer = can.join(", ");
        } else throw new Error('cannot answer "' + ask + '"');
      }
    }
    const most = Math.max(...states.map(s => s.list.length)), deep = Math.floor(Math.log2(most)), cw = Math.min(40, 340 / most), top = 100;
    states.forEach((s, i) => { s.i = i; });
    function draw(s, { label, box, path, row, key, dot }) {
      const spot = i => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return [((k + 0.5) / 2 ** d) * 340 + 10, top + d * 50]; }, x0 = 180 - (s.list.length * cw) / 2;
      let h = label(16, 14, s.head, s.good === false ? "trap" : "accent", 14, "start");
      h += row(s.list, (v, i) => { const c = s.marks[i], x = x0 + i * cw; return box(x + 1, 28, cw - 2, 28, c ? c + "-wash" : "card", c || "line-2", 4) + label(x + cw / 2, 43, v, c || "ink", cw < 27 ? 12 : 14) + label(x + cw / 2, 67, i, "muted", 12); });
      s.list.forEach((v, i) => { if (i) { const [x, y] = spot(i), [u, w] = spot(up(i)); h += path("M" + u + " " + w + "L" + x + " " + y, s.marks[i] && s.marks[up(i)] ? s.marks[i] : "line-2", s.marks[i] && s.marks[up(i)] ? 2.4 : 1.4); } });
      const r = deep > 2 ? 14 : 16;
      s.list.forEach((v, i) => { const [x, y] = spot(i), c = s.marks[i]; h += key("n" + i, box(x - r, y - r, 2 * r, 2 * r, "card", c || "line-2", r) + (c ? box(x - r, y - r, 2 * r, 2 * r, c + "-wash", c, r) : "") + label(x, y + 1, v, c || "ink", String(v).length > 2 ? 12 : 13)); });
      return h;
    }
    return { title, height: top + deep * 50 + 24, states, draw, answer, max, order: input.order, heap: input.heap, last: input.last, lists: input.lists, ok: states.ok, can: states.can };
  }
  return { version: 1, run };
});
