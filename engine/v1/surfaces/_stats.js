/* Probability distributions, conjugate updates, hypothesis testing, confusion matrices, and chi-square. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.stats = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = 0.39894228 * Math.exp(-z * z / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z >= 0 ? 1 - p : p;
  }

  function logGamma(x) {
    if (x <= 1) return Math.log(1 / x) + logGamma(x + 1);
    return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x);
  }

  /* Gamma(alpha, beta) prior updated by Poisson counts sumX over n periods. */
  function gammapoisson({ a, b, sumX, n }, { frame, fmt, key, label, path, line }) {
    const a1 = a + sumX, b1 = b + n;
    const pm = a / b, post = a1 / b1;
    const hi = Math.max(pm * 2.6, post * 1.9, 6);
    const pdf = (x, al, be) => x <= 0 ? 0 : Math.exp(al * Math.log(be) - logGamma(al) + (al - 1) * Math.log(x) - be * x);
    const xs = Array.from({ length: 81 }, (_, i) => (hi * i) / 80);
    const pr = xs.map(x => pdf(x, a, b)), po = xs.map(x => pdf(x, a1, b1));
    const peak = Math.max(...pr, ...po, 1e-6);
    const X = u => 24 + 312 * u / hi, Y = v => 158 - 116 * Math.min(1, v / peak);
    const toPath = ys => ys.map((v, i) => (i ? "L" : "M") + fmt(X(xs[i])) + " " + fmt(Y(v))).join("");
    const frames = [
      frame(`Start with Gamma(${a}, ${b}) prior on rate λ. Prior mean = ${a}/${b} = ${fmt(pm)}.`,
        () => line(24, 158, 336, 158, "line-2")
          + path(toPath(pr), "pattern", 2.3)
          + line(X(pm), 44, X(pm), 158, "pattern", 1.5, "4 4")
          + label(Math.max(46, Math.min(314, X(pm))), 176, `prior ${fmt(pm)}`, "pattern", 12),
        [["Prior", `Gamma(${a},${b})`], ["Prior mean", fmt(pm)]], "Add total counts to α and period count to β."),
      frame(`Observed Σx = ${sumX} across n = ${n} periods. Posterior = Gamma(${a1}, ${b1}), mean = ${a1}/${b1} = ${post.toFixed(2)}.`,
        () => line(24, 158, 336, 158, "line-2")
          + path(toPath(pr), "line-2", 1.5, "4 4")
          + key("gp", path(toPath(po), "example", 2.6))
          + line(X(post), 38, X(post), 158, "example", 1.8)
          + label(Math.max(50, Math.min(310, X(post))), 176, `post ${post.toFixed(2)}`, "example", 12),
        [["Posterior", `Gamma(${a1},${b1})`], ["Post mean", post.toFixed(2)]])
    ];
    return { title: "Gamma–Poisson · Posterior update", frames };
  }

  /* One- or two-tailed z-test p-value & decision against significance alpha. */
  function hypotest({ z, alpha, tail, pvalOverride }, { frame, fmt, key, label, path, line }) {
    const pval = pvalOverride != null ? pvalOverride : tail === "two" ? 2 * (1 - phi(Math.abs(z))) : tail === "left" ? phi(z) : 1 - phi(z);
    const reject = alpha != null ? pval < alpha : null;
    const lo = -3.8, hi = 3.8, X = u => 24 + 312 * (u - lo) / (hi - lo);
    const pdf = u => Math.exp(-0.5 * u * u), Y = p => 154 - 110 * p;
    const xs = Array.from({ length: 81 }, (_, i) => lo + (hi - lo) * i / 80);
    const bell = xs.map((u, i) => (i ? "L" : "M") + fmt(X(u)) + " " + fmt(Y(pdf(u)))).join("");
    const shadeRange = (a, b) => {
      const sub = xs.filter(u => u >= a && u <= b);
      if (sub.length < 2) return "";
      return `M${fmt(X(sub[0]))} 154 ` + sub.map(u => `L${fmt(X(u))} ${fmt(Y(pdf(u)))}`).join("") + ` L${fmt(X(sub.at(-1)))} 154 Z`;
    };
    const az = Math.abs(z || 0);
    const shade = tail === "two" ? shadeRange(lo, -az) + " " + shadeRange(az, hi)
      : tail === "left" ? shadeRange(lo, z) : shadeRange(z, hi);
    const frames = [
      frame(pvalOverride != null
        ? `Compare p-value (${fmt(pval)}) against significance threshold α = ${fmt(alpha)}.`
        : `Compute test statistic z = ${fmt(z)} (${tail}-tailed test).`,
        () => line(24, 154, 336, 154, "line-2")
          + path(bell, "pattern", 2.2)
          + (pvalOverride == null ? key("zline", line(X(Math.max(lo, Math.min(hi, z))), 42, X(Math.max(lo, Math.min(hi, z))), 154, "accent", 2.2)) : "")
          + label(180, 22, pvalOverride != null ? `p = ${fmt(pval)} vs α = ${fmt(alpha)}` : `z = ${fmt(z)}`, "accent", 13),
        pvalOverride != null ? [["p-value", fmt(pval)], ["α", fmt(alpha)]] : [["z-score", fmt(z)], ["Tail", tail]]),
      frame(reject === null
        ? `Shaded tail area gives p-value ≈ ${pval.toFixed(3)}.`
        : `p = ${pval.toFixed(3)} ${reject ? "<" : "≥"} α = ${fmt(alpha)} ⇒ ${reject ? "Reject H₀" : "Fail to reject H₀"}.`,
        () => line(24, 154, 336, 154, "line-2")
          + (pvalOverride == null && shade ? `<path d="${shade}" fill="var(--nh-${reject === true ? "trap" : "example"}-wash)"/>` : "")
          + path(bell, "pattern", 2.2)
          + label(180, 22, reject === null ? `p ≈ ${pval.toFixed(3)}` : reject ? "Reject H₀" : "Fail to reject H₀", reject ? "trap" : "example", 14)
          + label(180, 174, `p = ${pval.toFixed(3)}` + (alpha != null ? `   ·   α = ${fmt(alpha)}` : ""), "muted", 12),
        [["p-value", pval.toFixed(3)], ["Decision", reject === null ? "p-val" : reject ? "Reject" : "Keep H0"]])
    ];
    return { title: "Hypothesis test · Tail & decision", frames };
  }

  /* Binomial / Poisson / Uniform PMF/PDF bars with shaded target event. */
  function discrete({ dist, n, p, lam, a, b, lo, hi, dir, val, ask }, { frame, fmt, key, label, box, line, row }) {
    const fact = m => { let r = 1; for (let i = 2; i <= m; i++) r *= i; return r; };
    const comb = (nn, kk) => fact(nn) / (fact(kk) * fact(nn - kk));
    if (dist === "uniform") {
      const X = u => 30 + 300 * (u - a) / (b - a);
      const mean = (a + b) / 2, variance = (b - a) ** 2 / 12;
      const prob = lo != null && hi != null ? (Math.min(hi, b) - Math.max(lo, a)) / (b - a) : null;
      const frames = [
        frame(`Uniform(${fmt(a)}, ${fmt(b)}) has constant density 1/${fmt(b - a)} = ${fmt(1 / (b - a))}. Mean = ${fmt(mean)}, Var = ${fmt(variance)}.`,
          () => line(24, 148, 336, 148, "line-2")
            + box(X(a), 64, X(b) - X(a), 84, "pattern-wash", "pattern", 4)
            + label(X(a), 166, fmt(a), "muted", 11) + label(X(b), 166, fmt(b), "muted", 11)
            + label(180, 106, `f(x) = ${fmt(1 / (b - a))}`, "pattern", 13),
          [["a, b", `${fmt(a)}, ${fmt(b)}`], ["Mean", fmt(mean)]]),
        frame(prob != null ? `Shaded interval (${fmt(lo)}, ${fmt(hi)}) holds ${(hi - lo).toFixed(2)}/${(b - a).toFixed(2)} = ${prob.toFixed(3)}.`
          : `Endpoints solved from mean ${fmt(mean)} and variance ${fmt(variance)}: a = ${fmt(a)}, b = ${fmt(b)}.`,
          () => line(24, 148, 336, 148, "line-2")
            + box(X(a), 64, X(b) - X(a), 84, "pattern-wash", "pattern", 4)
            + (prob != null ? key("sh", box(X(lo), 64, X(hi) - X(lo), 84, "example-wash", "example", 3)) : "")
            + label(X(a), 166, fmt(a), "muted", 11) + label(X(b), 166, fmt(b), "muted", 11)
            + label(180, 34, prob != null ? `P = ${prob.toFixed(3)}` : `a=${fmt(a)}, b=${fmt(b)}`, "example", 14),
          prob != null ? [["P", prob.toFixed(3)], ["Width", fmt(hi - lo)]] : [["a", fmt(a)], ["b", fmt(b)]])
      ];
      return { title: "Uniform · Density & interval", frames };
    }
    const maxK = dist === "binomial" ? n : Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam)));
    const pmf = k => dist === "binomial" ? comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k)
      : Math.exp(-lam) * Math.pow(lam, k) / fact(k);
    const inEvent = k => dir === "lt" ? k < val : dir === "le" ? k <= val : dir === "ge" ? k >= val : dir === "gt" ? k > val : k === val;
    const ks = Array.from({ length: maxK + 1 }, (_, i) => i);
    const probs = ks.map(pmf), peak = Math.max(...probs, 1e-6);
    const total = ks.reduce((s, k, i) => s + (inEvent(k) ? probs[i] : 0), 0);
    const bw = Math.min(26, 304 / ks.length), ox = 180 - ks.length * bw / 2;
    const draw = hiEv => line(24, 154, 336, 154, "line-2")
      + row(ks, (k, i) => {
        const bh = Math.max(2, 108 * probs[i] / peak), on = hiEv && inEvent(k);
        return key("k" + k, box(ox + i * bw + 1.5, 154 - bh, bw - 3, bh, on ? "example-wash" : "pattern-wash", on ? "example" : "pattern", 2))
          + (ks.length <= 14 || i % 2 === 0 ? label(ox + (i + 0.5) * bw, 169, k, on ? "example" : "muted", 10) : "");
      });
    const frames = [
      frame(dist === "binomial" ? `Binomial(n = ${n}, p = ${fmt(p)}): mean = ${fmt(n * p)}.` : `Poisson(λ = ${fmt(lam)}): mean = variance = ${fmt(lam)}.`,
        () => draw(false), [[dist === "binomial" ? "np" : "λ", fmt(dist === "binomial" ? n * p : lam)]]),
      frame(`Sum shaded bars for ${ask}: probability ≈ ${total.toFixed(3)}.`,
        () => draw(true) + label(180, 22, `P(${ask}) ≈ ${total.toFixed(3)}`, "example", 14),
        [["P", total.toFixed(3)], ["Event", ask]])
    ];
    return { title: dist === "binomial" ? "Binomial · PMF bars" : "Poisson · PMF bars", frames };
  }

  /* 2x2 Confusion matrix heatmap and derived classification metrics. */
  function confusion({ tp, fn, fp, tn, ask, negClass, pct }, { frame, fmt, key, label, box }) {
    const total = tp + fn + fp + tn;
    const acc = (tp + tn) / total;
    const prec = negClass ? tn / (tn + fn || 1) : tp / (tp + fp || 1);
    const rec = negClass ? tn / (tn + fp || 1) : tp / (tp + fn || 1);
    const f1 = 2 * prec * rec / (prec + rec || 1);
    const show = v => pct ? (v * 100).toFixed(2) + "%" : v.toFixed(3);
    const cls = negClass ? " (neg)" : "";
    const askMap = { tp: ["True Positives", tp], fp: ["False Positives", fp], fn: ["False Negatives", fn], tn: ["True Negatives", tn],
      acc: ["Accuracy", show(acc)], prec: ["Precision" + cls, show(prec)], rec: ["Recall" + cls, show(rec)], f1: ["F1 score" + cls, show(f1)] };
    const [mName, mVal] = askMap[ask] || ["Accuracy", show(acc)];
    const cell = (x, y, name, val, tone, hi) =>
      key(name, box(x, y, 118, 60, hi ? tone + "-wash" : "card", hi ? tone : "line-2", 6)
        + label(x + 59, y + 20, name, tone, 11)
        + label(x + 59, y + 41, val, hi ? tone : "ink", 20));
    const draw = hiKey =>
      label(159, 26, "Pred 1", "muted", 11) + label(283, 26, "Pred 0", "muted", 11)
      + label(58, 68, "Actual 1", "muted", 11) + label(58, 134, "Actual 0", "muted", 11)
      + cell(100, 38, "TP", tp, "example", hiKey === "tp")
      + cell(224, 38, "FN", fn, "trap", hiKey === "fn")
      + cell(100, 104, "FP", fp, "accent", hiKey === "fp")
      + cell(224, 104, "TN", tn, "pattern", hiKey === "tn");
    const frames = [
      frame(`2×2 confusion matrix (N = ${total}). Diagonal holds correct predictions (${tp} + ${tn} = ${tp + tn}).`,
        () => draw(""), [["Total N", total], ["Correct", tp + tn]]),
      frame(`${mName} = ${mVal}. Acc ${fmt(acc * 100)}%, Prec ${show(prec)}, Rec ${show(rec)}, F1 ${show(f1)}.`,
        () => draw(ask) + label(180, 184, `${mName}: ${mVal}`, "example", 14),
        [[mName, mVal], ["F1", f1.toFixed(3)]])
    ];
    return { title: "Confusion matrix · Metrics", frames };
  }

  /* Contingency table expected count E = (Row sum * Col sum) / N and chi-square check. */
  function chisquare({ obs, rowIdx, colIdx, crit, mode }, { frame, fmt, key, label, box, row }) {
    const rSums = obs.map(r => r.reduce((a, b) => a + b, 0));
    const cSums = obs[0].map((_, j) => obs.reduce((a, r) => a + r[j], 0));
    const N = rSums.reduce((a, b) => a + b, 0);
    const exp = obs.map((r, i) => r.map((_, j) => rSums[i] * cSums[j] / N));
    const chi = obs.reduce((s, r, i) => s + r.reduce((t, o, j) => t + (o - exp[i][j]) ** 2 / exp[i][j], 0), 0);
    const nr = obs.length, nc = obs[0].length, cw = Math.min(54, 240 / nc), ch = Math.min(34, 96 / nr);
    const ox = 180 - nc * cw / 2;
    const draw = useExp => row(obs, (r, i) => row(r, (o, j) => {
      const hi = i === rowIdx && j === colIdx;
      return key(`c${i}_${j}`, box(ox + j * cw + 2, 42 + i * ch + 2, cw - 4, ch - 4, hi ? "example-wash" : "card", hi ? "example" : "line-2", 4)
        + label(ox + (j + 0.5) * cw, 42 + (i + 0.5) * ch, useExp ? exp[i][j].toFixed(1) : o, hi ? "example" : "ink", 12));
    }));
    const targetE = rowIdx != null && colIdx != null ? exp[rowIdx][colIdx] : null;
    const frames = [
      frame(`Total N = ${N}. Expected cell count E = (Row total × Col total) / N.`,
        () => label(180, 22, "Observed counts", "muted", 12) + draw(false) + label(180, 168, `Row sums: [${rSums.join(", ")}]`, "muted", 11),
        [["N", N], ["df", (nr - 1) * (nc - 1)]]),
      frame(mode === "expected"
        ? `Target expected count = (${rSums[rowIdx]} × ${cSums[colIdx]}) / ${N} = ${targetE.toFixed(2)}.`
        : `χ² statistic = ${chi.toFixed(2)}` + (crit ? ` vs critical ${crit} ⇒ ${chi > crit ? "Reject H₀" : "Fail to reject H₀"}.` : "."),
        () => label(180, 22, mode === "expected" ? "Expected counts" : `χ² = ${chi.toFixed(2)}`, "example", 13)
          + draw(true)
          + (crit ? label(180, 168, chi > crit ? "Reject H₀ (dependent)" : "Fail to reject H₀ (independent)", chi > crit ? "trap" : "example", 12) : ""),
        mode === "expected" ? [["Expected", targetE.toFixed(2)], ["χ²", chi.toFixed(2)]] : [["χ²", chi.toFixed(2)], ["Crit", crit || "—"]])
    ];
    return { title: "Chi-square · Expected counts", frames };
  }

  return { gammapoisson, hypotest, discrete, confusion, chisquare };
});