"use strict";
/* The steps a lesson gained: a past question on the way (pyq), the cold check of a lesson met before (recall), and the decision tree block. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const B = surface("_blocks"), L = surface("_lesson");
const lesson = app => surface("topic").render({ app, route: app.router.parse("#topic/t1/lesson/s1"), exam: "e1", state: app.store.get(), now: NOW }).html;
const clean = html => assert.ok(!/<img|<script|<[^>]+ on\w+=/i.test(html.replace(/="[^"]*"/g, '=""')), "raw data reached the page");

const check = (id, again) => ({ id, type: "MCQ", stem: "Pick " + EVIL, options: ["a", "b"], key: "B", hints: ["h"], sol: { steps: ["one", "two"] }, ...(again ? { again: check(again) } : {}) });
function app(flow) {
  const a = makeApp(), s = a.data.topics.t1.sections[0];
  Object.assign(s, { plain: "Plainly", remember: ["Keep"], concepts: ["c1"], goal: "1", quiz: [check("s1-a", "s1-a2")], flow });
  return a;
}
const FLOW = [{ title: "Still remember it?", recall: { ask: ["s1-a2", "s1-a"] } }, { title: "The idea", core: [0] }, { title: "Past question", pyq: "2" }, { title: "Real", remember: true, goal: true }];

test("a pyq step asks the question the packs hold, and the lesson's own data holds only its id", () => {
  const a = app(FLOW), html = lesson(a);
  assert.equal((html.match(/data-paperq="/g) || []).length, 1);
  assert.equal((html.match(/data-step="/g) || []).length, 4);
  assert.equal(JSON.stringify(a.data.topics.t1.sections[0].flow[2]), '{"title":"Past question","pyq":"2"}');
  clean(html);
});

test("without the packs, or with a question kept for the mock, the step is left out and the lesson still reads", () => {
  const html = lesson(app(FLOW.map(f => (f.pyq ? { ...f, pyq: "not-here" } : f))));
  assert.ok(!html.includes("data-paperq"));
  assert.equal((html.match(/data-step="/g) || []).length, 3);
  assert.equal(L.pyqOf("x", []), null);
});

test("a recall step opens the lesson, and the plain sentence waits for the first step of the lesson itself", () => {
  const html = lesson(app(FLOW));
  assert.match(html, /data-recall/);
  assert.match(html, /Get 2 right, cold/);
  assert.ok(html.indexOf("data-recall") < html.indexOf("nh-lead"));
  assert.deepEqual(L.recallQs({ quiz: [check("a", "b")], diagnostic: check("d") }, ["b", "d", "gone"]).map(q => q.id), ["b", "d"]);
});

const TREE = { t: "tree", title: "Which test?", root: { ask: "Is " + EVIL + " known?", opts: [{ say: "Yes", then: { do: "z-test", use: "z", why: "w" } }, { say: "No", then: { ask: "Small?", opts: [{ say: "Yes", then: { do: "t-test" } }, { say: "No", then: { do: "z anyway" } }] } }] } };

test("a decision tree walks to an answer and back, and ignores a choice that is not there", () => {
  assert.equal(B.treeWalk(TREE, []).node, TREE.root);
  assert.equal(B.treeWalk(TREE, [1, 0]).node.do, "t-test");
  assert.equal(B.treeWalk(TREE, [1, 0]).path.length, 2);
  assert.equal(B.treeWalk(TREE, [1]).node.ask, "Small?");
  assert.equal(B.treeWalk(TREE, [9, 9]).node, TREE.root);
});

test("a tree opens on its first question with real buttons; print lists every way through; nothing is raw", () => {
  const html = B.html(TREE, { registry: [] });
  assert.equal((html.match(/class="nh-tree-opt"/g) || []).length, 2);
  for (const end of ["z-test", "t-test", "z anyway"]) assert.ok(html.includes(end), end + " is missing from the printed list");
  clean(html);
  assert.ok(!/undefined/.test(B.html({ t: "tree" }, { registry: [] })));
});

test("Today offers the cold checks that are due, and nothing when none is", () => {
  const a = app(FLOW), today = () => surface("today").render({ app: a, route: a.router.parse("#today"), exam: "e1", state: a.store.get(), now: NOW }).html;
  a.data.toc.t1.sections[0].recall = true;
  assert.ok(!today().includes("Still remember these?"));
  a.store.update(s => { s.read["t1:s1"] = NOW - 5 * 864e5; });
  assert.match(today(), /Still remember these\?/);
});
