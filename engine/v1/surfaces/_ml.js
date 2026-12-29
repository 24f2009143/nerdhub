/* Probability, linear algebra, SVM, logistic, and information-gain visuals computed from question inputs. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.ml = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Standard normal CDF approximation (Abramowitz & Stegun 26.2.17, max err < 7.5e-8). */
  function phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = 0.39894228 * Math.exp(-z * z / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z >= 0 ? 1 - p : p;
  }

  /* Beta-Binomial conjugate prior -> posterior density curves with mean markers. */
  function beta({ a, b, k, n }, { frame, fmt, key, label, path, line }) {
    const a1 = a + k, b1 = b + (n - k);
    const pm = a / (a + b), mle = k / n, post = a1 / (a1 + b1);
    const logG = x => {
      if (x <= 1) return Math.log(1 / x) + logG(x + 1);
      return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x);
    };
    const curve = (al, be) => {
      const logB = logG(al) + logG(be) - logG(al + be);
      const pts = [];
      for (let i = 1; i <= 79; i++) {
        const x = i / 80;
        const y = Math.exp((al - 1) * Math.log(x) + (be - 1) * Math.log(1 - x) - logB);
        pts.push([x, Number.isFinite(y) ? y : 0]);
      }
      return pts;
    };
    const priorPts = curve(a, b), postPts = curve(a1, b1);
    const peak = Math.max(...priorPts.map(p => p[1]), ...postPts.map(p => p[1]), 1);
    const X = u => 24 + 312 * u, Y = v => 162 - 122 * Math.min(1, v / peak);
    const toPath = pts => pts.map(([u, v], i) => (i ? "L" : "M") + fmt(X(u)) + " " + fmt(Y(v))).join("");
    const frames = [
      frame(`Start with Beta(${a}, ${b}) prior. Its mean is ${a}/(${a}+${b}) = ${fmt(pm)}.`,
        () => line(24, 162, 336, 162, "line-2")
          + path(toPath(priorPts), "pattern", 2.4)
          + line(X(pm), 44, X(pm), 162, "pattern", 1.5, "4 4")
          + label(X(pm), 178, `prior ${fmt(pm)}`, "pattern", 12),
        [["Prior α,β", `${a}, ${b}`], ["Prior mean", fmt(pm)]], "Where will the data pull the curve?"),
      frame(`Observe ${k} successes in ${n} trials (MLE = ${fmt(mle)}). Update to Beta(${a1}, ${b1}).`,
        () => line(24, 162, 336, 162, "line-2")
          + path(toPath(priorPts), "line-2", 1.6, "4 4")
          + key("post", path(toPath(postPts), "example", 2.6))
          + line(X(post), 36, X(post), 162, "example", 1.8)
          + label(Math.max(46, Math.min(314, X(post))), 178, `post ${fmt(post)}`, "example", 12),
        [["Post α,β", `${a1}, ${b1}`], ["Post mean", fmt(post)], ["MLE", fmt(mle)]])
    ];
    return { title: "Beta–Binomial · Posterior update", frames };
  }

  /* Normal linear combination Z = aX + bY, variance scaling & tail probability. */
  function normal1d({ mu, variance, cutoff, dir, expr }, { frame, fmt, key, label, path, line }) {
    const sd = Math.sqrt(variance), z = cutoff !== null ? (cutoff - mu) / sd : null;
    const prob = z !== null ? (dir === ">" ? 1 - phi(z) : phi(z)) : null;
    const lo = mu - 3.6 * sd, hi = mu + 3.6 * sd;
    const X = u => 24 + 312 * (u - lo) / (hi - lo);
    const pdf = u => Math.exp(-0.5 * ((u - mu) / sd) ** 2);
    const Y = p => 158 - 114 * p;
    const pts = Array.from({ length: 81 }, (_, i) => lo + (hi - lo) * i / 80);
    const bell = pts.map((u, i) => (i ? "L" : "M") + fmt(X(u)) + " " + fmt(Y(pdf(u)))).join("");
    let shade = "";
    if (cutoff !== null) {
      const sub = pts.filter(u => dir === ">" ? u >= cutoff : u <= cutoff);
      if (dir === ">" && cutoff >= lo && cutoff <= hi) sub.unshift(cutoff);
      if (dir === "<" && cutoff >= lo && cutoff <= hi) sub.push(cutoff);
      if (sub.length > 1) shade = `M${fmt(X(sub[0]))} 158 ` + sub.map(u => `L${fmt(X(u))} ${fmt(Y(pdf(u)))}`).join("") + ` L${fmt(X(sub.at(-1)))} 158 Z`;
    }
    const frames = [frame(`Linearity of expectation gives the new mean: E[${expr}] = ${fmt(mu)}.`,
      () => label(180, 18, `Mean μ = ${fmt(mu)}   ·   ${expr}`, "pattern", 13)
        + line(24, 158, 336, 158, "line-2")
        + line(X(mu), 44, X(mu), 158, "accent", 2)
        + label(X(mu), 174, `μ=${fmt(mu)}`, "accent", 12),
      [["Mean μ", fmt(mu)], ["Variance σ²", "—"]], "Now square the coefficients for variance.")];
    if (cutoff === null) {
      frames.push(frame(`Independent variances add quadratically: Var[${expr}] = ${fmt(variance)}. Result: Normal(${fmt(mu)}, ${fmt(variance)}).`,
        () => label(180, 18, `Normal(μ = ${fmt(mu)}, σ² = ${fmt(variance)})`, "example", 13)
          + line(24, 158, 336, 158, "line-2")
          + key("bell", path(bell, "example", 2.6))
          + line(X(mu), 44, X(mu), 158, "muted", 1.2, "3 3")
          + label(X(mu), 174, `μ=${fmt(mu)}`, "muted", 12),
        [["Mean μ", fmt(mu)], ["Variance σ²", fmt(variance)]]));
    } else {
      frames.push(frame(`Variance = ${fmt(variance)}, SD = ${fmt(sd)}. z = (${fmt(cutoff)} − ${fmt(mu)}) / ${fmt(sd)} = ${fmt(z)}. Shaded P(${dir === ">" ? "Z >" : "Z <"} ${fmt(cutoff)}) ≈ ${prob.toFixed(3)}.`,
        () => label(180, 18, `z = ${fmt(z)}   ·   P ≈ ${prob.toFixed(3)}`, "example", 13)
          + line(24, 158, 336, 158, "line-2")
          + (shade ? `<path d="${shade}" fill="var(--nh-example-wash)"/>` : "")
          + path(bell, "pattern", 2.2)
          + key("cut", line(X(cutoff), 40, X(cutoff), 158, "example", 2.4))
          + label(Math.max(44, Math.min(316, X(cutoff))), 174, fmt(cutoff), "example", 12),
        [["z-score", fmt(z)], ["Prob", prob.toFixed(3)]]));
    }
    return { title: "Normal · Mean, variance & tail", frames };
  }

  /* Exponential waiting-time distribution: PDF & shaded survival/CDF. */
  function exponential({ rate, cutoff, mode }, { frame, fmt, key, label, path, line }) {
    const mean = 1 / rate, maxX = Math.max(mean * 4.5, (cutoff || 0) * 1.35);
    const X = u => 24 + 312 * u / maxX, Y = p => 158 - 114 * p;
    const pts = Array.from({ length: 65 }, (_, i) => maxX * i / 64);
    const curve = pts.map((u, i) => (i ? "L" : "M") + fmt(X(u)) + " " + fmt(Y(Math.exp(-rate * u)))).join("");
    const cdf = cutoff !== null ? 1 - Math.exp(-rate * cutoff) : null;
    const surv = cutoff !== null ? Math.exp(-rate * cutoff) : null;
    const frames = [
      frame(`Exponential(λ = ${fmt(rate)}) has mean 1/λ = ${fmt(mean)}. Survival P(X > t) = e^(−λt).`,
        () => line(24, 158, 336, 158, "line-2") + path(curve, "pattern", 2.4)
          + line(X(mean), 46, X(mean), 158, "muted", 1.2, "3 3") + label(X(mean), 174, `mean ${fmt(mean)}`, "muted", 12),
        [["λ", fmt(rate)], ["Mean", fmt(mean)]])
    ];
    if (cutoff !== null) {
      const sub = pts.filter(u => mode === "surv" ? u >= cutoff : u <= cutoff);
      const shade = sub.length > 1 ? `M${fmt(X(sub[0]))} 158 ` + sub.map(u => `L${fmt(X(u))} ${fmt(Y(Math.exp(-rate * u)))}`).join("") + ` L${fmt(X(sub.at(-1)))} 158 Z` : "";
      const val = mode === "surv" ? surv : cdf;
      frames.push(frame(mode === "surv"
        ? `At t = ${fmt(cutoff)}, survival P(X > ${fmt(cutoff)}) = e^(−${fmt(rate * cutoff)}) ≈ ${fmt(val)}.`
        : `CDF F(${fmt(cutoff)}) = 1 − e^(−${fmt(rate * cutoff)}) ≈ ${fmt(val)}.`,
        () => line(24, 158, 336, 158, "line-2")
          + (shade ? `<path d="${shade}" fill="var(--nh-example-wash)"/>` : "")
          + path(curve, "pattern", 2.2)
          + key("tcut", line(X(cutoff), 40, X(cutoff), 158, "example", 2.4))
          + label(Math.max(46, Math.min(314, X(cutoff))), 174, fmt(cutoff), "example", 12),
        [[mode === "surv" ? "P(X > t)" : "F(t)", fmt(val)], ["t", fmt(cutoff)]]));
    }
    return { title: "Exponential · Density & tail", frames };
  }

  /* Chebyshev / Markov inequality bands around the mean. */
  function ineq({ mode, mu, sigma, k, eps }, { frame, fmt, key, label, box, line }) {
    const bound = mode === "chebyshev" ? Math.max(0, 1 - 1 / (k * k)) : null;
    const lo = mu - (k + 1) * sigma, hi = mu + (k + 1) * sigma;
    const X = u => 24 + 312 * (u - lo) / (hi - lo);
    const frames = [
      frame(`Chebyshev guarantees at least 1 − 1/k² inside μ ± kσ, regardless of distribution shape.`,
        () => line(24, 118, 336, 118, "line-2", 2)
          + key("band", box(X(mu - k * sigma), 62, X(mu + k * sigma) - X(mu - k * sigma), 56, "example-wash", "example", 6))
          + line(X(mu), 52, X(mu), 126, "accent", 2)
          + label(X(mu), 40, `μ = ${fmt(mu)}`, "accent", 12)
          + label(X(mu - k * sigma), 140, fmt(mu - k * sigma), "example", 11)
          + label(X(mu + k * sigma), 140, fmt(mu + k * sigma), "example", 11)
          + label(180, 90, `≥ ${fmt(bound)}`, "example", 16),
        [["k", fmt(k)], ["Lower bound", fmt(bound)]], "Outside tails hold at most 1/k²."),
      frame(`With k = ${fmt(k)}, tail probability is at most 1/${fmt(k * k)} = ${fmt(1 / (k * k))}. Inside band ≥ ${fmt(bound)}.`,
        () => box(24, 70, X(mu - k * sigma) - 24, 48, "trap-wash", "trap", 4)
          + box(X(mu + k * sigma), 70, 336 - X(mu + k * sigma), 48, "trap-wash", "trap", 4)
          + box(X(mu - k * sigma), 62, X(mu + k * sigma) - X(mu - k * sigma), 56, "example-wash", "example", 6)
          + label(180, 90, `≥ ${fmt(bound)}`, "example", 16)
          + label(180, 162, `Each side inside ±${fmt(eps ?? k * sigma)} from mean`, "muted", 12),
        [["Inside ≥", fmt(bound)], ["Tails ≤", fmt(1 / (k * k))]])
    ];
    return { title: "Chebyshev · Distribution-free band", frames };
  }

  /* Eigenvalue reciprocal determinant & 3x3 symmetric leading principal minors (definiteness). */
  function eigen({ mode, vals, det, minors }, { frame, fmt, key, label, box, row }) {
    if (mode === "detinv") {
      const prod = vals.reduce((a, b) => a * b, 1), ans = 1 / prod;
      const frames = [
        frame(`Eigenvalues of A are ${vals.join(", ")}. So det(A) = product = ${fmt(prod)}.`,
          () => row(vals, (v, i) => key("e" + i, box(26 + i * 108, 60, 92, 48, "pattern-wash", "pattern", 6)
            + label(72 + i * 108, 84, `λ${i + 1}=${fmt(v)}`, "pattern", 14)))
            + label(180, 142, `det(A) = ${fmt(prod)}`, "ink", 15),
          [["det(A)", fmt(prod)]]),
        frame(`Transpose keeps determinant; inverse takes reciprocal. det((A⁻¹)ᵀ) = 1 / ${fmt(prod)} = ${fmt(ans)}.`,
          () => row(vals, (v, i) => box(26 + i * 108, 52, 92, 44, "example-wash", "example", 6)
            + label(72 + i * 108, 74, `1/λ=${fmt(1 / v)}`, "example", 14))
            + label(180, 134, `det((A⁻¹)ᵀ) = ${fmt(ans)}`, "example", 16),
          [["det((A⁻¹)ᵀ)", fmt(ans)]])
      ];
      return { title: "Eigenvalues · Inverse determinant", frames };
    }
    /* Sylvester's criterion: leading principal minors Δ1, Δ2, Δ3 */
    const posDef = minors.every(x => x > 1e-9);
    const negDef = minors[0] < -1e-9 && minors[1] > 1e-9 && minors[2] < -1e-9;
    const verdict = posDef ? "positive definite" : negDef ? "negative definite" : "indefinite / semidefinite";
    const frames = [
      frame("Check Sylvester's leading principal minors Δ₁, Δ₂, Δ₃ from the top-left corner.",
        () => row(minors, (v, i) => {
          const ok = v > 0;
          return key("m" + i, box(26 + i * 108, 58, 92, 54, ok ? "example-wash" : "trap-wash", ok ? "example" : "trap", 6)
            + label(72 + i * 108, 76, `Δ${i + 1}`, "muted", 12)
            + label(72 + i * 108, 97, fmt(v), ok ? "example" : "trap", 16));
        }), minors.map((v, i) => [`Δ${i + 1}`, fmt(v)])),
      frame(`Signs [${minors.map(v => v > 0 ? "+" : v < 0 ? "−" : "0").join(", ")}] ⇒ matrix is ${verdict}.`,
        () => row(minors, (v, i) => {
          const ok = v > 0;
          return box(26 + i * 108, 48, 92, 50, ok ? "example-wash" : "trap-wash", ok ? "example" : "trap", 6)
            + label(72 + i * 108, 73, `${v > 0 ? "+" : v < 0 ? "−" : "0"} (${fmt(v)})`, ok ? "example" : "trap", 15);
        }) + label(180, 142, verdict, posDef ? "example" : "pattern", 17),
        [["det(A)", fmt(det)], ["Type", verdict]])
    ];
    return { title: "Definiteness · Principal minors", frames };
  }

  /* SVM margin width 2/||w|| or perpendicular distance |w·x|/||w||. */
  function margin({ w, x }, { frame, fmt, key, label, path, line, dot }) {
    const norm = Math.hypot(...w);
    const val = x ? Math.abs(w.reduce((s, wi, i) => s + wi * x[i], 0)) / norm : 2 / norm;
    const dval = Math.abs(val - +val.toFixed(2)) > 0.002 ? val.toFixed(3) : fmt(val);
    const frames = [
      frame(`Compute ‖w‖ = √(${w.map(v => `${v}²`).join("+")}) = ${fmt(norm)}.`,
        () => line(40, 150, 320, 50, "pattern", 2.6)
          + line(40, 120, 320, 20, "line-2", 1.4, "4 4")
          + line(40, 180, 320, 80, "line-2", 1.4, "4 4")
          + path("M180 100 L158 38", "accent", 2.4)
          + label(146, 30, "w", "accent", 14),
        [["‖w‖", fmt(norm)]]),
      frame(x ? `Perpendicular distance = |wᵀx| / ‖w‖ = ${dval}.` : `Full margin width = 2 / ‖w‖ = ${dval}.`,
        () => line(40, 150, 320, 50, "pattern", 2.4)
          + line(40, 120, 320, 20, "example", 1.8, "4 4")
          + line(40, 180, 320, 80, "example", 1.8, "4 4")
          + key("d", line(169, 69, 191, 131, "example", 3))
          + dot(169, 69, 4, "example") + dot(191, 131, 4, "example")
          + label(228, 108, dval, "example", 17),
        [["‖w‖", fmt(norm)], [x ? "Distance" : "Margin 2/‖w‖", dval]])
    ];
    return { title: x ? "SVM · Point distance" : "SVM · Margin width", frames };
  }

  /* Decision stump entropy & information gain bars. */
  function entropy({ pn, pp, ln, lp }, { frame, fmt, key, label, box }) {
    const H = (pos, tot) => {
      if (!tot || !pos || pos === tot) return 0;
      const p = pos / tot, q = 1 - p;
      return -(p * Math.log2(p) + q * Math.log2(q));
    };
    const rn = pn - ln, rp = pp - lp;
    const hP = H(pp, pn), hL = H(lp, ln), hR = H(rp, rn);
    const wChild = (ln / pn) * hL + (rn / pn) * hR;
    const ig = hP - wChild;
    const bar = (x, y, w, pos, tot, title) => {
      const pw = w * (pos / tot);
      return label(x + w / 2, y - 12, title, "muted", 11)
        + box(x, y, w, 24, "trap-wash", "trap", 4)
        + (pw > 1 ? box(x, y, pw, 24, "example-wash", "example", 4) : "")
        + label(x + w / 2, y + 36, `H = ${fmt(H(pos, tot))}`, "ink", 12);
    };
    const frames = [
      frame(`Parent has ${pp}/${pn} positive. Entropy H(parent) = ${fmt(hP)}.`,
        () => bar(90, 48, 180, pp, pn, `Parent (${pp}+ / ${pn - pp}−)`), [["H(parent)", fmt(hP)]]),
      frame(`Weighted child entropy = ${fmt(wChild)}. Information gain = ${fmt(hP)} − ${fmt(wChild)} = ${fmt(ig)}.`,
        () => bar(90, 30, 180, pp, pn, "Parent")
          + bar(22, 118, 146, lp, ln, `Left (${lp}+ / ${ln - lp}−)`)
          + bar(192, 118, 146, rp, rn, `Right (${rp}+ / ${rn - rp}−)`)
          + key("ig", label(180, 184, `IG = ${fmt(ig)}`, "example", 15)),
        [["H(parent)", fmt(hP)], ["IG", fmt(ig)]])
    ];
    return { title: "Decision stump · Information gain", frames };
  }

  return { beta, normal1d, exponential, ineq, eigen, margin, entropy };
});
