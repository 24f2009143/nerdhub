/* Linear algebra, scaling, polynomial expansion, and matrix arithmetic visuals. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.linalg = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Quadratic parabola f(x) = a(x - h)^2 + k showing vertex, axis of symmetry, and anchor point. */
  function parabola({ a, h, k, qx, qy, queryLabel }, { frame, fmt, key, label, path, line, dot }) {
    const xs = [h - 3, h + 3, h, 0, qx].filter(Number.isFinite);
    const loX = Math.min(...xs) - 1, hiX = Math.max(...xs) + 1;
    const ys = [k, a * (loX - h) ** 2 + k, a * (hiX - h) ** 2 + k, 0, qy].filter(Number.isFinite);
    const loY = Math.min(...ys), hiY = Math.max(...ys), padY = Math.max(1, (hiY - loY) * 0.14);
    const y0 = loY - padY, y1 = hiY + padY;
    const X = u => 30 + 300 * (u - loX) / (hiX - loX);
    const Y = v => 168 - 134 * (v - y0) / (y1 - y0);
    const pts = Array.from({ length: 65 }, (_, i) => loX + (hiX - loX) * i / 64);
    const curve = pts.map((u, i) => (i ? "L" : "M") + fmt(X(u)) + " " + fmt(Y(a * (u - h) ** 2 + k))).join("");
    const axes = (loX <= 0 && hiX >= 0 ? line(X(0), 28, X(0), 174, "line-2", 1.2) : "")
      + (y0 <= 0 && y1 >= 0 ? line(24, Y(0), 336, Y(0), "line-2", 1.2) : "");
    const f0 = a * h * h + k, b = -2 * a * h, c = f0;
    const frames = [
      frame(`Axis of symmetry x = ${fmt(h)} and ${a < 0 ? "maximum" : "minimum"} value ${fmt(k)} give f(x) = a(x ${h >= 0 ? "−" : "+"} ${fmt(Math.abs(h))})² ${k >= 0 ? "+" : "−"} ${fmt(Math.abs(k))}.`,
        () => axes + line(X(h), 28, X(h), 174, "pattern", 1.5, "4 4")
          + key("vtx", dot(X(h), Y(k), 6, "example", "card"))
          + label(X(h), Math.max(16, Math.min(182, Y(k) + (a < 0 ? -16 : 16))), `(${fmt(h)}, ${fmt(k)})`, "example", 12),
        [["Vertex", `(${fmt(h)}, ${fmt(k)})`], ["a", fmt(a)]], "Use the given point to pin down a."),
      frame(`Expand: a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.` + (queryLabel ? ` ${queryLabel} = ${fmt(qy)}.` : ""),
        () => axes + line(X(h), 28, X(h), 174, "pattern", 1.2, "4 4")
          + key("parab", path(curve, "pattern", 2.4))
          + dot(X(h), Y(k), 5, "example", "card")
          + (Number.isFinite(qx) ? dot(X(qx), Y(qy), 5, "accent", "card") + label(Math.max(46, Math.min(314, X(qx))), Math.max(16, Math.min(182, Y(qy) - 14)), `(${fmt(qx)}, ${fmt(qy)})`, "accent", 11) : "")
          + label(180, 16, `f(x) = ${fmt(a)}x² ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}x ${c >= 0 ? "+" : "−"} ${fmt(Math.abs(c))}`, "ink", 12),
        [["a, b, c", `${fmt(a)}, ${fmt(b)}, ${fmt(c)}`], [queryLabel || "f(0)", fmt(Number.isFinite(qy) ? qy : c)]])
    ];
    return { title: "Parabola · Vertex & expansion", frames };
  }

  /* Determinant scaling for orthogonal matrix: det(kA) = k^n * det(A). */
  function orthodet({ n, k, sign }, { frame, fmt, key, label, box }) {
    const detA = sign, detKA = Math.pow(k, n) * detA;
    const frames = [
      frame(`An orthogonal ${n}×${n} matrix preserves volume: |det(A)| = 1. Here det(A) = ${detA > 0 ? "+1" : "−1"}.`,
        () => box(74, 62, 68, 68, "pattern-wash", "pattern", 6)
          + label(108, 96, `${n}D`, "pattern", 18)
          + label(108, 150, `det(A) = ${detA}`, "ink", 13)
          + label(240, 96, `Scale ×${fmt(k)}`, "accent", 15)
          + label(240, 120, `on all ${n} axes`, "muted", 12),
        [["Order n", n], ["det(A)", detA]], "How does volume scale when every axis scales by " + fmt(k) + "?"),
      frame(`Scaling every row by ${fmt(k)} multiplies the determinant by ${fmt(k)}^${n} = ${fmt(Math.pow(k, n))}. So det(${fmt(k)}A) = ${fmt(detKA)}.`,
        () => box(36, 72, 54, 54, "pattern-wash", "pattern", 5)
          + label(63, 99, "1", "pattern", 16)
          + label(120, 99, `× ${fmt(k)}^${n}`, "accent", 15)
          + key("scaled", box(160, 42, 162, 114, "example-wash", "example", 8)
            + label(241, 90, fmt(detKA), "example", 24)
            + label(241, 124, `det(${fmt(k)}A)`, "muted", 12)),
        [[`${fmt(k)}^${n}`, fmt(Math.pow(k, n))], [`det(${fmt(k)}A)`, fmt(detKA)]])
    ];
    return { title: "Determinant · Orthogonal scaling", frames };
  }

  /* Column scaling transform: MaxAbsScaler, MinMaxScaler, StandardScaler. */
  function scaler({ kindName, rows, askMean }, { frame, fmt, key, label, box, row }) {
    const m = rows.length, c = rows[0].length;
    const cols = Array.from({ length: c }, (_, j) => rows.map(r => r[j]));
    const stats = cols.map(col => {
      const mean = col.reduce((s, v) => s + v, 0) / m;
      const maxAbs = Math.max(...col.map(Math.abs)) || 1;
      const min = Math.min(...col), max = Math.max(...col), span = (max - min) || 1;
      const std = Math.sqrt(col.reduce((s, v) => s + (v - mean) ** 2, 0) / m) || 1;
      return { mean, maxAbs, min, max, span, std };
    });
    const out = rows.map(r => r.map((v, j) => {
      const st = stats[j];
      if (kindName === "MaxAbsScaler") return v / st.maxAbs;
      if (kindName === "MinMaxScaler") return (v - st.min) / st.span;
      return (v - st.mean) / st.std;
    }));
    const cw = Math.min(54, 146 / c), ch = Math.min(28, 120 / m);
    const drawMat = (mat, ox, tone, heading) =>
      label(ox + c * cw / 2, 22, heading, tone, 12)
      + row(mat, (r, i) => row(r, (v, j) => key(`m${ox}_${i}_${j}`,
        box(ox + j * cw + 2, 36 + i * ch + 2, cw - 4, ch - 4, tone + "-wash", tone, 3)
        + label(ox + (j + 0.5) * cw, 36 + (i + 0.5) * ch, fmt(v), "ink", 11))));
    const sLabel = kindName === "MaxAbsScaler" ? stats.map(s => fmt(s.maxAbs)).join(", ")
      : kindName === "MinMaxScaler" ? stats.map(s => `[${fmt(s.min)},${fmt(s.max)}]`).join(" ")
        : stats.map(s => fmt(s.mean)).join(", ");
    const frames = [
      frame(`Compute each column statistic for ${kindName}: ${sLabel}.`,
        () => drawMat(rows, 20, "pattern", "Input X")
          + label(180, 36 + m * ch / 2, "→", "muted", 18)
          + label(266, 36 + m * ch / 2, kindName.replace("Scaler", ""), "accent", 13)
          + label(180, 174, `Col stat: ${sLabel}`, "muted", 11),
        [["Cols", c], [kindName === "StandardScaler" ? "mean_" : "stat", sLabel]], "Apply the transform column by column."),
      frame(askMean
        ? `Column means are [${stats.map(s => fmt(s.mean)).join(", ")}]. Subtracting each centers every feature at 0.`
        : `Transformed matrix using ${kindName}. Every column now shares a uniform range.`,
        () => drawMat(rows, 14, "pattern", "Input X")
          + label(180, 36 + m * ch / 2, "→", "example", 16)
          + drawMat(out, 200, "example", askMean ? "Centered" : "Scaled")
          + label(180, 174, askMean ? `mean_ = [${stats.map(s => fmt(s.mean)).join(", ")}]` : `Top row: [${out[0].map(fmt).join(", ")}]`, "example", 11),
        askMean ? [["mean_", stats.map(s => fmt(s.mean)).join(", ")]] : [["Row 0", out[0].map(fmt).join(", ")], ["Row 1", out[1] ? out[1].map(fmt).join(", ") : "—"]])
    ];
    return { title: `${kindName} · Column transform`, frames };
  }

  /* PolynomialFeatures monomial expansion for [x1, x2, ...] at degree d. */
  function polyfeat({ nVars, degree, interactionOnly, includeBias, rows }, { frame, fmt, key, label, box, row }) {
    const terms = [];
    const build = (start, degLeft, exps) => {
      if (degLeft === 0) { terms.push(exps.slice()); return; }
      for (let i = start; i < nVars; i++) {
        if (interactionOnly && exps[i] > 0) continue;
        exps[i]++;
        build(i, degLeft - 1, exps);
        exps[i]--;
      }
    };
    const startDeg = includeBias ? 0 : 1;
    for (let d = startDeg; d <= degree; d++) build(0, d, new Array(nVars).fill(0));
    const names = terms.map(e => {
      const parts = e.map((p, i) => p === 0 ? "" : p === 1 ? `x${i + 1}` : `x${i + 1}^${p}`).filter(Boolean);
      return parts.length ? parts.join("·") : "1";
    });
    const evalRow = r => terms.map(e => e.reduce((prod, p, i) => prod * Math.pow(r[i], p), 1));
    const tw = Math.min(54, 320 / Math.max(1, names.length));
    const frames = [
      frame(`Generate all ${interactionOnly ? "interaction-only " : ""}monomials of degree ${startDeg}..${degree} from ${nVars} feature${nVars === 1 ? "" : "s"}.`,
        () => row(names.slice(0, 10), (nm, i) => {
          const x = 180 + (i - (Math.min(names.length, 10) - 1) / 2) * tw;
          return key("t" + i, box(x - tw / 2 + 2, 74, tw - 4, 36, "pattern-wash", "pattern", 4)
            + label(x, 92, nm, "pattern", tw < 38 ? 9 : 11));
        }) + label(180, 144, `${names.length} output features`, "ink", 13),
        [["Degree", degree], ["Features", names.length]], rows ? "Evaluate each monomial on every input row." : "Check which terms stay."),
      frame(rows ? `Evaluated ${rows.length}×${names.length} output matrix. First row: [${evalRow(rows[0]).map(fmt).join(", ")}].`
        : `Output feature set: [${names.join(", ")}].`,
        () => row(names.slice(0, 10), (nm, i) => {
          const x = 180 + (i - (Math.min(names.length, 10) - 1) / 2) * tw;
          return box(x - tw / 2 + 2, 34, tw - 4, 24, "example-wash", "example", 3)
            + label(x, 46, nm, "example", tw < 38 ? 9 : 10);
        }) + (rows ? row(rows.slice(0, 4), (r, ri) => row(evalRow(r).slice(0, 10), (v, ci) => {
          const x = 180 + (ci - (Math.min(names.length, 10) - 1) / 2) * tw;
          return box(x - tw / 2 + 2, 66 + ri * 28, tw - 4, 24, "card", "line-2", 3)
            + label(x, 78 + ri * 28, fmt(v), "ink", 11);
        })) : label(180, 118, `[${names.join(", ")}]`, "example", 13)),
        [["Count", names.length], ["Terms", names.slice(0, 6).join(",")]])
    ];
    return { title: "PolynomialFeatures · Term grid", frames };
  }

  /* Element-wise 2D matrix arithmetic cell-by-cell trace. */
  function matrixops({ A, B, op }, { frame, fmt, key, label, box, row }) {
    const n = A.length, m = A[0].length;
    const C = A.map((r, i) => r.map((v, j) => op === "+" ? v + B[i][j] : op === "B-A" ? B[i][j] - v : v - B[i][j]));
    const sym = op === "+" ? "+" : "−", lhs = op === "B-A" ? "B − A" : `A ${sym} B`;
    const cw = Math.min(30, Math.floor(96 / m)), ch = Math.min(28, Math.floor(110 / n));
    const drawM = (mat, ox, tone, name, hi) =>
      label(ox + m * cw / 2, 34, name, tone, 12)
      + row(mat, (r, i) => row(r, (v, j) => {
        const on = hi && hi[0] === i && hi[1] === j;
        return key(`${name}_${i}_${j}`, box(ox + j * cw + 1, 48 + i * ch + 1, cw - 2, ch - 2, on ? "example-wash" : "card", on ? "example" : tone, 3)
          + label(ox + (j + 0.5) * cw, 48 + (i + 0.5) * ch, typeof v === "number" ? fmt(v) : v, on ? "example" : "ink", 12));
      }));
    const frames = [
      frame(`Compute ${lhs} entry by entry over the ${n}×${m} grid.`,
        () => drawM(A, 16, "pattern", "A", null) + label(118, 48 + n * ch / 2, op === "B-A" ? "←" : sym, "muted", 16)
          + drawM(B, 130, "accent", "B", null) + label(232, 48 + n * ch / 2, "=", "muted", 16)
          + drawM(C.map(r => r.map(() => "·")), 244, "line-2", "C", null),
        [["Operation", lhs], ["Shape", `${n}×${m}`]]),
      frame(`Final row 0: [${C[0].join(", ")}]. Complete matrix C computed.`,
        () => drawM(A, 16, "pattern", "A", [0, 0]) + label(118, 48 + n * ch / 2, op === "B-A" ? "←" : sym, "muted", 16)
          + drawM(B, 130, "accent", "B", [0, 0]) + label(232, 48 + n * ch / 2, "=", "example", 16)
          + drawM(C, 244, "example", "C", [0, 0])
          + label(180, 178, C.map(r => r.join(",")).join("  |  "), "example", 11),
        [["C[0]", C[0].join(",")], ["Result", C.map(r => r.join(",")).join(";")]])
    ];
    return { title: `Matrix · ${lhs}`, frames };
  }

  return { parabola, orthodet, scaler, polyfeat, matrixops };
});