/* Operations effectiveness waterfall and supply-demand equilibrium diagrams. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.business = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Overall Equipment Effectiveness: Availability × Performance × Quality. */
  function oee({ planned, lost, idealRate, total, scrap }, { frame, fmt, key, label, box, row }) {
    const run = planned - lost;
    const avail = run / planned;
    const perf = (total / run) / idealRate;
    const good = total - scrap;
    const qual = good / total;
    const score = avail * perf * qual;
    const bars = [
      ["Availability", avail, "pattern", `${fmt(run)}/${fmt(planned)} hr`],
      ["Performance", perf, "accent", `${fmt(total / run)}/${fmt(idealRate)}/hr`],
      ["Quality", qual, "example", `${good}/${total} good`],
      ["OEE", score, "example", `${(score * 100).toFixed(1)}%`]
    ];
    const draw = k => row(bars.slice(0, k), ([name, val, tone, note], i) => {
      const y = 34 + i * 38, bw = Math.max(8, Math.min(180, 180 * val));
      return label(16, y, name, tone, 12, "start")
        + box(106, y - 10, 180, 20, "line", "none", 4)
        + key("ob" + i, box(106, y - 10, bw, 20, tone + "-wash", tone, 4))
        + label(344, y, (val * 100).toFixed(1) + "%", tone, 12, "end")
        + label(106 + bw / 2, y, note, "ink", 9);
    });
    const frames = [
      frame(`Run time = ${planned} − ${lost} = ${run} hr. Compute Availability, Performance, and Quality separately.`,
        () => draw(3), [["Avail", avail.toFixed(3)], ["Perf", perf.toFixed(3)], ["Qual", qual.toFixed(3)]]),
      frame(`Multiply the three factors: OEE = ${avail.toFixed(3)} × ${perf.toFixed(3)} × ${qual.toFixed(3)} = ${score.toFixed(2)} (${(score * 100).toFixed(1)}%).`,
        () => draw(4), [["OEE", score.toFixed(2)], ["Good units", good]])
    ];
    return { title: "OEE · A × P × Q waterfall", frames };
  }

  /* Linear supply and demand curves showing equilibrium, shortage, and surplus. */
  function equilib({ aD, bD, aS, bS, eqP, eqQ, testP }, { frame, fmt, key, label, line, dot }) {
    const pMax = Math.max(eqP * 1.6, testP ? testP * 1.2 : 0, 1);
    const qMax = Math.max(eqQ * 1.6, 1);
    const X = q => 38 + 290 * q / qMax, Y = p => 160 - 126 * p / pMax;
    const frames = [
      frame(`Supply rises with price; demand falls. Equilibrium sits where Qd = Qs at P = ${fmt(eqP)}, Q = ${fmt(eqQ)}.`,
        () => line(38, 160, 328, 160, "line-2") + line(38, 34, 38, 160, "line-2")
          + line(X(0), Y(aD), X(Math.min(qMax, aD / Math.max(1e-6, bD))), Y(0), "pattern", 2.2)
          + line(X(0), Y(aS), X(qMax), Y(aS + bS * qMax), "accent", 2.2)
          + key("eq", dot(X(eqQ), Y(eqP), 6, "example", "card"))
          + label(X(eqQ), Y(eqP) - 16, `(${fmt(eqQ)}, ${fmt(eqP)})`, "example", 12),
        [["Eq Price", fmt(eqP)], ["Eq Qty", fmt(eqQ)]])
    ];
    return { title: "Supply & demand · Equilibrium", frames };
  }

  return { oee, equilib };
});