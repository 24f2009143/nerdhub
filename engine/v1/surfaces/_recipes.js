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

  /* Live BST construction from insertion order */
  function bstbuild(s) {
    const ins = /(?:inserting the following values in this order|numbers are inserted into an empty binary search tree in the given order):\s*([\d,\s]+)/i.exec(s);
    if (ins) {
      const values = ins[1].split(",").map(x => +x.trim()).filter(v => Number.isInteger(v) && v >= 0 && v < 1000);
      if (values.length >= 4 && values.length <= 15 && new Set(values).size === values.length) {
        if (/sum of all the leaf nodes/i.test(s)) return { kind: "bstbuild", values, goal: "leafSum" };
        if (/sum of the key values in the non-leaf nodes|internal nodes/i.test(s)) return { kind: "bstbuild", values, goal: "internalSum" };
        if (/height of the.*(?:BST|tree)/i.test(s)) return { kind: "bstbuild", values, goal: "height" };
      }
    }
    return bstbounds(s);
  }

  /* Handshaking lemma: 2|E| = sum of degrees */
  function handshaking(s) {
    const eM = /graph with (\d{1,3}) vertices each of degree (\d{1,2})/i.exec(s);
    if (eM && +eM[1] >= 2 && +eM[2] >= 1 && (+eM[1] * +eM[2]) % 2 === 0 && +eM[2] < +eM[1])
      return { kind: "handshaking", n: +eM[1], e: null, d: +eM[2], ask: "edges" };
    const vM = /graph\s+\$?G\$?\s+has\s+(\d{1,3})\s+edges.*degree of each vertex is (\d{1,2})/i.exec(s)
      || /graph\s+\$?G\$?\s+has\s+(\d{1,3})\s+edges.*degree of each vertex in\s+\$?G\$?\s+is\s+(\d{1,2})/i.exec(s);
    if (vM && +vM[1] >= 1 && +vM[2] >= 1 && (2 * +vM[1]) % +vM[2] === 0)
      return { kind: "handshaking", n: null, e: +vM[1], d: +vM[2], ask: "vertices" };
  }

  /* Quadratic parabola from vertex/axis/point OR explicit standard form ax^2 + bx + c */
  function parabola(s) {
    const stdM = /[fg]\(x\)\s*=\s*(-?\d*)x\^2\s*([+-]\s*\d*)x\s*([+-]\s*\d+)/i.exec(s);
    if (stdM && /vertex/i.test(s)) {
      const rawA = stdM[1].replace(/\s+/g, "");
      const a = rawA === "" || rawA === "+" ? 1 : rawA === "-" ? -1 : +rawA;
      const b = +stdM[2].replace(/\s+/g, ""), c = +stdM[3].replace(/\s+/g, "");
      if (a !== 0 && [a, b, c].every(Number.isFinite)) {
        const h = -b / (2 * a), k = a * h * h + b * h + c;
        return { kind: "parabola", a, h, k, qx: 0, qy: c, queryLabel: "f(0)" };
      }
    }
    const axisM = /(?:axis of symmetry is|symmetric about the line)\s*\$?x\s*=\s*(-?\d+(?:\.\d+)?)\$?/i.exec(s);
    const extM = /(maximum|minimum) value (?:of\s*\$?f\$?\s*)?is\s*\$?(-?\d+(?:\.\d+)?)\$?/i.exec(s);
    const ptM = /(?:value of the quadratic function at\s*\$?x\s*=\s*(-?\d+(?:\.\d+)?)\$?\s*is\s*\$?(-?\d+(?:\.\d+)?)\$?|passes through the point\s*\$\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)\$)/i.exec(s);
    if (axisM && extM && ptM) {
      const h = +axisM[1], k = +extM[2];
      const px = +(ptM[1] ?? ptM[3]), py = +(ptM[2] ?? ptM[4]);
      if (px !== h) {
        const a = (py - k) / ((px - h) ** 2);
        const qM = /value of\s*\$?f\((-?\d+(?:\.\d+)?)\)\$?/i.exec(s);
        const askA = /value of\s*\$?a\$?/i.test(s);
        const askB = /value of\s*\$?b\$?/i.test(s);
        const askC = /value of\s*\$?c\$?/i.test(s);
        if (qM) {
          const qx = +qM[1], qy = a * (qx - h) ** 2 + k;
          return { kind: "parabola", a, h, k, qx, qy, queryLabel: `f(${qx})` };
        }
        if (askA) return { kind: "parabola", a, h, k, qx: px, qy: py, queryLabel: "a" };
        if (askB) return { kind: "parabola", a, h, k, qx: px, qy: py, queryLabel: "b" };
        if (askC) return { kind: "parabola", a, h, k, qx: 0, qy: a * h * h + k, queryLabel: "c" };
      }
    }
  }

  /* Orthogonal matrix determinant scaling det(kA) = k^n * det(A) */
  function orthodet(s) {
    const m = /\$?(\d)\s*\\times\s*(\d)\$?\s+orthogonal matrix with (positive|negative) determinant.*determinant of\s*\$?(\d)A\$?/i.exec(s);
    if (m && +m[1] === +m[2] && +m[1] >= 2 && +m[1] <= 5)
      return { kind: "orthodet", n: +m[1], k: +m[4], sign: m[3].toLowerCase() === "positive" ? 1 : -1 };
  }

  /* Column scaling transforms: MaxAbsScaler, MinMaxScaler, StandardScaler */
  function scaler(s) {
    const kindM = /(MaxAbsScaler|MinMaxScaler|StandardScaler)/.exec(s);
    if (!kindM) return;
    const matM = /(?:X|data)\s*=\s*(\[\s*\[[\s\S]*?\]\s*\])/.exec(s);
    if (!matM) return;
    try {
      const cleaned = matM[1].replace(/\.(?=\s*[,\]])/g, "").replace(/\s+/g, "");
      const rows = JSON.parse(cleaned);
      if (Array.isArray(rows) && rows.length >= 2 && rows.length <= 6 && rows.every(r => Array.isArray(r) && r.length >= 2 && r.length <= 4 && r.every(Number.isFinite))) {
        const askMean = /mean_/.test(s);
        if (!askMean && !/transform\(/.test(s)) return;
        return { kind: "scaler", kindName: kindM[1], rows, askMean };
      }
    } catch { /* skip unparseable array literal */ }
  }

  /* PolynomialFeatures monomial expansion */
  function polyfeat(s) {
    const pfM = /PolynomialFeatures\(([^)]*)\)/.exec(s);
    if (!pfM) return;
    const args = pfM[1];
    const degM = /degree\s*=\s*(\d)/.exec(args);
    const degree = degM ? +degM[1] : 2;
    if (degree < 1 || degree > 3) return;
    const interactionOnly = /interaction_only\s*=\s*True/.test(args);
    const includeBias = !/include_bias\s*=\s*False/.test(args);
    const arangeM = /np\.arange\((\d+)\)\.reshape\((\d+),\s*(\d+)\)/.exec(s);
    if (arangeM && +arangeM[2] * +arangeM[3] === +arangeM[1] && +arangeM[2] <= 4 && +arangeM[3] <= 3) {
      const nr = +arangeM[2], nc = +arangeM[3];
      const rows = Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => i * nc + j));
      return { kind: "polyfeat", nVars: nc, degree, interactionOnly, includeBias, rows };
    }
    const varsM = /\[x_1,\s*x_2(?:,\s*x_3)?\]/.exec(s);
    if (varsM) {
      const nVars = varsM[0].includes("x_3") ? 3 : 2;
      return { kind: "polyfeat", nVars, degree, interactionOnly, includeBias, rows: null };
    }
  }

  /* Element-wise 2D matrix arithmetic */
  function matrixops(s) {
    const aM = /\bA\s*=\s*(\[\s*\[[\s\S]*?\]\s*\])/.exec(s);
    const bM = /\bB\s*=\s*(\[\s*\[[\s\S]*?\]\s*\])/.exec(s);
    if (!aM || !bM) return;
    let op = null;
    if (/A\[i\]\[j\]\s*-\s*B\[i\]\[j\]/.test(s)) op = "-";
    else if (/B\[i\]\[j\]\s*-\s*A\[i\]\[j\]/.test(s)) op = "B-A";
    else if (/A\[i\]\[j\]\s*\+\s*B\[i\]\[j\]/.test(s)) op = "+";
    if (!op) return;
    try {
      const A = JSON.parse(aM[1].replace(/\s+/g, "")), B = JSON.parse(bM[1].replace(/\s+/g, ""));
      if (A.length >= 2 && A.length <= 4 && A.length === B.length && A.every((r, i) => r.length === A[0].length && r.length === B[i].length && r.length <= 4))
        return { kind: "matrixops", A, B, op };
    } catch { /* skip */ }
  }

  /* Gamma-Poisson conjugate updating */
  function gammapoisson(s) {
    const pr = /Gamma\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\)/i.exec(s);
    const listM = /over (?:a )?(?:period of \d+ \w+|\w+-\w+ period|\d+[ -]\w+)(?:s)? are\s*\$?([\d,\s]+)\$?\./i.exec(s);
    if (!pr || !listM) return;
    const vals = listM[1].split(",").map(x => +x.trim()).filter(Number.isFinite);
    if (vals.length < 3 || vals.length > 20) return;
    const sumX = vals.reduce((a, b) => a + b, 0);
    return { kind: "gammapoisson", a: +pr[1], b: +pr[2], sumX, n: vals.length };
  }

  /* Beta-Binomial Bayesian updating (extends existing beta renderer to Uniform[0,1] & discrete 3-outcome priors) */
  function betabinom(s) {
    const old = beta(s);
    if (old) return old;
    const throwsM = /(\d+)\s+independent throws.*?(?:appears?|occurs?)\s+(one|two|three|four|five|six|\d+)\s+times?/i.exec(s);
    const unif = /prior distribution.*Uniform\[0,\s*1\]/i.test(s);
    const wordN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    if (throwsM && unif) {
      const n = +throwsM[1], k = wordN[throwsM[2].toLowerCase()] ?? +throwsM[2];
      if (n >= 2 && k >= 0 && k <= n) return { kind: "beta", a: 1, b: 1, k, n };
    }
    const prM = /prior distribution.*?(?:Beta\(\s*(\d+)\s*,\s*(\d+)\s*\)|Uniform\[0,\s*1\])/i.exec(s);
    const a = prM && prM[1] ? +prM[1] : 1, b = prM && prM[2] ? +prM[2] : 1;
    const sampM = /samples?\s*\$?\\\{([\d,\s]+)\\\}\$?/.exec(s);
    const valsM = /taking values\s*\$?\\\{([\d,\s]+)\\\}\$?/.exec(s);
    const probM = /respective probabilities\s*\$?\\left\\\{([^}]+(?:\\}[^}]*)*?)\\right\\\}/i.exec(s);
    if (prM && sampM && valsM && probM) {
      const arr = sampM[1].split(",").map(x => +x.trim()).filter(Number.isFinite);
      const dom = valsM[1].split(",").map(x => +x.trim()).filter(Number.isFinite);
      const probs = probM[1].split(",").map(x => x.trim());
      if (arr.length >= 3 && dom.length === 3 && probs.length === 3) {
        const failIdx = probs.findIndex(p => /1\s*-\s*(?:p|\\theta)/.test(p));
        if (failIdx >= 0) {
          const failVal = dom[failIdx];
          const k = arr.filter(v => v !== failVal).length;
          return { kind: "beta", a, b, k, n: arr.length };
        }
      }
    }
  }

  /* z-test p-value & decision against alpha */
  function hypotest(s) {
    const pvM = /significance level\s*(\d+(?:\.\d+)?).*?p-value of\s*(\d+(?:\.\d+)?)/i.exec(s)
      || /p-value.*?(\d+(?:\.\d+)?).*?significance level\s*(?:of\s*)?(\d+(?:\.\d+)?)/i.exec(s);
    if (pvM && !/table|contingency/i.test(s)) {
      const isFirst = /significance level/i.test(pvM[0].slice(0, 20));
      const alpha = +(isFirst ? pvM[1] : pvM[2]), pval = +(isFirst ? pvM[2] : pvM[1]);
      if (alpha > 0 && alpha < 1 && pval >= 0 && pval <= 1)
        return { kind: "hypotest", z: 0, alpha, tail: "two", pvalOverride: pval };
    }
    const mu0M = /(?:equal to|is)\s*(\d+(?:\.\d+)?).*?standard deviation of\s*(\d+(?:\.\d+)?).*?sample of\s*(\d+).*?average.*?(\d+(?:\.\d+)?)/i.exec(s);
    if (mu0M) {
      const mu0 = +mu0M[1], sd = +mu0M[2], n = +mu0M[3], xbar = +mu0M[4];
      if (sd > 0 && n > 1) {
        const z = (xbar - mu0) / (sd / Math.sqrt(n));
        const tail = /H_A[^$;]*>|higher|greater|more than/i.test(s) ? "right" : /H_A[^$;]*<|less than|lower/i.test(s) ? "left" : "two";
        const aM = /alpha\s*=\s*(0\.\d+)/i.exec(s);
        return { kind: "hypotest", z, alpha: aM ? +aM[1] : null, tail, pvalOverride: null };
      }
    }
  }

  /* Binomial, Poisson, Uniform PMF/PDF */
  function discrete(s) {
    /* Binomial */
    const bM = /(\d+)% chance.*?receives\s*(\d+)\s*calls.*?(less than|at most|at least|more than|exactly)\s*(\d+)/i.exec(s);
    if (bM) {
      const p = +bM[1] / 100, n = +bM[2], kw = bM[3].toLowerCase(), val = +bM[4];
      const dir = kw === "less than" ? "lt" : kw === "at most" ? "le" : kw === "at least" ? "ge" : kw === "more than" ? "gt" : "eq";
      if (n >= 2 && n <= 20 && p > 0 && p < 1) return { kind: "discrete", dist: "binomial", n, p, dir, val, ask: `${kw} ${val}` };
    }
    /* Poisson with rate scaling */
    const pM = /Poisson distribution with an average (?:rate )?of\s*(\d+(?:\.\d+)?)\s*(?:\w+\s+){1,3}per\s*(hour|day).*?(no|at least \d+|at most \d+|exactly \d+).*?(?:in|during).*?(\d+)\s*(minute|hour)/i.exec(s);
    if (pM) {
      const rate = +pM[1], baseUnit = pM[2].toLowerCase(), evStr = pM[3].toLowerCase(), dur = +pM[4], dUnit = pM[5].toLowerCase();
      const scale = baseUnit === "hour" ? (dUnit === "minute" ? dur / 60 : dur) : (dUnit === "hour" ? dur / 24 : dur / 1440);
      const lam = rate * scale;
      let dir = "eq", val = 0;
      if (evStr.startsWith("at least")) { dir = "ge"; val = +evStr.match(/\d+/)[0]; }
      else if (evStr.startsWith("at most")) { dir = "le"; val = +evStr.match(/\d+/)[0]; }
      else if (evStr.startsWith("exactly")) { dir = "eq"; val = +evStr.match(/\d+/)[0]; }
      if (lam > 0 && lam <= 20) return { kind: "discrete", dist: "poisson", lam, dir, val, ask: evStr };
    }
    /* Uniform from mean & variance */
    const uM = /uniformly distributed between\s*\$?a\$?\s*and\s*\$?b\$?.*?mean and variance of\s*\$?X\$?\s*are\s*(\d+(?:\.\d+)?)\s*and\s*(\d+\/\d+|\d+(?:\.\d+)?)/i.exec(s);
    if (uM) {
      const mean = +uM[1], variance = parseFrac(uM[2]);
      const half = Math.sqrt(3 * variance);
      if (half > 0) {
        const a = mean - half, b = mean + half;
        const pInt = /P\(\s*(-?\d+(?:\.\d+)?)\s*<\s*X\s*<\s*(-?\d+(?:\.\d+)?)\s*\)/.exec(s);
        return { kind: "discrete", dist: "uniform", a, b, lo: pInt ? +pInt[1] : null, hi: pInt ? +pInt[2] : null };
      }
    }
  }

  /* 2x2 Confusion matrix from markdown table (both Actual-rows and Predicted-rows layouts) */
  function confusion(s) {
    if (!/confusion matrix/i.test(s)) return;
    let tp, fn, fp, tn;
    const predRows = /\|\s*Predicted Positive\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|[^|]*\|\s*Predicted Negative\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/i.exec(s);
    if (predRows) {
      tp = +predRows[1]; fp = +predRows[2]; fn = +predRows[3]; tn = +predRows[4];
    } else {
      const r1 = /\|\s*\*?\*?1\*?\*?\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/.exec(s);
      const r0 = /\|\s*\*?\*?0\*?\*?\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/.exec(s);
      if (!r1 || !r0) return;
      tp = +r1[1]; fn = +r1[2]; fp = +r0[1]; tn = +r0[2];
    }
    if (tp + fn + fp + tn <= 0) return;
    let ask = "acc";
    if (/True Positives/i.test(s)) ask = "tp";
    else if (/False Positives/i.test(s)) ask = "fp";
    else if (/False Negatives/i.test(s)) ask = "fn";
    else if (/True Negatives/i.test(s)) ask = "tn";
    else if (/Precision/i.test(s)) ask = "prec";
    else if (/Recall|Sensitivity/i.test(s)) ask = "rec";
    else if (/F1/i.test(s)) ask = "f1";
    else if (!/Accuracy/i.test(s)) return;
    const negClass = /negative class|“Negative class”|"Negative class"|predicting 0/i.test(s);
    const pct = /in percentage/i.test(s);
    return { kind: "confusion", tp, fn, fp, tn, ask, negClass, pct };
  }

  /* Contingency table chi-square test & expected counts */
  function chisquare(s) {
    const pv = hypotest(s);
    if (pv) return pv;
    const rowsM = Array.from(s.matchAll(/\|\s*([^|\n]+?)\s*\|((?:\s*\d+\s*\|){2,6})/g))
      .filter(m => !/total|sum|---|^\s*$/i.test(m[1]));
    if (rowsM.length < 2 || rowsM.length > 5) return;
    const obs = rowsM.map(m => m[2].split("|").map(x => x.trim()).filter(Boolean).map(Number));
    if (!obs.every(r => r.length === obs[0].length && r.every(v => Number.isFinite(v) && v >= 0))) return;
    const critM = /tabular value is\s*(\d+(?:\.\d+)?)/i.exec(s);
    if (critM) return { kind: "chisquare", obs, rowIdx: null, colIdx: null, crit: +critM[1], mode: "chi" };
    if (/expected|how many .* would you expect/i.test(s)) return { kind: "chisquare", obs, rowIdx: 0, colIdx: 0, crit: null, mode: "expected" };
  }

  /* Functional dependency closure, candidate keys, superkeys */
  function fdclosure(s) {
    const rM = /\bR\s*\(([A-Z,\s]+)\)/.exec(s);
    const fM = /\\\{([^}]+\\to[^}]+)\\\}/.exec(s);
    if (!rM || !fM) return;
    const attrs = rM[1].split(",").map(x => x.trim()).filter(x => /^[A-Z]$/.test(x));
    if (attrs.length < 3 || attrs.length > 8) return;
    const fds = [];
    for (const part of fM[1].split(",")) {
      const m = /^\s*([A-Z]+)\s*\\to\s*([A-Z]+)\s*$/.exec(part.replace(/\\(?=\s)/g, ""));
      if (!m) return;
      fds.push([[...m[1]], [...m[2]]]);
    }
    if (!fds.length) return;
    if (/How many superkeys/i.test(s)) return { kind: "fdclosure", attrs, fds, mode: "supercount", testSet: null };
    if (/How many candidate keys/i.test(s) && !/R1\(/i.test(s)) return { kind: "fdclosure", attrs, fds, mode: "ckcount", testSet: null };
  }

  /* Conflict serializability precedence graph */
  function precedence(s) {
    if (!/conflict (?:serializable|equivalent)/i.test(s) || /S2:/i.test(s)) return;
    const schM = /(?:S:|T\d+\s+to\s+T\d+:)\s*([RW]\d+\([A-Z]\)(?:[;,\s]+[RW]\d+\([A-Z]\))+)/i.exec(s);
    if (!schM) return;
    const ops = Array.from(schM[1].matchAll(/([RW])(\d+)\(([A-Z])\)/gi), m => ({ type: m[1].toUpperCase(), tx: +m[2], item: m[3].toUpperCase() }));
    if (ops.length < 3 || ops.length > 16) return;
    const txSet = new Set(ops.map(o => o.tx));
    const rangeM = /T(\d+)\s+to\s+T(\d+)/i.exec(s);
    if (rangeM) for (let t = +rangeM[1]; t <= +rangeM[2]; t++) txSet.add(t);
    if (txSet.size < 2 || txSet.size > 6) return;
    const firstM = /have\s+T(\d+)\s+executing first/i.exec(s);
    return { kind: "precedence", ops, txList: [...txSet].sort((a, b) => a - b), firstTx: firstM ? +firstM[1] : null };
  }

  /* RAID capacity or RAID-4/5 XOR recovery */
  function raid(s) {
    const capM = /RAID-([01456])\s+is built from\s+(four|five|six|eight|\d+)\s+disks of\s+(\d+(?:\.\d+)?)\s*TB/i.exec(s);
    if (capM && /space is used for data/i.test(s)) {
      const wordN = { four: 4, five: 5, six: 6, eight: 8 };
      const disks = wordN[capM[2].toLowerCase()] ?? +capM[2];
      if (disks >= 2 && disks <= 8) return { kind: "raid", level: +capM[1], disks, sizeTB: +capM[3], rows: null, failedIdx: null, parityIdx: null };
    }
    const recM = /RAID-([45])\s+system of\s+(\d)\s+disks.*?Disk\s+(\d)\s+is the parity disk.*?Disk\s+(\d)\s+has crashed/i.exec(s);
    if (recM) {
      const level = +recM[1], nDisks = +recM[2], parityIdx = +recM[3] - 1, failedIdx = +recM[4] - 1;
      const rowRe = /\|\s*Block\s+[A-D]\s*\|\s*((?:[01]{4,8}|X+)\s*(?:\|\s*(?:[01]{4,8}|X+)\s*){2,7})\|/gi;
      const rowMatches = Array.from(s.matchAll(rowRe));
      if (rowMatches.length >= 2 && rowMatches.length <= 4) {
        const rows = rowMatches.map(m => m[1].split("|").map(x => x.trim()).filter(Boolean));
        if (rows.every(r => r.length === nDisks && r.every((v, j) => j === failedIdx ? /^X+$/i.test(v) : /^[01]{4,8}$/.test(v))))
          return { kind: "raid", level, disks: nDisks, sizeTB: 0, rows, failedIdx, parityIdx };
      }
    }
  }

  /* Block nested-loop join worst-case cost */
  function joincost(s) {
    if (!/block nested loop join/i.test(s) || !/worst-case memory/i.test(s)) return;
    const relM = /\|\s*Relation\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|/i.exec(s);
    const blkM = /\|\s*Number of blocks\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/i.exec(s);
    if (!relM || !blkM) return;
    const outM = /(\w+)\s+as the outer relation/i.exec(s);
    const isFirstOuter = !outM || outM[1].toLowerCase() === relM[1].toLowerCase();
    const outerB = isFirstOuter ? +blkM[1] : +blkM[2];
    const innerB = isFirstOuter ? +blkM[2] : +blkM[1];
    return { kind: "joincost", outerB, innerB, outerName: isFirstOuter ? relM[1] : relM[2], innerName: isFirstOuter ? relM[2] : relM[1] };
  }

  /* Cron 5-field schedule visual decoder */
  function cron(s, options) {
    if (!options.length) return;
    const dowNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dowMap = { sunday: "0", monday: "1", tuesday: "2", wednesday: "3", thursday: "4", friday: "5", saturday: "6" };
    const m = /every\s+(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+at\s+(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(s);
    if (m) {
      let hr = +m[2] % 12;
      if (m[4].toUpperCase() === "PM") hr += 12;
      return { kind: "cron", minute: String(+m[3]), hour: String(hr), dom: "*", month: "*", dow: dowMap[m[1].toLowerCase()], targetDesc: `Every ${m[1]} at ${m[2]}:${m[3]} ${m[4].toUpperCase()}` };
    }
    const domM = /on\s+(\d+)(?:st|nd|rd|th)\s+day of every month\s+at\s+(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(s);
    if (domM) {
      let hr = +domM[2] % 12;
      if (domM[4].toUpperCase() === "PM") hr += 12;
      return { kind: "cron", minute: String(+domM[3]), hour: String(hr), dom: String(+domM[1]), month: "*", dow: "*", targetDesc: `Day ${domM[1]} monthly at ${domM[2]}:${domM[3]} ${domM[4].toUpperCase()}` };
    }
    const entryM = /crontab[\s\S]*?```\s*([\d*,/-]+)\s+([\d*,/-]+)\s+([\d*,/-]+)\s+([\d*,/-]+)\s+([\d*,/-]+)\s+\//i.exec(s);
    if (entryM) {
      const [, mi, hr, dom, mon, dow] = entryM;
      const dName = /^\d$/.test(dow) && dowNames[+dow] ? `Every ${dowNames[+dow]}` : dow === "*" ? "Every day" : `dow=${dow}`;
      return { kind: "cron", minute: mi, hour: hr, dom, month: mon, dow, targetDesc: `${dName} at ${hr.padStart(2, "0")}:${mi.padStart(2, "0")}` };
    }
  }

  /* Overall Equipment Effectiveness (OEE) waterfall */
  function oee(s) {
    if (!/Calculate the OEE/i.test(s)) return;
    const grab = re => { const m = re.exec(s); return m ? +m[1] : NaN; };
    const planned = grab(/Planned Production Hours[^|]*\|\s*(\d+(?:\.\d+)?)/i);
    const lost = grab(/Lost Time[^|]*\|\s*(\d+(?:\.\d+)?)/i);
    const idealRate = grab(/Designed Gear Output Speed[^|]*\|\s*(\d+(?:\.\d+)?)/i);
    const total = grab(/Total Product Output[^|]*\|\s*(\d+(?:\.\d+)?)/i);
    const scrap = grab(/Scrap[^|]*\|\s*(\d+(?:\.\d+)?)/i);
    if ([planned, lost, idealRate, total, scrap].every(Number.isFinite) && planned > lost && total > scrap && idealRate > 0)
      return { kind: "oee", planned, lost, idealRate, total, scrap };
  }

  /* Frequency dictionary counting trace */
  function freqdict(s) {
    const m = /L\s*=\s*\[([^\]]+)\]\s*(?:⏎|\n|\s)+freq\s*=\s*\{\s*word:\s*L\.count\(word\)\s+for\s+word\s+in\s+L\s*\}/.exec(s);
    if (!m) return;
    const items = m[1].split(",").map(x => x.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
    if (items.length >= 3 && items.length <= 12) return { kind: "freqdict", items };
  }

  const readers = new Map([
    ["knuth-morris-pratt", prefix], ["rabin-karp", rolling], ["boyer-moore", skipping],
    ["heap-insert-and-delete", heap], ["iterative-execution-objective-function", clusters],
    ["gradient-descent-algorithm", descent], ["transfer-time-bandwidth-and-latency", transfer],
    ["counting-inversions", inversions], ["hashing-and-dictionaries", hashing],
    ["matrix-chain-multiplication", mcm], ["common-subsequences-and-substrings", lcs],
    ["grid-paths", gridpaths], ["huffman-coding", huffman],
    ["height-and-node-counts", bstbounds], ["avl-balance-and-rotations", bstbounds],
    ["binary-search-trees", bstbuild], ["graph-basics-and-representations", handshaking],
    ["vertex-maximum-and-minimum", parabola], ["orthogonal-matrices-and-rotations", orthodet],
    ["dijkstras-algorithm", dijkstra], ["maximum-flow-and-minimum-cut", maxflow],
    ["breadth-first-search", (s, o, q) => traversal(s, o, q, "bfs")],
    ["depth-first-search", (s, o, q) => traversal(s, o, q, "dfs")],
    ["kruskals-algorithm", kruskal],
    ["beta-binomial-conjugate-prior", beta], ["beta-binomial-updating", betabinom],
    ["gamma-poisson-updating", gammapoisson],
    ["z-tests-and-p-values", hypotest], ["chi-square-test-of-independence", chisquare], ["mean-and-proportion-hypothesis-tests", chisquare],
    ["binomial-and-bernoulli", discrete], ["poisson", discrete], ["uniform-distribution", discrete],
    ["classification-performance-metrics", confusion],
    ["margin-width-perpendicular-distance-decision", margin],
    ["entropy-information-gain-node-purity", entropy],
    ["gaussian-vectors-linear-transformations", normal1d],
    ["continuous-distributions-densities-cumulative", exponential],
    ["eigenvalues-eigenvectors-computation-and", eigen],
    ["quadratic-forms-definiteness-of-matrices", eigen],
    ["markov-and-chebyshev-inequalities-the-weak-law", ineq],
    ["bits-number-bases-and-text-encodings", bases],
    ["requests-per-second-and-round-trips", throughput],
    ["css-selectors-the-box-and-layout", boxmodel],
    ["scaling-a-column", scaler], ["polynomialfeatures", polyfeat],
    ["matrices-and-nested-lists", matrixops],
    ["counting-and-grouping-with-dictionaries", freqdict],
    ["candidate-keys-and-superkeys", fdclosure],
    ["conflict-serialisability", precedence],
    ["raid-levels-and-parity", raid],
    ["cost-of-selection-and-join", joincost],
    ["cron-expression-schedule-matching", cron],
    ["oee-availability-performance-and-quality", oee]
  ]);
  const PACKS = {
    parabola: "diagramsMath", orthodet: "diagramsMath", scaler: "diagramsMath", polyfeat: "diagramsMath", matrixops: "diagramsMath",
    gammapoisson: "diagramsMath", hypotest: "diagramsMath", discrete: "diagramsMath", confusion: "diagramsMath", chisquare: "diagramsMath",
    fdclosure: "diagramsData", precedence: "diagramsData", raid: "diagramsData", joincost: "diagramsData", cron: "diagramsData",
    oee: "diagramsData", equilib: "diagramsData",
    freqdict: "diagramsCode"
  };
  const packOf = kind => PACKS[kind] || null;
  function match(q) {
    if (!q || q.exam !== "et" || !q.uid || !q.paper || !q.sol || q.sol.keyNote || q.sol.visual || q.sol.figure || q.tag === "[FLAG]") return null;
    const read = readers.get(q.concept);
    if (!read || typeof q.stem !== "string") return null;
    const text = ((q.parent?.text || "") + " " + q.stem).replace(/\s+/g, " ").trim();
    return text.length <= 4096 && read(text, Array.isArray(q.options) ? q.options : [], q) || null;
  }
  return { match, packOf };
});
