/* Arrays, hashing, and dynamic programming tables. Every cell, arc, and probe comes from the input. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.arrays = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Standard inversions (L[i] > L[j]) and significant inversions (L[i] > 2*L[j] or >= 2*L[j]). */
  function inversions({ values, factor, inclusive, showPairs }, { frame, key, label, box, path, line, row }) {
    const n = values.length, w = Math.min(48, 328 / n), x = i => 180 + (i - (n - 1) / 2) * w;
    const isInv = (a, b) => inclusive ? a >= factor * b : a > factor * b;
    const pairs = [], frames = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (isInv(values[i], values[j])) pairs.push([i, j]);
    const rule = factor === 1 ? "L[i] > L[j]" : `L[i] ${inclusive ? "≥" : ">"} ${factor}·L[j]`;
    const title = factor === 1 ? "Inversions · Out-of-order pairs" : "Significant inversions · Heavy drops";
    const drawBase = (activeI, uptoI, allPairs) => {
      const shown = allPairs ? pairs : pairs.filter(([i]) => i <= uptoI);
      const arcs = shown.map(([i, j], idx) => {
        const on = allPairs || i === activeI;
        const h = Math.min(72, 18 + (j - i) * 11);
        const mx = (x(i) + x(j)) / 2;
        return key("arc" + idx, path(`M${x(i)} 110 Q${mx} ${110 - h} ${x(j)} 110`, on ? "trap" : "line-2", on ? 2.4 : 1.2, on ? "" : "3 3"));
      }).join("");
      return label(16, 18, rule, "muted", 14, "start")
        + label(344, 18, pairs.filter(([i]) => i <= uptoI).length + " found", "trap", 14, "end")
        + arcs
        + row(values, (v, i) => {
          const isSrc = i === activeI;
          const isHit = pairs.some(([a, b]) => a === activeI && b === i);
          const bg = isSrc ? "accent-wash" : isHit ? "trap-wash" : "card";
          const st = isSrc ? "accent" : isHit ? "trap" : "line-2";
          return key("cell" + i, box(x(i) - w / 2 + 2, 112, w - 4, 38, bg, st, 5)
            + label(x(i), 131, v, isSrc ? "accent" : isHit ? "trap" : "ink", 17))
            + label(x(i), 165, i, "muted", 12);
        });
    };
    frames.push(frame(`Scan left to right. For each index i, draw an arc to every later index j where ${rule}.`,
      () => drawBase(-1, -1, false), [["Rule", rule], ["Inversions", 0]], "How many later values satisfy the condition?", 188));
    for (let i = 0; i < n - 1; i++) {
      const hits = pairs.filter(([a]) => a === i);
      const total = pairs.filter(([a]) => a <= i).length;
      const list = hits.map(([, j]) => `(${values[i]},${values[j]})`).join(", ");
      frames.push(frame(
        hits.length ? `From L[${i}] = ${values[i]}: ${hits.length} ${hits.length === 1 ? "pair" : "pairs"} — ${list}.`
          : `From L[${i}] = ${values[i]}: no later value violates the rule.`,
        () => drawBase(i, i, false), [["Index i", i], ["New pairs", hits.length], ["Total", total]],
        "Which later entries pair with L[" + i + "]?", 188));
    }
    const summary = showPairs && pairs.length <= 10
      ? `All ${pairs.length} pairs: ` + pairs.map(([i, j]) => `(${values[i]},${values[j]})`).join(", ") + "."
      : `Total count: ${pairs.length} ${factor === 1 ? "inversions" : "significant inversions"}.`;
    frames.push(frame(summary, () => drawBase(-1, n, true) + line(20, 179, 340, 179, "line", 1),
      [["Total pairs", pairs.length], ["Max possible", n * (n - 1) / 2]], undefined, 192));
    return { title, frames };
  }

  /* Open-addressing hash table with linear probing: h(k) = k mod size. */
  function hashing({ size, keys, query }, { frame, key, fmt, label, box, path, row }) {
    const slots = new Array(size).fill(null);
    const cols = size <= 10 ? size : Math.ceil(size / 2);
    const cw = Math.min(34, 332 / cols), rows = Math.ceil(size / cols);
    const pos = i => {
      const r = Math.floor(i / cols), c = i % cols;
      const count = r < rows - 1 ? cols : size - r * cols;
      const x = 180 + (c - (count - 1) / 2) * cw;
      const y = rows === 1 ? 112 : 76 + r * 68;
      return [x, y];
    };
    const drawTable = (active, home, probes) => {
      const probeSet = new Set(probes || []);
      return row(slots, (val, i) => {
        const [x, y] = pos(i);
        const bg = i === active ? "example-wash" : i === home ? "accent-wash" : probeSet.has(i) ? "trap-wash" : val !== null ? "pattern-wash" : "card";
        const st = i === active ? "example" : i === home ? "accent" : probeSet.has(i) ? "trap" : val !== null ? "pattern" : "line-2";
        return key("slot" + i, box(x - cw / 2 + 1.5, y - 17, cw - 3, 34, bg, st, 4)
          + label(x, y, val === null ? "·" : val, val === null ? "muted" : i === active ? "example" : "ink", cw < 28 ? 13 : 15)
          + label(x, y + 26, i, i === active ? "example" : "muted", 11));
      });
    };
    const frames = [frame(`Empty table of ${size} slots (0 to ${size - 1}). Place each key at k mod ${size}, stepping +1 on collision.`,
      () => label(16, 20, `h(k) = k mod ${size}`, "muted", 14, "start") + drawTable(-1, -1, []),
      [["Size", size], ["Load α", "0"]], "Where does the first key land?", rows === 1 ? 176 : 206)];
    let filled = 0, lastMap = {};
    for (const k of keys) {
      const home = ((k % size) + size) % size;
      let idx = home, hops = 0;
      const probes = [];
      while (slots[idx] !== null && hops < size) {
        probes.push(idx);
        idx = (idx + 1) % size;
        hops++;
      }
      if (hops >= size) break;
      slots[idx] = k;
      lastMap[k] = idx;
      filled++;
      const [hx, hy] = pos(home), [ax, ay] = pos(idx);
      const hopArc = hops && hy === ay
        ? path(`M${hx} ${hy - 19} Q${(hx + ax) / 2} ${hy - 40} ${ax} ${ay - 19}`, "trap", 2) : "";
      const say = hops
        ? `${k} mod ${size} = ${home} (taken). Probe +${hops} step${hops === 1 ? "" : "s"} to slot ${idx}.`
        : `${k} mod ${size} = ${home} (empty). Insert ${k} directly at index ${idx}.`;
      frames.push(frame(say, () => label(16, 20, `Insert ${k}`, "accent", 15, "start")
        + label(344, 20, `${k} mod ${size} = ${home}`, "muted", 14, "end")
        + hopArc + drawTable(idx, home, probes),
      [["Placed at", idx], ["Probes", hops], ["Load α", fmt(filled / size)]], "Will this key collide?", rows === 1 ? 176 : 206));
    }
    if (query !== null && lastMap[query] !== undefined) {
      const qIdx = lastMap[query];
      frames.push(frame(`Done. Key ${query} rests at index ${qIdx}. Final load factor = ${filled}/${size} = ${fmt(filled / size)}.`,
        () => label(16, 20, `Key ${query} → slot ${qIdx}`, "example", 15, "start")
          + label(344, 20, `α = ${fmt(filled / size)}`, "muted", 14, "end")
          + drawTable(qIdx, -1, []),
        [[`slot(${query})`, qIdx], ["Load α", fmt(filled / size)]], undefined, rows === 1 ? 176 : 206));
    }
    return { title: "Hash table · Linear probing", frames };
  }

  /* Matrix Chain Multiplication DP table filling by chain length L = 2..k. */
  function mcm({ dims }, { frame, key, label, box, row }) {
    const k = dims.length - 1;
    const dp = Array.from({ length: k }, () => new Array(k).fill(0));
    const split = Array.from({ length: k }, () => new Array(k).fill(-1));
    const cell = Math.min(54, Math.floor(240 / k)), ox = 180 - k * cell / 2 + 12, oy = 46;
    const paren = (i, j) => i === j ? `M${i + 1}` : `(${paren(i, split[i][j])}${paren(split[i][j] + 1, j)})`;
    const drawGrid = (curI, curJ, bestT, filled) => {
      const out = [];
      for (let i = 0; i < k; i++) {
        out.push(label(ox - 12, oy + i * cell + cell / 2, `M${i + 1}`, "muted", 12, "end"));
        out.push(label(ox + i * cell + cell / 2, oy - 12, `M${i + 1}`, "muted", 12));
        for (let j = 0; j < k; j++) {
          const x = ox + j * cell, y = oy + i * cell;
          if (j < i) continue;
          const isCur = i === curI && j === curJ;
          const isSub = bestT >= 0 && ((i === curI && j === bestT) || (i === bestT + 1 && j === curJ));
          const show = i === j || filled.has(i + "," + j);
          const val = show ? dp[i][j] : "·";
          const bg = isCur ? "example-wash" : isSub ? "pattern-wash" : i === j ? "tint" : "card";
          const st = isCur ? "example" : isSub ? "pattern" : "line-2";
          out.push(key(`c${i}_${j}`, box(x + 1, y + 1, cell - 2, cell - 2, bg, st, 4)
            + label(x + cell / 2, y + cell / 2, val, isCur ? "example" : show ? "ink" : "muted", String(val).length > 4 ? 11 : 13)));
        }
      }
      return out.join("");
    };
    const filled = new Set(), frames = [];
    const h = oy + k * cell + 30;
    frames.push(frame("Chain length 1 needs 0 multiplications along the diagonal. Dimensions: "
      + dims.slice(0, -1).map((d, i) => `${d}×${dims[i + 1]}`).join(", ") + ".",
      () => drawGrid(-1, -1, -1, filled), [["Diagonal", "0"], ["Best cost", "—"]], "Which adjacent pair multiplies first?", h));
    for (let L = 2; L <= k; L++) {
      for (let i = 0; i <= k - L; i++) {
        const j = i + L - 1;
        let best = Infinity, bestT = i;
        const trials = [];
        for (let t = i; t < j; t++) {
          const cost = dp[i][t] + dp[t + 1][j] + dims[i] * dims[t + 1] * dims[j + 1];
          trials.push(`k=${t + 1}:${cost}`);
          if (cost < best) { best = cost; bestT = t; }
        }
        dp[i][j] = best;
        split[i][j] = bestT;
        filled.add(i + "," + j);
        frames.push(frame(`M${i + 1}..M${j + 1} (split at M${bestT + 1}): ${trials.join(", ")}. Best = ${best}.`,
          () => drawGrid(i, j, bestT, filled) + label(180, h - 14, `${paren(i, j)} = ${best}`, "example", 13),
          [["Chain", `M${i + 1}..M${j + 1}`], ["Split k", bestT + 1], ["Cost", best]], "Which split gives the smallest product?", h));
      }
    }
    const order = paren(0, k - 1);
    frames.push(frame(`Minimum scalar multiplications = ${dp[0][k - 1]} with order ${order}.`,
      () => drawGrid(0, k - 1, split[0][k - 1], filled) + label(180, h - 14, `${order}  →  ${dp[0][k - 1]}`, "example", 14),
      [["Min cost", dp[0][k - 1]], ["Order", order]], undefined, h));
    return { title: "Matrix chain · DP table", frames };
  }

  /* LCS (with distinct count option) and Longest Common Substring 2D DP table. */
  function lcs({ a, b, substring, distinct }, { frame, key, label, box }) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    let bestVal = 0, bestPos = [0, 0];
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = substring ? 0 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      if (dp[i][j] > bestVal) { bestVal = dp[i][j]; bestPos = [i, j]; }
    }
    const trace = new Set();
    if (substring) {
      let [r, c] = bestPos;
      while (r > 0 && c > 0 && dp[r][c] > 0) { trace.add(r + "," + c); r--; c--; }
    } else {
      let r = m, c = n;
      while (r > 0 && c > 0) {
        trace.add(r + "," + c);
        if (a[r - 1] === b[c - 1]) { r--; c--; }
        else if (dp[r - 1][c] >= dp[r][c - 1]) r--;
        else c--;
      }
    }
    let distinctCount = 0;
    if (distinct && !substring && m <= 12 && n <= 12) {
      const memo = new Map();
      const collect = (i, j) => {
        const k = i + "," + j;
        if (memo.has(k)) return memo.get(k);
        let set;
        if (!i || !j) set = new Set([""]);
        else if (a[i - 1] === b[j - 1]) { set = new Set(); for (const s of collect(i - 1, j - 1)) set.add(s + a[i - 1]); }
        else {
          set = new Set();
          if (dp[i - 1][j] >= dp[i][j - 1]) for (const s of collect(i - 1, j)) set.add(s);
          if (dp[i][j - 1] >= dp[i - 1][j]) for (const s of collect(i, j - 1)) set.add(s);
        }
        memo.set(k, set);
        return set;
      };
      distinctCount = collect(m, n).size;
    }
    const cw = Math.min(28, Math.floor(276 / (n + 1))), ch = Math.min(22, Math.floor(172 / (m + 1)));
    const ox = 180 - (n + 1) * cw / 2 + 12, oy = 34;
    const h = oy + (m + 1) * ch + 18;
    const draw = (uptoR, showPath) => {
      const out = [];
      for (let j = 0; j < n; j++) out.push(label(ox + (j + 1.5) * cw, oy - 12, b[j], "pattern", 12));
      for (let i = 0; i < m; i++) out.push(label(ox - 12, oy + (i + 1.5) * ch, a[i], "example", 12, "end"));
      for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
        const visible = i === 0 || j === 0 || i <= uptoR;
        const on = showPath && trace.has(i + "," + j);
        const match = i > 0 && j > 0 && a[i - 1] === b[j - 1] && visible;
        const bg = on ? "example-wash" : i === uptoR && j > 0 ? "rule-wash" : match ? "pattern-wash" : "card";
        const st = on ? "example" : i === uptoR && j > 0 ? "rule-c" : "line-2";
        out.push(key(`d${i}_${j}`, box(ox + j * cw + 1, oy + i * ch + 1, cw - 2, ch - 2, bg, st, 2)
          + label(ox + (j + 0.5) * cw, oy + (i + 0.5) * ch, visible ? dp[i][j] : "", on ? "example" : match ? "pattern" : "ink", 11)));
      }
      return out.join("");
    };
    const frames = [frame(substring
      ? "Compare prefixes. A match adds 1 to the top-left diagonal; a mismatch resets to 0."
      : "Compare prefixes. A match adds 1 diagonally; a mismatch takes max(up, left).",
      () => draw(0, false), [["Row", 0], ["Best so far", 0]], "Fill row by row. Where do letters match?", h)];
    for (let i = 1; i <= m; i++) {
      let rowBest = 0;
      for (let r = 1; r <= i; r++) for (let j = 1; j <= n; j++) rowBest = Math.max(rowBest, dp[r][j]);
      frames.push(frame(`Row ${i} (“${a[i - 1]}”): values [${dp[i].slice(1).join(", ")}].`,
        () => draw(i, false), [["Row letter", a[i - 1]], ["Best so far", rowBest]], "Which cells match “" + a[i - 1] + "”?", h));
    }
    const tel = [[substring ? "LCSubstring" : "LCS length", bestVal]];
    if (distinctCount) tel.push(["Distinct LCS", distinctCount]);
    frames.push(frame((substring ? `Longest common substring length = ${bestVal}.` : `LCS length = ${bestVal}`
      + (distinctCount ? `, with ${distinctCount} distinct longest subsequences.` : ".")) + " Highlighted cells trace one optimum.",
      () => draw(m, true), tel, undefined, h));
    return { title: substring ? "Longest common substring · DP" : "Longest common subsequence · DP", frames };
  }

  /* Blocked-grid DP lattice: step (stepX, 0) right or (0, stepY) up. */
  function gridpaths({ gx, gy, stepX, stepY, blocked }, { frame, key, label, box }) {
    const blk = new Set(blocked.map(([x, y]) => x + "," + y));
    const dp = Array.from({ length: gx + 1 }, () => new Array(gy + 1).fill(0));
    for (let x = 0; x <= gx; x++) for (let y = 0; y <= gy; y++) {
      if (blk.has(x + "," + y)) dp[x][y] = 0;
      else if (!x && !y) dp[x][y] = 1;
      else dp[x][y] = (x >= stepX ? dp[x - stepX][y] : 0) + (y >= stepY ? dp[x][y - stepY] : 0);
    }
    const cw = Math.min(48, Math.floor(280 / (gx + 1))), ch = Math.min(30, Math.floor(164 / (gy + 1)));
    const ox = 180 - (gx + 1) * cw / 2, oy = 18;
    const h = oy + (gy + 1) * ch + 28;
    const draw = wave => {
      const out = [];
      for (let x = 0; x <= gx; x++) {
        out.push(label(ox + (x + 0.5) * cw, oy + (gy + 1) * ch + 13, x, "muted", 11));
        for (let y = 0; y <= gy; y++) {
          const py = oy + (gy - y) * ch, px = ox + x * cw;
          const isBlk = blk.has(x + "," + y), isEnd = x === gx && y === gy;
          const show = x + y <= wave;
          const bg = isBlk ? "trap-wash" : isEnd && show ? "example-wash" : x + y === wave ? "rule-wash" : "card";
          const st = isBlk ? "trap" : isEnd && show ? "example" : x + y === wave ? "rule-c" : "line-2";
          out.push(key(`g${x}_${y}`, box(px + 2, py + 2, cw - 4, ch - 4, bg, st, 4)
            + label(px + cw / 2, py + ch / 2, isBlk ? "×" : show ? dp[x][y] : "·", isBlk ? "trap" : isEnd && show ? "example" : "ink", 13)));
        }
      }
      for (let y = 0; y <= gy; y++) out.push(label(ox - 10, oy + (gy - y + 0.5) * ch, y, "muted", 11, "end"));
      return out.join("");
    };
    const moveText = `right ${stepX}, up ${stepY}`;
    const frames = [frame(`Moves: ${moveText}. Blocked: ${blocked.map(p => `(${p[0]},${p[1]})`).join(", ") || "none"}. Fill by diagonal wave.`,
      () => draw(0), [["Move", moveText], ["Target", `(${gx},${gy})`]], "How do counts flow around the blocked cell?", h)];
    for (let w = 1; w <= gx + gy; w++) {
      frames.push(frame(w === gx + gy
        ? `Wave ${w}: (${gx},${gy}) has ${dp[gx][gy]} valid paths.`
        : `Wave ${w}: add counts from (${stepX} left) and (${stepY} below). Blocked cells stay 0.`,
        () => draw(w), [["Wave", w], ["Ways to end", w === gx + gy ? dp[gx][gy] : "—"]], undefined, h));
    }
    return { title: "Grid paths · Dynamic programming", frames };
  }

  return { inversions, hashing, mcm, lcs, gridpaths };
});
