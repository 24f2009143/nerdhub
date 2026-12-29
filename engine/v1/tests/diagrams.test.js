"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { match } = require("../surfaces/_recipes");
const { player } = require("../surfaces/_ink");
const card = require("../surfaces/_qcard");
const blocks = require("../surfaces/_blocks");
const fresh = { exam: "et", paper: "old", uid: "et:demo", sol: { steps: ["Work"] }, concept: "knuth-morris-pratt",
  stem: "Find the fail (prefix) function of the pattern `aaaab`", type: "MCQ", options: ["x", "y"], key: [1] };

test("only revealed solutions consider computed pictures, behind authored art and ahead of a loan", () => {
  let calls = 0;
  const opts = { seed: 1, exact: () => { calls++; return match(fresh); }, lent: { title: "Other", href: "#lesson", blocks: [] } };
  const state = card.newState();
  assert.doesNotMatch(card.html(fresh, state, opts), /data-visual/);
  state.shown = true;
  for (const sol of [{ visual: { t: "trace" } }, { figure: { svg: "<svg></svg>" } }])
    assert.doesNotMatch(card.html({ ...fresh, sol }, state, opts), /data-visual="(?:lent|exact)"/);
  assert.equal(calls, 0);
  const html = card.html(fresh, state, opts);
  assert.match(html, /data-visual="exact"/);
  assert.doesNotMatch(html, /nh-lent/);
  assert.equal(calls, 1);
  assert.match(card.html(fresh, state, { ...opts, exact: () => null }), /data-visual="lent"/);
});

test("model is independent of identity and key, retries a mismatch and leaves data untouched", () => {
  const before = JSON.stringify(fresh), m = match(fresh);
  assert.deepEqual(m, match({ ...fresh, uid: "et:other", key: [0] }));
  const p = player(m);
  assert.equal(p.frames.filter(f => f.caption.includes("fall back")).length, 3);
  assert.match(p.frames.at(-1).caption, /Write 0/);
  assert.match(blocks.html(p, { stage: true }), /nh-exact/);
  assert.equal(JSON.stringify(fresh), before);
  const hostile = player({ kind: "prefix", pattern: "<>" });
  assert.match(hostile.frames[0].canvas.svg, /&lt;/);
});

test("unrecognised, unsafe, disputed or unbound inputs cannot claim a diagram", () => {
  for (const delta of [{ exam: "q2" }, { uid: "" }, { paper: "" }, { sol: null }, { sol: { keyNote: {} } },
    { tag: "[FLAG]" }, { concept: "__proto__" }, { stem: fresh.stem.replace("aaaab", "<script>") },
    { stem: fresh.stem.replace("aaaab", "a".repeat(11)) }, { sol: { figure: {} } }, { sol: { visual: {} } }])
    assert.equal(match({ ...fresh, ...delta }), null);
});

test("the window preserves leading zeros and counts only spurious matches", () => {
  const p = player({ kind: "rolling", text: "05005", pattern: "05", mod: 5 });
  assert.equal(p.frames.length, 4);
  assert.match(p.frames[0].canvas.svg, />05 mod 5</);
  assert.deepEqual(p.frames.map(f => f.tel[1][1]), [0, 1, 2, 2]);
});

test("a tilted quadratic uses the fresh gradient at each step, with no rounded inputs", () => {
  const p = player({ kind: "descent", a: 2, b: 1, c: 1, d: 0, e: 0, x: 2, y: 0, count: 2, rate: 0.25 });
  assert.equal(p.frames[2].tel[0][1], "(0, -0.5)");
  assert.equal(p.frames[4].tel[0][1], "(0.13, -0.25)");
  assert.equal(p.frames[4].tel[1][1], "0.06");
});

test("new modular array, graph, ml, and systems families compute exact deterministic telemetry", () => {
  assert.equal(player({ kind: "inversions", values: [1, 5, 4, 2, 6, 3], factor: 1, inclusive: false, showPairs: true }).frames.at(-1).tel[0][1], 6);
  assert.equal(player({ kind: "hashing", size: 8, keys: [25, 11, 84, 26, 46, 50], query: 50 }).frames.at(-1).tel[0][1], 5);
  assert.equal(player({ kind: "mcm", dims: [10, 5, 20, 10, 15] }).frames.at(-1).tel[0][1], 2500);
  assert.equal(player({ kind: "lcs", a: "babcc", b: "abacbca", substring: false, distinct: true }).frames.at(-1).tel[1][1], 3);
  assert.equal(player({ kind: "gridpaths", gx: 4, gy: 5, stepX: 1, stepY: 1, blocked: [[2, 3]] }).frames.at(-1).tel[1][1], 66);
  assert.equal(player({ kind: "bstbounds", mode: "avl", h: null, n: 72, n1: null, n2: null, leaves: null }).frames.at(-1).tel[1][1], 7);
  assert.equal(player({ kind: "beta", a: 10, b: 40, k: 60, n: 100 }).frames.at(-1).tel[1][1], "0.47");
  assert.equal(player({ kind: "bases", mode: "ipv4comp", bits: "", octets: [95, 24, 123, 45] }).frames.at(-1).tel[0][1], "160.231.132.210");
  assert.equal(player({ kind: "boxmodel", mt: 5, ml: 10, b: 3, pt: 8, pl: 4, w: 200, h: 20 }).frames.at(-1).tel[0][1], "234×52");
});
