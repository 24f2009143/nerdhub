"use strict";
/* A question's own picture: the registry and player link (viz/viz.js), the simulators (viz/kernels/), and where the card puts them. Invented questions only. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const ENGINE = path.join(__dirname, ".."), V = require("../viz/viz.js"), Q = require("../surfaces/_qcard.js"), { pen } = require("../surfaces/_ink.js"), { misfits } = require("./fits.js");
const kernels = Object.fromEntries(fs.readdirSync(path.join(ENGINE, "viz/kernels")).map(f => [f.slice(0, -3), require("../viz/kernels/" + f)]));
for (const [kind, def] of Object.entries(kernels)) V.kernel(kind, def);
const answer = (kind, input, ask) => kernels[kind].run(input, ask).answer;
const item = (kind, input, ask, at) => { const n = kernels[kind].run(input, ask).states.length; return { kind, v: kernels[kind].version, n, fp: "x", input, ask, at: at || [n - 1] }; };
const S = { queue: { start: { Q: [5, 6, 7], S: [] }, ops: ["S.push(Q.dequeue())", "S.push(Q.dequeue())", "Q.enqueue(S.pop())"] }, probe: { hash: "k mod 5", keys: [9, 14, 3] },
  code: { code: "L = []\nn = 0\nfor x in [1, 2, 3, 4]:\n    if x % 2 == 0:\n        L.append(x)\n    else:\n        n += x\nprint(n - 1, L)" }, merge: { sizes: [10, 5, 15] }, heap: { order: "min-heap", heap: [2, 4, 5, 9], insert: [1] } };

test("the sequence simulator: stacks, queues, loops and recursion", () => {
  assert.equal(answer("sequence", S.queue, "rear of Q"), "6");
  assert.equal(answer("sequence", S.queue, "top of S"), "5");
  assert.equal(answer("sequence", { start: { Q: [1, 2, 3] }, ops: [{ recurse: ["i = Q.dequeue()", "Q.enqueue(i)"], until: "Q" }] }, "Q[0]"), "3");
  assert.equal(answer("sequence", { start: { S: [] }, ops: [{ each: ["X", "Y", "Z"], do: ["S.push( L[i] )"] }, { times: 2, do: ["v = S.pop()"] }] }, "v"), "Y");
  assert.throws(() => answer("sequence", { start: { S: [] }, ops: ["S.pop()"] }, "S"), "an empty stack gives nothing");
  assert.throws(() => answer("sequence", { start: { S: [1] }, ops: ["S.rotate()"] }, "S"), "a call it does not know");
});
test("the probing simulator: a walk past the last slot comes back to the first", () => {
  assert.equal(answer("probing", S.probe, "slot of 14"), 0);
  assert.equal(answer("probing", S.probe, "table"), "14, None, None, 3, 9");
  assert.equal(answer("probing", S.probe, "chance of slot 1"), 4 / 5);
  assert.deepEqual(kernels.probing.run({ hash: "k mod 5", table: { 0: 14, 3: 3, 4: 9 }, orders: ["9, 14, 3", "14, 9, 3"] }, "orders").orders.map(o => o.good), [true, false]);
  assert.throws(() => answer("probing", { hash: "k mod 2", keys: [1, 2, 3] }, "table"), /full/);
  assert.throws(() => answer("probing", { hash: "k * 7", keys: [1] }, "table"), /hash/);
});
test("the code-run simulator: Python line by line, long runs told in whole turns, and nothing guessed", () => {
  assert.equal(answer("code-run", S.code, "output"), "3 [2, 4]");
  assert.equal(answer("code-run", S.code, "L"), "[2, 4]");
  assert.equal(answer("code-run", { code: "def f(L):\n    if len(L) < 2:\n        return L\n    return f(L[1:]) + [L[0]]", given: { L: "[1, 2, 3]" }, call: "f(L)" }, "value"), "[3, 2, 1]");
  assert.ok(kernels["code-run"].run({ code: "t = 0\nfor i in range(30):\n    t += i\nprint(t)" }, "output").states.length <= 40);
  for (const code of ["import os\nprint(1)", "x = input()\nprint(x)", "print(y)", "while True:\n    pass"]) assert.throws(() => answer("code-run", { code }, "output"), code);
});
test("the scan simulator: pairs, pivots and binary search over one list", () => {
  assert.equal(answer("scan", { list: [4, 1, 3, 2], rule: "inversion" }, "how many"), 4);
  assert.equal(answer("scan", { list: [4, 1, 3, 2], rule: "L[i] > 2 * L[j]" }, "pairs"), "(4,1)");
  assert.equal(answer("scan", { list: [4, 1, 3, 2], rule: "L[i] \u2265 2 * L[j]" }, "pairs"), "(4,1), (4,2)");
  assert.equal(answer("scan", { list: [2, 1, 3, 5, 4], pivot: "first round" }, "pivots"), "3");
  assert.equal(answer("scan", { list: [2, 4, 6, 8, 10], find: 8 }, "compared"), "6, 8");
  assert.throws(() => answer("scan", { list: [2, 1, 3], find: 3 }, "how many"), /sorted/);
  assert.throws(() => answer("scan", { list: [2, 1, 3], rule: "L[i] < L[j]" }, "how many"), /rule/);
});
test("the merging simulator: sorted lists and Huffman codes", () => {
  assert.equal(answer("merging", S.merge, "comparisons"), 14 + 29);
  const weights = { p: 1, q: 1, r: 2, s: 4 };
  assert.equal(answer("merging", { weights }, "lengths"), "3, 3, 2, 1");
  assert.equal(answer("merging", { weights }, "bits of pqs"), 7);
  assert.equal(answer("merging", { weights }, "total bits"), 14);
  assert.throws(() => answer("merging", { weights }, "bits of z"));
});
test("the heap simulator: insert, undo an insert, who came last, and what is a heap", () => {
  assert.equal(answer("heap", S.heap, "list"), "1, 2, 5, 9, 4");
  assert.equal(answer("heap", { order: "max-heap", heap: [9, 7, 5, 3, 6], last: 9 }, "before"), "7, 6, 5, 3");
  assert.equal(answer("heap", { order: "max-heap", heap: [9, 7, 5, 3, 6] }, "could be last"), "6, 7, 9");
  assert.equal(answer("heap", { order: "min-heap", lists: [[1, 2, 3], [2, 1, 3]] }, "is a heap"), "1, 2, 3");
  assert.throws(() => answer("heap", { order: "max-heap", heap: [1, 2, 3], insert: [4] }, "list"), /not a max-heap/);
  assert.throws(() => answer("heap", { order: "max-heap", heap: [9, 7, 5, 3, 6], last: 5 }, "before"), /cannot have been the last/);
});
test("every state draws inside its frame, in colours the theme has, with a line of words, and escapes what it is given", () => {
  const known = new Set((fs.readFileSync(path.join(ENGINE, "../../assets/css/tokens.css"), "utf8") + fs.readFileSync(path.join(ENGINE, "theme/surfaces.css"), "utf8")).match(/--nh-[\w-]+(?=\s*:)/g));
  const list = [item("sequence", S.queue, "rear of Q"), item("sequence", { start: { S: ["<b>"] }, ops: ["S.push(2)"] }, "S"), item("probing", S.probe, "table"), item("probing", S.probe, "chance of slot 1"), item("probing", { hash: "k mod 17", keys: [16, 33, 5] }, "table"), item("probing", { hash: "k mod 5", table: { 0: 14, 3: 3, 4: 9 }, orders: ["9, 14, 3", "14, 9, 3"] }, "orders"),
    item("code-run", S.code, "output"), item("code-run", { code: "s = '<b>'\nprint(s)" }, "output"), item("scan", { list: [4, 1, 3, 2], rule: "inversion" }, "how many"), item("scan", { list: [4, 1, 3, 2], rule: "L[i] > 2 * L[j]" }, "pairs"), item("scan", { list: [2, 1, 3, 5, 4], pivot: "first round" }, "pivots"),
    item("scan", { list: [2, 4, 6, 8, 10], find: 8 }, "compared"), item("merging", S.merge, "comparisons"), item("merging", { weights: { p: 1, "<b>": 1, r: 2, s: 4 } }, "lengths"), item("heap", S.heap, "list"), item("heap", { order: "max-heap", heap: [9, 7, 5, 3, 6], last: 9 }, "before"),
    item("heap", { order: "max-heap", heap: [9, 7, 5, 3, 6] }, "could be last"), item("heap", { order: "min-heap", lists: [[1, 2, 3], [2, 1, 3]] }, "is a heap")];
  assert.deepEqual([...new Set(list.map(x => x.kind))].sort(), Object.keys(kernels).sort(), "every family is drawn here");
  for (const x of list) for (const f of V.model(x, pen).frames) {
    assert.ok(f.caption.length > 5);
    const svg = f.canvas.svg;
    assert.ok(!svg.includes("<b>") && !/NaN|undefined/.test(svg), svg);
    assert.deepEqual(misfits(svg), [], x.kind + " " + x.ask);
    for (const [, name] of svg.matchAll(/var\((--nh-[\w-]+)\)/g)) assert.ok(known.has(name), name + " is not in the theme");
  }
});
test("long labels stay in the drawing and in their boxes", () => {
  const many = Object.fromEntries("abcdefg".split("").map((k, i) => [k, [0.052, 0.071, 0.083, 0.134, 0.187, 0.212, 0.261][i]]));
  const long = "stock = {'apples': 10, 'pears': 20, 'plums': 30, 'figs': 40}\nprint(len(stock))";
  const list = [item("code-run", { code: long }, "output"), item("merging", { weights: many, messages: 100 }, "message bits")];
  for (const x of list) for (const f of V.model(x, pen).frames) assert.deepEqual(misfits(f.canvas.svg), [], x.kind);
  assert.deepEqual(misfits('<text x="10" y="9" fill="a" font-size="13" text-anchor="start">' + "w".repeat(45) + "</text>").length, 1);
});
test("a picture made for another simulator, version or length is not drawn", () => {
  const x = item("probing", S.probe, "table");
  assert.ok(V.model(x, pen));
  for (const wrong of [{ v: 99 }, { kind: "nothing" }, { n: x.n + 1 }]) assert.equal(V.model({ ...x, ...wrong }, pen), null);
  assert.equal(V.model(undefined, pen), null);
});
test("open: one file for a topic, fetched when a solution asks, and only a picture whose fingerprint the question names", async () => {
  const asked = [], q = { id: "a", exam: "et", topic: "t1", viz: "x", sol: { steps: ["one"] } };
  const app = { data: { siteBase: "../", topicMeta: id => ({ id }), packUrl: (m, exam, f) => "../js/data/pyqs/" + exam + "/" + f }, loadData: async f => { asked.push(f); V.add("et", "t1", { a: item("probing", S.probe, "table"), b: item("probing", S.probe, "table") }); return true; }, files: async () => {} };
  assert.equal((await V.open(app, q, pen)).block.t, "player");
  assert.equal(await V.open(app, { ...q, viz: "old" }, pen), null, "an older or newer copy");
  assert.equal(await V.open(app, { ...q, sol: { steps: ["one", "two"] } }, pen), null, "a step more than it was checked with");
  assert.equal(await V.open(app, { ...q, id: "zz" }, pen), null);
  assert.deepEqual(asked, ["js/data/pyqs/et/viz/t1.js"]);
});
test("one position: each state belongs to the first step that reaches it, and a shared end to the last of them", () => {
  const at = [0, 2, 2, 5];
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(i => V.stepAt(at, i)), [0, 1, 2, 3, 3, 3]);
});
test("a new family is a new file: nothing in the core names one", () => {
  for (const f of ["viz/viz.js", "surfaces/_qcard.js", "surfaces/_ui.js", "surfaces/_blocks.js", "boot.js", "../../tools/bundle.mjs", "../../tools/banks/lib/viz.js", "../../tools/banks/lib/emit.js"]) {
    const s = fs.readFileSync(path.join(ENGINE, f), "utf8");
    for (const kind of Object.keys(kernels)) assert.ok(!new RegExp('["\'`/]' + kind + '(\\.js)?["\'`]').test(s), f + " names " + kind);
  }
  for (const kind of Object.keys(kernels)) assert.ok(fs.existsSync(path.join(ENGINE, "../../tools/banks/viz", kind + ".js")), kind + " has a reader for the build");
  V.kernel("made-up", { version: 1, run: () => ({ title: "T", height: 100, states: [{ say: "Only this.", tel: [] }], draw: () => "", answer: 1 }) });
  assert.equal(V.model({ kind: "made-up", v: 1, n: 1, input: {}, ask: "a" }, pen).frames.length, 1);
});

const card = (sol, o, extra) => Q.html({ uid: "x:t1:q1", id: "q1", topic: "t1", type: "MCQ", stem: "The size is 8 today", options: ["a", "b"], key: 0, ...extra, sol: { steps: ["one", "two"], ...sol } }, Object.assign(Q.newState(), { result: { verdict: "correct" }, response: [0], shown: true }), { mode: "pyq", seed: 1, ...o });
const lent = { blocks: [{ t: "player", frames: [{}, {}] }], title: "Lesson", href: "#x" }, uses = { stepUses: [["size is 8"], []] };
test("the card: its own picture first, then the matched one, then the question beside its working", () => {
  assert.match(card(uses, { own: () => true, exact: () => ({ kind: "k" }), lent, beside: true }), /nh-solx-own[\s\S]*data-visual="viz"/);
  assert.match(card(uses, { own: () => false, exact: () => ({ kind: "k" }), lent, beside: true }), /data-visual="exact"/);
  const h = card(uses, { lent, beside: true });
  assert.match(h, /nh-solx-ask[\s\S]*nh-beside[\s\S]*data-use="0">size is 8<[\s\S]*See a smaller example/);
  assert.ok(!h.includes('data-visual="lent"') && h.includes("the same idea on a different example"), "the lesson's example waits for its button, and says what it is");
  assert.ok(!h.includes('data-view="visual"'), "a question is not called a visual");
  assert.ok(!card({ ...uses, visual: { t: "player", frames: [] } }, { own: () => true, lent, beside: true }).includes("nh-solx-own"), "a hand-made picture stays");
});
test("no words to light: the working has the full width, with the smaller example if a lesson has one", () => {
  const h = card({}, { lent, beside: true });
  assert.ok(!h.includes("nh-solx") && h.includes('data-act="smaller"'));
  assert.ok(!card({}, { beside: true }).includes('data-act="smaller"'));
});
test("one switch turns the question-beside view on: some topics, or true for every subject", () => {
  const was = Q.rollout.beside;
  assert.equal(was, true, "it ships on, for every subject");
  try {
    Q.rollout.beside = ["t2"]; assert.ok(card(uses, { lent }).includes("nh-solx-lent"));
    Q.rollout.beside = ["t1"]; assert.ok(card(uses, { lent }).includes("nh-solx-ask"));
    Q.rollout.beside = true; assert.ok(card(uses, { lent }, { topic: "any" }).includes("nh-solx-ask"));
  } finally { Q.rollout.beside = was; }
});
