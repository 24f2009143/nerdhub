"use strict";
/* Read the current hybrid tree in memory. No bank ids, keys or example data in source or diagnostics. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { exams } = require("../../../../tools/lib/catalog");
const { openTree } = require("../../../../tools/lib/tree");
const { packsDir, REPO } = require("../../../../tools/lib/packs");
const { readExam } = require("../../../../tools/lib/tiers");
const { match } = require("../../surfaces/_recipes");
const { player } = require("../../surfaces/_ink");
const { grade } = require("../../core/quiz");
const tree = openTree(REPO, packsDir());
const nums = s => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function agrees(q, model, frames) {
  const last = frames.at(-1), svg = last.canvas.svg, readings = last.tel.map(pair => pair[1]);
  const chosen = q.options?.[q.key[0]];
  const numeric = v => chosen == null ? grade(q, String(v)).ok : +chosen === +v;
  switch (model.kind) {
    case "prefix": {
      const table = Array.from(svg.matchAll(/>(\d+)<\/text>/g), m => +m[1]);
      return same(table, nums(chosen));
    }
    case "rolling": return numeric(readings[1]);
    case "complexity": return svg.includes("O(n + m)") && q.key.every(i => /automaton|O\((?:n\+)?m\)/.test(q.options[i]));
    case "skipping": {
      const { text, pattern } = model.pairs[q.key[0]];
      return svg.split("</text>").slice(0, text.length + pattern.length).map(t => t.at(-1)).join("") === text + pattern
        && readings[1] === (text.length - pattern.length + 1) * pattern.length;
    }
    case "heap": {
      const values = nums(last.caption.split(":").at(-1)), expected = nums(chosen);
      return model.leaves ? same(values.sort(), expected.sort()) : same(values, expected);
    }
    case "descent": return chosen ? same(nums(chosen), nums(readings[0])) : numeric(readings.at(-1));
    case "clusters": return model.goal === "means" ? same(Array.from(chosen.matchAll(/=([\d.]+)/g), m => +m[1]), readings.map(Number))
      : numeric(readings[model.goal === "sum" ? 0 : 1]);
    case "nearest": return nums(chosen)[0] === 1 + readings.map(Number).indexOf(Math.min(...readings));
    case "clock": return numeric(readings[2]);
    case "travel": return numeric(nums(svg.match(/>([\d.]+) GB</)[1])[0]);
    default: return false;
  }
}

for (const [id, minimum] of Object.entries({ "pdsa-et": 31, "mlt-et": 4, "mlf-et": 6, "mad1-et": 5 })) {
  const entry = exams.find(e => e.id === id);
  test(id + " computed pictures agree with the study bank", { skip: !tree.list(entry.dir + "/js/data/pyqs/et").length && "needs packs" }, () => {
    const { APP, packs } = readExam(entry, tree), counts = APP.counts.exams.et;
    const reserved = new Set(counts.reservedPapers || [counts.reservedPaper]);
    let count = 0;
    for (const [topic, questions] of Object.entries(packs)) for (const q of questions) {
      if (reserved.has(q.paper)) continue;
      const model = match(q);
      if (topic === "pd-strings") assert.ok(model, "all string matching questions need an exact player");
      if (!model) continue;
      const p = player(model);
      assert.ok(p.frames.length >= 2 && p.frames.every(f => f.caption && !/NaN|undefined|Infinity|<script/.test(f.canvas.svg)), model.kind);
      assert.ok(agrees(q, model, p.frames), model.kind + " final frame disagrees with the key");
      count++;
    }
    assert.ok(count >= minimum, "coverage dropped");
  });
}
