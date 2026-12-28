"use strict";
/* tools/lib/teaching.js: each fault is found when it is planted, and a sound course is left alone. */
const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../lib/teaching.js");

const quiz = (id, stem) => ({ id, stem, options: ["1", "2"], again: { id: id + "b", stem: "Again: " + stem, options: ["1", "2"] } });
const lesson = (n, over) => ({ id: "s" + n, core: [{ t: "p", text: "Idea " + n }], quiz: [quiz("q" + n, "What is " + n + "?")], goal: "g" + n, flow: [{ title: "a", core: [0], check: "q" + n }, { title: "b", pyq: "p" + n }, { title: "c", goal: true }], ...over });
const course = (sections, concepts = {}) => ({ topics: { t: { sections } }, toc: { t: { sections: sections.map(s => ({ id: s.id, concepts: s.concepts || [] })), concepts } } });
const find = sections => T.review(course(sections));
const shapes = [["p"], ["p", "ex"], ["table"], ["code", "p"]].map(ts => ts.map((t, i) => ({ t, text: t + i })));
const varied = Array.from({ length: 12 }, (_, i) => lesson(i, { core: shapes[i % 4].map(b => ({ ...b, text: b.text + " " + i })) }));

test("a sound course owes nothing", () => {
  const r = find(varied);
  for (const k of ["repeats", ...T.KINDS]) assert.deepEqual(r[k], [], k);
});

test("a past question or a check asked in two lessons is a repeat; spacing and option order do not hide it", () => {
  assert.equal(find([lesson(1), lesson(2, { goal: "e:p1" })]).repeats.length, 1);
  assert.equal(find([lesson(1), lesson(2, { quiz: [{ id: "q2", stem: "what is  1?", options: ["2", "1"] }] })]).repeats.length, 1);
  assert.equal(find([lesson(1, { goal: "p1" })]).repeats.length, 1, "twice in one lesson");
  assert.equal(find([lesson(1, { quiz: [quiz("q1", "What is -1?")] }), lesson(2, { quiz: [quiz("q2", "What is 1?")] })]).repeats.length, 0, "a sign is a different question");
});

test("a course cut from one template, and a paragraph used twice", () => {
  assert.equal(find(Array.from({ length: 12 }, (_, i) => lesson(i))).clones.length, 12);
  const long = "The same long explanation stands here word for word, although the lesson is about something else entirely.";
  assert.equal(find([lesson(1, { core: [{ t: "p", text: long }] }), lesson(2, { core: [{ t: "p", text: long }] })]).clones.length, 1);
});

test("patterns nobody teaches, lessons short of past questions, and walls of text", () => {
  const c = course([lesson(1, { concepts: ["a"] })], { a: { marks: { et: 3 } }, b: { marks: { et: 2 } }, never: { marks: { et: 0 } } });
  assert.deepEqual(T.uncovered(c), ["t/b"]);
  assert.deepEqual(find([lesson(1, { goal: null })]).short, ["t/s1"]);
  assert.deepEqual(find([lesson(1, { quiz: [{ ...quiz("q1", "What?"), again: undefined }] })]).untwinned, ["t/s1"]);
  const words = n => "word ".repeat(n);
  assert.equal(find([lesson(1, { core: [{ t: "p", text: words(T.WORDS + 1) }] })]).prose.length, 1);
  assert.equal(find([lesson(1, { core: [{ t: "p", text: words(T.WORDS) }] })]).prose.length, 0);
});

test("debt may only go down, and a repeat is never debt", () => {
  const found = { repeats: [], clones: ["a", "b"], uncovered: [], short: [], prose: [], untwinned: [] };
  assert.equal(T.compare("x", found, { x: { clones: 1 } }).bad.length, 1);
  assert.deepEqual(T.compare("x", found, { x: { clones: 2 } }), { bad: [], better: [] });
  assert.deepEqual(T.compare("x", found, { x: { clones: 3 } }).better, ["x clones 3 -> 2"]);
  assert.equal(T.compare("x", { ...found, clones: [], repeats: ["r"] }, {}).bad.length, 1);
});

test("the archive: labels against dates, files against exams, and a day no other course sat", () => {
  assert.equal(T.labelDate("13 Sep 2026 AN"), "2026-09-13");
  assert.equal(T.labelDate("2023 Apr FN"), "2023-04");
  assert.equal(T.labelDate("Mock 2"), null);
  const p = (c, over) => ({ course: c, exam: "et", paper: "1 Sep 2024 AN", date: "2024-09-01", source: "2024-09-01__" + c + "-et__AN.pdf", ...over });
  const four = ["a", "b", "c", "d"].map(c => p(c)), why = over => T.archive(four.concat(p("a", over))).map(x => x.why);
  assert.deepEqual(T.archive(four), []);
  assert.match(why({ paper: "2 Sep 2024 AN" })[0], /its label says/);
  assert.match(why({ paper: "5 Sep 2024", date: "2024-09-05", source: undefined })[0], /no other course/);
  assert.match(why({ source: "2024-09-01__a-q2__AN.pdf" })[0], /belongs to a-q2/);
  assert.match(why({ source: "2024-09-14__a-et__AN.pdf" })[0], /file is dated/);
  assert.deepEqual(why({ source: "2024-09-01__combined-et__AN.pdf" }), []);
  assert.deepEqual(why({ paper: "2024 Sep", date: "2024-09", source: undefined }), []);
});
