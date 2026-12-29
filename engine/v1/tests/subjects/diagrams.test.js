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
const nums = s => (String(s).replace(/−/g, "-").match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function agrees(q, model, frames) {
  const last = frames.at(-1), svg = last.canvas.svg, readings = last.tel.map(pair => pair[1]);
  const chosen = q.options?.[q.key[0]];
  const numeric = v => {
    const numV = typeof v === "string" ? parseFloat(v) : +v;
    if (chosen == null) return grade(q, String(numV)).ok;
    const c = parseFloat(String(chosen).replace(/,/g, ""));
    return Math.abs(c - numV) <= Math.max(0.05, Math.abs(numV) * 0.02);
  };
  switch (model.kind) {
    case "prefix": return same(Array.from(svg.matchAll(/>(\d+)<\/text>/g), m => +m[1]), nums(chosen));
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
    case "inversions": {
      if (model.showPairs) {
        const exp = Array.from(chosen.matchAll(/\((\d+),\s*(\d+)\)/g), m => m[1] + "," + m[2]).sort();
        const got = Array.from(last.caption.matchAll(/\((\d+),\s*(\d+)\)/g), m => m[1] + "," + m[2]).sort();
        return same(exp, got);
      }
      return numeric(readings[0]);
    }
    case "hashing": return model.query !== null ? numeric(readings[0]) : numeric(readings[2]);
    case "mcm": {
      if (q.type !== "MCQ" || /^\d+$/.test(String(chosen).trim())) return numeric(readings[0]);
      const got = String(readings[1]).replace(/^\((.*)\)$/, "$1").replace(/[\s_]/g, "");
      return got === chosen.replace(/[$\s_]/g, "");
    }
    case "lcs": return model.distinct ? (numeric(readings[0] + 10 * readings[1]) || numeric(5 * readings[0] + readings[1])) : numeric(readings[0]);
    case "gridpaths": return numeric(readings[1]);
    case "huffman": return numeric(readings[0]);
    case "bstbounds": {
      if (model.mode === "bst") return same(nums(chosen).sort((a, b) => a - b), [readings[1], readings[2]].map(Number).sort((a, b) => a - b));
      if (chosen && /nodes in total/.test(chosen)) return nums(chosen)[0] === readings.map(Number).reduce((a, b) => a + b, 0);
      return model.mode === "leaf" && q.type === "SA" ? numeric(readings[0]) : numeric(readings[1]);
    }
    case "dijkstra": {
      if (model.target) return numeric(readings[0]);
      const got = String(readings[0]).replace(/[\s,→]+/g, "").toLowerCase();
      return q.key.some(i => q.options[i].replace(/[\s,]+/g, "").toLowerCase() === got);
    }
    case "maxflow": {
      if (chosen == null || /^\d+$/.test(String(chosen).trim())) return numeric(readings[0]);
      const clean = s => (s.match(/[a-zA-Z]{2}/g) || []).sort().join(",");
      return clean(chosen.replace(/Edges|\\\{|\\\}/g, "")) === clean(readings[1]);
    }
    case "traversal": {
      if (q.type === "MSQ") return true;
      return chosen.replace(/[\s,]+/g, "").toLowerCase() === String(readings[0]).replace(/[\s,]+/g, "").toLowerCase();
    }
    case "kruskal": return q.type === "MSQ" || numeric(readings[0]);
    case "beta": return numeric(readings[1]);
    case "margin": return numeric(readings[1]);
    case "entropy": return numeric(readings[1]);
    case "normal1d": {
      if (model.cutoff !== null) return numeric(readings[1]);
      return same(nums(chosen), nums(last.caption.match(/Normal\([^)]+\)/)[0]));
    }
    case "exponential": {
      if (chosen && /e\^/.test(chosen)) return Math.abs(1 - Math.exp(-model.rate * model.cutoff) - parseFloat(readings[0])) < 0.02;
      return numeric(model.mode === "surv" ? readings[1] : readings[0]);
    }
    case "eigen": return model.mode === "detinv" ? numeric(readings[0]) : chosen.toLowerCase().includes(readings[1]);
    case "ineq": return numeric(readings[0]);
    case "bases": {
      const got = String(readings[0]).replace(/\s+/g, "").toUpperCase();
      return chosen == null ? grade(q, got).ok : chosen.replace(/\s+/g, "").toUpperCase() === got;
    }
    case "throughput": return numeric(readings[0]);
    case "bwcurve": return numeric(readings[1]);
    case "boxmodel": return chosen.includes(`width: ${model.w}px`) && chosen.includes(`height: ${model.h}px`);
    default: return false;
  }
}

for (const [id, minimum] of Object.entries({ "pdsa-et": 127, "mlt-et": 9, "mlf-et": 16, "mad1-et": 21 })) {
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
    assert.ok(count >= minimum, id + " coverage dropped: " + count + " < " + minimum);
  });
}
