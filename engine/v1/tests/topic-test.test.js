"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { testQuestions } = require("../surfaces/topic");

test("topic tests require a complete study-only binding even after reveal", () => {
  const q = { id: "a", uid: "et:a", exam: "et", topic: "one", paper: "old", type: "SA", key: ["1"], stem: "One?" };
  const app = { reservedPapers: () => ["new AM", "new PM"], searchable: () => [q], discover: () => [q] };
  const resolve = (...refs) => testQuestions(app, "one", { test: refs }, "et");
  assert.deepEqual(resolve("et:a"), [q]);
  for (const ref of ["a", "q1:a", "q2:a", "et:b", q]) assert.deepEqual(resolve("et:a", ref), []);
  for (const patch of [{ exam: "q1" }, { uid: "q2:a" }, { topic: "two" }, { paper: "new AM" }, { paper: "new PM" }]) {
    app.searchable = () => [{ ...q, ...patch }];
    assert.deepEqual(resolve("et:a"), []);
  }
  delete app.searchable;
  assert.deepEqual(resolve("et:a"), []);
});
