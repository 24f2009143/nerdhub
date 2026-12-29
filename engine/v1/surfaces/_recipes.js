/* Recognize bounded inputs, never ids, answer keys or numbers copied out of a solution.
 * A concept shortlists a reader. Only a complete model earns a slot beside the working. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.recipes = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const numbers = s => s.split(",").map(Number);
  const positive = n => n > 0 && n < 1e5;

  function prefix(s, options) {
    const input = /fail \(prefix\) function of the pattern `([a-zA-Z]{2,10})`/.exec(s)
      || /kmp_fail\(p\)` return for `p = '([a-zA-Z]{2,10})'`/.exec(s);
    if (input) return { kind: "prefix", pattern: input[1] };
    if (/statements about the Knuth-Morris-Pratt/.test(s) && /length \$n\$.*length \$m\$/.test(s)
        && options.some(o => /automaton/.test(o))) return { kind: "complexity" };
  }
  function rolling(s) {
    const m = /base 10,.*modulo \$q=(\d{1,3})\$.*false positive.*pattern `(\d{1,5})` in the text `(\d{2,16})`/.exec(s);
    if (m && +m[1] > 1 && m[2].length < m[3].length) return { kind: "rolling", mod: +m[1], pattern: m[2], text: m[3] };
  }
  function skipping(s, options) {
    if (!/worst case.*Boyer-Moore.*skipping/.test(s) || options.length < 2 || options.length > 5) return;
    const pairs = options.map(o => /^\s*`T = '?([a-zA-Z]{2,16})'?`,\s*`P = '?([a-zA-Z]{2,6})'?`$/.exec(o));
    if (pairs.every(m => m && m[1].length > m[2].length && m[1].length === pairs[0][1].length && m[2].length === pairs[0][2].length))
      return { kind: "skipping", pairs: pairs.map(([, text, pattern]) => ({ text, pattern })) };
  }
  function heap(s) {
    const m = /\b(min|max)-heap[^[]*\[([\d, ]+)\]/.exec(s);
    if (!m) return;
    const values = numbers(m[2]), min = m[1] === "min", tail = s.slice(m.index + m[0].length);
    const ops = [];
    if (/\bperform\b/.test(tail) || /operations.*performed/.test(s)) {
      const calls = /delete_(min|max)\(\)|insert\((\d{1,2})\)/g;
      for (const op of tail.matchAll(calls)) {
        if (op[1] && op[1] !== m[1]) return;
        ops.push(op[1] ? null : +op[2]);
      }
      if (/\b\w+\s*\(/.test(tail.replace(calls, ""))) return;
    } else {
      const pair = /elements (\d{1,2}) and (\d{1,2}) are inserted in that order/.exec(tail);
      if (pair) ops.push(+pair[1], +pair[2]);
      const leaves = /leaf nodes after inserting (\d{1,2}) and then performing deleteMin/.exec(tail);
      if (leaves && min) ops.push(+leaves[1], null);
    }
    const all = values.concat(ops.filter(x => x !== null));
    if (ops.length < 1 || ops.length > 4 || values.length < 5 || all.length > 13 || new Set(all).size !== all.length ||
        !all.every(n => Number.isInteger(n) && n > 0 && n < 100) ||
        values.some((n, i) => i && (min ? n < values[(i - 1) >> 1] : n > values[(i - 1) >> 1]))) return;
    return { kind: "heap", min, values, ops, leaves: /leaf nodes/.test(tail) };
  }

  function clusters(s) {
    if (/Lloyd.*second iteration/.test(s)) return nearest(s);
    let points, centers;
    const data = /dataset .*?\{([\d, ]+)\\\}.*Lloyd.*k=(\d).*initial cluster centers at ([\d, ]+)and (\d+)/.exec(s);
    if (data && /sum.*final cluster centers/.test(s)) {
      points = numbers(data[1]);
      centers = numbers(data[3] + data[4]);
      if (centers.length !== +data[2]) return;
    } else if (/real line.*k-means.*k=2.*initial cluster centers/i.test(s)) {
      points = Array.from(s.matchAll(/x_\{(\d+)\}=(\d+)/g), ([, i, n], k) => +i === k + 1 ? +n : NaN);
      centers = Array.from(s.matchAll(/\^\{0\}=x_\{(\d+)\}/g), m => points[+m[1] - 1]);
    }
    const spaced = a => a.every((v, i) => Number.isInteger(v) && v >= 0 && v < 100 && (!i ||
      v > a[i - 1] && v - a[i - 1] >= (a.at(-1) - a[0]) / 12));
    if (points && points.length >= 3 && points.length <= 9 && centers.length >= 2 && centers.length <= 3 &&
        spaced(points) && spaced(centers) && centers.every(c => points.includes(c)) && points.at(-1) > points[0]) {
      const goal = /after iteration 1/.test(s) ? "means" : /objective function.*after convergence/.test(s) ? "loss" : data ? "sum" : null;
      if (goal && !points.some(p => centers.some((v, i) => i && v + centers[i - 1] === 2 * p)))
        return { kind: "clusters", points, centers, goal };
    }
  }

  function nearest(s) {
    const target = /data point \$\((\d+,\d+)\)\$/.exec(s);
    const groups = Array.from(s.matchAll(/C_\{(\d)\}:\\\{\((\d+,\d+)\),\((\d+,\d+)\)\\\}/g));
    if (!target || groups.length !== 3 || groups.some(([_, n], i) => +n !== i + 1)) return;
    const pairs = groups.map(m => m.slice(2).map(numbers)), points = pairs.flat();
    if (!points.every(p => p.every(n => n < 20)) || !points.some(p => p.join() === target[1]) ||
        new Set(points.map(String)).size !== points.length) return;
    const point = numbers(target[1]), means = pairs.map(([a, b]) => a.map((n, i) => (n + b[i]) / 2));
    const squared = means.map(m => m.reduce((sum, v, i) => sum + (v - point[i]) ** 2, 0));
    if (new Set(squared).size === means.length) return { kind: "nearest", point, pairs, means, squared };
  }

  /* f = ax² + bxy + cy² + dx + ey, strictly convex. Reject extra terms and ambiguous schedules. */
  function descent(s) {
    const compact = s.replace(/[\s$]/g, "");
    const f = /f\(x,y\)=(\d?)x\^2(?:\+(\d?)xy)?\+(\d?)y\^2(?:([+-]\d+)x([+-]\d+)y)?(?=[,A-Z])/.exec(compact);
    const start = /initial(?:point|guessof)(?:\(x_0,y_0\)=)?\((-?\d+),(-?\d+)\)/.exec(compact);
    const rate = /\\eta=(0\.\d{1,3}|1|\\dfrac\{1\}\{t\+1\})(?=,|\.[A-Z]|[A-Z])/.exec(compact);
    if (!f || !start || !rate || !/gradient descent/i.test(s)) return;
    const a = +(f[1] || 1), b = f[2] == null ? 0 : +(f[2] || 1), c = +(f[3] || 1);
    const d = +(f[4] || 0), e = +(f[5] || 0), x = +start[1], y = +start[2];
    const count = /second iteration/.test(s) ? 2 : /(?:one|first) iteration/.test(s) ? 1 : 0;
    const factor = /value of \$(\d{0,2})x(?:_1)?\s*\+\s*(\d{0,2})y(?:_1)?\$/.exec(s);
    if (count && a > 0 && 4 * a * c > b * b && [d, e, x, y].every(n => Math.abs(n) <= 50) && +rate[1] !== 0)
      return { kind: "descent", a, b, c, d, e, x, y, rate: Number(rate[1]) || null, count,
        factor: factor && factor[1] === factor[2] ? +(factor[1] || 1) : null };
  }
  function transfer(s) {
    const bus = /bus width of (\d+) bits, clock speed of ([\d.]+) GHz.*DDR.*maximum bandwidth/i.exec(s);
    if (bus && +bus[1] % 8 === 0 && +bus[1] <= 128 && positive(+bus[1]) && positive(+bus[2]))
      return { kind: "clock", bits: +bus[1], ghz: +bus[2] };
    const tower = /away.*at (\d+) kmph.*range is (\d+) km and bandwidth is (\d+) Mbps.*entire bandwidth.*out of the network/.exec(s);
    const meet = /initially (\d+) km apart.*towards each other.*speeds of (\d+) kmph and (\d+) kmph.*constant to (\d+) Mbps.*collide/.exec(s);
    if ((tower || meet) && (tower || meet).slice(1).every(n => positive(+n)) && /Gigabytes/.test(s))
      return tower ? { kind: "travel", km: +tower[2], left: 0, right: +tower[1], mbps: +tower[3] }
        : { kind: "travel", km: +meet[1], left: +meet[2], right: +meet[3], mbps: +meet[4] };
  }
  const readers = new Map([
    ["knuth-morris-pratt", prefix], ["rabin-karp", rolling], ["boyer-moore", skipping],
    ["heap-insert-and-delete", heap], ["iterative-execution-objective-function", clusters],
    ["gradient-descent-algorithm", descent], ["transfer-time-bandwidth-and-latency", transfer]
  ]);
  function match(q) {
    if (!q || q.exam !== "et" || !q.uid || !q.paper || !q.sol || q.sol.keyNote || q.sol.visual || q.sol.figure || q.tag === "[FLAG]") return null;
    const read = readers.get(q.concept);
    if (!read || typeof q.stem !== "string") return null;
    const text = ((q.parent?.text || "") + " " + q.stem).replace(/\s+/g, " ").trim();
    return text.length <= 4096 && read(text, Array.isArray(q.options) ? q.options : []) || null;
  }
  return { match };
});
