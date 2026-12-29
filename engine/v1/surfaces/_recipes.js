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
  const ariaOf = q => {
    const svg = q?.figure?.svg || q?.parent?.figure?.svg || "";
    const m = /aria-label="([^"]+)"/.exec(svg);
    return m ? m[1] : "";
  };
  const parseFrac = s => {
    const c = String(s).trim().replace(/\\d?frac\{(-?\d+(?:\.\d+)?)\}\{(-?\d+(?:\.\d+)?)\}/, "$1/$2");
    if (c.includes("/")) { const [a, b] = c.split("/").map(Number); return b ? a / b : NaN; }
    return Number(c);
  };
  function parseGraphAria(aria) {
    if (!aria) return null;
    const directed = /\bdirected\b|Flow network/i.test(aria) && !/\bundirected\b/i.test(aria);
    const edgePart = /(?:\.\s*Edges?|Flow network|Directed graph):\s*(.+?)(?:\.|$)/i.exec(aria);
    if (!edgePart) return null;
    const nodePart = /on\s+([A-Za-z0-9_,\s]+?)\.\s*Edges?:/i.exec(aria);
    const nodes = nodePart ? nodePart[1].split(",").map(s => s.trim()).filter(Boolean) : [];
    const edges = [];
    for (const chunk of edgePart[1].split(/[;,]/)) {
      const c = chunk.trim();
      if (!c) continue;
      const m = /^([A-Za-z0-9_]+)\s+(?:to|and|->|→|-|–|--)\s+([A-Za-z0-9_]+)(?:\s+(-?\d+(?:\.\d+)?))?$/i.exec(c);
      if (!m) return null;
      if (!nodes.includes(m[1])) nodes.push(m[1]);
      if (!nodes.includes(m[2])) nodes.push(m[2]);
      edges.push({ from: m[1], to: m[2], ...(m[3] !== undefined ? { weight: +m[3] } : {}) });
    }
    return nodes.length >= 3 && nodes.length <= 12 && edges.length >= 2 && edges.length <= 28 ? { directed, nodes, edges } : null;
  }
  function parseMatrix(s) {
    const m = /\\begin\{[pbvB]?matrix\}([\s\S]*?)\\end\{[pbvB]?matrix\}/.exec(s);
    if (!m) return null;
    const rows = m[1].trim().split(/\\\\/).map(r => r.trim()).filter(Boolean).map(r => r.split("&").map(parseFrac));
    return rows.length >= 2 && rows.every(r => r.length === rows[0].length && r.every(Number.isFinite)) ? rows : null;
  }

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

  /* Inversions & significant inversions */
  function inversions(s) {
    const arr = /L\s*=\s*\[([\d,\s]+)\]/.exec(s);
    if (!arr) return;
    const values = arr[1].split(",").map(x => +x.trim()).filter(Number.isFinite);
    if (values.length < 4 || values.length > 10 || values.some(v => v < 0 || v > 999)) return;
    const sig = /significant inversion/i.test(s);
    const inclusive = /\\ge|>=|≥/.test(s);
    if (/number of|lists all/.test(s))
      return { kind: "inversions", values, factor: sig ? 2 : 1, inclusive, showPairs: /lists all|inversion pairs/i.test(s) };
  }

  /* Open addressing linear probing hash table */
  function hashing(s) {
    if (!/linear probing/i.test(s) || /after inserting \d+ values|shown below/i.test(s)) return;
    const sz = /table of size (\d{1,2})/i.exec(s);
    if (!sz || !/(?:k\s*\\bmod|key\s+mod)\s*(\d{1,2})/i.test(s)) return;
    const size = +sz[1];
    if (size < 4 || size > 20) return;
    const listM = /`([\d,\s]+and\s+\d+|[\d,\s]+)`/.exec(s) || /The values\s+([\d,\s]+and\s+\d+)\s+are stored/i.exec(s);
    if (!listM) return;
    const keys = listM[1].replace(/\band\b/g, ",").split(",").map(x => +x.trim()).filter(Number.isInteger);
    const extraM = /(?:then insert|also insert)(?: the)?(?: new)? key\s+(\d+)/i.exec(s);
    if (extraM) keys.push(+extraM[1]);
    if (keys.length < 3 || keys.length > size || keys.some(k => k < 0 || k > 999)) return;
    const qM = /(?:The key|new key|key)\s+(\d+)\s+(?:is|will be|, at which index)/i.exec(s);
    const query = qM ? +qM[1] : extraM ? +extraM[1] : null;
    if (query === null) return;
    if (!keys.includes(query)) return;
    return { kind: "hashing", size, keys, query };
  }

  /* Matrix Chain Multiplication DP */
  function mcm(s) {
    const pairs = Array.from(s.matchAll(/(\d+)\s*(?:\\times|×)\s*(\d+)/g), m => [+m[1], +m[2]]);
    if (pairs.length < 3 || pairs.length > 7) return;
    for (let i = 1; i < pairs.length; i++) if (pairs[i][0] !== pairs[i - 1][1]) return;
    const dims = [pairs[0][0], ...pairs.map(p => p[1])];
    if (dims.some(d => d <= 0 || d > 500)) return;
    if (!/scalar multiplications|fewest|minimum/i.test(s)) return;
    return { kind: "mcm", dims };
  }

  /* LCS / LCSubstring DP */
  function lcs(s) {
    if (/rule fills|expression1|DP\[/i.test(s)) return;
    const sub = /longest common substring/i.test(s);
    const seq = /longest common subsequence/i.test(s);
    if (!sub && !seq) return;
    const m = /(?:S_?1|s_?1|x)\s*\$?\s*=\s*\$?\s*[`"']*([a-zA-Z]{4,12})[`"']*\s*\$?\s+and\s+[`"$]*(?:S_?2|s_?2|y)\s*\$?\s*=\s*\$?\s*[`"']*([a-zA-Z]{4,12})/i.exec(s);
    if (!m) return;
    const a = m[1], b = m[2];
    if (a.length > 10 || b.length > 10) return;
    const distinct = /distinct longest common/i.test(s);
    return { kind: "lcs", a, b, substring: sub, distinct };
  }

  /* Grid paths DP with blocked points */
  function gridpaths(s) {
    if (!/paths lead from/i.test(s)) return;
    const end = /from\s*\$\(0,0\)\$\s*to\s*\$\((\d{1,2}),(\d{1,2})\)\$/i.exec(s);
    if (!end) return;
    const gx = +end[1], gy = +end[2];
    if (gx < 2 || gy < 2 || gx > 8 || gy > 8) return;
    const stepX = /two steps right/i.test(s) ? 2 : 1;
    const stepY = /two steps up/i.test(s) ? 2 : 1;
    const blkPart = /points?\s+(.+?)\s+(?:is|are)\s+blocked/i.exec(s);
    const blocked = blkPart ? Array.from(blkPart[1].matchAll(/\((\d+),(\d+)\)/g), m => [+m[1], +m[2]]) : [];
    if (blocked.some(([x, y]) => x > gx || y > gy)) return;
    return { kind: "gridpaths", gx, gy, stepX, stepY, blocked };
  }

  /* Huffman coding */
  function huffman(s) {
    if (/statements about|algorithm design technique|possible valid codes/i.test(s)) return;
    let labels = [], weights = [];
    const dict = /\{([^}]*'[a-zA-Z]':\s*\d+[^}]*)\}/.exec(s);
    if (dict) {
      for (const m of dict[1].matchAll(/'([a-zA-Z])':\s*(\d+(?:\.\d+)?)/g)) { labels.push(m[1]); weights.push(+m[2]); }
    } else if (/\|/.test(s)) {
      const rowL = /\|\s*(?:Letter|Character)\s*\|([a-zA-Z\s|]+)\|\s*\|\s*---/i.exec(s);
      const rowP = /\|\s*(?:Probabilit(?:y|ies)|Frequenc(?:y|ies))\s*\|([\d.\s|/]+)\|/i.exec(s);
      if (rowL && rowP) {
        labels = rowL[1].split("|").map(x => x.trim()).filter(Boolean);
        weights = rowP[1].split("|").map(x => parseFrac(x)).filter(Number.isFinite);
      }
    } else {
      const raw = /(?:probabilities|frequencies)\s+`?([\d.,\s/]+)`?/i.exec(s);
      if (raw) {
        weights = raw[1].split(",").map(parseFrac).filter(v => Number.isFinite(v) && v > 0);
        labels = weights.map((_, i) => String.fromCharCode(65 + i));
      }
    }
    if (weights.length < 3 || weights.length > 9 || weights.length !== labels.length || weights.some(w => !(w > 0))) return;
    const wsum = weights.reduce((a, b) => a + b, 0);
    if (/probabilit/i.test(s) && Math.abs(wsum - 1) > 0.01) return; /* skip non-normalized probability lists */
    const msgM = /message \$?M\$? of (\d+) characters/i.exec(s);
    const wordM = /encode the message `([A-Za-z]+)`/i.exec(s);
    if (wordM && [...wordM[1]].every(c => labels.includes(c)))
      return { kind: "huffman", labels, weights, goal: "wordBits", word: wordM[1], msgLen: 0 };
    if (msgM && /length of the encoded message/i.test(s))
      return { kind: "huffman", labels, weights, goal: "msgLen", msgLen: +msgM[1], word: "" };
    if (/average (?:code length|number of bits)/i.test(s))
      return { kind: "huffman", labels, weights, goal: "avg", msgLen: 0, word: "" };
    const charM = /How many bits encode the letter `?([a-zA-Z])`?/i.exec(s);
    if (charM && labels.includes(charM[1]))
      return { kind: "huffman", labels, weights, goal: "wordBits", word: charM[1], msgLen: 0 };
  }

  /* BST & AVL height/node bounds and degree balance */
  function bstbounds(s) {
    if (/empty tree is 0/i.test(s)) {
      const bst = /maximum and minimum number of nodes.*binary search tree of height (\d{1,2})/i.exec(s);
      if (bst && +bst[1] >= 1 && +bst[1] <= 12) return { kind: "bstbounds", mode: "bst", h: +bst[1], n: null, n1: null, n2: null, leaves: null };
      const avl = /minimum number of nodes in an AVL tree of height (\d{1,2})/i.exec(s);
      if (avl && +avl[1] >= 1 && +avl[1] <= 15) return { kind: "bstbounds", mode: "avl", h: +avl[1], n: null, n1: null, n2: null, leaves: null };
    }
    const avlMinH = /AVL tree has (\d{1,4}) nodes.*minimum possible height.*single node tree has height 1/i.exec(s);
    if (avlMinH && +avlMinH[1] >= 1) return { kind: "bstbounds", mode: "avl", h: null, n: +avlMinH[1], n1: null, n2: null, leaves: null };
    const strict = /strictly binary tree.*with (\d{1,3}) leaves/i.exec(s);
    if (strict && +strict[1] >= 2) return { kind: "bstbounds", mode: "leaf", h: null, n: null, n1: 0, n2: null, leaves: +strict[1] };
    const b1 = /binary tree with (\d{1,3}) nodes.*one child is (\d{1,3}).*number of leaf nodes/i.exec(s);
    if (b1 && +b1[1] > +b1[2]) return { kind: "bstbounds", mode: "leaf", h: null, n: +b1[1], n1: +b1[2], n2: null, leaves: null };
    const b2 = /binary tree.*of (\d{1,3}) nodes.*two children is (\d{1,3}).*one child/i.exec(s);
    if (b2 && +b2[1] > 2 * +b2[2]) return { kind: "bstbounds", mode: "one", h: null, n: +b2[1], n1: null, n2: +b2[2], leaves: null };
    const b3 = /binary tree.*two child nodes is (\d{1,3}).*number of leaf nodes/i.exec(s);
    if (b3 && +b3[1] >= 1) return { kind: "bstbounds", mode: "leaf", h: null, n: null, n1: 0, n2: +b3[1], leaves: null };
  }

  /* Dijkstra from q.figure aria-label */
  function dijkstra(s, options, q) {
    const g = parseGraphAria(ariaOf(q));
    if (!g || !g.edges.every(e => Number.isFinite(e.weight) && e.weight >= 0)) return;
    const srcM = /(?:vertex|node) `?([A-Za-z0-9]+)`? as source|from (?:node|vertex) `?([A-Za-z0-9]+)`?/i.exec(s);
    const dstM = /reach vertex `?([A-Za-z0-9]+)`? from vertex `?([A-Za-z0-9]+)`?/i.exec(s);
    const source = dstM ? dstM[2] : srcM ? (srcM[1] || srcM[2]) : null;
    const target = dstM ? dstM[1] : null;
    if (!source || !g.nodes.includes(source)) return;
    if (target && !g.nodes.includes(target)) return;
    if (!/order.*visited|enter the|minimum cost to reach/i.test(s)) return;
    if (/(\d+)(?:st|nd|rd|th) vertex marked/i.test(s)) return;
    return { kind: "dijkstra", nodes: g.nodes, edges: g.edges, directed: g.directed, source, target };
  }

  /* Max-Flow / Min-Cut from q.figure aria-label */
  function maxflow(s, options, q) {
    if (!/maximum flow|min cut|minimum cut/i.test(s) || /bottleneck|grow by|raising the capacity/i.test(s)) return;
    const g = parseGraphAria(ariaOf(q));
    if (!g || !g.directed || !g.edges.every(e => Number.isFinite(e.weight) && e.weight > 0)) return;
    const srcM = /source `?([A-Za-z])`? and sink `?([A-Za-z])`?/i.exec(s);
    if (!srcM || !g.nodes.includes(srcM[1]) || !g.nodes.includes(srcM[2])) return;
    return { kind: "maxflow", nodes: g.nodes, edges: g.edges, source: srcM[1], sink: srcM[2] };
  }

  /* BFS / DFS from q.figure aria-label */
  function traversal(s, options, q, mode) {
    const aria = ariaOf(q);
    if (/BFS tree rooted at/i.test(aria)) return;
    const g = parseGraphAria(aria);
    if (!g) return;
    const srcM = /(?:starts?|starting|from) (?:from |at )?(?:node|vertex) `?([A-Za-z0-9]+)`?/i.exec(s);
    if (!srcM || !g.nodes.includes(srcM[1])) return;
    if (mode === "bfs" && !/(?:BFS traversal|order in which nodes are visited|Run BFS|level 0 of the BFS tree)/i.test(s)) return;
    if (mode === "dfs" && !/(?:DFS traversal|Run DFS)/i.test(s)) return;
    if (mode === "dfs" && /E_b|edge/i.test(s) && !/order/i.test(s)) return;
    const reverse = /largest/i.test(s);
    return { kind: "traversal", nodes: g.nodes, edges: g.edges, directed: g.directed, mode, source: srcM[1], reverse };
  }

  /* Kruskal MST from q.figure aria-label or adjacency matrix */
  function kruskal(s, options, q) {
    if (!/minimum (?:cost )?spanning tree|Kruskal/i.test(s) || /number of minimum|number of minimum cost|\alpha|\beta/i.test(s)) return;
    const ariaG = parseGraphAria(ariaOf(q));
    if (ariaG && !ariaG.directed && ariaG.edges.every(e => Number.isFinite(e.weight)))
      return { kind: "kruskal", nodes: ariaG.nodes, edges: ariaG.edges };
    const matM = /(?:AMat|W)\s*=\s*(\[\s*\[[\s\S]*?\]\s*\])/.exec(s);
    if (matM) {
      try {
        const M = JSON.parse(matM[1].replace(/\s+/g, ""));
        if (M.length >= 3 && M.length <= 8 && M.every(r => r.length === M.length)) {
          const nodes = M.map((_, i) => String(i)), edges = [];
          for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) if (M[i][j] > 0) edges.push({ from: String(i), to: String(j), weight: M[i][j] });
          if (edges.length >= nodes.length - 1) return { kind: "kruskal", nodes, edges };
        }
      } catch { /* ignore malformed matrix */ }
    }
  }

  /* Beta-Binomial conjugate prior */
  function beta(s) {
    const coin = /flipped (\d+) times.*heads (\d+) times.*Beta\}?\(\s*(\d+)\s*,\s*(\d+)\s*\)/i.exec(s);
    if (coin && /posterior mean/i.test(s)) return { kind: "beta", n: +coin[1], k: +coin[2], a: +coin[3], b: +coin[4] };
  }

  /* SVM margin 2/||w|| or perpendicular distance |w·x|/||w|| */
  function margin(s) {
    if (/distance between.*hyperplanes/i.test(s)) {
      const m = parseMatrix(s);
      if (m && m[0].length === 1 && m.length >= 2) return { kind: "margin", w: m.map(r => r[0]), x: null };
    }
    if (/perpendicular distance/i.test(s)) {
      const mats = Array.from(s.matchAll(/\\begin\{[pbvB]?matrix\}([\s\S]*?)\\end\{[pbvB]?matrix\}/g));
      if (mats.length === 2) {
        const vec = str => str.trim().split(/\\\\|&/).map(parseFrac).filter(Number.isFinite);
        const w = vec(mats[0][1]), x = vec(mats[1][1]);
        if (w.length >= 2 && w.length === x.length) return { kind: "margin", w, x };
      }
    }
  }

  /* Decision stump entropy / information gain */
  function entropy(s) {
    const m = /parent node has (\d+) data-points out of which (\d+) belong to the positive class.*left child has (\d+) data-points out of which (\d+) belong to the positive/i.exec(s);
    if (m && +m[1] > +m[3] && +m[2] >= +m[4] && +m[3] > 0)
      return { kind: "entropy", pn: +m[1], pp: +m[2], ln: +m[3], lp: +m[4] };
  }

  /* Normal linear combination Z = aX + bY */
  function normal1d(s) {
    const xM = /X\s*\$?\s*\\sim\s*\\text\{Normal\}\((-?\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)\)/.exec(s);
    const yM = /Y\s*\$?\s*\\sim\s*\\text\{Normal\}\((-?\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)\)/.exec(s);
    const defM = /Define\s+(?:the new variable\s*)?\$+([ZUW])\s*=\s*(-?\d*)X\s*([+-])\s*(\d*)Y\$+/i.exec(s);
    if (!xM || !yM || !defM) return;
    const mx = +xM[1], vx = +xM[2], my = +yM[1], vy = +yM[2], vname = defM[1];
    const ca = defM[2] === "-" ? -1 : +(defM[2] || 1), cb = (defM[3] === "-" ? -1 : 1) * +(defM[4] || 1);
    const mu = ca * mx + cb * my, variance = ca * ca * vx + cb * cb * vy;
    if (!(variance > 0)) return;
    const prob = new RegExp("P\\(" + vname + "\\s*([<>])\\s*(-?\\d+(?:\\.\\d+)?)\\)").exec(s);
    return { kind: "normal1d", mu, variance, cutoff: prob ? +prob[2] : null, dir: prob ? prob[1] : null, expr: `${vname} = ${ca}X ${cb >= 0 ? "+" : "−"} ${Math.abs(cb)}Y` };
  }

  /* Exponential distribution */
  function exponential(s) {
    const mean = /exponential distribution with mean\s*(\d+(?:\.\d+)?|\\frac\{\d+\}\{\d+\})/i.exec(s);
    const lam = /exponentially distributed.*\\lambda\s*=\s*(\d+(?:\.\d+)?)/i.exec(s);
    const rate = lam ? +lam[1] : mean ? 1 / parseFrac(mean[1]) : 0;
    if (!(rate > 0)) return;
    const cdf = /F_X\((\d+(?:\.\d+)?)\)/i.exec(s);
    const surv = /P\(X\s*>\s*c\)\s*=\s*(0\.\d+)/i.exec(s);
    if (cdf) return { kind: "exponential", rate, cutoff: +cdf[1], mode: "cdf" };
    if (surv) return { kind: "exponential", rate, cutoff: -Math.log(+surv[1]) / rate, mode: "surv" };
  }

  /* Eigenvalue inverse determinant & 3x3 symmetric definiteness */
  function eigen(s) {
    const eig = /eigenvalues of matrix A are\s+([\d.,\s-]+)\.\s*The determinant of \(A⁻¹\)ᵀ/i.exec(s);
    if (eig) {
      const vals = eig[1].split(",").map(x => +x.trim()).filter(v => Number.isFinite(v) && v !== 0);
      if (vals.length >= 2 && vals.length <= 5) return { kind: "eigen", mode: "detinv", vals, det: null, minors: null };
    }
    if (/The matrix.*is$/i.test(s)) {
      const M = parseMatrix(s);
      if (M && M.length === 3 && M[0].length === 3 && M[0][1] === M[1][0] && M[0][2] === M[2][0] && M[1][2] === M[2][1]) {
        const d1 = M[0][0], d2 = M[0][0] * M[1][1] - M[0][1] * M[1][0];
        const d3 = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
        return { kind: "eigen", mode: "def", vals: null, det: d3, minors: [d1, d2, d3] };
      }
    }
  }

  /* Chebyshev / WLLN bound */
  function ineq(s) {
    const wlln = /exponential distribution with parameter\s*(?:λ|\\lambda)\s*=\s*([\d.]+).*?random sample of (\d+) such bulbs falls between ([\d.]+) and ([\d.]+)/i.exec(s);
    if (wlln) {
      const lam = +wlln[1], n = +wlln[2], lo = +wlln[3], hi = +wlln[4], mu = 1 / lam;
      const eps = (hi - lo) / 2, sigma = (1 / lam) / Math.sqrt(n);
      if (Math.abs((lo + hi) / 2 - mu) < 0.01 && eps > sigma)
        return { kind: "ineq", mode: "chebyshev", mu, sigma, k: eps / sigma, eps };
    }
    const bin = /(\d+) people have confirmed.*probability\s*\$?p\s*=\s*(\d+\/\d+|0\.\d+)\$?.*Chebyshev.*?(?:\\mid|\|)\s*X\s*[-−]\s*(\d+)\s*(?:\\mid|\|)\s*(?:\\le|<=|≤)\s*(\d+)/i.exec(s);
    if (bin) {
      const n = +bin[1], p = parseFrac(bin[2]), mu = +bin[3], eps = +bin[4];
      const sigma = Math.sqrt(n * p * (1 - p));
      if (Math.abs(n * p - mu) < 0.01 && eps > sigma)
        return { kind: "ineq", mode: "chebyshev", mu, sigma, k: eps / sigma, eps };
    }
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

  /* Binary/octal/IPv4 base conversions */
  function bases(s) {
    const dec = /decimal representation of the binary number \$?([01]{4,20})_2\$?/i.exec(s);
    if (dec) return { kind: "bases", mode: "decimal", bits: dec[1], octets: null };
    const oct = /octal representation of the binary number \(?([01]{4,16})\)?_?2/i.exec(s);
    if (oct) return { kind: "bases", mode: "octal", bits: oct[1], octets: null };
    const ip = /IPv4 address (?:given as )?`?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})`?/i.exec(s);
    if (ip) {
      const octets = ip.slice(1).map(Number);
      if (octets.some(o => o > 255)) return;
      if (/complemented/i.test(s)) return { kind: "bases", mode: "ipv4comp", bits: "", octets };
      if (/hexadecimal/i.test(s)) return { kind: "bases", mode: "ipv4hex", bits: "", octets };
    }
  }

  /* Server throughput (requests/sec) and concurrent clients */
  function throughput(s) {
    const rps = /(\d+(?:\.\d+)?)\s*Gbps.*(?:requires|size of)\s*(\d+(?:\.\d+)?)\s*MB/i.exec(s);
    if (rps && /maximum number of such requests per second/i.test(s))
      return { kind: "throughput", mode: "rps", gbps: +rps[1], reqMB: +rps[2], rps: false };
    const conc = /outgoing bandwidth of (\d+(?:\.\d+)?)\s*Gbps.*each client requires (\d+(?:\.\d+)?)\s*Mbps/i.exec(s);
    if (conc && /maximum number of concurrent requests/i.test(s))
      return { kind: "throughput", mode: "rps", gbps: +conc[1], reqMB: +conc[2] / 8, rps: true };
  }

  /* CSS box model from q.figure aria-label */
  function boxmodel(s, options, q) {
    const aria = ariaOf(q);
    const m = /margin\s+(\d+)\s+top and bottom and\s+(\d+)\s+left and right,\s*border\s+(\d+)\s+all round,\s*padding\s+(\d+)\s+top and bottom and\s+(\d+)\s+left and right,\s*content\s+(\d+)\s+by\s+(\d+)/i.exec(aria);
    if (m) return { kind: "boxmodel", mt: +m[1], ml: +m[2], b: +m[3], pt: +m[4], pl: +m[5], w: +m[6], h: +m[7] };
  }

  function transfer(s, options, q) {
    const bus = /bus width of (\d+) bits, clock speed of ([\d.]+) GHz.*DDR.*maximum bandwidth/i.exec(s);
    if (bus && +bus[1] % 8 === 0 && +bus[1] <= 128 && positive(+bus[1]) && positive(+bus[2]))
      return { kind: "clock", bits: +bus[1], ghz: +bus[2] };
    const tower = /away.*at (\d+) kmph.*range is (\d+) km and bandwidth is (\d+) Mbps.*entire bandwidth.*out of the network/.exec(s);
    const meet = /initially (\d+) km apart.*towards each other.*speeds of (\d+) kmph and (\d+) kmph.*constant to (\d+) Mbps.*collide/.exec(s);
    if ((tower || meet) && (tower || meet).slice(1).every(n => positive(+n)) && /Gigabytes/.test(s))
      return tower ? { kind: "travel", km: +tower[2], left: 0, right: +tower[1], mbps: +tower[3] }
        : { kind: "travel", km: +meet[1], left: +meet[2], right: +meet[3], mbps: +meet[4] };
    /* Bandwidth vs seconds piecewise-linear curve */
    const aria = ariaOf(q);
    const lin = /Bandwidth against seconds after noon:\s*(\d+) Mbps up to (\d+) s,\s*a straight fall to (\d+) Mbps at (\d+) s,\s*then (\d+) Mbps to (\d+) s/i.exec(aria);
    if (lin) {
      const [b1, t1, b2, t2, b3, t3] = lin.slice(1).map(Number);
      const segments = [[0, t1, b1, b1], [t1, t2, b1, b2], [t2, t3, b2, b3]];
      const atM = /at exactly 12:(\d\d) pm/i.exec(s);
      if (atM) return { kind: "bwcurve", segments, t0: 0, t1: t3, queryT: +atM[1] * 60, users: null };
      const winM = /between 12:(\d\d) pm (?:and|to) 12:(\d\d) pm/i.exec(s);
      if (winM) return { kind: "bwcurve", segments, t0: +winM[1] * 60, t1: +winM[2] * 60, queryT: null, users: null };
    }
  }

  const readers = new Map([
    ["knuth-morris-pratt", prefix], ["rabin-karp", rolling], ["boyer-moore", skipping],
    ["heap-insert-and-delete", heap], ["iterative-execution-objective-function", clusters],
    ["gradient-descent-algorithm", descent], ["transfer-time-bandwidth-and-latency", transfer],
    ["counting-inversions", inversions], ["hashing-and-dictionaries", hashing],
    ["matrix-chain-multiplication", mcm], ["common-subsequences-and-substrings", lcs],
    ["grid-paths", gridpaths], ["huffman-coding", huffman],
    ["height-and-node-counts", bstbounds], ["avl-balance-and-rotations", bstbounds],
    ["dijkstras-algorithm", dijkstra], ["maximum-flow-and-minimum-cut", maxflow],
    ["breadth-first-search", (s, o, q) => traversal(s, o, q, "bfs")],
    ["depth-first-search", (s, o, q) => traversal(s, o, q, "dfs")],
    ["kruskals-algorithm", kruskal],
    ["beta-binomial-conjugate-prior", beta], ["margin-width-perpendicular-distance-decision", margin],
    ["entropy-information-gain-node-purity", entropy],
    ["gaussian-vectors-linear-transformations", normal1d],
    ["continuous-distributions-densities-cumulative", exponential],
    ["eigenvalues-eigenvectors-computation-and", eigen],
    ["quadratic-forms-definiteness-of-matrices", eigen],
    ["markov-and-chebyshev-inequalities-the-weak-law", ineq],
    ["bits-number-bases-and-text-encodings", bases],
    ["requests-per-second-and-round-trips", throughput],
    ["css-selectors-the-box-and-layout", boxmodel]
  ]);
  function match(q) {
    if (!q || q.exam !== "et" || !q.uid || !q.paper || !q.sol || q.sol.keyNote || q.sol.visual || q.sol.figure || q.tag === "[FLAG]") return null;
    const read = readers.get(q.concept);
    if (!read || typeof q.stem !== "string") return null;
    const text = ((q.parent?.text || "") + " " + q.stem).replace(/\s+/g, " ").trim();
    return text.length <= 4096 && read(text, Array.isArray(q.options) ? q.options : [], q) || null;
  }
  return { match };
});
