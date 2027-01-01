/* One algorithm on one graph, a vertex or an edge at a time.
 *
 *   input: graph   "directed" | "undirected" (or "weighted graph" where the question says no more) | "tree"
 *          edges   as the question writes them: ["A to B 3", ...], ["A-B 4", ...], ["ab 5", ...], ["(A,B,1)", ...], ["G has children K and I", ...]
 *            or matrix: [[0, 1], [1, 0]], with names: ["V_1", ...] when the vertices are not 0, 1, 2 ...
 *          walk    the question's word for it: "BFS", "DFS", "topological", "Prim", "Kruskal", "minimum spanning tree", "Dijkstra", "shortest", "Bellman-Ford",
 *                  "spanning trees" to count them all, the name of a procedure that searches,
 *                  "longest path", "acyclic", "BFS tree", "root vertex", or the test in its loops: "M[p][i] == 1 and M[i][q] == 1"
 *          from    where it starts;  pick: "largest" takes the later neighbour first, any other word the earlier one
 *          orders  the choices to try, as written;  place: {A: [x, y]} the picture's own places (a circle without them)
 *          order and passes for Bellman-Ford;  for a test in loops, given: {B: {p: 1, q: 3}} (one for each result), start: "M[p][q]" where a result starts, rounds: 2 for a call on a call
 *   ask:  walks "order", "possible orders", "possible trees", "level 2", "edge kinds", "cross edges" · topological "how many", "valid orders" · trees of least weight "weight", "how many",
 *         "how many plus weight", "order", "possible orders", "statements" · paths "order", "possible orders", "distance to E", "distances", "vertex 5", "dist of F after D"
 *         · "can be an edge" · "root" · "longest" · "leaves no cycle" · loops "count", "mark", "add" */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("graph-walk", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const N = "[A-Za-z](?:_?\\d)?|\\d+", FORMS = [`^(${N}) (?:to|and) (${N})(?: (-?\\d+))?$`, `^\\(?(${N}) ?[-–→] ?(${N})(?: (?:weight )?(-?\\d+))?\\)?$`, `^\\((${N}), ?(${N})(?:, ?(-?\\d+))?\\)$`, "^([A-Za-z]\\d?)([A-Za-z]\\d?) (-?\\d+)$"].map(f => new RegExp(f));
  /** [from, to, weight] of an edge as a question writes it */
  function edge(text) {
    for (const f of FORMS) { const m = f.exec(text); if (m) return [m[1], m[2], m[3] === undefined ? null : +m[3]]; }
    throw new Error('cannot read the edge "' + text + '"');
  }
  const kids = text => { const m = /^(\w+) has (?:children )?(\w+(?:(?:, | and )\w+)*)$/.exec(text); if (!m) throw new Error('cannot read "' + text + '"'); return m[2].split(/, | and /).map(k => [m[1], k, null]); };
  const words = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]), byName = (a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b) ? a - b : a < b ? -1 : a > b ? 1 : 0);
  const called = v => (/^\d/.test(v) ? "vertex " : "") + v;   /* a vertex named by a number, beside other numbers */
  const list = s => (/[\s,-]/.test(String(s).trim()) ? String(s).split(/[\s,-]+/) : [...String(s)]).filter(Boolean), MANY = 14;

  function run(input, ask) {
    const directed = input.graph === "directed", tree = input.graph === "tree";
    if (!directed && !tree && !/^(?:undirected|weighted) graph$|^undirected$/.test(input.graph)) throw new Error('cannot read the graph "' + input.graph + '"');
    let E;
    if (input.matrix) {
      const M = input.matrix, name = i => (input.names ? input.names[i] : String(i));
      if (M.some(r => r.length !== M.length) || (input.names && input.names.length !== M.length)) throw new Error("the matrix is not square");
      if (!directed && M.some((r, i) => r.some((w, j) => w !== M[j][i]))) throw new Error("the matrix is not symmetric");
      E = M.flatMap((r, i) => r.flatMap((w, j) => (w && (directed || i < j) ? [[name(i), name(j), w]] : [])));
      if (M.every(r => r.every(w => w === 0 || w === 1)) && !/spanning|short|dijkstra/i.test(input.walk)) E.forEach(e => { e[2] = null; });
    } else E = tree ? input.edges.flatMap(kids) : input.edges.map(edge);
    const V = [...new Set(E.flatMap(e => [e[0], e[1]]))].sort(byName), W = E.every(e => e[2] !== null), far = V.length;
    if (far < 2 || far > 12) throw new Error("a graph of " + far + " vertices cannot be drawn");
    const from = input.from === undefined ? undefined : String(input.from);
    if (from !== undefined && !V.includes(from)) throw new Error("no vertex " + from);
    const late = input.pick === "largest", next = v => { const l = E.flatMap(e => (e[0] === v ? [e[1]] : !directed && e[1] === v ? [e[0]] : [])).sort(byName); return late ? l.reverse() : l; };
    const at = (u, v) => E.findIndex(e => (e[0] === u && e[1] === v) || (!directed && e[1] === u && e[0] === v)), nm = i => "(" + E[i][0] + "," + E[i][1] + ")";
    const states = [], add = (say, s) => states.push(Object.assign({ say, tel: [], on: {}, lit: {}, rows: [] }, s));
    const need = c => { if (!c) throw new Error('cannot answer "' + ask + '" with ' + input.walk); };
    const tries = (input.orders || []).map(text => ({ text, seq: list(text) }));
    const w = String(input.walk), out = { asked: ask, V, E, W, directed, from, nm, at, next, tries };
    let answer, title, m;

    if (/^BFS tree/i.test(w)) {
      need(tree && ask === "can be an edge");
      title = "Levels of the BFS tree";
      const level = { [E[0][0]]: 0 }, root = E[0][0], rows = [];
      let now = [root], k = 0;
      E.forEach(e => { if (E.some(f => f[1] === e[0]) === false && e[0] !== root) throw new Error("two roots"); });
      while (now.length) {
        now.forEach(v => { level[v] = k; });
        rows.push(["Level " + k, now.join(", ")]);
        add("Level " + k + ": " + words(now) + ".", { level: k, holds: now.slice(), on: Object.fromEntries(V.filter(v => v in level && level[v] < k).map(v => [v, "example"]).concat(now.map(v => [v, "accent"]))), rows: rows.slice(-2), tel: [["Level", k], ["Vertices here", now.length]] });
        now = now.flatMap(v => E.filter(e => e[0] === v).map(e => e[1])); k++;
      }
      for (const t of tries) {
        const [a, b] = t.seq = t.text.match(/[A-Z]|\d+/g), gap = Math.abs(level[a] - level[b]);
        t.good = gap < 2; t.gap = gap; t.levels = [level[a], level[b]];
        add((gap ? a + " is on level " + level[a] + " and " + b + " on level " + level[b] : a + " and " + b + " are both on level " + level[a]) + ". " + (t.good ? "An edge between them is possible." : "BFS would have reached the lower one sooner, so there is no such edge."), { tried: t, on: { [a]: t.good ? "example" : "trap", [b]: t.good ? "example" : "trap" }, extra: [a, b, t.good], rows: [["Levels", level[a] + " and " + level[b]]], tel: [["Levels apart", gap]] });
      }
      answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
      Object.assign(out, { level });
    } else if (/^(?:BFS|breadth|DFS|depth|search|explore)/i.test(w)) {
      /* a procedure that calls itself goes deep too */
      const deep = !/^b/i.test(w);
      need(from !== undefined || tries.length);
      title = tries.length ? "Can the search go this way?" : deep ? "Depth-first search" : "Breadth-first search";
      const order = [], parent = {}, level = { [from]: 0 }, lit = {}, on = {};
      const show = (cur, extra) => ({ v: cur, order: order.slice(), on: Object.assign({}, on, cur ? { [cur]: "accent" } : {}), lit: Object.assign({}, lit), rows: [["Visited", order.join(", ")], extra], tel: [["Visited", order.length], ["Left", far - order.length]] });
      if (ask === "possible trees") {
        need(!deep && !directed);
        title = "Is each choice a BFS tree?";
        for (const t of tries) {
          t.seq = t.text.replace(/^.*\bedges /, "").split(/, | and /).map(edge).map(([a, b]) => [a, b, at(a, b)]);
          const out_ = t.seq.filter(x => x[2] < 0), kin = v => t.seq.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : []));
          /* some order of the queue in which each vertex brings in exactly its children in the tree */
          const fits = (queue, seen) => { if (!queue.length) return seen.length === far; const [v, ...rest] = queue, fresh = next(v).filter(u => !seen.includes(u)), kids_ = kin(v).filter(u => !seen.includes(u)); if (fresh.length !== kids_.length || fresh.some(u => !kids_.includes(u))) { t.stuck = t.stuck || [v, fresh, kids_]; return false; } const orders_ = (l, k) => (l.length ? l.some((u, i) => orders_(l.filter((_, j) => j !== i), k.concat(u))) : fits(rest.concat(k), seen.concat(k))); return orders_(fresh, []); };
          const why = out_.length ? "the graph has no edge " + out_[0][0] + " to " + out_[0][1] : fits([from], [from]) ? "" : t.seq.length !== far - 1 ? "a tree on " + far + " vertices has " + (far - 1) + " edges, not " + t.seq.length : "when " + t.stuck[0] + " is visited it brings in " + (words(t.stuck[1]) || "nothing") + ", and here it brings in " + (words(t.stuck[2]) || "nothing");
          t.good = !why;
          add("Choice " + (tries.indexOf(t) + 1) + (why ? " fails: " + why + "." : " works: each vertex brings in all its unvisited neighbours."), { tried: t, on: { [from]: "accent" }, lit: Object.fromEntries(t.seq.filter(x => x[2] >= 0).map(x => [x[2], "example"])), extra: out_.length ? [out_[0][0], out_[0][1], false] : undefined, rows: [["Edges", t.seq.length]], tel: [["Possible", t.good ? "yes" : "no"]] });
        }
        answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
      } else if (tries.length) {
        for (const t of tries) { const own = /(Breadth|Depth)[- ]First Search at node (\w+).* (\w+)\.?$/.exec(t.text); if (own) t.seq = list(own[3]); const f = own ? possible(own[1] === "Depth", t.seq, own[2]) : possible(deep, t.seq, from); t.good = !f; if (own) t.way = own[1] === "Depth" ? "DFS from " + own[2] + ": " : "BFS from " + own[2] + ": "; t.fail = f; add((t.way || "") + t.seq.join(", ") + (f ? " fails: " + f + "." : " is possible."), { tried: t, on: Object.fromEntries(t.seq.slice(0, f ? t.bad : far).map(v => [v, "example"]).concat(f ? [[t.seq[t.bad], "trap"]] : [])), rows: [["Order", t.seq.join(", ")]], tel: [["Possible", t.good ? "yes" : "no"]] }); }
        answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
      } else if (!deep) {
        const queue = [from], seen = new Set(queue);
        add("Start at " + from + " and put it in the queue.", Object.assign(show(null, ["Queue", from]), { start: true, queue: [from] }));
        while (queue.length) {
          const v = queue.shift(), found = next(v).filter(u => !seen.has(u));
          order.push(v);
          found.forEach(u => { seen.add(u); parent[u] = v; level[u] = level[v] + 1; queue.push(u); lit[at(v, u)] = "example"; on[u] = "pattern"; });
          add("Visit " + v + ". " + (found.length ? "It adds " + words(found) + " to the queue." : "It adds nothing new."), Object.assign(show(v, ["Queue", queue.join(", ") || "empty"]), { found, queue: queue.slice() }));
          on[v] = "example";
        }
      } else {
        const stack = [], open = [];
        const visit = v => {
          order.push(v); stack.push(v);
          const back = open.length ? stack[stack.length - 2] : undefined, was = open.splice(0);
          if (stack.length > 1) lit[at(stack[stack.length - 2], v)] = "example";
          add(stack.length < 2 ? "Start at " + v + "." : (was.length ? "Go back to " + back + ", then on to " : "From " + back1(stack) + " go on to ") + v + ".", Object.assign(show(v, ["Path from the start", stack.join(", ")]), { up: stack.length > 1 ? stack[stack.length - 2] : undefined, back, start: stack.length < 2 }));
          on[v] = "example";
          for (const u of next(v)) if (!order.includes(u)) { parent[u] = v; visit(u); }
          stack.pop(); open.push(v);
        };
        visit(from);
      }
      if (!tries.length) {
        if (order.length < far && ask !== "root") throw new Error("the walk does not reach every vertex");
        const kinds = {};
        if (deep && directed) {
          const up = v => { const l = []; for (let x = v; x !== undefined; x = parent[x]) l.push(x); return l; };
          E.forEach(([a, b], i) => { kinds[i] = parent[b] === a ? "tree" : up(a).includes(b) ? "back" : up(b).includes(a) ? "forward" : "cross"; });
          if (/edge/.test(ask)) for (const i of Object.keys(kinds)) if (kinds[i] !== "tree") {
            const [a, b] = E[i], k = kinds[i];
            lit[i] = k === "cross" ? "trap" : "accent";
            add(nm(i) + " is a " + k + " edge: " + (k === "back" ? b + " is above " + a + " in the tree." : k === "forward" ? b + " is below " + a + " in the tree." : "neither end is above the other in the tree."), Object.assign(show(null, ["Kind", k]), { kind: k, e: +i, on: Object.assign({}, on, { [a]: "accent", [b]: "accent" }) }));
          }
        }
        const count = k => Object.values(kinds).filter(x => x === k).length;
        const end = s => add(s, Object.assign(show(null, ["Finished", "every vertex"]), { done: true })), seq = "The order is " + order.join(", ") + ".";
        if (ask === "order") end(seq);
        if ((m = /^level (\d+)$/.exec(ask))) { end("Level " + m[1] + " is " + words(V.filter(v => level[v] === +m[1])) + "."); need(!deep); const l = V.filter(v => level[v] === +m[1]); answer = l.join(", "); Object.assign(states[states.length - 1], { asked: +m[1], holds: l, on: Object.fromEntries(V.map(v => [v, l.includes(v) ? "accent" : "example"])), rows: [["Level " + m[1], l.join(", ")]] }); }
        else if (ask === "order") answer = order.join(", ");
        else if (ask === "parents") { answer = order.map(v => v + ":" + (parent[v] === undefined ? -1 : parent[v])).join(", "); end("Each vertex with the one before it: " + answer + "."); }
        else if (ask === "cross edges") { need(deep && directed); const l = Object.keys(kinds).filter(i => kinds[i] === "cross").map(i => nm(+i)); answer = l.join(", "); end((l.length > 1 ? "The cross edges are " : "The only cross edge is ") + words(l) + "."); }
        else { need(ask === "edge kinds" && deep && directed); end("Tree edges " + count("tree") + ", back edges " + count("back") + ", cross edges " + count("cross") + "."); answer = "E_t=" + count("tree") + ", E_b=" + count("back") + ", E_c=" + count("cross"); }
        Object.assign(out, { order, parent, level, kinds, count });
      }
    } else if (/^topological/i.test(w)) {
      need(directed);
      const into = Object.fromEntries(V.map(v => [v, E.filter(e => e[1] === v).map(e => e[0])]));
      if (ask === "how many") {
        title = "Every topological order";
        const all = [], grow = o => { if (o.length === far) { all.push(o); return; } if (all.length > MANY) throw new Error("too many orders to show"); V.forEach(v => { if (!o.includes(v) && into[v].every(u => o.includes(u))) grow(o.concat(v)); }); };
        grow([]);
        if (!all.length) throw new Error("the graph has a cycle");
        const first = V.filter(v => !into[v].length);
        add(words(first) + (first.length > 1 ? " have" : " has") + " no edge coming in, so an order can start there.", { first, on: Object.fromEntries(first.map(v => [v, "accent"])), tel: [["Orders found", 0]] });
        all.forEach((o, k) => add("Order " + (k + 1) + ": " + o.join(", ") + ".", { order: o, k: k + 1, on: Object.fromEntries(V.map(v => [v, "example"])), badge: o, rows: [["Order " + (k + 1), o.join(", ")]], tel: [["Orders found", k + 1]] }));
        add("There is no other: " + all.length + " in all.", { done: true, on: {}, rows: [["In all", all.length]], tel: [["Orders", all.length]] });
        answer = all.length; out.all = all;
      } else {
        need(ask === "valid orders" && tries.length);
        title = "Does every edge go forward?";
        for (const t of tries) {
          if (t.seq.length !== far || V.some(v => !t.seq.includes(v))) throw new Error(t.text + " is not an order of the vertices");
          const back = E.findIndex(([a, b]) => t.seq.indexOf(a) > t.seq.indexOf(b));
          t.good = back < 0; t.back = back;
          add(t.seq.join(", ") + (t.good ? " works: every edge goes forward." : " fails: " + E[back][0] + " to " + E[back][1] + " goes backward."), { tried: t, badge: t.seq, on: t.good ? Object.fromEntries(V.map(v => [v, "example"])) : { [E[back][0]]: "trap", [E[back][1]]: "trap" }, lit: t.good ? {} : { [back]: "trap" }, rows: [["Order", t.seq.join(", ")]], tel: [["Valid", t.good ? "yes" : "no"]] });
        }
        answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
      }
    } else if (/^spanning trees/i.test(w) && !W) {
      need(!directed && ask === "how many");
      title = "Every spanning tree";
      const trees = [], pick = (i, got) => { if (got.length === far - 1) { const g = Object.fromEntries(V.map(v => [v, v])), of = v => (g[v] === v ? v : of(g[v])); if (got.every(k => { const a = of(E[k][0]), b = of(E[k][1]); g[a] = b; return a !== b; })) trees.push(got); return; } if (trees.length <= MANY) for (let k = i; k < E.length; k++) pick(k + 1, got.concat(k)); };
      pick(0, []);
      if (!trees.length || trees.length > MANY) throw new Error("too many trees to show, or none");
      add("A tree on " + far + " vertices takes " + (far - 1) + " of the " + E.length + " edges and closes no cycle.", { begin: true, tel: [["Trees found", 0]] });
      trees.forEach((t, k) => add("Tree " + (k + 1) + ": " + t.map(nm).join(", ") + ".", { tree: k + 1, uses: t, on: Object.fromEntries(V.map(v => [v, "example"])), lit: Object.fromEntries(t.map(i => [i, "example"])), rows: [["Left out", E.map((_, i) => i).filter(i => !t.includes(i)).map(nm).join(", ") || "none"]], tel: [["Trees found", k + 1]] }));
      add("There is no other: " + trees.length + " in all.", { done: true, rows: [["In all", trees.length]], tel: [["Trees", trees.length]] });
      answer = trees.length; out.trees = trees;
    } else if (/spanning|MCST|remain connected|^Prim|^Kruskal/i.test(w)) {
      need(!directed && W);
      const prim = /^Prim/i.test(w);
      title = prim ? "Prim: the lightest edge out of the tree" : "Kruskal: the lightest edge that closes no cycle";
      const join = es => { const g = Object.fromEntries(V.map(v => [v, v])), of = v => (g[v] === v ? v : of(g[v])); for (const i of es) { const a = of(E[i][0]), b = of(E[i][1]); if (a === b) return null; g[a] = b; } return of; };
      const taken = [], lit = {}, sum = () => taken.reduce((x, i) => x + E[i][2], 0), sorted = E.map((_, i) => i).sort((a, b) => E[a][2] - E[b][2] || a - b);
      const view = on => ({ on, lit: Object.assign({}, lit), rows: [["Taken", taken.map(i => E[i][2]).join(" + ") || "none"]], tel: [["Edges taken", taken.length], ["Weight", sum()]], taken: taken.slice() });
      /** can these edges be added in this order? -1, or the place of the first that cannot */
      const rule = seq => { const got = [], inn = new Set([from]); for (let k = 0; k < seq.length; k++) { const i = seq[k]; if (i < 0) return k; const of = join(got), can = sorted.filter(j => (prim ? inn.has(E[j][0]) !== inn.has(E[j][1]) : of(E[j][0]) !== of(E[j][1]))); if (!can.includes(i) || E[i][2] !== E[can[0]][2]) { seq.lighter = can[0]; return k; } got.push(i); inn.add(E[i][0]).add(E[i][1]); } return got.length === far - 1 ? -1 : got.length; };
      if (tries.length) {
        title = (prim ? "Prim" : "Kruskal") + ": is each edge the lightest allowed?";
        for (const t of tries) {
          t.seq = [...t.text.matchAll(/\((\w+), ?(\w+)\)/g)].map(x => at(x[1], x[2]));
          const k = rule(t.seq), i = t.seq[k];
          t.good = k < 0; t.bad = k;
          const why = t.good ? "" : i === undefined || i < 0 ? "is not a tree" : join(t.seq.slice(0, k + 1)) === null ? nm(i) + " closes a cycle" : prim && !t.seq.slice(0, k).concat([-1]).some(j => (j < 0 ? E[i].includes(from) : E[j].slice(0, 2).some(v => E[i].includes(v)))) ? nm(i) + " does not touch the tree" : nm(i) + " has weight " + E[i][2] + ", and " + nm(t.seq.lighter) + " has weight " + E[t.seq.lighter][2];
          t.why = why;
          const l = {}; t.seq.slice(0, t.good ? undefined : k).forEach(j => { l[j] = "example"; }); if (!t.good && i >= 0) l[i] = "trap";
          add(t.seq.map(j => (j < 0 ? "?" : nm(j))).join(", ") + (t.good ? " works." : " fails: " + why + "."), { tried: t, lit: l, rows: [["Weights", t.seq.map(j => (j < 0 ? "?" : E[j][2])).join(", ")]], tel: [["Possible", t.good ? "yes" : "no"]] });
        }
        answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
      } else {
        const start = prim ? from : undefined, inn = new Set(prim ? [from] : []), kin = () => Object.fromEntries([...inn].map(v => [v, "example"])), joined = [];
        need(!prim || from !== undefined);
        add(prim ? "Start the tree at " + from + "." : "Take the edges from the lightest up, weights " + sorted.map(i => E[i][2]).join(", ") + ".", Object.assign(view(prim ? { [start]: "accent" } : {}), { begin: true }));
        if (prim) while (taken.length < far - 1) {
          const can = sorted.filter(j => inn.has(E[j][0]) !== inn.has(E[j][1])), i = can[0];
          if (i === undefined) throw new Error("the graph is not connected");
          const v = inn.has(E[i][0]) ? E[i][1] : E[i][0];
          taken.push(i); lit[i] = "example"; inn.add(v); joined.push(v);
          add("The lightest edge out of the tree is " + nm(i) + ", weight " + E[i][2] + ". It brings in " + v + ".", Object.assign(view(Object.assign(kin(), { [v]: "accent" })), { take: i, v, tie: can.filter(j => E[j][2] === E[i][2]).length > 1 }));
        } else for (const i of sorted) {
          if (taken.length === far - 1) break;
          const of = join(taken), closes = of(E[i][0]) === of(E[i][1]);
          if (!closes) { taken.push(i); lit[i] = "example"; } else lit[i] = "trap";
          inn.add(E[i][0]).add(E[i][1]);
          add(nm(i) + ", weight " + E[i][2] + ": " + (closes ? "it would close a cycle, so skip it." : "take it."), Object.assign(view({ [E[i][0]]: closes ? "trap" : "accent", [E[i][1]]: closes ? "trap" : "accent" }), closes ? { skip: i } : { take: i }));
          if (closes) delete lit[i];
        }
        if (taken.length < far - 1) throw new Error("the graph is not connected");
        const total = sum(), trees = [], ok = Object.fromEntries(V.map(v => [v, "example"]));
        if (/how many|statements/.test(ask)) {
          const combos = (k, i, got, sumw) => { if (sumw > total) return; if (k === 0) { if (sumw === total && join(got)) trees.push(got); return; } for (let j = i; j <= sorted.length - k; j++) combos(k - 1, j + 1, got.concat(sorted[j]), sumw + E[sorted[j]][2]); };
          combos(far - 1, 0, [], 0);
          out.has = i => trees.filter(t => t.includes(i)).length;
          const every = E.map((_, i) => i).filter(i => out.has(i) === trees.length), some = E.map((_, i) => i).filter(i => out.has(i) && !every.includes(i)), nl = {};
          every.forEach(i => { nl[i] = "example"; }); some.forEach(i => { nl[i] = "accent"; });
          Object.assign(out, { every, some });
          if (trees.length > 8) throw new Error("too many trees to show");
          add(trees.length > 1 ? "Some of these can be swapped for another of the same weight: " + words(some.map(nm)) + "." : "No taken edge can be swapped for another of the same weight.", Object.assign(view(ok), { lit: nl, swap: true, rows: [["In all", every.map(nm).join(" ")], ["In some", some.map(nm).join(" ") || "none"]] }));
          if (trees.length > 1) trees.forEach((t, k) => add("Tree " + (k + 1) + " takes " + words(t.filter(i => some.includes(i)).map(nm)) + ".", Object.assign(view(ok), { tree: k + 1, uses: t.filter(i => some.includes(i)), lit: Object.fromEntries(t.map(i => [i, some.includes(i) ? "accent" : "example"])), rows: [["Tree " + (k + 1), t.map(i => E[i][2]).join(" + ") + " = " + total]], tel: [["Trees found", k + 1], ["Weight", total]] })));
        }
        add("The tree weighs " + taken.map(i => E[i][2]).join(" + ") + " = " + total + "." + (trees.length ? " There " + (trees.length > 1 ? "are " + trees.length + " such trees." : "is only one.") : "") + (ask === "how many plus weight" ? " " + trees.length + " + " + total + " = " + (trees.length + total) + "." : ask === "edges left out" ? " Left out: " + E.map((_, i) => i).filter(i => !taken.includes(i)).map(nm).join(", ") + "." : ask === "vertices in order" ? " The order is " + [from].concat(joined).join(", ") + "." : ask === "largest edge" ? " The heaviest edge in it is " + Math.max(...taken.map(i => E[i][2])) + "." : ""), Object.assign(view(ok), { done: true }));
        Object.assign(out, { total, trees, taken, joined, rule });
        answer = ask === "weight" ? total : ask === "how many" ? trees.length : ask === "how many plus weight" ? trees.length + total : ask === "order" ? taken.map(nm).join(", ") : ask === "vertices in order" ? [from].concat(joined).join(", ") : ask === "statements" ? "" : ask === "edges left out" ? E.map((_, i) => i).filter(i => !taken.includes(i)).map(nm).join(", ") : ask === "largest edge" ? Math.max(...taken.map(i => E[i][2])) : null;
        need(answer !== null && (ask !== "vertices in order" || prim));
      }
    } else if (/^(?:Dijkstra|shortest)/i.test(w)) {
      need(W && from !== undefined && E.every(e => e[2] >= 0));
      title = "Dijkstra: settle the nearest vertex";
      const dist = Object.fromEntries(V.map(v => [v, v === from ? 0 : Infinity])), via = {}, order = [], log = [], orders = [];
      const cost = (u, v) => Math.min(...E.flatMap(e => ((e[0] === u && e[1] === v) || (!directed && e[1] === u && e[0] === v) ? [e[2]] : [])));
      const view = cur => ({ order: order.slice(), dist: Object.assign({}, dist), on: Object.assign(Object.fromEntries(order.map(v => [v, "example"])), cur ? { [cur]: "accent" } : {}), lit: Object.fromEntries(Object.keys(via).map(v => [at(via[v], v), order.includes(v) ? "example" : "accent"])), rows: [["Settled", order.join(", ") || "none"]], tel: [["Settled", order.length], ["Left", far - order.length]] });
      add((/^\d/.test(from) ? "Vertex " : "") + from + " is at distance 0, and every other vertex is not reached yet.", Object.assign(view(), { begin: true }));
      const stop = (/^dist of \w+ after (\w+)$/.exec(ask) || [])[1];
      while (order.length < far && !(stop && order.includes(stop))) {
        const left = V.filter(v => !order.includes(v)), v = left.reduce((a, b) => (dist[b] < dist[a] ? b : a));
        if (dist[v] === Infinity) throw new Error("the walk does not reach every vertex");
        order.push(v);
        const better = [];
        next(v).forEach(u => { const d = dist[v] + cost(v, u); if (!order.includes(u) && d < dist[u]) { better.push([u, dist[u], d, cost(v, u)]); dist[u] = d; via[u] = v; } });
        log.push(Object.assign({}, dist));
        add("Settle " + v + " at " + dist[v] + ". " + (better.length ? better.map(([u, , d, c], k) => (k ? called(u) : called(u).replace(/^v/, "V")) + " becomes " + dist[v] + " + " + c + " = " + d).join(", ") + "." : "Nothing gets shorter."), Object.assign(view(v), { v, better, d: dist[v] }));
      }
      /* the orders a tie allows */
      const walk = (o, d) => { if (orders.length > 20) return; if (o.length === far) { orders.push(o.join(", ")); return; } const left = V.filter(v => !o.includes(v)), low = Math.min(...left.map(v => d[v])); left.filter(v => d[v] === low).forEach(v => { const e = Object.assign({}, d); next(v).forEach(u => { e[u] = Math.min(e[u], d[v] + cost(v, u)); }); walk(o.concat(v), e); }); };
      walk([], Object.fromEntries(V.map(v => [v, v === from ? 0 : Infinity])));
      const target = (/^distance to (\w+)$/.exec(ask) || [])[1], road = [];
      for (let x = target; x !== undefined; x = via[x]) road.unshift(x);
      if (target) need(V.includes(target));
      add(target ? "The shortest path to " + target + " is " + road.join(", ") + ", of length " + dist[target] + "." : stop ? "Right after " + stop + " is settled, " + (/^dist of (\w+)/.exec(ask) || [])[1] + " is at " + dist[/^dist of (\w+)/.exec(ask)[1]] + "." : ask === "distances" ? "The distances are " + V.filter(v => v !== from).map(v => dist[v]).join(", ") + "." : (/^vertex (\d+)$/.test(ask) ? "Vertex number " + ask.slice(7) + " is " + order[ask.slice(7) - 1] + ". " : "") + (ask === "possible orders" && orders.length > 1 ? "A tie can go either way, so the order is " + orders.slice(0, 4).join(" or ") + "." : "The order is " + order.join(", ") + "."), Object.assign(view(), { done: true, road, target }, target ? { lit: Object.fromEntries(road.slice(1).map((v, k) => [at(road[k], v), "accent"])), rows: [["Path", road.join(", ")]] } : {}));
      const legs = road.slice(1).map((v, k) => cost(road[k], v));
      if ((m = /^dist of (\w+) after (\w+)$/.exec(ask))) { need(V.includes(m[1]) && V.includes(m[2])); answer = log[order.indexOf(m[2])][m[1]]; out.after = [m[1], m[2], answer]; }
      else answer = target ? dist[target] : ask === "order" || ask === "possible orders" ? order.join(", ") : ask === "distances" ? V.filter(v => v !== from).map(v => dist[v]).join(", ") : (m = /^vertex (\d+)$/.exec(ask)) ? order[m[1] - 1] : null;
      need(answer !== null && answer !== undefined);
      Object.assign(out, { order, dist, orders, road, legs, target });
    } else if (/^root/i.test(w)) {
      need(directed && ask === "root");
      title = "Which vertex reaches every other?";
      const roots = [];
      for (const v of V) {
        const seen = [v]; for (const x of seen) next(x).forEach(u => { if (!seen.includes(u)) seen.push(u); });
        const all = seen.length === far, miss = V.filter(u => !seen.includes(u)); if (all) roots.push(v);
        add("From " + v + (all ? " every vertex can be reached." : " there is no way to " + words(miss) + "."), { v, miss, on: Object.fromEntries(seen.map(u => [u, u === v ? "accent" : "example"]).concat(miss.map(u => [u, "trap"]))), rows: [["Reached", seen.slice().sort(byName).join(", ")]], tel: [["Reached", seen.length + " of " + far]] });
      }
      add("Only " + words(roots) + " reaches every vertex.", { done: true, on: Object.fromEntries(roots.map(v => [v, "accent"])), rows: [["Root", roots.join(", ")]], tel: [["Roots", roots.length]] });
      if (roots.length !== 1) throw new Error(roots.length + " roots");
      answer = roots[0];
    } else if (/^Bellman/i.test(w)) {
      const turn = input.order || [], passes = { one: 1, two: 2, three: 3 }[input.passes] || +input.passes;
      need(W && from !== undefined && turn.length === far && turn.every(v => V.includes(v)) && passes > 0 && passes < 4 && ask === "distances");
      title = "Bellman-Ford: relax every edge, pass by pass";
      const dist = Object.fromEntries(V.map(v => [v, v === from ? 0 : Infinity])), num = n => (n < 0 ? "(" + n + ")" : n);
      add(from + " is at distance 0, and every other vertex is not reached yet.", { begin: true, dist: Object.assign({}, dist), order: [], on: { [from]: "accent" }, tel: [["Pass", 0]] });
      for (let p = 1; p <= passes; p++) for (const v of turn) {
        const better = [], lit = {};
        E.forEach((e, i) => { if (e[0] !== v || dist[v] === Infinity) return; lit[i] = "accent"; const d = dist[v] + e[2]; if (d < dist[e[1]]) { better.push([e[1], dist[e[1]], d, e[2]]); dist[e[1]] = d; lit[i] = "example"; } });
        add("Pass " + p + ", from " + v + ": " + (better.length ? better.map(([u, , d, c]) => called(u) + " becomes " + dist[v] + " + " + num(c) + " = " + d).join(", ") + "." : "nothing gets shorter."), { pass: p, v, better, dist: Object.assign({}, dist), order: [], lit, on: { [v]: "accent" }, tel: [["Pass", p], ["From", v]] });
      }
      answer = turn.filter(v => v !== from).map(v => dist[v]).join(", ");
      add("After " + passes + " passes: " + turn.filter(v => v !== from).map(v => v + " = " + dist[v]).join(", ") + ".", { done: true, dist: Object.assign({}, dist), order: V, on: Object.fromEntries(V.map(v => [v, "example"])), tel: [["Passes", passes]] });
      out.dist = dist;
    } else if (/^longest/i.test(w)) {
      need(directed && ask === "longest" && tries.length);
      title = "Follow each choice edge by edge";
      const long = {}, reach = v => (long[v] === undefined ? (long[v] = Math.max(0, ...next(v).map(u => 1 + reach(u)))) : long[v]), top = Math.max(...V.map(reach));
      for (const t of tries) {
        const gap = t.seq.findIndex((v, k) => k && at(t.seq[k - 1], v) < 0), used = {};
        t.seq.slice(1, gap < 0 ? undefined : gap).forEach((v, k) => { used[at(t.seq[k], v)] = "example"; });
        t.good = gap < 0 && t.seq.length - 1 === top; t.gap = gap;
        add(t.seq.join(", ") + (gap < 0 ? " is a path of " + (t.seq.length - 1) + " edges." : " is not a path: there is no edge " + t.seq[gap - 1] + " to " + t.seq[gap] + "."), { tried: t, lit: used, on: Object.fromEntries(t.seq.slice(0, gap < 0 ? undefined : gap).map(v => [v, "example"]).concat(gap < 0 ? [] : [[t.seq[gap], "trap"]])), rows: [["Path", t.seq.join(", ")]], tel: [["Edges", gap < 0 ? t.seq.length - 1 : "broken"]] });
      }
      const best = tries.filter(t => t.good);
      if (!best.length) throw new Error("no choice is a longest path");
      add("The longest path has " + top + " edges: " + best.map(t => t.seq.join(", ")).join(" and ") + ".", { done: true, lit: Object.fromEntries(best[0].seq.slice(1).map((v, k) => [at(best[0].seq[k], v), "accent"])), on: Object.fromEntries(best[0].seq.map(v => [v, "accent"])), tel: [["Longest", top]] });
      answer = best.map(t => t.text).join(" | ");
    } else if (/^acyclic/i.test(w)) {
      need(directed && ask === "leaves no cycle" && tries.length);
      title = "Take the edge away and look for a cycle";
      /* the first cycle left when one edge is gone */
      const cycle = gone => { const walk = path => { for (const [i, e] of E.entries()) if (i !== gone && e[0] === path[path.length - 1]) { if (e[1] === path[0]) return path.concat(e[1]); if (!path.includes(e[1]) && byName(e[1], path[0]) > 0) { const c = walk(path.concat(e[1])); if (c) return c; } } return null; }; for (const v of V) { const c = walk([v]); if (c) return c; } return null; };
      const ring = (c, tone) => Object.fromEntries(c.slice(1).map((v, k) => [at(c[k], v), tone])), whole = cycle(-1);
      if (!whole) throw new Error("the graph has no cycle");
      add("The graph has the cycle " + whole.join(", ") + ".", { begin: true, cycle: whole, lit: ring(whole, "trap"), on: Object.fromEntries(whole.map(v => [v, "trap"])), rows: [["Cycle", whole.join(", ")]], tel: [["Cycle", "yes"]] });
      for (const t of tries) {
        const e = edge(t.text), i = at(e[0], e[1]), c = i < 0 ? whole : cycle(i);
        if (i < 0) throw new Error("no edge " + t.text);
        t.good = !c;
        add("Without " + e[0] + " to " + e[1] + (c ? " the cycle " + c.join(", ") + " is still there." : " no cycle is left."), { tried: t, cycle: c, gone: i, lit: Object.assign(c ? ring(c, "trap") : {}, { [i]: "accent" }), on: c ? Object.fromEntries(c.map(v => [v, "trap"])) : Object.fromEntries(V.map(v => [v, "example"])), rows: [["Cycle", c ? c.join(", ") : "none"]], tel: [["Cycle", c ? "yes" : "no"]] });
      }
      answer = tries.filter(t => t.good).map(t => t.text).join(" | ");
    } else if (/^\w+\[/.test(w)) {
      need(/^(?:count|mark|add)$/.test(ask) && input.given);
      title = "The test in the loops, edge by edge";
      const terms = [].concat(input.walk).flatMap(x => x.split(/ (?:and|or) /)), either = / or /.test(w), T = terms.map(x => { const a = /^\w+\[(\w)\]\[(\w)\] == ([01])$/.exec(x), b = /^(\w) != (\w)$/.exec(x); if (!a && !b) throw new Error('cannot read the test "' + x + '"'); return a ? { a: a[1], b: a[2], is: +a[3] } : { a: b[1], b: b[2], not: true }; });
      if (either && / and /.test(w)) throw new Error("cannot read a test with both and, or");
      const names = [...new Set(T.flatMap(t => [t.a, t.b]))], results = {};
      /* road[u][v]: the edges a 1 at [u][v] stands for */
      let road = Object.fromEntries(V.map(u => [u, Object.fromEntries(next(u).map(v => [v, [u, v]]))]));
      const hits = bound => { const free = names.filter(n => !(n in bound)), got = [], grow = (k, b) => { if (k === free.length) { const ok = T.map(t => (t.not ? b[t.a] !== b[t.b] : !!road[b[t.a]][b[t.b]] === !!t.is)); if (either ? ok.some(Boolean) : ok.every(Boolean)) got.push([free.map(n => [n, b[n]]), T.flatMap((t, i) => (!t.not && t.is && ok[i] ? [road[b[t.a]][b[t.b]]] : []))]); return; } V.forEach(v => grow(k + 1, Object.assign({}, b, { [free[k]]: v }))); }; grow(0, bound); return got; };
      if (input.rounds) { need(input.rounds === 2 && ask === "mark" && !either); const after = {}; V.forEach(u => { after[u] = Object.assign({}, road[u]); V.forEach(v => { if (!after[u][v]) { const h = hits({ i: u, j: v })[0]; if (h) after[u][v] = h[1].reduce((x, y) => x.concat(y.slice(1))); } }); }); road = after; }
      const say = r => r.join(" to ");
      for (const [name, given] of Object.entries(input.given)) {
        const bound = Object.fromEntries(Object.entries(given).map(([k, v]) => [k, String(v)])), s = input.start ? /\[(\w)\]\[(\w)\]/.exec(input.start) : null, all = hits(bound), pair = s && [bound[s[1]], bound[s[2]]];
        if (Object.values(bound).some(v => !V.includes(v)) || Object.keys(bound).some(k => !names.includes(k)) || (pair && pair.some(v => !v)) || all.length > 12) throw new Error("cannot follow " + name);
        const mark = Object.fromEntries(Object.values(bound).map(v => [v, "accent"])), wires = rs => { const l = {}; rs.forEach(r => r.slice(1).forEach((v, k) => { l[at(r[k], v)] = "example"; })); return l; };
        let n = pair && road[pair[0]][pair[1]] ? 1 : 0;
        const free = names.filter(x => !(x in bound)), row = () => [[name, n]];
        const first = pair ? (n ? say(road[pair[0]][pair[1]]) + (road[pair[0]][pair[1]].length > 2 ? " is marked by the first call" : " is an edge") : "There is no edge " + pair[0] + " to " + pair[1]) + ", so " + name + " starts at " + n + "." : name + " starts at 0.";
        add(first, { name, value: n, starts: true, on: mark, lit: n ? wires([road[pair[0]][pair[1]]]) : {}, rows: row(), tel: [[name, n]] });
        if (!all.length && !(ask === "mark" && n)) add("No " + words(free) + " has " + T.filter(t => !t.not).map(t => (t.is ? "" : "no ") + (bound[t.a] || t.a) + " to " + (bound[t.b] || t.b)).join(either ? " or " : " and ") + ", so " + name + " stays " + n + ".", { name, value: n, none: true, on: mark, lit: {}, rows: row(), tel: [[name, n]] });
        for (const [b, rs] of all) {
          if (ask === "mark" && n) break;
          n = ask === "mark" ? 1 : n + 1;
          add(b.map(([k, v]) => k + " = " + v).join(", ") + " passes: " + words(rs.map(say)) + ". Now " + name + " = " + n + ".", { name, value: n, hit: rs, on: Object.assign({}, mark, Object.fromEntries(b.map(([, v]) => [v, "example"]))), lit: wires(rs), rows: row(), tel: [[name, n]] });
        }
        results[name] = n;
      }
      const keys = Object.keys(results), all = keys.map(k => k + " = " + results[k]).join(", ");
      add("At the end " + all + ".", { done: true, on: {}, lit: {}, rows: [["Result", all]], tel: keys.map(k => [k, results[k]]) });
      answer = keys.length > 1 ? all : results[keys[0]];
      out.results = results;
    } else throw new Error('cannot run "' + w + '"');
    states.forEach(s => { s.say = s.say.replace(/_/g, ""); s.rows = s.rows.map(([a, b]) => [a, String(b).replace(/_/g, "")]); });

    /** why this cannot be an order of the walk, or "" */
    function possible(deep, seq, from) {
      const t = tries.find(x => x.seq === seq);
      if (seq.length !== far || V.some(v => !seq.includes(v))) throw new Error(seq.join(", ") + " is not an order of the vertices");
      if (seq[0] !== from) { t.bad = 0; return "it does not start at " + from; }
      if (deep) {
        const stack = [from];
        for (let k = 1; k < far; k++) {
          while (stack.length && next(stack[stack.length - 1]).every(u => seq.indexOf(u) < k)) stack.pop();
          const top = stack[stack.length - 1];
          if (top === undefined || !next(top).includes(seq[k])) { t.bad = k; return top + " still has " + words(next(top).filter(u => seq.indexOf(u) >= k)) + " to visit, and " + seq[k] + " is not next to it"; }
          stack.push(seq[k]);
        }
        return "";
      }
      let k = 1;
      for (let q = 0; q < far; q++) {
        const v = seq[q], open = next(v).filter(u => seq.indexOf(u) >= k);
        for (const end = k + open.length; k < end; k++) if (!open.includes(seq[k])) { t.bad = k; return v + " still has " + words(next(v).filter(u => seq.indexOf(u) >= k)) + " to visit before " + seq[k]; }
      }
      return "";
    }
    function back1(stack) { return stack[stack.length - 2]; }

    /* places: the question's own, or a circle */
    const P = {}, own = input.place, pts = own ? V.map(v => own[v]) : [];
    if (own && pts.some(p => !p)) throw new Error("a vertex has no place");
    let H;
    if (own) {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(1.12, 316 / (Math.max(...xs) - x0 || 1), 220 / (Math.max(...ys) - y0 || 1));
      const dx = 180 - (k * (Math.max(...xs) - x0)) / 2; H = k * (Math.max(...ys) - y0) + 44;
      V.forEach((v, i) => { P[v] = [dx + k * (xs[i] - x0), 22 + k * (ys[i] - y0)]; });
    } else if (tree) {
      const depth = {}, slot = {}; let leaf = 0; const lay = (v, d) => { depth[v] = d; const c = E.filter(e => e[0] === v).map(e => e[1]); c.forEach(u => lay(u, d + 1)); slot[v] = c.length ? (slot[c[0]] + slot[c[c.length - 1]]) / 2 : leaf++; };
      lay(E[0][0], 0); const deepest = Math.max(...Object.values(depth)); H = deepest * 50 + 48;
      V.forEach(v => { P[v] = [180 + (slot[v] - (leaf - 1) / 2) * Math.min(74, 310 / Math.max(leaf - 1, 1)), 22 + depth[v] * 50]; });
    } else { H = 232; V.forEach((v, i) => { const t = (2 * Math.PI * i) / far - Math.PI / 2; P[v] = [180 + 128 * Math.cos(t), 116 + 92 * Math.sin(t)]; }); }
    const extraRows = Math.max(...states.map(x => x.rows.length)), withDist = states.some(x => x.dist), r = far > 9 ? 12 : 14;
    const last = states.length - 1;
    states.forEach((s, i) => { s.i = i; if (i < last && !s.tried && !states[i + 1].tried) s.ask = states[i + 1].skip !== undefined || states[i + 1].take !== undefined ? "Which edge comes next, and is it taken?" : states[i + 1].done ? undefined : "What comes next?"; });
    const f = n => +n.toFixed(1);
    function draw(s, { label, box, path, key }) {
      let h = "", tags = "";
      const wire = (u, v, c, width, dash) => {
        const [x, y] = P[u], [p, q] = P[v], d = Math.hypot(p - x, q - y) || 1, a = (p - x) / d, b = (q - y) / d, x1 = p - a * (r + 2), y1 = q - b * (r + 2);
        return path("M" + f(x + a * r) + " " + f(y + b * r) + "L" + f(x1) + " " + f(y1), c, width, dash) + (directed ? path("M" + f(x1 - a * 7 - b * 4) + " " + f(y1 - b * 7 + a * 4) + "L" + f(x1) + " " + f(y1) + "L" + f(x1 - a * 7 + b * 4) + " " + f(y1 - b * 7 - a * 4), c, width) : "");
      };
      const spots = [];
      E.forEach(([u, v, wt], i) => {
        const c = s.lit[i];
        h += key("e" + i, wire(u, v, c || "line-2", c ? 3 : 1.6, c === "trap" ? "5 4" : ""));
        if (wt === null) return;
        /* the first place along the edge that no other weight and no vertex is on */
        let best = null;
        for (const t of [0.5, 0.4, 0.6, 0.32, 0.68]) { const x = P[u][0] + t * (P[v][0] - P[u][0]), y = P[u][1] + t * (P[v][1] - P[u][1]), room = Math.min(...spots.map(z => Math.hypot(z[0] - x, z[1] - y)), ...V.map(z => Math.hypot(P[z][0] - x, P[z][1] - y) - 6), 99); if (!best || (best[2] < 19 && room > best[2])) best = [x, y, room]; }
        spots.push(best);
        const ww = String(wt).length * 7 + 6;
        tags += box(f(best[0] - ww / 2), f(best[1] - 8), ww, 16, "card", "none", 4) + label(f(best[0]), f(best[1]), wt, c || "ink", 12);
      });
      if (s.extra) h += wire(s.extra[0], s.extra[1], s.extra[2] ? "example" : "trap", 2.4, "5 4");
      h += tags;
      V.forEach(v => { const c = s.on[v], [x, y] = P[v]; h += key("v" + v, box(f(x - r), f(y - r), 2 * r, 2 * r, "card", "none", r) + box(f(x - r), f(y - r), 2 * r, 2 * r, c ? c + "-wash" : "card", c || "muted", r) + label(f(x), f(y + 0.5), v.replace("_", ""), c || "ink", v.length > 2 ? 12 : 13)); if (s.badge) h += label(f(x + r + 7), f(y - r + 1), s.badge.indexOf(v) + 1, "accent", 12); });
      let y = H + 14;
      if (s.dist) { const cw = Math.min(56, 340 / far); V.forEach((v, i) => { const x = 180 + (i - (far - 1) / 2) * cw, c = s.order.includes(v) ? "example" : s.better && s.better.some(b => b[0] === v) ? "accent" : ""; h += label(f(x), y, v.replace("_", ""), "muted", 12) + box(f(x - cw / 2 + 2), y + 9, f(cw - 4), 24, c ? c + "-wash" : "card", c || "line-2", 4) + label(f(x), y + 21, s.dist[v] === Infinity ? "∞" : s.dist[v], c || "ink", 13); }); y += 50; }
      s.rows.forEach(([a, b], i) => { h += label(14, y + i * 20, a + ": " + b, i ? "muted" : "ink", (a + ": " + b).length * 7.8 > 340 ? 12 : 13, "start"); });
      return h;
    }
    return Object.assign(out, { title, height: Math.ceil(H + 14 + (withDist ? 50 : 0) + extraRows * 20), states, draw, answer });
  }
  return { version: 1, run, edge, kids };
});
