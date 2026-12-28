"use strict";
/* One course, several exam pages (core/spine.js): what a page takes from the others, whose it is, and the cold check of a lesson met before. */
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../core/spine.js"), S = require("../core/select.js"), A = require("../core/adapt.js"), M = require("../core/merge.js");
const { createStore, memoryStorage } = require("../core/store.js");

const DAY = 864e5, NOW = Date.UTC(2026, 11, 28);
const LINKS = [
  { from: ["pca:s1", "pca:s2"], to: ["et-pca:spread"], learnt: ["pca:centre", "pca:eigen"], teaches: ["et-pca:axes"] },
  { from: ["pca:s3"], to: ["et-pca:error"], learnt: [], teaches: [] }
];
const VIEW = { exam: "q2", keys: ["nerdhub:c-q2:v1"], owner: "nerdhub:c-q2:sync-uid", links: LINKS }, SPINE = { views: [VIEW] }, MINE = "nerdhub:c-et:sync-uid";
const page = disk => createStore({ slug: "c-et", dataVersion: 1, storage: disk, now: () => NOW });
const disk = (theirs, more) => memoryStorage(Object.assign({ "nerdhub:c-q2:v1": JSON.stringify(theirs) }, more));
const rec = (p, n, t) => ({ p, h: 4, t, n, streak: 1, miss: 0 });

test("a lesson counts as read once every lesson it stands for was read, at the time of the last one", () => {
  const some = P.project({}, { read: { "pca:s1": 5 }, savedAt: 9 }, VIEW), all = P.project({}, { read: { "pca:s1": 5, "pca:s2": 7, "pca:s3": 1 }, savedAt: 9 }, VIEW);
  assert.equal(some, null);
  assert.deepEqual(all.read, { "et-pca:spread": 7, "et-pca:error": 9 }, "an older page saves 1 for read: its last save stands in");
});

test("a concept starts from what was learnt on the other page, and never over what was shown here", () => {
  const theirs = { read: {}, bkt: { "pca:centre": rec(0.9, 3, NOW - DAY), "pca:eigen": rec(0.5, 1, NOW - 2 * DAY) } };
  const got = P.project({}, theirs, VIEW).bkt["et-pca:axes"];
  assert.ok(Math.abs(got.p - 0.8) < 1e-9, "weighed by how much was answered");
  assert.equal(got.t, NOW - DAY); assert.equal(got.n, 4); assert.equal(got.via, "q2");
  assert.equal(P.project({ bkt: { "et-pca:axes": rec(0.2, 1, 5) } }, theirs, VIEW), null, "own evidence stands, however old");
  assert.equal(P.project({ bkt: { "et-pca:axes": got } }, theirs, VIEW), null, "taking it twice changes nothing");
  theirs.bkt["pca:centre"].t = NOW;
  assert.equal(P.project({ bkt: { "et-pca:axes": got } }, theirs, VIEW).bkt["et-pca:axes"].t, NOW, "later work there refreshes it");
  const after = A.update(got, true, "Sure", NOW);
  assert.equal(after.via, undefined, "the first answer here makes it this page's own");
});

test("past answers stay with their exam, and the other page's store is never written", () => {
  const theirs = { ans: { "q2:1": { n: 1, ok: true, t: 1 } }, read: { "pca:s3": 5 }, savedAt: 9 }, d = disk(theirs), store = page(d);
  assert.equal(P.pull(store, SPINE, d, MINE), true);
  assert.deepEqual(store.get().ans, {});
  assert.equal(d.getItem("nerdhub:c-q2:v1"), JSON.stringify(theirs));
  assert.equal(P.pull(store, SPINE, d, MINE), false, "a second visit finds nothing new");
});

test("what was taken merges and syncs like any other progress", () => {
  const d = disk({ read: { "pca:s3": 5 }, bkt: { "pca:centre": rec(0.9, 3, 50) } }), store = page(d);
  P.pull(store, SPINE, d, MINE);
  const cloud = { read: { "et-pca:axes": 1 }, bkt: { "et-pca:axes": rec(0.3, 2, 90) } }, both = M.merge(JSON.parse(JSON.stringify(store.get())), cloud);
  assert.equal(both.read["et-pca:error"], 5);
  assert.equal(both.bkt["et-pca:axes"].p, 0.3, "newer evidence from another device wins over what was carried across");
});

test("another account's progress on a shared computer is never taken, and a blank page keeps the name of whose it took", () => {
  const theirs = { read: { "pca:s3": 5 } };
  const other = disk(theirs, { [VIEW.owner]: "ann", [MINE]: "bob" }), a = page(other);
  assert.equal(P.pull(a, SPINE, other, MINE), false);
  assert.deepEqual(a.get().read, {});
  const blank = disk(theirs, { [VIEW.owner]: "ann" });
  P.pull(page(blank), SPINE, blank, MINE);
  assert.equal(blank.getItem(MINE), "ann");
});

test("after erasing, only what is learnt later comes back", () => {
  const d = disk({ read: { "pca:s3": NOW - DAY } }), store = page(d);
  P.pull(store, SPINE, d, MINE);
  P.reset(store, NOW);
  assert.equal(P.pull(store, SPINE, d, MINE), false);
  d.setItem("nerdhub:c-q2:v1", JSON.stringify({ read: { "pca:s3": NOW + 1 } }));
  assert.equal(P.pull(store, SPINE, d, MINE), true);
});

test("damaged, missing and older-shaped stores", () => {
  const bad = memoryStorage({ "nerdhub:c-q2:v1": "{oops" });
  assert.equal(P.pull(page(bad), SPINE, bad, MINE), false);
  assert.equal(P.pull(page(memoryStorage()), SPINE, memoryStorage(), MINE), false);
  assert.deepEqual(P.project({}, { topics: { pca: { read: { s3: true, s1: false } } } }, VIEW).read, { "et-pca:error": 1 });
});

test("the cold check: one miss is mended, two open the lesson, three right pass", () => {
  assert.equal(P.recallState([], 3), "ask");
  assert.equal(P.recallState([true, true], 3), "ask");
  assert.equal(P.recallState([true, true, true], 3), "pass");
  assert.equal(P.recallState([false], 3), "rescue");
  assert.equal(P.recallState([false, true], 3), "ask");
  assert.equal(P.recallState([false, true, true], 3), "pass");
  assert.equal(P.recallState([false, false], 3), "learn");
  assert.equal(P.recallState([true, true, false], 3), "pass", "a miss on the last one is the only miss");
  assert.equal(P.recallState([false], 1), "learn");
});

test("a passed check comes back 1, 2, 4, 8 and 16 days later; a failed one tomorrow", () => {
  const store = page(memoryStorage()), toc = { t: { sections: [{ id: "a", title: "A", recall: true }, { id: "b", title: "B" }] } };
  store.update(s => { s.read["t:a"] = NOW - 2 * DAY; s.read["t:b"] = 1; });
  assert.deepEqual(P.recallDue(store.get(), toc, NOW).map(x => x.section), ["a"], "read before, never checked");
  let t = NOW;
  for (const days of [1, 2, 4, 8, 16]) {
    P.recallSave(store, "t", "a", true, t);
    assert.equal(P.recallDue(store.get(), toc, t + days * DAY - 1).length, 0, days + " days: not yet");
    t += days * DAY;
    assert.equal(P.recallDue(store.get(), toc, t).length, 1, days + " days: due");
  }
  P.recallSave(store, "t", "a", false, t);
  assert.ok(S.isDue(store.get().flash[P.recallKey("t", "a")], t + DAY));
});
