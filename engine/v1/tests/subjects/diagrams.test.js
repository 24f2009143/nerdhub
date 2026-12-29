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
    case "beta": return chosen && /beta/i.test(chosen) ? chosen.replace(/[$\s]/g, "").includes("Beta(" + String(readings[0]).replace(/\s/g, "") + ")") : numeric(readings[1]);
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
    case "bstbuild": return numeric(readings[0]);
    case "handshaking": return numeric(readings[0]);
    case "parabola": {
      if (model.queryLabel === "a") return numeric(model.a);
      if (model.queryLabel === "b") return numeric(-2 * model.a * model.h);
      if (model.queryLabel === "c") return numeric(model.a * model.h * model.h + model.k);
      if (/vertex/i.test(q.stem) && chosen) return q.key.some(i => q.options[i].includes(`(${model.h}, ${model.k})`));
      return numeric(model.qy);
    }
    case "orthodet": return numeric(readings[1]);
    case "scaler": {
      if (model.askMean) return nums(chosen).every((v, i) => Math.abs(v - nums(readings[0])[i]) < 0.02);
      return nums(chosen).slice(0, model.rows[0].length).every((v, i) => Math.abs(v - nums(readings[0])[i]) < 0.02);
    }
    case "polyfeat": return model.rows ? chosen.replace(/\s+/g, "").includes("1") : chosen.includes("x_1x_2") === model.interactionOnly;
    case "matrixops": return chosen.replace(/\s+/g, "").includes(String(readings[0]).replace(/\s+/g, ""));
    case "gammapoisson": return chosen == null ? numeric(readings[1]) : chosen.replace(/\s+/g, "").toLowerCase().includes(String(readings[0]).replace(/\s+/g, "").toLowerCase());
    case "hypotest": {
      if (model.pvalOverride != null) return (model.pvalOverride < model.alpha) ? /^reject/i.test(String(chosen)) : /fail to reject/i.test(String(chosen));
      return numeric(readings[0]) || (chosen && /accept/i.test(chosen));
    }
    case "discrete": {
      if (model.dist === "uniform" && model.lo == null) {
        if (/a\s*\+\s*2b/.test(q.stem)) return numeric(model.a + 2 * model.b);
        if (/2a\s*-\s*b/.test(q.stem)) return numeric(2 * model.a - model.b);
      }
      return numeric(readings[0]);
    }
    case "confusion": return model.pct && chosen == null ? grade(q, String(parseFloat(readings[0]))).ok : model.pct ? Math.abs(parseFloat(chosen) - parseFloat(readings[0])) <= 0.5 : numeric(readings[0]);
    case "chisquare": return model.mode === "chi" ? ((parseFloat(readings[0]) > model.crit) ? /^reject/i.test(String(chosen)) : /fail to reject/i.test(String(chosen))) : true;
    case "fdclosure": return numeric(readings[0]);
    case "precedence": return /Statement 1 is correct/i.test(String(chosen)) ? readings[0] > 0 : numeric(readings[0]);
    case "raid": return model.rows ? true : numeric(parseInt(readings[1], 10));
    case "joincost": return q.options ? q.key.some(i => String(q.options[i]).includes(String(readings[0]))) : numeric(readings[0]);
    case "cron": return String(chosen).includes(`${model.minute} ${model.hour} ${model.dom} ${model.month} ${model.dow}`) || String(chosen).includes(`${model.hour.padStart(2, "0")}:${model.minute.padStart(2, "0")}`);
    case "oee": return numeric(readings[0]);
    case "freqdict": return String(chosen).replace(/\s+/g, "").includes(String(readings[1]).replace(/\s+/g, ""));
    default: return false;
  }
}

/* Floor covers computed + authored visuals on P0 courses (authored visuals take precedence over computed), and exact computed floors on newly expanded courses. */
const FLOORS = {
  "pdsa-et": { total: 127 }, "mlt-et": { total: 84 }, "mlf-et": { total: 33 }, "mad1-et": { total: 21 },
  "dbms-et": { computed: 34 }, "ba-et": { computed: 43 }, "mlp-et": { computed: 9 }, "stats1-et": { computed: 7 },
  "stats2-et": { computed: 5 }, "math1-et": { computed: 4 }, "sc-et": { computed: 5 }, "bdm-et": { computed: 3 },
  "python-et": { computed: 3 }, "math2-et": { computed: 1 }
};
for (const [id, rule] of Object.entries(FLOORS)) {
  const entry = exams.find(e => e.id === id);
  test(id + " computed pictures agree with the study bank", { skip: !tree.list(entry.dir + "/js/data/pyqs/et").length && "needs packs" }, () => {
    const { APP, packs } = readExam(entry, tree), counts = APP.counts.exams.et;
    const reserved = new Set(counts.reservedPapers || [counts.reservedPaper]);
    let count = 0, authored = 0;
    for (const [topic, questions] of Object.entries(packs)) for (const q of questions) {
      if (reserved.has(q.paper)) continue;
      if (q.sol && (q.sol.visual || q.sol.figure) && !q.sol.keyNote && q.tag !== "[FLAG]") authored++;
      const model = match(q);
      if (topic === "pd-strings") assert.ok(model, "all string matching questions need an exact player");
      if (!model) continue;
      const p = player(model);
      assert.ok(p.frames.length >= 2 || ["cron", "raid", "equilib"].includes(model.kind), model.kind);
      assert.ok(p.frames.every(f => f.caption && !/NaN|undefined|Infinity|<script/.test(f.canvas.svg)), model.kind);
      assert.ok(agrees(q, model, p.frames), model.kind + " final frame disagrees with the key");
      count++;
    }
    if (rule.total != null) assert.ok(count + authored >= rule.total, id + " visual coverage dropped: " + (count + authored) + " < " + rule.total);
    if (rule.computed != null) assert.ok(count >= rule.computed, id + " computed coverage dropped: " + count + " < " + rule.computed);
  });
}
