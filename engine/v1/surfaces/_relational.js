/* Relational schema dependencies, concurrency graphs, disk parity, join buffers, and cron schedules. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.relational = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Functional dependency closure & candidate/superkey computation. */
  function fdclosure({ attrs, fds, mode, testSet }, { frame, key, label, box, row }) {
    const closure = seed => {
      const s = new Set(seed), log = [];
      let changed = true;
      while (changed) {
        changed = false;
        for (const [l, r] of fds) {
          if (l.every(a => s.has(a))) {
            const added = r.filter(a => !s.has(a));
            if (added.length) { added.forEach(a => s.add(a)); log.push(`${l.join("")}→${r.join("")} (+${added.join("")})`); changed = true; }
          }
        }
      }
      return { set: s, log };
    };
    const isSuper = subset => closure(subset).set.size === attrs.length;
    /* Find all minimal candidate keys (safe for up to 8 attributes). */
    const keys = [];
    if (attrs.length <= 8) {
      for (let mask = 1; mask < (1 << attrs.length); mask++) {
        const sub = attrs.filter((_, i) => mask & (1 << i));
        if (keys.some(k => k.every(a => sub.includes(a)))) continue;
        if (isSuper(sub)) keys.push(sub);
      }
    }
    const superCount = (() => {
      if (attrs.length > 8) return 0;
      let c = 0;
      for (let mask = 1; mask < (1 << attrs.length); mask++) {
        const sub = attrs.filter((_, i) => mask & (1 << i));
        if (keys.some(k => k.every(a => sub.includes(a)))) c++;
      }
      return c;
    })();
    const w = Math.min(36, 320 / attrs.length), ox = 180 - attrs.length * w / 2;
    const drawAttrs = active => row(attrs, (a, i) => {
      const on = active.has(a);
      return key("a" + a, box(ox + i * w + 2, 72, w - 4, 38, on ? "example-wash" : "card", on ? "example" : "line-2", 5)
        + label(ox + (i + 0.5) * w, 91, a, on ? "example" : "muted", 16));
    });
    const seed = testSet || keys[0] || [];
    const res = closure(seed);
    const frames = [
      frame(`Start closure from {${seed.join(", ")}}. Attributes in R: (${attrs.join(", ")}).`,
        () => label(180, 22, "FDs: " + fds.slice(0, 5).map(([l, r]) => `${l.join("")}→${r.join("")}`).join(", "), "muted", 11)
          + drawAttrs(new Set(seed))
          + label(180, 148, `Closed: {${seed.join("")}}`, "ink", 13),
        [["Start", seed.join("")], ["|R|", attrs.length]]),
      frame(mode === "supercount"
        ? `Candidate keys: ${keys.map(k => k.join("")).join(", ")}. Total superkeys = ${superCount}.`
        : mode === "ckcount"
          ? `Found ${keys.length} candidate key${keys.length === 1 ? "" : "s"}: ${keys.map(k => k.join("")).join(", ")}.`
          : `Closure of {${seed.join("")}} = {${[...res.set].sort().join("")}} (${res.set.size}/${attrs.length} attrs).`,
        () => label(180, 22, res.log.slice(0, 3).join("  ·  ") || "No extra FDs fired", "pattern", 11)
          + drawAttrs(res.set)
          + label(180, 148, `Keys (${keys.length}): ${keys.slice(0, 4).map(k => k.join("")).join(", ")}`, "example", 13),
        mode === "supercount" ? [["Superkeys", superCount], ["Cand. keys", keys.length]]
          : [["Cand. keys", keys.length], ["Superkeys", superCount]])
    ];
    return { title: "FD closure · Keys & superkeys", frames };
  }

  /* Transaction conflict-serializability precedence graph & exact serial schedule count. */
  function precedence({ ops, txList, firstTx }, { frame, key, label, dot, path, line, row }) {
    const txSet = txList && txList.length ? [...txList].sort((a, b) => a - b) : [...new Set(ops.map(o => o.tx))].sort((a, b) => a - b);
    const n = txSet.length, idx = Object.fromEntries(txSet.map((t, i) => [t, i]));
    const edges = [], seenEdge = new Set();
    for (let i = 0; i < ops.length; i++) for (let j = i + 1; j < ops.length; j++) {
      const a = ops[i], b = ops[j];
      if (a.tx === b.tx || a.item !== b.item) continue;
      if (a.type === "W" || b.type === "W") {
        const k = a.tx + ">" + b.tx;
        if (!seenEdge.has(k)) { seenEdge.add(k); edges.push({ from: a.tx, to: b.tx, item: a.item }); }
      }
    }
    /* Count valid topological orderings (serial equivalent schedules) for n <= 6. */
    const adj = txSet.map(() => []), indeg = new Array(n).fill(0);
    edges.forEach(e => { adj[idx[e.from]].push(idx[e.to]); indeg[idx[e.to]]++; });
    let serialCount = 0;
    const used = new Array(n).fill(false), curOrder = [];
    const dfs = () => {
      if (curOrder.length === n) { serialCount++; return; }
      for (let u = 0; u < n; u++) if (!used[u] && indeg[u] === 0 && (curOrder.length > 0 || !firstTx || txSet[u] === firstTx)) {
        used[u] = true; curOrder.push(u);
        adj[u].forEach(v => indeg[v]--);
        dfs();
        adj[u].forEach(v => indeg[v]++);
        curOrder.pop(); used[u] = false;
      }
    };
    if (n <= 6) dfs();
    const pos = {};
    txSet.forEach((t, i) => {
      const a = -Math.PI + (2 * Math.PI * i) / n;
      pos[t] = [Math.round(180 + 106 * Math.cos(a)), Math.round(98 + 56 * Math.sin(a))];
    });
    const draw = showEdges =>
      (showEdges ? row(edges, (e, i) => {
        const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to];
        const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        const sx = x1 + ux * 16, sy = y1 + uy * 16, ex = x2 - ux * 16, ey = y2 - uy * 16;
        const ah = `M${(ex - ux * 7 - uy * 4).toFixed(1)} ${(ey - uy * 7 + ux * 4).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex - ux * 7 + uy * 4).toFixed(1)} ${(ey - uy * 7 - ux * 4).toFixed(1)}`;
        return key("pe" + i, line(sx, sy, ex, ey, serialCount ? "example" : "trap", 2.2) + path(ah, serialCount ? "example" : "trap", 1.8)
          + label((sx + ex) / 2 - uy * 10, (sy + ey) / 2 + ux * 10, e.item, "muted", 11));
      }) : "")
      + row(txSet, t => key("pt" + t, dot(pos[t][0], pos[t][1], 16, "card", "line-2", 2) + label(pos[t][0], pos[t][1], "T" + t, "ink", 13)));
    const frames = [
      frame(`Transactions: ${txSet.map(t => "T" + t).join(", ")}. Draw edge Tᵢ → Tⱼ whenever conflicting operations touch the same item with at least one write.`,
        () => draw(false) + label(180, 184, `${ops.length} operations scanned`, "muted", 11),
        [["Txns", n], ["Conflicts", edges.length]]),
      frame(serialCount > 0
        ? `Acyclic! ${edges.length} precedence edge${edges.length === 1 ? "" : "s"} permit ${serialCount} conflict-equivalent serial schedule${serialCount === 1 ? "" : "s"}.`
        : "Cycle detected — not conflict serializable (0 equivalent serial schedules).",
        () => draw(true) + label(180, 184, serialCount ? `${serialCount} valid serial orders` : "Cycle · Not serializable", serialCount ? "example" : "trap", 13),
        [["Serial orders", serialCount], ["Edges", edges.length]])
    ];
    return { title: "Precedence graph · Serializability", frames };
  }

  /* RAID-1 capacity bar or RAID-4/5 XOR parity reconstruction. */
  function raid({ level, disks, sizeTB, rows, failedIdx, parityIdx }, { frame, fmt, key, label, box, row }) {
    if (rows && failedIdx != null) {
      const nDisks = rows[0].length;
      const recovered = rows.map(r => {
        const len = r.find((v, j) => j !== failedIdx).length;
        let out = "";
        for (let b = 0; b < len; b++) {
          let xor = 0;
          r.forEach((cell, j) => { if (j !== failedIdx) xor ^= +cell[b]; });
          out += xor;
        }
        return out;
      });
      const cw = Math.min(54, 286 / nDisks), ox = 64;
      const draw = fixed =>
        row(Array.from({ length: nDisks }), (_, j) => label(ox + (j + 0.5) * cw, 28, `D${j + 1}${j === parityIdx ? " (P)" : ""}`, j === failedIdx ? (fixed ? "example" : "trap") : "muted", 10))
        + row(rows, (r, i) => label(34, 62 + i * 38, `Row ${String.fromCharCode(65 + i)}`, "muted", 11)
          + row(r, (cell, j) => {
            const isDead = j === failedIdx;
            const bg = isDead ? (fixed ? "example-wash" : "trap-wash") : j === parityIdx ? "pattern-wash" : "card";
            const st = isDead ? (fixed ? "example" : "trap") : j === parityIdx ? "pattern" : "line-2";
            return key(`rd${i}_${j}`, box(ox + j * cw + 2, 46 + i * 38, cw - 4, 30, bg, st, 4)
              + label(ox + (j + 0.5) * cw, 61 + i * 38, isDead ? (fixed ? recovered[i] : "XXXX") : cell, isDead ? (fixed ? "example" : "trap") : "ink", 10));
          }));
      const frames = [
        frame(`Disk ${failedIdx + 1} failed. XOR all surviving bits in each row (parity disk D${parityIdx + 1} included).`,
          () => draw(false), [["Failed", `D${failedIdx + 1}`], ["Parity", `D${parityIdx + 1}`]]),
        frame(`Rebuilt D${failedIdx + 1}: ` + recovered.map((v, i) => `Row ${String.fromCharCode(65 + i)}=${v}`).join(", ") + ".",
          () => draw(true), recovered.map((v, i) => [`Row ${String.fromCharCode(65 + i)}`, v]))
      ];
      return { title: `RAID-${level} · XOR recovery`, frames };
    }
    const usable = level === 1 ? disks / 2 : level === 0 ? disks : disks - (level === 6 ? 2 : 1);
    const pct = Math.round(100 * usable / disks);
    const bw = Math.min(64, 300 / disks), ox = 180 - disks * bw / 2;
    const frames = [
      frame(`RAID-${level} with ${disks} disks of ${sizeTB} TB each. Raw capacity = ${disks * sizeTB} TB.`,
        () => row(Array.from({ length: disks }), (_, i) => {
          const data = i < usable;
          return key("dk" + i, box(ox + i * bw + 3, 62, bw - 6, 62, data ? "example-wash" : "trap-wash", data ? "example" : "trap", 6)
            + label(ox + (i + 0.5) * bw, 93, data ? "Data" : "Mirror", data ? "example" : "trap", 11));
        }) + label(180, 158, `${usable} / ${disks} disks usable = ${pct}%`, "example", 14),
        [["Usable", `${usable * sizeTB} TB`], ["Efficiency", `${pct}%`]])
    ];
    return { title: `RAID-${level} · Usable capacity`, frames };
  }

  /* Block nested-loop join worst-case block transfers & seeks. */
  function joincost({ outerB, innerB, outerName, innerName }, { frame, key, label, box }) {
    const transfers = outerB + outerB * innerB;
    const seeks = 2 * outerB;
    const frames = [
      frame(`Outer relation ${outerName} (${outerB} blocks) scans inner ${innerName} (${innerB} blocks) once per outer block in worst-case memory.`,
        () => box(28, 62, 118, 56, "pattern-wash", "pattern", 6)
          + label(87, 84, outerName, "pattern", 12) + label(87, 103, `${outerB} blocks`, "ink", 12)
          + label(180, 90, "×", "muted", 20)
          + box(214, 62, 118, 56, "accent-wash", "accent", 6)
          + label(273, 84, innerName, "accent", 12) + label(273, 103, `${innerB} blocks`, "ink", 12),
        [["Outer", outerB], ["Inner", innerB]]),
      frame(`Block transfers = b_outer + b_outer × b_inner = ${outerB} + ${outerB}×${innerB} = ${transfers}. Seeks = 2 × ${outerB} = ${seeks}.`,
        () => key("res", box(28, 58, 304, 66, "example-wash", "example", 8)
          + label(180, 82, `Transfers = ${transfers}`, "example", 19)
          + label(180, 108, `Seeks = ${seeks}`, "ink", 14))
          + label(180, 158, "Formula: b_r + b_r · b_s", "muted", 12),
        [["Transfers", transfers], ["Seeks", seeks]])
    ];
    return { title: "Block nested-loop join · Cost", frames };
  }

  /* 5-field cron schedule visual decoder. */
  function cron({ minute, hour, dom, month, dow, targetDesc }, { frame, key, label, box, row }) {
    const fields = [["min", minute, "0–59"], ["hour", hour, "0–23"], ["dom", dom, "1–31"], ["mon", month, "1–12"], ["dow", dow, "0–6"]];
    const fw = 60, ox = 180 - 5 * fw / 2;
    const frames = [
      frame(`Five cron fields specify when a job fires: minute, hour, day-of-month, month, day-of-week.`,
        () => row(fields, ([name, val, rng], i) => key("cf" + i,
          box(ox + i * fw + 3, 56, fw - 6, 62, val === "*" ? "card" : "example-wash", val === "*" ? "line-2" : "example", 6)
          + label(ox + (i + 0.5) * fw, 74, name, "muted", 10)
          + label(ox + (i + 0.5) * fw, 96, val, val === "*" ? "muted" : "example", 18)
          + label(ox + (i + 0.5) * fw, 134, rng, "muted", 9)))
          + label(180, 168, targetDesc, "ink", 12),
        [["Cron", `${minute} ${hour} ${dom} ${month} ${dow}`]])
    ];
    return { title: "Cron · 5-field schedule", frames };
  }

  return { fdclosure, precedence, raid, joincost, cron };
});