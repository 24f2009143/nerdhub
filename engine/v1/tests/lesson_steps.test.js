"use strict";
/* The steps a lesson gained: a past question on the way (pyq), the cold check of a lesson met before (recall), and the decision tree block. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const B = surface("_blocks"), L = surface("_lesson");
const lesson = (app, hash = "#topic/t1/lesson/s1") => surface("topic").render({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW }).html;
const clean = html => assert.ok(!/<img|<script|<[^>]+ on\w+=/i.test(html.replace(/="[^"]*"/g, '=""')), "raw data reached the page");

const check = (id, again) => ({ id, type: "MCQ", stem: "Pick " + EVIL, options: ["a", "b"], key: "B", hints: ["h"], sol: { steps: ["one", "two"] }, ...(again ? { again: check(again) } : {}) });
function app(flow) {
  const a = makeApp(), s = a.data.topics.t1.sections[0];
  Object.assign(s, { plain: "Plainly", terms: [["Word", "Meaning"]], remember: ["Keep"], concepts: ["c1"], goal: "1", quiz: [check("s1-a", "s1-a2")], flow });
  return a;
}
const read = a => (a.store.update(s => { s.read["t1:s1"] = NOW; }), a);
const titles = html => [...html.matchAll(/<h3 id="nh-fs-\d+" tabindex="-1">([^<]*)<\/h3>/g)].map(m => m[1]);
const FLOW = [{ title: "Still remember it?", recall: { ask: ["s1-a2", "s1-a"] } }, { title: "The idea", core: [0] }, { title: "Past question", pyq: "2" }, { title: "Real", remember: true, goal: true }];

test("a pyq step asks the question the packs hold, and the lesson's own data holds only its id", () => {
  const a = read(app(FLOW)), html = lesson(a);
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

const LONG = [FLOW[0], FLOW[1], FLOW[2], { title: "More of it", core: [0] }, FLOW[3]];

test("a first visit teaches before new words, asks nothing cold, and keeps the past question until the teaching is done", () => {
  const html = lesson(app(LONG)), step = n => html.indexOf('data-step="' + n + '"');
  assert.deepEqual(titles(html), ["In plain words", "The idea", "More of it", "Past question", "Real"]);
  assert.ok(!html.includes("data-recall"));
  for (const text of ["nh-lead", "nh-words"]) {
    assert.equal(html.split(text).length, 2, text + " stands once");
    const i = text === "nh-lead" ? 0 : 1;
    assert.ok(html.indexOf(text) > step(i) && html.indexOf(text) < step(i + 1), text);
  }
  clean(html);
});

test("left part way through a first visit, a lesson keeps that order although its last step has counted it read", () => {
  const a = read(app(LONG)), leftIn = k => (a.setPref("lessonStep", { k, i: 4, first: true }), titles(lesson(a))[0]);
  assert.equal(leftIn("t1/s1"), "In plain words");
  assert.equal(leftIn("t1/another"), "In plain words");
});

test("direct lessons always teach first and only the optional check starts cold", () => {
  const a = app(LONG);
  assert.doesNotMatch(lesson(a, "#topic/t1"), /data-recall-offer/);
  read(a);
  assert.doesNotMatch(lesson(a, "#topic/t1"), /data-recall-offer/, "local checks alone do not imply a prior quiz");
  a.manifest.spine = { views: [{ exam: "q2", links: [{ from: ["prior:unit"], to: ["t1:s1"] }] }] };
  assert.match(lesson(a, "#topic/t1"), /Still remember it.*lesson\/s1\/recall.*Test out in 2 questions/);
  a.setPref("dismissRecall:t1", true);
  assert.doesNotMatch(lesson(a, "#topic/t1"), /data-recall-offer/);
  assert.deepEqual(titles(lesson(a)), ["In plain words", "The idea", "More of it", "Past question", "Real"]);
  assert.doesNotMatch(lesson(a), /data-recall/);
  const html = lesson(a, "#topic/t1/lesson/s1/recall");
  assert.match(html, /data-jump="1">Skip to lesson/);
  assert.doesNotMatch(html, /Press Continue/);
  assert.deepEqual(titles(html), ["Still remember it?", "The idea", "Past question", "More of it", "Real"]);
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

test("the naming step owns the single table even without an introduction or a goal", () => {
  for (const revisit of [false, true]) {
    const a = app([FLOW[1], { title: "Give it a name", words: true }]);
    delete a.data.topics.t1.sections[0].plain;
    if (revisit) read(a);
    a.setPref("readAll", true);
    const html = lesson(a);
    assert.deepEqual(titles(html), ["The idea", "Give it a name"]);
    assert.ok(html.indexOf("nh-words") > html.indexOf('data-step="1"'));
    assert.equal(html.split("nh-words").length, 2);
  }
});
