/* Values keep their identities as they travel, including between levels of a heap. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.systems = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function heap({ values, min, ops, leaves }, { frame, row, key, label, box, line, dot }) {
    const a = values.slice(), frames = [], better = (x, y) => min ? x < y : x > y;
    const parent = i => (i - 1) >> 1, level = i => Math.floor(Math.log2(i + 1));
    const x = i => 180 + ((i + 1.5) / 2 ** level(i) - 1.5) * 340, y = i => 22 + level(i) * 46;
    function snapshot(say, focus = []) {
      const list = a.slice(), w = Math.min(36, 338 / list.length);
      frames.push(frame(say, () =>
        row(list, (_, i) => i ? line(x(parent(i)), y(parent(i)), x(i), y(i), "line-2", 2) : "")
        + row(list, (v, i) => {
          const on = focus.includes(i), u = 180 + (i - (list.length - 1) / 2) * w;
          const c = on ? "example" : "ink", bg = on ? "example-wash" : "card";
          return key("node" + v, dot(x(i), y(i), 17, bg, on ? "example" : "line-2", on ? 3 : 1)
            + label(x(i), y(i), v, c, 17))
            + key("cell" + v, box(u - w / 2 + 1, 193, w - 2, 32, bg, on ? "example" : "none", 4)
            + label(u, 209, v, c, 16));
        }), [], "Which value moves next?", 238));
    }
    function swap(i, j) {
      const moving = a[i], other = a[j];
      [a[i], a[j]] = [other, moving];
      snapshot(`Swap ${moving} with ${other}. Follow ${moving} ${j < i ? "up" : "down"} the tree.`, [j, i]);
    }
    snapshot(`Read the array level by level. Each parent is ${min ? "smaller" : "larger"} than its children.`);
    for (const op of ops) {
      if (op === null) {
        const root = a[0];
        a[0] = a.pop();
        snapshot(`Remove ${root}. Move the last value, ${a[0]}, to the root.`, [0]);
        for (let i = 0; 2 * i + 1 < a.length;) {
          let j = 2 * i + 1;
          if (j + 1 < a.length && better(a[j + 1], a[j])) j++;
          if (!better(a[j], a[i])) break;
          swap(i, j);
          i = j;
        }
      } else {
        a.push(op);
        snapshot(`Insert ${op} at the first open position. Compare it with its parent.`, [a.length - 1]);
        for (let i = a.length - 1; i && better(a[i], a[parent(i)]); i = parent(i)) swap(i, parent(i));
      }
    }
    const first = a.length >> 1;
    snapshot(leaves ? `Leaves start at index ${first}. Read them in array order: ${a.slice(first).join(", ")}.`
      : `Heap order is restored. Read the final array from left to right: ${a.join(", ")}.`,
    leaves ? a.map((_, i) => i).slice(first) : []);
    return { title: (min ? "Min" : "Max") + "-heap · Tree and array", frames };
  }

  function clock({ bits, ghz }, { frame, key, fmt, label, path, line, box, row }) {
    const bytes = bits / 8, speed = bytes * ghz * 2;
    const steps = [
      `One transfer carries ${bits} bits. Divide by 8 to get ${bytes} ${bytes === 1 ? "byte" : "bytes"}.`,
      "The rising edge sends the first word across the bus.",
      "The falling edge sends another word. Both transfers fit in a single clock cycle.",
      `At ${ghz} billion cycles per second, multiply ${bytes} × 2 × ${ghz} to get ${fmt(speed)} GB/s.`
    ];
    return { title: "DDR · Both clock edges", frames: steps.map((say, i) => frame(say, () =>
      label(180, 20, ghz + " GHz  ·  one cycle", "muted")
      + path("M16 100 H92 V50 H268 V100 H344", "line-2", 3)
      + row([92, 268], (x, j) => {
        const active = i > j, tone = j ? "pattern" : "example";
        return (active ? key("edge" + j, line(x, 50, x, 100, tone, 4)
          + path(j ? "M260 88l8 12 8 -12" : "M84 62l8 -12 8 12", tone, 3)) : "")
          + label(x, 127, j ? "↓ Fall" : "↑ Rise", active ? tone : "muted")
          + box(x - 74, 148, 148, 42, active ? tone + "-wash" : "card", active ? tone : "line-2")
          + label(x, 169, bytes + " B", active ? tone : "muted", 20);
      }), [["Bytes per word", bytes], ["Words sent", Math.min(i, 2)], ["GB/s", i === 3 ? fmt(speed) : "—"]])) };
  }

  function travel({ km, left, right, mbps }, { frame, fmt, key, label, box, dot, path, line }) {
    const seconds = km * 3600 / (left + right), total = seconds * mbps / 8000, frames = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, a = 30 + 300 * t * left / (left + right), b = left ? 330 - 300 * t * right / (left + right) : 30 + 300 * t;
      const say = !i ? (left ? `The gap closes at ${left} + ${right} km/h. Divide the separation by that speed.`
        : `The client has ${km} km of coverage at ${right} km/h. Divide range by speed to find the time.`)
        : i === 8 ? `${fmt(seconds)} seconds at ${mbps} Mbps gives ${fmt(seconds * mbps)} megabits. Divide by 8,000 for ${fmt(total)} GB.`
          : `${fmt(km * (1 - t))} km remain. Each second adds ${mbps / 8} MB at full bandwidth.`;
      frames.push(frame(say, () =>
        label(16, 21, left ? "Server" : "Tower", "pattern", 16, "start")
        + label(344, 21, left ? "Client" : "Range limit", "muted", 16, "end")
        + line(30, 75, 330, 75, "line-2", 2)
        + (left ? key("server", box(a - 10, 43, 20, 20, "pattern-wash", "pattern", 4) + line(a, 64, a, 75, "pattern"))
          : path("M20 75L30 47 40 75 M22 49 Q30 40 38 49 M16 44 Q30 29 44 44", "pattern") + line(330, 42, 330, 99, "muted", 2, "4 5"))
        + key("client", dot(b, 75, 8, "example", "card") + path(`M${b - 7} 96l7 -7 7 7`, "example"))
        + label(180, 119, fmt(km * (1 - t)) + " km left", "ink", 18)
        + box(20, 145, 320, 16, "line") + key("data", box(20, 145, 320 * t, 16, "example"))
        + label(20, 185, mbps + " Mbps", "muted", 16, "start") + label(340, 185, fmt(total * t) + " GB", "example", 18, "end"),
      [["Elapsed (s)", fmt(t * seconds)], ["Transferred (Mb)", fmt(t * seconds * mbps)]]));
    }
    return { title: "Distance and data", frames };
  }
  return { heap, clock, travel };
});
