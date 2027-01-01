/* One pass over a list, a value at a time.
 *
 *   input: {list: [...], rule: "inversion"}      pairs with the larger value first, or the question's own test: "L[i] > 2 * L[j]"
 *                                                    ask "how many", "pairs", "is a pair" or "is a pair of indices"
 *          {list: [...], pivot: "first partitioning"}                                        ask "pivots" or "how many pivots": all smaller before, all larger after
 *          {list: [...], find: 99}                                                           binary search, mid = (first + last) // 2; ask "how many" or "compared" */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("scan", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const RULES = { inversion: [1, false], "L[i]>L[j]": [1, false], "L[i]>2*L[j]": [2, false], "L[i]>=2*L[j]": [2, true] };
  const words = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]), s = (n, w) => n + " " + w + (n === 1 ? "" : "s");

  function run(input, ask) {
    const L = input.list, n = L.length, states = [];
    if (n < 2 || n > 16) throw new Error("a list of " + n + " cannot be drawn");
    const add = (say, o) => states.push(Object.assign({ say, tel: [], under: {} }, o));
    let answer, title, kind;
    if (input.rule) {
      kind = "pairs"; title = "Pairs in the wrong order, from left to right";
      const r = RULES[input.rule.replace(/\s/g, "").replace(/·|\\cdot/, "*").replace(/≥|\\geq?/, ">=")];
      if (!r) throw new Error('cannot read the rule "' + input.rule + '"');
      const [k, eq] = r, hit = (a, b) => (eq ? a >= k * b : a > k * b), under = {}, all = [];
      add("Take each value in turn and look only to its right.", { tel: [["Pairs so far", 0]] });
      L.forEach((v, i) => {
        const hits = L.map((_, j) => j).filter(j => j > i && hit(v, L[j]));
        hits.forEach(j => all.push([i, j]));
        under[i] = hits.length;
        add(hits.length ? v + " pairs with " + words(hits.map(j => L[j])) + " to its right: " + s(hits.length, "pair") + "." : i === n - 1 ? v + " is last, so nothing is to its right." : "Nothing to the right of " + v + (k === 1 ? " is smaller." : " is small enough."),
          { at: i, hits, seen: all.length, under: Object.assign({}, under), tel: [["Pairs with " + v, hits.length], ["Pairs so far", all.length]], limit: k > 1 ? v / k : null });
      });
      const counts = L.map((_, i) => under[i]);
      add("Add them up: " + counts.join(" + ") + " = " + all.length + ".", { done: true, under: Object.assign({}, under), seen: all.length, tel: [["Pairs", all.length]] });
      answer = ask === "how many" ? all.length : ask === "is a pair of indices" ? all.map(p => "(" + p.join(",") + ")").join(", ") : all.map(([i, j]) => "(" + L[i] + "," + L[j] + ")").join(", ");
      states.pairs = all; states.k = k; states.eq = eq;
    } else if (input.pivot) {
      kind = "pivots"; title = "Which value could have been the pivot?";
      const ok = [], under = {};
      add("A pivot ends up with only smaller values before it and only larger values after it.", { tel: [["Could be the pivot", 0]] });
      L.forEach((v, i) => {
        const before = L.map((_, j) => j).filter(j => j < i && L[j] > v), after = L.map((_, j) => j).filter(j => j > i && L[j] < v), good = !before.length && !after.length;
        if (good) ok.push(v);
        under[i] = good ? "yes" : "no";
        add(good ? v + " fits: everything before it is smaller and everything after it is larger." : v + " fails: " + (after.length ? words(after.map(j => L[j])) + (after.length > 1 ? " come" : " comes") + " after it but " + (after.length > 1 ? "are" : "is") + " smaller." : words(before.map(j => L[j])) + (before.length > 1 ? " come" : " comes") + " before it but " + (before.length > 1 ? "are" : "is") + " larger."),
          { at: i, good, before: before.map(j => L[j]), after: after.map(j => L[j]), bad: before.concat(after), under: Object.assign({}, under), ok: ok.slice(), tel: [["Could be the pivot", ok.length]] });
      });
      add((ok.length ? words(ok) : "No value") + " could have been the pivot: " + s(ok.length, "value") + ".", { done: true, under: Object.assign({}, under), ok: ok.slice(), tel: [["Could be the pivot", ok.length]] });
      answer = ask === "pivots" ? ok.join(", ") : ok.length;
      states.ok = ok;
    } else {
      kind = "search"; title = "Binary search, one middle at a time";
      let lo = 0, hi = n - 1, found = false;
      const seen = [];
      if (L.some((v, i) => i && L[i - 1] > v)) throw new Error("the list is not sorted");
      add("Look for " + input.find + ". The whole list is open, from index 0 to " + hi + ".", { lo, hi, tel: [["Compared", 0]] });
      while (lo <= hi && !found) {
        const mid = Math.floor((lo + hi) / 2), v = L[mid], was = [lo, hi];
        seen.push(v);
        found = v === input.find;
        if (v < input.find) lo = mid + 1; else if (!found) hi = mid - 1;
        add("The middle of " + was[0] + " and " + was[1] + " is index " + mid + ", which holds " + v + ". " + (found ? "That is the value." : v < input.find ? "It is too small, so the first index becomes " + lo + "." : "It is too large, so the last index becomes " + hi + "."),
          { at: mid, lo: was[0], hi: was[1], next: [lo, hi], found, v, seen: seen.slice(), tel: [["Middle", mid], ["Compared", seen.length]] });
      }
      add("Compared: " + seen.join(", ") + ". That is " + s(seen.length, "value") + (found ? "." : ", and it is not there."), { done: true, found, lo, hi, at: found ? L.indexOf(input.find) : undefined, seen: seen.slice(), tel: [["Compared", seen.length]] });
      answer = ask === "how many" ? seen.length : seen.join(", ");
    }
    const total = states.length - 1, cw = Math.min(40, 340 / n);
    states.forEach((x, i) => { x.i = i; if (i < total) x.ask = kind === "search" ? "Which half stays open?" : kind === "pairs" ? "How many pairs does the next value make?" : "Could the next value be the pivot?"; });
    const x0 = 180 - (n * cw) / 2;
    function draw(x, { label, box, row, key, path }) {
      const role = i => (kind === "search" ? (i === x.at ? (x.found ? "example" : "accent") : i < x.lo || i > x.hi ? "off" : "")
        : i === x.at ? (kind === "pivots" ? (x.good ? "example" : "trap") : "accent") : x.hits && x.hits.includes(i) ? "trap" : x.bad && x.bad.includes(i) ? "trap" : x.at !== undefined && kind === "pairs" && i < x.at ? "off" : x.done && x.ok && x.ok.includes(L[i]) ? "example" : "");
      let h = label(16, 16, x.done ? "The result" : x.at === undefined ? "The list" : kind === "search" ? "Is it " + input.find + "?" : "Take " + L[x.at], "accent", 14, "start");
      if (kind === "pairs" && x.limit) h += label(344, 16, "counts if " + (states.eq ? "at most " : "below ") + +x.limit.toFixed(2), "muted", 12, "end");
      const y = 74, mid = i => x0 + i * cw + cw / 2;
      (x.hits || []).forEach((j, k) => { const up = Math.min(40, 14 + (j - x.at) * 5); h += path("M" + mid(x.at) + " " + (y - 20) + "Q" + (mid(x.at) + mid(j)) / 2 + " " + (y - 20 - up) + " " + mid(j) + " " + (y - 20), "trap", 1.6); });
      h += row(L, (v, i) => {
        const c = role(i), tone = c === "off" ? "" : c;
        return key("c" + i, box(x0 + i * cw + 1, y - 17, cw - 2, 34, tone ? tone + "-wash" : c === "off" ? "none" : "card", tone || "line-2", 4) + label(mid(i), y, v, tone || (c === "off" ? "muted" : "ink"), cw < 26 ? 12 : 15))
          + label(mid(i), y + 28, i, "muted", 12) + (x.under[i] !== undefined ? label(mid(i), y + 48, x.under[i], x.under[i] === "yes" || x.under[i] > 0 ? "example" : "muted", 13) : "");
      });
      if (kind === "search") h += label(16, y + 54, x.seen && x.seen.length ? "Compared: " + x.seen.join(", ") : "Compared: none yet", "ink", 13, "start");
      else h += label(16, y + 72, kind === "pairs" ? "Pairs for each value, " + (x.seen || 0) + " in all" : "Could each value be the pivot?", "muted", 12, "start");
      return h;
    }
    return { title, height: 160, states, draw, answer, kind, list: L, find: input.find, pairs: states.pairs, k: states.k, eq: states.eq, ok: states.ok };
  }
  return { version: 1, run };
});
