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
  /* Number base conversions (binary -> decimal/octal) and IPv4 bitwise complement / hex. */
  function bases({ mode, bits, octets }, { frame, key, label, box, row }) {
    const frames = [];
    if (mode === "ipv4comp" || mode === "ipv4hex") {
      const hex = octets.map(o => o.toString(16).toUpperCase().padStart(2, "0"));
      const comp = octets.map(o => 255 - o);
      const draw = done => row(octets, (o, i) => {
        const y = 34 + i * 40, bin = o.toString(2).padStart(8, "0");
        const outBin = mode === "ipv4comp" ? comp[i].toString(2).padStart(8, "0") : bin.slice(0, 4) + " " + bin.slice(4);
        const res = mode === "ipv4comp" ? comp[i] : hex[i];
        return label(18, y, String(o).padStart(3, " "), "ink", 13, "start")
          + box(64, y - 13, 196, 26, done ? "example-wash" : "card", done ? "example" : "line-2", 4)
          + label(162, y, done ? outBin : bin, done ? "example" : "pattern", 13)
          + key("r" + i, label(340, y, done ? res : "?", done ? "example" : "muted", 14, "end"));
      });
      frames.push(frame("Write each IPv4 octet as an 8-bit binary byte.", () => draw(false),
        [["Input", octets.join(".")]]));
      frames.push(frame(mode === "ipv4comp"
        ? `Flip every bit (255 − octet). Result: ${comp.join(".")}.`
        : `Split each byte into two 4-bit nibbles for hex: ${hex.slice(0, 2).join("")} ${hex.slice(2).join("")}.`,
        () => draw(true), [["Result", mode === "ipv4comp" ? comp.join(".") : hex.join("")]]));
      return { title: mode === "ipv4comp" ? "IPv4 · Bitwise complement" : "IPv4 · Binary to hex", frames };
    }
    if (mode === "octal") {
      const padded = bits.padStart(Math.ceil(bits.length / 3) * 3, "0");
      const groups = padded.match(/.{3}/g) || [];
      const digits = groups.map(g => parseInt(g, 2));
      const w = Math.min(72, 312 / groups.length);
      const x = i => 180 + (i - (groups.length - 1) / 2) * w;
      const draw = done => row(groups, (g, i) => key("g" + i,
        box(x(i) - w / 2 + 4, 48, w - 8, 42, done ? "example-wash" : "pattern-wash", done ? "example" : "pattern", 6)
        + label(x(i), 69, g, done ? "example" : "pattern", 18)
        + label(x(i), 124, done ? digits[i] : "?", done ? "example" : "muted", 20)));
      frames.push(frame("Pad on the left to a multiple of 3 bits and group right-to-left.", () => draw(false),
        [["Groups", groups.length]]));
      frames.push(frame(`Convert each 3-bit group (4·2·1) to octal: ${digits.join("").replace(/^0+/, "") || "0"}.`,
        () => draw(true), [["Octal", digits.join("").replace(/^0+/, "") || "0"]]));
      return { title: "Binary → Octal grouping", frames };
    }
    /* Binary to decimal positional weights */
    const ones = [...bits].map((c, i) => c === "1" ? bits.length - 1 - i : -1).filter(p => p >= 0);
    const val = ones.reduce((s, p) => s + 2 ** p, 0);
    const draw = done => {
      const shown = ones.slice(0, 7);
      return label(180, 22, `${bits}₂  (${ones.length} set bits)`, "muted", 13)
        + row(shown, (p, i) => {
          const x = 180 + (i - (shown.length - 1) / 2) * Math.min(46, 320 / Math.max(1, shown.length));
          return key("p" + p, box(x - 19, 54, 38, 46, done ? "example-wash" : "pattern-wash", done ? "example" : "pattern", 5)
            + label(x, 68, `2^${p}`, "muted", 11)
            + label(x, 88, 2 ** p, done ? "example" : "ink", 11));
        })
        + label(180, 146, done ? `Sum = ${val}` : "Add powers of 2 for every 1-bit", done ? "example" : "muted", 16);
    };
    frames.push(frame("Locate every 1-bit from the right (starting at power 2⁰).", () => draw(false), [["Bits", bits.length]]));
    frames.push(frame(`Sum the active powers of two: ${val}.`, () => draw(true), [["Decimal", val]]));
    return { title: "Binary → Decimal weights", frames };
  }

  /* Network bandwidth step / piecewise-linear integral over time. */
  function bwcurve({ segments, t0, t1, queryT, users }, { frame, fmt, key, label, path, line, row }) {
    const maxT = segments.at(-1)[1], maxB = Math.max(...segments.map(s => Math.max(s[2], s[3])));
    const X = t => 32 + 306 * t / maxT, Y = b => 148 - 104 * b / maxB;
    const isStep = segments.every(s => s[2] === s[3]);
    const bwAt = t => {
      for (const [a, b, ya, yb] of segments) if (t >= a && t <= b) return ya + (yb - ya) * (t - a) / (b - a);
      return 0;
    };
    const areaGB = (lo, hi, unitSec) => {
      let mb = 0;
      for (const [a, b, ya, yb] of segments) {
        const s = Math.max(lo, a), e = Math.min(hi, b);
        if (e <= s) continue;
        const avg = (bwAt(s) + bwAt(e)) / 2;
        mb += avg * (e - s) * unitSec;
      }
      return mb / 8000;
    };
    const unitSec = maxT <= 24 ? 3600 : 1;
    const poly = segments.map(([a, b, ya, yb], i) => `${i ? "L" : "M"}${fmt(X(a))} ${fmt(Y(ya))} L${fmt(X(b))} ${fmt(Y(yb))}`).join(" ");
    const frames = [
      frame(`Bandwidth profile across ${maxT}${maxT <= 24 ? " hr" : " s"}. Data = (area under Mbps × time) ÷ 8,000 GB.`,
        () => line(32, 148, 338, 148, "line-2") + line(32, 40, 32, 148, "line-2")
          + path(poly, "pattern", 2.4)
          + label(32, 166, "0", "muted", 11) + label(338, 166, maxT + (maxT <= 24 ? "h" : "s"), "muted", 11, "end")
          + label(28, 44, maxB, "muted", 11, "end"),
        [["Peak", maxB + " Mbps"], ["Kind", isStep ? "Step" : "Linear"]]),
    ];
    if (queryT !== null) {
      const val = bwAt(queryT);
      frames.push(frame(`At t = ${queryT}, linear interpolation gives ${fmt(val)} Mbps.`,
        () => line(32, 148, 338, 148, "line-2") + path(poly, "pattern", 2)
          + key("qt", line(X(queryT), 40, X(queryT), 148, "example", 2.2))
          + label(X(queryT), 166, fmt(queryT), "example", 11)
          + label(180, 22, `${fmt(val)} Mbps`, "example", 15),
        [["t", fmt(queryT)], ["Bandwidth", fmt(val) + " Mbps"]]));
    } else if (users) {
      const totals = users.map(([a, b]) => areaGB(a, b, unitSec));
      const best = totals.indexOf(Math.max(...totals));
      frames.push(frame(`Integrate each user's window: ${totals.map((g, i) => `U${i + 1} = ${fmt(g)} GB`).join(", ")}.`,
        () => line(32, 148, 338, 148, "line-2") + path(poly, "pattern", 2)
          + row(users, ([a, b], i) => {
            const c = i === best ? "example" : "accent";
            return key("u" + i, `<rect x="${fmt(X(a))}" y="44" width="${fmt(X(b) - X(a))}" height="104" fill="var(--nh-${c}-wash)" stroke="var(--nh-${c})" stroke-width="1"/>`
              + label((X(a) + X(b)) / 2, 166, `U${i + 1}`, c, 11));
          }),
        totals.map((g, i) => [`U${i + 1} GB`, fmt(g)])));
    } else {
      const gb = areaGB(t0, t1, unitSec);
      frames.push(frame(`Between ${t0} and ${t1}, area gives ${fmt(gb * 8000)} Mb = ${fmt(gb)} GB.`,
        () => line(32, 148, 338, 148, "line-2") + path(poly, "pattern", 2)
          + `<rect x="${fmt(X(t0))}" y="44" width="${fmt(X(t1) - X(t0))}" height="104" fill="var(--nh-example-wash)" stroke="var(--nh-example)" stroke-width="1.2"/>`
          + label(180, 22, `${fmt(gb)} GB`, "example", 15),
        [["Window", `${t0}–${t1}`], ["Data (GB)", fmt(gb)]]));
    }
    return { title: "Bandwidth vs time · Area = data", frames };
  }

  /* Bandwidth scaling / server req-per-sec throughput & RTT propagation. */
  function throughput({ mode, gbps, reqMB, rps, distKm, rttMs }, { frame, fmt, key, label, box, line }) {
    if (mode === "rps") {
      const mbps = gbps * 1000, maxRps = mbps / (reqMB * 8);
      const frames = [
        frame(`Convert link speed ${gbps} Gbps to ${mbps} Mbps. One ${reqMB} MB page = ${fmt(reqMB * 8)} Mb.`,
          () => box(24, 58, 312, 32, "pattern-wash", "pattern", 5) + label(180, 74, `${mbps} Mbps`, "pattern", 15)
            + box(24, 116, Math.max(24, 312 * Math.min(1, reqMB * 8 / mbps)), 28, "accent-wash", "accent", 4)
            + label(180, 162, `1 request = ${fmt(reqMB * 8)} Mb`, "muted", 13),
          [["Link", mbps + " Mbps"], ["Page", fmt(reqMB * 8) + " Mb"]]),
        frame(`Divide capacity by request size: ${mbps} ÷ ${fmt(reqMB * 8)} = ${fmt(maxRps)} req/s.`,
          () => key("rps", box(24, 68, 312, 46, "example-wash", "example", 6)
            + label(180, 91, `${fmt(maxRps)} req/s`, "example", 20))
            + label(180, 152, `${rps ? "Max concurrent" : "Max throughput"}`, "muted", 13),
          [["Max req/s", fmt(maxRps)]])
      ];
      return { title: "Throughput · Bandwidth ÷ payload", frames };
    }
    const frames = [
      frame(`Round-trip latency adds propagation both ways across ${distKm} km.`,
        () => line(36, 98, 324, 98, "line-2", 3)
          + key("c", box(24, 78, 28, 40, "pattern-wash", "pattern", 4) + label(38, 98, "C", "pattern", 14))
          + key("s", box(308, 78, 28, 40, "example-wash", "example", 4) + label(322, 98, "S", "example", 14))
          + label(180, 72, `${distKm} km total`, "ink", 14)
          + label(180, 146, `RTT = ${fmt(rttMs)} ms`, "example", 16),
        [["Distance", distKm + " km"], ["RTT", fmt(rttMs) + " ms"]])
    ];
    return { title: "Network · Round-trip latency", frames };
  }

  /* Interactive CSS box model concentric layers. */
  function boxmodel({ mt, ml, b, pt, pl, w, h }, { frame, key, label, box }) {
    const totalW = w + 2 * (pl + b + ml), totalH = h + 2 * (pt + b + mt);
    const draw = focus =>
      key("m", box(24, 18, 312, 158, focus === "m" ? "trap-wash" : "card", "trap", 6))
      + label(180, 30, `margin: ${mt}px ${ml}px`, "trap", 11)
      + key("b", box(54, 42, 252, 110, focus === "b" ? "accent-wash" : "card", "accent", 5))
      + label(180, 54, `border: ${b}px`, "accent", 11)
      + key("p", box(84, 66, 192, 62, focus === "p" ? "pattern-wash" : "card", "pattern", 4))
      + label(180, 78, `padding: ${pt}px ${pl}px`, "pattern", 11)
      + key("c", box(116, 89, 128, 28, focus === "c" ? "example-wash" : "card", "example", 3))
      + label(180, 103, `${w} × ${h} px`, "example", 13)
      + label(180, 188, `Total outer box: ${totalW} × ${totalH} px`, "ink", 12);
    const frames = [
      frame(`Start from content box: width = ${w}px, height = ${h}px.`, () => draw("c"), [["Content", `${w}×${h}`]]),
      frame(`Add padding (${pt}px top/bottom, ${pl}px left/right) and border (${b}px all round).`, () => draw("p"), [["Padding", `${pt}/${pl}`], ["Border", b]]),
      frame(`Add margin (${mt}px top/bottom, ${ml}px left/right). Outer box = ${totalW}×${totalH}px.`, () => draw("m"), [["Outer W×H", `${totalW}×${totalH}`]])
    ];
    return { title: "CSS box model · Layers", frames };
  }

  return { heap, clock, travel, bases, bwcurve, throughput, boxmodel };
});
