/* Join the two smallest again and again: the best order to merge sorted lists, and Huffman codes.
 *
 *   input: {sizes: [10, 25, ...]}               ask "comparisons": joining a and b costs a + b - 1 in the worst case
 *          {weights: {A: 0.17, B: 0.11, ...}}   ask "bits of A", "bits of ABCDE" (each letter once), "average bits", "total bits" (weight times bits), "lengths"
 *          {weights: [...]}                      weights without letters: ask "total bits"
 *          messages: 100                         with weights that are shares: "message bits" for that many letters
 * Equal weights are joined in the order they stand; a question where that choice matters fails its key check. */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("merging", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const r = n => +n.toFixed(6);
  function run(input, ask) {
    const code = !input.sizes, src = input.sizes || input.weights, names = Array.isArray(src) ? src.map((_, i) => i) : Object.keys(src), n = names.length, plain = Array.isArray(src);
    if (n < 2 || n > 9) throw new Error(n + " parts cannot be drawn");
    const states = [], bits = {}, costs = [];
    names.forEach(k => { bits[k] = 0; });
    let id = 0, pool = names.map(k => ({ w: +src[k], has: [k], id: "g" + id++ }));
    const order = () => pool.sort((a, b) => a.w - b.w || +a.id.slice(1) - +b.id.slice(1));
    const name = g => (plain ? String(g.w) : g.has.join("") + " (" + g.w + ")");
    const add = (say, o) => { order(); states.push(Object.assign({ say, pool: pool.map(g => ({ w: g.w, has: g.has.slice(), id: g.id })), bits: Object.assign({}, bits), costs: costs.slice() }, o)); };
    add((code ? "Order the weights" : "Order the sizes") + " from the smallest: " + order().map(name).join(", ") + ".", { next: [0, 1] });
    while (pool.length > 1) {
      const [a, b] = pool, w = r(a.w + b.w), g = { w, has: a.has.concat(b.has), id: "g" + id++ };
      pool = pool.slice(2).concat(g);
      costs.push(code ? w : w - 1);
      g.has.forEach(k => bits[k]++);
      add("Join " + name(a) + " and " + name(b) + " into " + (plain ? w : g.has.join("") + " (" + w + ")") + (code ? ". Each letter inside gains one bit." : ": " + (w - 1) + " comparisons."), { a: { w: a.w, has: a.has }, b: { w: b.w, has: b.has }, made: g.id, w, cost: costs[costs.length - 1] });
    }
    const total = r(costs.reduce((x, y) => x + y, 0)), m = /^bits of (\w+)$/.exec(ask);
    if (m && [...m[1]].some(k => !(k in bits))) throw new Error("no letter " + m[1]);
    const answer = ask === "comparisons" || ask === "total bits" || ask === "average bits" ? total : ask === "message bits" ? r(total * input.messages) : m ? [...m[1]].reduce((x, k) => x + bits[k], 0) : ask === "lengths" ? names.map(k => bits[k]).join(", ") : null;
    if (answer === null) throw new Error('cannot answer "' + ask + '"');
    const say = ask === "comparisons" ? "Add the costs: " + costs.join(" + ") + " = " + total + "."
      : m ? (m[1].length > 1 ? "Add the code lengths: " + [...m[1]].map(k => bits[k]).join(" + ") + " = " + answer + " bits." : m[1] + " was inside " + answer + " joins, so its code has " + answer + (answer === 1 ? " bit." : " bits."))
      : ask === "lengths" ? "Bits for each letter: " + names.map(k => k + " " + bits[k]).join(", ") + "." : "Add what each join made: " + costs.join(" + ") + " = " + total + "." + (ask === "message bits" ? " For " + input.messages + " letters that is " + answer + " bits." : "");
    states.push(Object.assign({}, states[states.length - 1], { say, done: true, a: undefined, b: undefined, made: undefined }));
    const last = states.length - 1;
    states.forEach((s, i) => { s.i = i; s.tel = [["Groups left", s.pool.length], code ? ["Joined so far", s.costs.length] : ["Comparisons so far", s.costs.reduce((x, y) => x + y, 0)]]; if (i < last) s.ask = "Which two are joined next?"; });
    const shown = code && !plain;
    /* what the joins made, over as many lines as it needs: 43 characters of 13 in the fixed-width font fill a line */
    const sums = c => c.reduce((l, v, i) => { const t = (i ? " + " : "") + v, end = l[l.length - 1]; if ((end + t).length > 43) l.push(t.trim()); else l[l.length - 1] = end + t; return l; }, [(code ? "Made so far: " : "Costs so far: ") + (c.length ? "" : "none")]);
    const deep = Math.max(...states.map(s => sums(s.costs).length)) - 1;
    function draw(s, { label, box, row, key }) {
      const sum = s.pool.reduce((x, g) => x + g.has.length, 0), gap = 6, unit = (340 - gap * (s.pool.length - 1)) / sum;
      let x = 10, h = label(10, 14, s.done ? "Finished" : s.a ? "Joined " + r(s.a.w) + " and " + r(s.b.w) : "Start", "accent", 14, "start");
      h += row(s.pool, (g, i) => {
        const w = g.has.length * unit, c = g.id === s.made ? "example" : !s.done && i < 2 && s.pool.length > 1 ? "accent" : "", at = x;
        x += w + gap;
        return key(g.id, box(at, 34, w, 40, c ? c + "-wash" : "card", c || "line-2", 5) + label(at + w / 2, 54, r(g.w), c || "ink", String(r(g.w)).length * 9 > w - 4 ? 12 : 15)) + (shown ? label(at + w / 2, 86, g.has.join(" "), "muted", 12) : "");
      });
      const y = shown ? 112 : 98;
      h += label(10, y, s.done ? "" : "The two smallest are marked", "muted", 12, "start");
      if (shown) h += label(10, y + 22, "Bits so far", "muted", 12, "start") + row(names, (k, i) => { const cw = 340 / n, on = s.made && s.pool.find(g => g.id === s.made).has.includes(k) || s.done && m && m[1].includes(k); return box(10 + i * cw, y + 32, cw - 4, 28, on ? "example-wash" : "card", on ? "example" : "line-2", 5) + label(10 + i * cw + cw / 2 - 2, y + 46, k + ": " + s.bits[k], on ? "example" : "ink", 14); });
      else sums(s.costs).forEach((t, i) => { h += label(10, y + 22 + i * 18, t, "ink", 13, "start"); });
      return h;
    }
    return { title: code ? "Join the two lightest, again and again" : "Merge the two shortest lists first", height: shown ? 178 : 134 + deep * 18, states, draw, answer, code, plain, names, bits, costs, total, weights: src, message: m ? m[1] : "" };
  }
  return { version: 1, run };
});
