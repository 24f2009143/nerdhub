/* Step-by-step dictionary / tally trace visualizer. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.traces = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Frequency dictionary counting trace over a list of tokens. */
  function freqdict({ items }, { frame, key, label, box, row }) {
    const counts = {}, order = [], frames = [];
    const maxC = Math.max(...Object.values(items.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {})), 1);
    const draw = (idx, activeKey) => {
      const shown = order.slice(0, 6);
      return label(16, 18, "Input: " + items.map((x, i) => i === idx ? "[" + x + "]" : x).join("  "), "muted", 11, "start")
        + row(shown, (k, i) => {
          const v = counts[k], y = 52 + i * 24, on = k === activeKey;
          const bw = Math.max(12, 180 * v / maxC);
          return label(24, y, k, on ? "example" : "ink", 12, "start")
            + key("fk" + k, box(104, y - 8, bw, 16, on ? "example-wash" : "pattern-wash", on ? "example" : "pattern", 4))
            + label(336, y, v, on ? "example" : "ink", 13, "end");
        });
    };
    frames.push(frame("Start with an empty dictionary {}. Scan each element left to right and increment its count.",
      () => draw(-1, ""), [["Entries", 0], ["Step", 0]]));
    items.forEach((x, i) => {
      if (!(x in counts)) { counts[x] = 0; order.push(x); }
      counts[x]++;
      frames.push(frame(`Read “${x}” → freq["${x}"] becomes ${counts[x]}.`,
        () => draw(i, x), [["Key", x], ["Count", counts[x]]]));
    });
    const dictStr = "{" + order.map(k => `'${k}': ${counts[k]}`).join(", ") + "}";
    frames.push(frame(`Final dictionary: ${dictStr}.`,
      () => draw(-1, ""), [["Unique", order.length], ["Dict", dictStr]]));
    return { title: "Dictionary · Frequency tally", frames };
  }

  return { freqdict };
});