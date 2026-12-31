"use strict";
/* shared/nudge.js without a browser: which card is due, how long it then stays away, and where it may never speak. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../shared/nudge.js"), "utf8"), box);
const { due, held, place } = box.window.nhNudge;
const HOUR = 3600000, DAY = 24*HOUR, NOW = Date.parse("2027-01-02T10:00:00Z");
const card = (work, state = {}, now = NOW) => { const d = due(work, state, now); return d && d.name + ":" + d.why; };
const DEEP = { lessons: 9, pyqs: 90, minutes: 300 };

test("nothing is asked before something is earned, and community speaks first", () => {
  assert.equal(card({}), null);
  assert.equal(card({ lessons: 0, pyqs: 4, minutes: 1.9 }), null);
  assert.equal(card({ lessons: 1 }), "community:lessons");
  assert.equal(card({ pyqs: 5 }), "community:pyqs");
  assert.equal(card({ minutes: 2 }), "community:minutes", "two minutes of study, no more");
  assert.equal(card(DEEP), "community:lessons", "never the money first");
});

test("the Backer Club waits for deeper use and another day, and never rides along", () => {
  const heard = at => ({ community: { at, n: 1 } });
  assert.equal(card(DEEP, heard(NOW - 2*HOUR)), null, "not in the same sitting");
  assert.equal(card(DEEP, heard(NOW - DAY)), "backer:lessons");
  assert.equal(card({ lessons: 2, pyqs: 24, minutes: 29 }, heard(NOW - DAY)), null);
  assert.equal(card(DEEP, { community: { done: 1 } }), "backer:lessons", "someone who already joined is not asked to");
  assert.equal(card(DEEP, { community: { done: 1 }, backer: { done: 1 } }), null);
});

test("each card keeps its own silence, twice as long every time, and gives up after three", () => {
  const backed = { backer: { done: 1 } }, seen = (n, days) => ({ ...backed, community: { n, at: NOW - days*DAY } });
  assert.equal(card(DEEP, seen(1, 9)), null);
  assert.equal(card(DEEP, seen(1, 10)), "community:lessons");
  assert.equal(card(DEEP, seen(2, 19)), null);
  assert.equal(card(DEEP, seen(2, 20)), "community:lessons");
  assert.equal(card(DEEP, seen(3, 4000)), null);
  const club = (n, days) => ({ community: { done: 1 }, backer: { n, at: NOW - days*DAY } });
  assert.equal(card(DEEP, club(1, 29)), null);
  assert.equal(card(DEEP, club(1, 30)), "backer:lessons");
  assert.equal(card(DEEP, club(3, 4000)), null);
});

test("the cat on the edge holds the last card shown, until its door is taken", () => {
  assert.equal(held({}), "");
  assert.equal(held({ community: {}, backer: {} }), "");
  assert.equal(held({ community: { at: 5, n: 1 } }), "community");
  assert.equal(held({ community: { at: 5, n: 3 }, backer: { at: 9, n: 1 } }), "backer");
  assert.equal(held({ community: { at: 5, n: 1 }, backer: { at: 9, n: 1, done: 1 } }), "community");
  assert.equal(held({ community: { at: 5, n: 1, done: 1 }, backer: { done: 1 } }), "");
});

test("timed papers are out of bounds, and a question has to be answered first", () => {
  for (const h of ["#mock", "#mock/run", "#sprint", "#panic", "#paper", "#paper/graphs", "#topic/graphs/test", "#mock-1"]) assert.equal(place(h), "timed", h);
  for (const h of ["#practice", "#practice?x=1", "#mistakes", "#pyq/a", "#pyqs", "#today", "#topic/graphs/lesson/2", "#topic/graphs/pyqs", "#cards-3"]) assert.equal(place(h), "question", h);
  for (const h of ["", "#", "#home", "#topic/graphs", "#t-rank", "#topic-graphs", "#cheat", "#analysis"]) assert.equal(place(h), "open", h);
});
