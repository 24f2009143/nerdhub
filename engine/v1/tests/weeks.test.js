"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../core/select.js"), WK = require("../surfaces/_weeks.js");

test("a week tag joins runs of weeks and never prints an unconfirmed one", () => {
  assert.equal(S.weekLabel([1, 2]), "W1–W2");
  assert.equal(S.weekLabel([1, 2, 3, 8]), "W1–W3, W8");
  assert.equal(S.weekTag({ weeks: [9] }).long, "W9");
  assert.equal(S.weekTag({ weeks: [9], weeksUnconfirmed: true }).long, "Week unconfirmed");
  assert.equal(S.weekTag({ weeks: [] }), null);
});

test("search reads the ways of writing a week and nothing else", () => {
  for (const q of ["w9", "W9", "week 9", "wk9"]) assert.deepEqual(S.weekQuery(q), { weeks: [9], rest: "" }, q);
  for (const q of ["w1-w4", "W1–W4", "weeks 1 to 4", "w1-4"]) assert.deepEqual(S.weekQuery(q).weeks, [1, 2, 3, 4], q);
  assert.deepEqual(S.weekQuery("trees w9"), { weeks: [9], rest: "trees" });
  for (const q of ["w13", "w0", "w4-w1", "window", "row 3"]) assert.equal(S.weekQuery(q), null, q);
});

test("a week search lists only what carries the week, whole matches first", () => {
  const entries = [
    { kind: "topic", title: "Sorting", text: "", weeks: [2, 3] },
    { kind: "topic", title: "Trees", text: "", weeks: [3] },
    { kind: "topic", title: "Guess", text: "w3" },
    { kind: "pyq", title: "w3 question", text: "" }
  ];
  assert.deepEqual(S.search(entries, "w3").map(e => e.title), ["Trees", "Sorting"]);
  assert.deepEqual(S.search(entries, "sorting week 2").map(e => e.title), ["Sorting"]);
  assert.deepEqual(S.search(entries, "w9"), []);
});

test("marks by week share a topic over its weeks, add up, and keep unconfirmed topics apart", () => {
  const topics = [{ id: "a", weeks: [1, 2] }, { id: "b", weeks: [2] }, { id: "c", weeks: [3], weeksUnconfirmed: true }];
  const W = WK.weights(topics, [{ id: "a", marks: 10, pyqs: 4 }, { id: "b", marks: 3, pyqs: 1 }, { id: "c", marks: 7, pyqs: 2 }]);
  assert.deepEqual(W.weeks.map(x => [x.week, x.marks, x.pyqs]), [[1, 5, 2], [2, 8, 3]]);
  assert.deepEqual([W.unconfirmed.marks, W.unconfirmed.ids, W.total], [7, ["c"], 20]);
  assert.equal(WK.weights([{ id: "a" }], []), null);
});
