/* String matching. Each alignment, border and remainder comes from the input strings. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.matching = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function prefix({ pattern: p }, { frame, label, box, line, row, key }) {
    const frames = [], fail = [0], w = Math.min(38, 330 / p.length), x = i => 180 + (i - (p.length - 1) / 2) * w;
    function push(j, length, retry, caption) {
      const table = fail.slice(), lo = j + 1 - length;
      frames.push(frame(caption, () => {
        const band = (i, y, c) => box(x(i) - w / 2 + 1, y - 16, length * w - 2, 32, c + "-wash", c);
        return label(16, 18, "Pattern", "muted", 15, "start") + label(344, 18, "j = " + j, "accent", 15, "end")
          + row(p, (_, i) => box(x(i) - w / 2 + 1, 34, w - 2, 32, "card"))
          + (length ? key("suffix", band(lo, 50, retry ? "trap" : "example")) : "")
          + row(p, (ch, i) => label(x(i), 50, ch, i > j ? "muted" : "ink", 20))
          + key("index", line(x(j) - 9, 71, x(j) + 9, 71, "accent", 3))
          + (length ? key("prefix", band(lo, 99, "pattern") + row(p.slice(0, length), (ch, i) => label(x(lo + i), 99, ch, "pattern", 20)))
            : label(180, 99, "No shared border", "muted"))
          + label(16, 139, "fail", "muted", 15, "start")
          + label(344, 139, retry ? "Retry at j" : "Length " + length, retry ? "trap" : "example", 15, "end")
          + row(p, (_, i) => box(x(i) - w / 2 + 1, 155, w - 2, 34, i === j ? "rule-wash" : "card")
            + label(x(i), 172, table[i] ?? "·", i === j ? "rule-c" : "ink", 19));
      }, [], "How many letters from the start also end here?"));
    }
    push(0, 0, false, "One letter has no shorter, nonempty prefix. Write 0.");
    for (let j = 1, k = 0; j < p.length; j++) {
      while (k && p[j] !== p[k]) {
        push(j, k + 1, true, `The last letters differ. Keep j at ${j} and fall back from ${k} to fail[${k - 1}] = ${fail[k - 1]}.`);
        k = fail[k - 1];
      }
      if (p[j] === p[k]) k++;
      fail.push(k);
      push(j, k, false, k ? `The prefix “${p.slice(0, k)}” also ends at index ${j}. Write ${k}.`
        : `“${p[j]}” cannot start a new match. Write 0 and move on.`);
    }
    return { title: "KMP · Prefix and suffix", frames };
  }

  function complexity(_, { frame, label, box, key, line, path }) {
    const captions = [
      "Read the pattern once. Each fallback spends a previous increase in matched length, so building fail takes O(m).",
      "A mismatch follows a fail link to a shorter prefix. The text cursor stays put. These links encode the matching automaton.",
      "Advance through n text letters. Fallbacks are bounded by earlier advances, so scanning takes O(n).",
      "Add the two passes. There is no fresh pattern scan at each text position."
    ];
    return { title: "KMP · Two passes", frames: captions.map((s, i) => frame(s, () =>
      label(22, 22, "Build fail", "pattern", 16, "start") + label(338, 22, "O(m)", "pattern", 16, "end")
      + box(22, 40, 316, 29, "pattern-wash") + label(180, 54, "pattern  →  m", "pattern")
      + (i ? path("M235 71 Q180 120 125 71 l0 10 M125 71 l10 1", "pattern") : "")
      + label(22, 119, "Scan", "example", 16, "start") + label(338, 119, i >= 2 ? "O(n)" : "", "example", 16, "end")
      + box(22, 137, 316, 29, "example-wash") + label(180, 151, "text  →  n", "example")
      + key("cursor", line(i ? 336 : 24, i ? 134 : 37, i ? 336 : 24, i ? 169 : 72, "accent", 3))
      + (i === 3 ? label(180, 190, "O(m) + O(n) = O(n + m)") : ""))) };
  }

  function rolling({ text, pattern, mod }, { frame, key, label, box, row, dot, line }) {
    const width = Math.min(31, 332 / text.length), x = i => 180 + (i - (text.length - 1) / 2) * width;
    const target = +pattern % mod, n = text.length - pattern.length + 1, frames = [], marks = [];
    for (let i = 0; i < n; i++) {
      const part = text.slice(i, i + pattern.length), hash = +part % mod;
      const hit = part === pattern, collision = !hit && hash === target, tone = hit ? "example" : collision ? "trap" : "muted";
      marks.push({ tone, collision });
      const total = marks.filter(m => m.collision).length;
      const say = hit ? "Exact match. The letters agree too, so the false-positive count stays put."
        : collision ? `Same remainder, different digits. Count ${part} as a false positive.`
          : `Different remainders modulo ${mod}. Discard this window.`;
      frames.push(frame(say, () =>
        key("window", box(x(i) - width / 2, 12, width * pattern.length, 34, "rule-wash", "rule-c"))
        + row(text, (ch, j) => label(x(j), 29, ch, j >= i && j < i + pattern.length ? "rule-c" : "ink", 19))
        + box(13, 66, 143, 86, "card") + box(204, 66, 143, 86, "card")
        + label(84, 86, "Window", "muted", 15) + label(276, 86, "Pattern", "muted", 15)
        + label(84, 111, part + " mod " + mod) + label(276, 111, pattern + " mod " + mod)
        + label(84, 135, hash, tone, 21) + label(276, 135, target, "pattern", 21)
        + label(180, 131, hash === target ? "=" : "≠", tone, 22)
        + line(24, 181, 336, 181, "line", 2)
        + row(Array.from({ length: n }), (_, j) => {
          const u = 24 + 312 * j / (n - 1);
          return dot(u, 181, j === i ? 8 : 5, j <= i ? marks[j].tone : "line", j === i ? "ink" : "none")
            + (j <= i && marks[j].collision ? label(u, 162, "×", "trap") : "");
        }), [["Start index", i], ["False positives", total]], "Will the remainders agree?"));
    }
    return { title: "Rabin–Karp · Slide the window", frames };
  }

  /* Bad-character rule. Count actual character inspections, right to left. */
  function scan({ text, pattern }) {
    const steps = [];
    let total = 0;
    for (let i = 0; i <= text.length - pattern.length;) {
      let j = pattern.length - 1;
      while (j >= 0 && pattern[j] === text[i + j]) j--;
      const shift = j < 0 ? 1 : Math.max(1, j - pattern.lastIndexOf(text[i + j]));
      total += pattern.length - Math.max(0, j);
      steps.push({ i, j, shift, total });
      i += shift;
    }
    return { text, pattern, steps, total };
  }
  function skipping({ pairs }, { frame, label, key, box, row }) {
    const runs = pairs.map(scan).sort((a, b) => b.total - a.total);
    const { text, pattern, steps, total } = runs[0], w = 328 / text.length, x = i => 16 + (i + .5) * w;
    const frames = steps.map(({ i, j, shift, total: count }, k) => frame(
      `Read from the right. ${j < 0 ? "All letters match." : "The mismatch is at “" + pattern[j] + "”."} `
      + (k === steps.length - 1 ? `${steps.length} alignments cost ${total} comparisons.` : `Shift by ${shift}. The other bars show full runs.`),
      () => row(text, (ch, a) => label(x(a), 24, ch, "ink", 18))
        + key("pattern", row(pattern, (ch, a) => box(x(i + a) - w / 2 + 1, 46, w - 2, 31,
          a === j ? "trap-wash" : a > j ? "example-wash" : "card", a === j ? "trap" : "none", 4)
          + label(x(i + a), 61, ch, a === j ? "trap" : "ink", 18)))
        + row(runs, (r, a) => {
          const y = 102 + a * 26, value = a ? r.total : count;
          return label(13, y, r.text.slice(0, 3) + "… / " + r.pattern, a ? "muted" : "example", 15, "start")
            + box(145, y - 6, 154 * r.total / total, 12, "line")
            + key("bar" + a, box(145, y - 6, 154 * value / total, 12, a ? "line-2" : "example"))
            + label(344, y, value, "ink", 16, "end");
        }), [["Shift", shift], ["Comparisons", count]], "How far can this mismatch move the pattern?", 112 + 26 * runs.length));
    return { title: "Boyer–Moore · Slowest pair", frames };
  }
  return { prefix, complexity, rolling, skipping };
});
