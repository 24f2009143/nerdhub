/* Trees, Huffman merge forests, and graph algorithms computed directly from the question inputs. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.graphs = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Huffman coding: min-pair merge bars -> binary code lengths & total/average bits. */
  function huffman({ labels, weights, goal, msgLen, word }, { frame, fmt, key, label, box, row }) {
    const pq = weights.map((w, i) => ({ w, name: labels[i], leaves: [i], left: null, right: null }));
    const merges = [], frames = [];
    while (pq.length > 1) {
      pq.sort((a, b) => a.w - b.w || a.name.localeCompare(b.name));
      const a = pq.shift(), b = pq.shift();
      const parent = { w: a.w + b.w, name: a.name + b.name, leaves: a.leaves.concat(b.leaves), left: a, right: b };
      merges.push({ a: a.name, aw: a.w, b: b.name, bw: b.w, sum: parent.w, pool: pq.concat(parent).map(x => [x.name, x.w]).sort((u, v) => u[1] - v[1]) });
      pq.push(parent);
    }
    const depths = new Array(weights.length).fill(0);
    const walk = (n, d) => { if (!n.left && !n.right) depths[n.leaves[0]] = d; else { walk(n.left, d + 1); walk(n.right, d + 1); } };
    walk(pq[0], 0);
    const totalW = weights.reduce((s, x) => s + x, 0);
    const weighted = weights.reduce((s, x, i) => s + x * depths[i], 0);
    const avg = weighted / totalW;
    const maxW = totalW;
    const drawPool = (pool, hiName) => {
      const shown = pool.slice(0, 7);
      return row(shown, ([name, w], i) => {
        const y = 34 + i * 24, on = name === hiName;
        const bw = Math.max(8, 200 * w / maxW);
        return label(14, y, name.length > 6 ? name.slice(0, 5) + "…" : name, on ? "example" : "ink", 12, "start")
          + key("b" + i, box(82, y - 8, bw, 16, on ? "example-wash" : "pattern-wash", on ? "example" : "pattern", 4))
          + label(344, y, fmt(w), on ? "example" : "muted", 12, "end");
      });
    };
    const init = weights.map((w, i) => [labels[i], w]).sort((u, v) => u[1] - v[1]);
    frames.push(frame("Sort symbols by weight. Repeatedly merge the two smallest nodes into one.",
      () => label(16, 15, "Queue (smallest first)", "muted", 12, "start") + drawPool(init, ""),
      [["Symbols", weights.length], ["Total wt", fmt(totalW)]], "Which two combine first?"));
    merges.forEach((m, step) => {
      frames.push(frame(`Merge ${m.a} (${fmt(m.aw)}) + ${m.b} (${fmt(m.bw)}) → ${fmt(m.sum)}.`,
        () => label(16, 15, `Step ${step + 1} · merge two smallest`, "example", 12, "start") + drawPool(m.pool, m.a + m.b),
        [["Merged", fmt(m.sum)], ["Remaining", m.pool.length]], "Which two stay smallest?"));
    });
    const finalMsg = word ? [...word].reduce((s, ch) => s + (depths[labels.indexOf(ch)] || 0), 0) : 0;
    const drawLengths = () => row(labels, (nm, i) => {
      const y = 34 + i * Math.min(24, 158 / labels.length);
      return label(16, y, nm, "ink", 13, "start")
        + row(Array.from({ length: depths[i] }), (_, b) => box(52 + b * 24, y - 8, 20, 16, "example-wash", "example", 3))
        + label(344, y, `${depths[i]} bit${depths[i] === 1 ? "" : "s"} · ${fmt(weights[i])}`, "muted", 12, "end");
    });
    const tel = goal === "msgLen" ? [["Message bits", fmt(avg * msgLen)], ["Avg bits", fmt(avg)]]
      : goal === "wordBits" ? [[`Bits(${word})`, finalMsg], ["Avg bits", fmt(avg)]]
        : [["Avg bits", fmt(avg)], ["Total", fmt(weighted)]];
    frames.push(frame(goal === "msgLen" ? `Average = ${fmt(avg)} bits/char × ${msgLen} chars = ${fmt(avg * msgLen)} bits.`
      : goal === "wordBits" ? `Encode “${word}”: sum of depths = ${finalMsg} bits.`
        : `Weighted depth sum / total weight = ${fmt(avg)} bits per symbol.`,
      () => label(16, 15, "Final code lengths", "example", 12, "start") + drawLengths(), tel, undefined));
    return { title: "Huffman · Merge forest", frames };
  }

  /* Binary tree & AVL height/node bounds and degree balance (n0 = n2 + 1). */
  function bstbounds({ mode, h, n, n1, n2, leaves }, { frame, key, label, box, dot, line, row }) {
    const frames = [];
    if (mode === "bst") {
      const maxN = Math.pow(2, h) - 1, minN = h;
      const drawSkew = () => {
        const count = Math.min(h, 6);
        return label(84, 20, `Min: ${minN} (chain)`, "pattern", 13)
          + row(Array.from({ length: count }), (_, i) => (i ? line(56 + (i - 1) * 14, 42 + (i - 1) * 24, 56 + i * 14, 42 + i * 24, "pattern", 2) : "")
            + dot(56 + i * 14, 42 + i * 24, 9, "pattern-wash", "pattern", 2));
      };
      const drawFull = () => {
        const lvls = Math.min(h, 4), nodes = [];
        for (let lv = 0; lv < lvls; lv++) {
          const cnt = 2 ** lv;
          for (let j = 0; j < cnt; j++) {
            const x = 262 + ((j + 0.5) / cnt - 0.5) * 150, y = 42 + lv * 34;
            nodes.push([x, y, lv]);
          }
        }
        return label(262, 20, `Max: ${maxN} (full)`, "example", 13)
          + row(nodes, ([x, y], i) => i ? line(nodes[(i - 1) >> 1][0], nodes[(i - 1) >> 1][1], x, y, "example", 1.5) : "")
          + row(nodes, ([x, y]) => dot(x, y, 6, "example-wash", "example", 1.8));
      };
      frames.push(frame(`A BST of height ${h} (empty tree = 0) has at least ${minN} nodes as a single chain.`,
        () => drawSkew(), [["Height h", h], ["Min nodes", minN], ["Max nodes", "—"]], "How do we pack the most nodes?"));
      frames.push(frame(`Filling every level completely gives 2^${h} − 1 = ${maxN} nodes.`,
        () => drawSkew() + line(176, 12, 176, 186, "line", 1, "4 4") + drawFull(),
        [["Height h", h], ["Min nodes", minN], ["Max nodes", maxN]]));
      return { title: "BST · Height bounds", frames };
    }
    if (mode === "avl") {
      if (n !== null) {
        const minH = Math.ceil(Math.log2(n + 1));
        const levels = Array.from({ length: minH }, (_, i) => Math.min(n, 2 ** i));
        const maxC = Math.max(...levels);
        const drawCap = k => row(levels.slice(0, k), (c, i) => {
          const y = 32 + i * Math.min(20, 150 / minH);
          const bw = Math.max(12, 210 * c / maxC);
          return label(18, y, `L${i + 1}`, i === k - 1 ? "example" : "muted", 11, "start")
            + key("l" + i, box(54, y - 6, bw, 12, i === k - 1 ? "example-wash" : "pattern-wash", i === k - 1 ? "example" : "pattern", 3))
            + label(344, y, `≤ ${2 ** i}`, "ink", 12, "end");
        });
        frames.push(frame("To minimize height, pack every level completely (level L holds up to 2^(L−1) nodes).",
          () => drawCap(Math.min(3, minH)), [["Nodes n", n], ["Max @ h=3", 7]]));
        frames.push(frame(`A tree of height ${minH - 1} holds at most ${2 ** (minH - 1) - 1} nodes < ${n}. Height ${minH} fits up to ${2 ** minH - 1}, so min height = ${minH}.`,
          () => drawCap(minH), [["Nodes n", n], ["Min height", minH]]));
        return { title: "AVL · Minimum height", frames };
      }
      const s = [0, 1];
      while (s.length <= h) s.push(s.at(-1) + s.at(-2) + 1);
      const shown = Math.min(h, 10), maxV = Math.max(1, s[shown]);
      const drawBars = k => row(s.slice(1, k + 1), (v, i) => {
        const bw = Math.max(10, 210 * v / maxV), y = 30 + i * Math.min(18, 160 / shown);
        const hi = i + 1 === h;
        return label(18, y, `h=${i + 1}`, hi ? "example" : "muted", 11, "start")
          + key("s" + i, box(58, y - 6, bw, 12, hi ? "example-wash" : "pattern-wash", hi ? "example" : "pattern", 3))
          + label(344, y, v, hi ? "example" : "ink", 12, "end");
      });
      frames.push(frame("Smallest AVL tree follows s(h) = s(h−1) + s(h−2) + 1, with s(0) = 0, s(1) = 1.",
        () => drawBars(Math.min(3, shown)), [["s(1)", 1], ["s(2)", s[2]]], "How fast does s(h) grow?"));
      frames.push(frame(`At height h = ${h}, an AVL tree needs at least s(${h}) = ${s[h]} nodes.`,
        () => drawBars(shown), [["Height", h], ["Min nodes", s[h]]]));
      return { title: "AVL · Minimum nodes", frames };
    }
    /* Degree balance: n0 = n2 + 1 and n = n0 + n1 + n2 */
    const two = n2 !== null ? n2 : leaves !== null ? leaves - 1 : Math.floor((n - n1 - 1) / 2);
    const leaf = leaves !== null ? leaves : two + 1;
    const one = n1 !== null ? n1 : n - leaf - two;
    const total = n !== null ? n : leaf + one + two;
    const parts = [["Leaves (0 child)", leaf, "example"], ["One child", one, "pattern"], ["Two children", two, "accent"]];
    const drawStack = (showAll) => {
      let x = 24;
      const w = 312;
      return label(180, 26, `Total n = ${total}   ·   n₀ = n₂ + 1`, "ink", 14)
        + parts.map(([name, val, c], i) => {
          const pw = Math.max(val ? 18 : 0, w * val / total), ox = x;
          x += pw;
          if (!showAll && i === 0 && mode === "leaf") return "";
          return key("p" + i, box(ox, 68, Math.max(0, pw - 2), 40, c + "-wash", c, 5)
            + (val ? label(ox + pw / 2, 88, val, c, 15) : ""))
            + label(28 + i * 110, 146, name, c, 11, "start")
            + label(28 + i * 110, 166, `${val} nodes`, "muted", 12, "start");
        }).join("");
    };
    frames.push(frame("Every node with 2 children creates one extra leaf: n₀ = n₂ + 1.",
      () => drawStack(false), [["n", total], ["n₀ = n₂ + 1", "rule"]], "Balance the three node types."));
    frames.push(frame(`Leaves = ${leaf}, one-child = ${one}, two-child = ${two}. Sum = ${leaf} + ${one} + ${two} = ${total}.`,
      () => drawStack(true), [["Leaves", leaf], ["1-child", one], ["2-child", two]]));
    return { title: "Binary tree · Degree balance", frames };
  }

  /* Circular layout shared by Dijkstra, Max-Flow, BFS/DFS, and Kruskal. */
  function placeNodes(nodes, cx = 180, cy = 96, rx = 122, ry = 66) {
    const pos = {};
    nodes.forEach((v, i) => {
      const a = -Math.PI + (2 * Math.PI * i) / nodes.length;
      pos[v] = [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
    });
    return pos;
  }

  function arrowEnd(x1, y1, x2, y2, r = 15) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    const ex = x2 - ux * r, ey = y2 - uy * r;
    const sx = x1 + ux * r, sy = y1 + uy * r;
    const ah = `M${(ex - ux * 7 - uy * 4).toFixed(1)} ${(ey - uy * 7 + ux * 4).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex - ux * 7 + uy * 4).toFixed(1)} ${(ey - uy * 7 - ux * 4).toFixed(1)}`;
    return { sx, sy, ex, ey, mx: (sx + ex) / 2, my: (sy + ey) / 2, ux, uy, ah };
  }

  /* Exact Dijkstra trace with settled set and edge relaxation. */
  function dijkstra({ nodes, edges, directed, source, target }, { frame, key, label, dot, path, line, row }) {
    const pos = placeNodes(nodes);
    const adj = Object.fromEntries(nodes.map(u => [u, []]));
    edges.forEach(e => { adj[e.from].push(e); if (!directed) adj[e.to].push({ from: e.to, to: e.from, weight: e.weight }); });
    const dist = Object.fromEntries(nodes.map(u => [u, Infinity]));
    const settled = new Set(), order = [], frames = [];
    dist[source] = 0;
    const draw = (cur, activeEdge) =>
      row(edges, (e, i) => {
        const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to];
        const a = arrowEnd(x1, y1, x2, y2, 14);
        const on = activeEdge && activeEdge.from === e.from && activeEdge.to === e.to;
        const c = on ? "example" : settled.has(e.from) && settled.has(e.to) ? "pattern" : "line-2";
        const nx = a.mx - a.uy * 9, ny = a.my + a.ux * 9;
        return key("e" + i, line(a.sx, a.sy, a.ex, a.ey, c, on ? 2.6 : 1.5)
          + (directed ? path(a.ah, c, on ? 2.2 : 1.4) : "")
          + label(nx, ny, e.weight, on ? "example" : "muted", 11));
      })
      + row(nodes, v => {
        const [x, y] = pos[v], done = settled.has(v), isCur = v === cur;
        const dStr = Number.isFinite(dist[v]) ? String(dist[v]) : "∞";
        return key("n" + v, dot(x, y, 14, isCur ? "example-wash" : done ? "pattern-wash" : "card", isCur ? "example" : done ? "pattern" : "line-2", isCur ? 3 : 1.6)
          + label(x, y, v, isCur ? "example" : done ? "pattern" : "ink", 13)
          + label(x, y + 21, dStr, done || isCur ? "example" : "muted", 10));
      });
    frames.push(frame(`Set d(${source}) = 0 and all others to ∞. Pop the closest unsettled vertex each step.`,
      () => draw(source, null), [["Source", source], ["Order", source]], "Which vertex settles next?", 206));
    while (settled.size < nodes.length) {
      let u = null, best = Infinity;
      for (const v of [...nodes].sort()) if (!settled.has(v) && dist[v] < best) { best = dist[v]; u = v; }
      if (u === null) break;
      settled.add(u);
      order.push(u);
      const relaxed = [];
      let lastE = null;
      for (const e of adj[u]) {
        if (!settled.has(e.to) && dist[u] + e.weight < dist[e.to]) {
          dist[e.to] = dist[u] + e.weight;
          relaxed.push(`${e.to}:${dist[e.to]}`);
          lastE = e;
        }
      }
      frames.push(frame(`Settle ${u} (d = ${best}).` + (relaxed.length ? ` Relax ${relaxed.join(", ")}.` : " No shorter paths found."),
        () => draw(u, lastE), [["Settled", u], ["d(" + u + ")", best], ["Order", order.join("→")]], "Which unsettled vertex has minimum d?", 206));
    }
    const tel = target && Number.isFinite(dist[target]) ? [[`d(${source}→${target})`, dist[target]], ["Order", order.join(",")]] : [["Order", order.join(", ")]];
    frames.push(frame(`Done. Visit order: ${order.join(", ")}.` + (target ? ` Shortest distance to ${target} is ${dist[target]}.` : ""),
      () => draw(target || "", null), tel, undefined, 206));
    return { title: "Dijkstra · Shortest paths", frames };
  }

  /* Edmonds-Karp max-flow & min-cut from exact network capacities. */
  function maxflow({ nodes, edges, source, sink }, { frame, key, label, dot, path, line, row }) {
    const pos = placeNodes(nodes), idx = Object.fromEntries(nodes.map((v, i) => [v, i])), n = nodes.length;
    const cap = Array.from({ length: n }, () => new Array(n).fill(0));
    const flow = Array.from({ length: n }, () => new Array(n).fill(0));
    edges.forEach(e => { cap[idx[e.from]][idx[e.to]] += e.weight; });
    const s = idx[source], t = idx[sink], frames = [];
    const draw = (augSet, cutSet) =>
      row(edges, (e, i) => {
        const u = idx[e.from], v = idx[e.to], f = flow[u][v], c = cap[u][v];
        const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to];
        const a = arrowEnd(x1, y1, x2, y2, 14);
        const onAug = augSet && augSet.has(e.from + ">" + e.to);
        const onCut = cutSet && cutSet.has(e.from) && !cutSet.has(e.to);
        const col = onCut ? "trap" : onAug ? "example" : f === c ? "pattern" : "line-2";
        const nx = a.mx - a.uy * 9, ny = a.my + a.ux * 9;
        return key("fe" + i, line(a.sx, a.sy, a.ex, a.ey, col, onCut || onAug ? 2.8 : 1.5, onCut ? "5 3" : "")
          + path(a.ah, col, 1.5)
          + label(nx, ny, `${f}/${c}`, onCut ? "trap" : onAug ? "example" : "muted", 10));
      })
      + row(nodes, v => {
        const [x, y] = pos[v], inS = cutSet && cutSet.has(v);
        const bg = cutSet ? (inS ? "example-wash" : "trap-wash") : v === source ? "example-wash" : v === sink ? "pattern-wash" : "card";
        const st = cutSet ? (inS ? "example" : "trap") : v === source ? "example" : v === sink ? "pattern" : "line-2";
        return key("fn" + v, dot(x, y, 14, bg, st, 2) + label(x, y, v, "ink", 13));
      });
    frames.push(frame(`Source ${source} → sink ${sink}. Find shortest augmenting paths in the residual graph.`,
      () => draw(null, null), [["Max flow", 0], ["Source/Sink", `${source}→${sink}`]], "Which path carries flow first?", 206));
    let total = 0;
    while (total < 1e6) {
      const parent = new Array(n).fill(-1);
      parent[s] = s;
      const q = [s];
      for (let qi = 0; qi < q.length && parent[t] === -1; qi++) {
        const u = q[qi];
        for (let v = 0; v < n; v++) if (parent[v] === -1 && cap[u][v] - flow[u][v] > 0) { parent[v] = u; q.push(v); }
      }
      if (parent[t] === -1) break;
      let bottle = Infinity;
      const pNodes = [], augSet = new Set();
      for (let v = t; v !== s; v = parent[v]) {
        bottle = Math.min(bottle, cap[parent[v]][v] - flow[parent[v]][v]);
        pNodes.unshift(nodes[v]);
        augSet.add(nodes[parent[v]] + ">" + nodes[v]);
      }
      pNodes.unshift(source);
      for (let v = t; v !== s; v = parent[v]) { flow[parent[v]][v] += bottle; flow[v][parent[v]] -= bottle; }
      total += bottle;
      frames.push(frame(`Push +${bottle} along ${pNodes.join(" → ")}. Running flow = ${total}.`,
        () => draw(augSet, null), [["Bottleneck", bottle], ["Total flow", total]], "Is another augmenting path left?", 206));
    }
    const seen = new Array(n).fill(false), q = [s];
    seen[s] = true;
    while (q.length) {
      const u = q.shift();
      for (let v = 0; v < n; v++) if (!seen[v] && cap[u][v] - flow[u][v] > 0) { seen[v] = true; q.push(v); }
    }
    const cutSet = new Set(nodes.filter((_, i) => seen[i]));
    const cutEdges = edges.filter(e => cutSet.has(e.from) && !cutSet.has(e.to)).map(e => e.from + e.to);
    frames.push(frame(`No augmenting path remains. Max flow = min cut = ${total}. Cut edges: {${cutEdges.join(", ")}}.`,
      () => draw(null, cutSet), [["Max flow", total], ["Min cut", cutEdges.join(",")]], undefined, 206));
    return { title: "Max-flow · Augmenting paths & cut", frames };
  }

  /* BFS (level order) and DFS (smallest/largest neighbor choice) graph traversals. */
  function traversal({ nodes, edges, directed, mode, source, reverse }, { frame, key, label, dot, path, line, row }) {
    const pos = placeNodes(nodes), adj = Object.fromEntries(nodes.map(u => [u, []]));
    edges.forEach(e => { adj[e.from].push(e.to); if (!directed) adj[e.to].push(e.from); });
    const cmp = (a, b) => reverse ? b.localeCompare(a, undefined, { numeric: true }) : a.localeCompare(b, undefined, { numeric: true });
    for (const u of nodes) adj[u].sort(cmp);
    const seen = new Set(), order = [], level = {}, frames = [];
    const draw = (cur, treeEdges) =>
      row(edges, (e, i) => {
        const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to];
        const a = arrowEnd(x1, y1, x2, y2, 14);
        const on = treeEdges.has(e.from + ">" + e.to) || (!directed && treeEdges.has(e.to + ">" + e.from));
        return key("te" + i, line(a.sx, a.sy, a.ex, a.ey, on ? "example" : "line-2", on ? 2.5 : 1.3)
          + (directed ? path(a.ah, on ? "example" : "line-2", 1.3) : ""));
      })
      + row(nodes, v => {
        const [x, y] = pos[v], isCur = v === cur, done = seen.has(v), posIdx = order.indexOf(v);
        return key("tn" + v, dot(x, y, 14, isCur ? "example-wash" : done ? "pattern-wash" : "card", isCur ? "example" : done ? "pattern" : "line-2", isCur ? 3 : 1.5)
          + label(x, y, v, isCur ? "example" : done ? "pattern" : "ink", 13)
          + (posIdx >= 0 ? label(x, y + 21, mode === "bfs" ? "L" + level[v] : "#" + (posIdx + 1), "muted", 10) : ""));
      });
    const treeEdges = new Set();
    if (mode === "bfs") {
      seen.add(source); level[source] = 0; order.push(source);
      const q = [source];
      frames.push(frame(`BFS from ${source} (queue). Pick ${reverse ? "largest" : "smallest"} neighbour first.`,
        () => draw(source, treeEdges), [["Start", source], ["Order", source]], "Which nodes are at level 1?", 206));
      while (q.length) {
        const u = q.shift(), added = [];
        for (const v of adj[u]) if (!seen.has(v)) {
          seen.add(v); level[v] = level[u] + 1; order.push(v); q.push(v);
          treeEdges.add(u + ">" + v); added.push(v);
        }
        if (added.length) frames.push(frame(`Expand ${u} (level ${level[u]}): discover ${added.join(", ")} at level ${level[u] + 1}.`,
          () => draw(u, treeEdges), [["Expanded", u], ["Queue", q.join(",") || "∅"]], undefined, 206));
      }
    } else {
      frames.push(frame(`DFS from ${source}. Choose ${reverse ? "largest" : "smallest"} unvisited neighbour first.`,
        () => draw(source, treeEdges), [["Start", source], ["Visited", "0"]], "Which branch goes deepest?", 206));
      const dfs = u => {
        seen.add(u); order.push(u);
        frames.push(frame(`Visit ${u} (order #${order.length}).`,
          () => draw(u, treeEdges), [["Current", u], ["Order", order.join(",")]], undefined, 206));
        for (const v of adj[u]) if (!seen.has(v)) { treeEdges.add(u + ">" + v); dfs(v); }
      };
      dfs(source);
    }
    frames.push(frame(`Complete ${mode.toUpperCase()} order: ${order.join(", ")}.`,
      () => draw("", treeEdges), [["Order", order.join(",")]], undefined, 206));
    return { title: `${mode.toUpperCase()} · ${mode === "bfs" ? "Queue levels" : "Depth traversal"}`, frames };
  }

  /* Kruskal's MST from sorted edge list with Union-Find cycle detection. */
  function kruskal({ nodes, edges }, { frame, key, label, dot, line, row }) {
    const pos = placeNodes(nodes);
    const parent = Object.fromEntries(nodes.map(v => [v, v]));
    const find = x => parent[x] === x ? x : (parent[x] = find(parent[x]));
    const sorted = [...edges].sort((a, b) => a.weight - b.weight || a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
    const chosen = [], rejected = [], frames = [];
    let total = 0;
    const draw = cur =>
      row(edges, (e, i) => {
        const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to];
        const a = arrowEnd(x1, y1, x2, y2, 13);
        const on = cur && cur === e;
        const ok = chosen.includes(e), bad = rejected.includes(e);
        const col = on ? "accent" : ok ? "example" : bad ? "trap" : "line-2";
        return key("ke" + i, line(a.sx, a.sy, a.ex, a.ey, col, ok || on ? 3 : 1.3, bad ? "4 4" : "")
          + label(a.mx - a.uy * 9, a.my + a.ux * 9, e.weight, ok ? "example" : bad ? "trap" : "muted", 11));
      })
      + row(nodes, v => {
        const [x, y] = pos[v];
        return key("kn" + v, dot(x, y, 13, "card", "line-2", 1.8) + label(x, y, v, "ink", 13));
      });
    frames.push(frame("Sort all edges by weight. Add each edge unless it creates a cycle.",
      () => draw(null), [["Edges", sorted.length], ["MST wt", 0]], "Which edge enters first?", 198));
    for (const e of sorted) {
      if (chosen.length === nodes.length - 1) break;
      const ra = find(e.from), rb = find(e.to);
      if (ra !== rb) {
        parent[ra] = rb; chosen.push(e); total += e.weight;
        frames.push(frame(`Accept (${e.from}, ${e.to}) weight ${e.weight}. Total = ${total} (${chosen.length}/${nodes.length - 1} edges).`,
          () => draw(e), [["Action", "Accept"], ["MST wt", total]], "Does the next cheapest edge form a cycle?", 198));
      } else {
        rejected.push(e);
        frames.push(frame(`Skip (${e.from}, ${e.to}) weight ${e.weight} — creates a cycle.`,
          () => draw(e), [["Action", "Cycle · skip"], ["MST wt", total]], undefined, 198));
      }
    }
    frames.push(frame(`Minimum spanning tree complete with ${chosen.length} edges and total weight ${total}.`,
      () => draw(null), [["MST wt", total], ["Edges", chosen.length]], undefined, 198));
    return { title: "Kruskal · Minimum spanning tree", frames };
  }

  /* Live Binary Search Tree construction from insert order, highlighting leaves vs internal nodes. */
  function bstbuild({ values, goal }, { frame, key, label, dot, line, row }) {
    const insert = (root, val) => {
      if (!root) return { v: val, l: null, r: null };
      if (val < root.v) root.l = insert(root.l, val);
      else if (val > root.v) root.r = insert(root.r, val);
      return root;
    };
    const layout = root => {
      const nodes = [], edges = [];
      let order = 0;
      const walk = (node, depth) => {
        if (!node) return null;
        const left = walk(node.l, depth + 1);
        const ix = order++;
        const cur = { v: node.v, ix, d: depth, leaf: !node.l && !node.r };
        nodes.push(cur);
        const right = walk(node.r, depth + 1);
        if (left) edges.push([cur, left]);
        if (right) edges.push([cur, right]);
        return cur;
      };
      walk(root, 0);
      const maxD = Math.max(...nodes.map(n => n.d), 1);
      const sx = nodes.length > 1 ? 296 / (nodes.length - 1) : 0;
      const sy = Math.min(34, 146 / maxD);
      const pos = n => [nodes.length > 1 ? 32 + n.ix * sx : 180, 30 + n.d * sy];
      return { nodes, edges, maxD, pos };
    };
    const frames = [];
    let root = null;
    for (let i = 0; i < values.length; i++) {
      root = insert(root, values[i]);
      const g = layout(root), lastV = values[i];
      const showEnd = i === values.length - 1;
      const leaves = g.nodes.filter(n => n.leaf), internal = g.nodes.filter(n => !n.leaf);
      const leafSum = leaves.reduce((s, n) => s + n.v, 0);
      const intSum = internal.reduce((s, n) => s + n.v, 0);
      if (i === 0 || i === Math.floor(values.length / 2) || showEnd) {
        const isLeafGoal = goal === "leafSum", isIntGoal = goal === "internalSum";
        frames.push(frame(
          showEnd
            ? (isLeafGoal ? `All ${values.length} inserted. Leaves: [${leaves.map(n => n.v).join(", ")}] → sum = ${leafSum}.`
              : isIntGoal ? `All ${values.length} inserted. Internal nodes: [${internal.map(n => n.v).join(", ")}] → sum = ${intSum}.`
                : `All ${values.length} inserted. Edge height = ${g.maxD} (${g.maxD + 1} levels).`)
            : `Insert ${lastV} (step ${i + 1}/${values.length}): go left if smaller, right if larger.`,
          () => row(g.edges, ([a, b], ei) => {
            const [x1, y1] = g.pos(a), [x2, y2] = g.pos(b);
            return key("be" + ei, line(x1, y1, x2, y2, "line-2", 1.5));
          }) + row(g.nodes, n => {
            const [x, y] = g.pos(n);
            const hi = showEnd ? (isLeafGoal ? n.leaf : isIntGoal ? !n.leaf : n.d === g.maxD) : n.v === lastV;
            return key("bn" + n.v, dot(x, y, 12, hi ? "example-wash" : "card", hi ? "example" : "pattern", hi ? 2.4 : 1.4)
              + label(x, y, n.v, hi ? "example" : "ink", String(n.v).length > 2 ? 9 : 11));
          }),
          showEnd ? (isLeafGoal ? [["Leaf sum", leafSum], ["Leaves", leaves.length]]
            : isIntGoal ? [["Internal sum", intSum], ["Count", internal.length]]
              : [["Height", g.maxD], ["Nodes", g.nodes.length]])
            : [["Inserted", lastV], ["Nodes", g.nodes.length]],
          showEnd ? undefined : "Where does the next value land?", 206));
      }
    }
    return { title: "BST · Insert & node sum", frames };
  }

  /* Handshaking lemma: sum of degrees = 2|E| on a regular graph ring. */
  function handshaking({ n, e, d, ask }, { frame, key, label, dot, line, row }) {
    const V = n ?? Math.round((2 * e) / d);
    const E = e ?? Math.round((V * d) / 2);
    const D = d ?? Math.round((2 * E) / V);
    const shownV = Math.min(V, 12);
    const pos = placeNodes(Array.from({ length: shownV }, (_, i) => i), 180, 96, 98, 62);
    const edges = [];
    for (let i = 0; i < shownV; i++) {
      for (let step = 1; step <= Math.floor(Math.min(D, shownV - 1) / 2); step++) {
        const j = (i + step) % shownV;
        if (i < j) edges.push([i, j]);
      }
      if (D % 2 === 1 && i < shownV / 2 && shownV % 2 === 0) edges.push([i, i + shownV / 2]);
    }
    const frames = [
      frame(`Handshaking lemma: Σdeg(v) = 2|E|. Every edge contributes 2 to the total degree sum.`,
        () => row(edges, ([a, b], i) => key("he" + i, line(pos[a][0], pos[a][1], pos[b][0], pos[b][1], "pattern", 1.5)))
          + row(Array.from({ length: shownV }, (_, i) => i), i => dot(pos[i][0], pos[i][1], 9, "card", "pattern", 1.8))
          + label(180, 182, `${V} vertices · degree ${D} each`, "muted", 12),
        [["|V|", V], ["Degree d", D]]),
      frame(ask === "edges"
        ? `|E| = (${V} × ${D}) / 2 = ${E} edges.`
        : `|V| = (2 × ${E}) / ${D} = ${V} vertices.`,
        () => row(edges, ([a, b], i) => line(pos[a][0], pos[a][1], pos[b][0], pos[b][1], "example", 1.8))
          + row(Array.from({ length: shownV }, (_, i) => i), i => dot(pos[i][0], pos[i][1], 9, "example-wash", "example", 2))
          + label(180, 182, ask === "edges" ? `|E| = ${E}` : `|V| = ${V}`, "example", 15),
        [[ask === "edges" ? "Edges |E|" : "Vertices |V|", ask === "edges" ? E : V], ["Σdeg", 2 * E]])
    ];
    return { title: "Handshaking lemma · 2|E| = Σdeg", frames };
  }

  return { huffman, bstbounds, bstbuild, handshaking, dijkstra, maxflow, traversal, kruskal };
});
