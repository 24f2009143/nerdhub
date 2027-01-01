"use strict";
/* shared/nudge.js without a browser: which card is due, how long it then stays away, and where it may never speak. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../shared/nudge.js"), "utf8"), box);
const { due, held, settled, place, CARDS, LINKS, WATCH } = box.window.nhNudge;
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

test("the Backer Club speaks last, and no two cards come within two days", () => {
  const heard = (c, w) => ({ community: { at: c, n: 1 }, ...(w && { watch: { at: w, n: 1 } }) });
  assert.equal(card(DEEP, heard(NOW - 2*HOUR)), null, "not in the same sitting");
  assert.equal(card(DEEP, heard(NOW - DAY)), null, "nor the day after");
  assert.equal(card(DEEP, heard(NOW - 2*DAY)), "watch:lessons");
  assert.equal(card({ lessons: 1, pyqs: 11, minutes: 9 }, heard(NOW - 2*DAY)), null);
  assert.equal(card(DEEP, heard(NOW - 4*DAY, NOW - DAY)), null);
  assert.equal(card(DEEP, heard(NOW - 4*DAY, NOW - 2*DAY)), "backer:lessons");
  assert.equal(card({ lessons: 2, pyqs: 24, minutes: 29 }, heard(NOW - 4*DAY, NOW - 2*DAY)), null);
  assert.equal(card(DEEP, { community: { done: 1 } }), "watch:lessons", "someone who already joined is not asked to");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 } }), "backer:lessons");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 }, backer: { done: 1 } }), null);
});

/* a student who studies all day, every day, and closes each card */
const diary = (days, kept = []) => {
  const stored = {}, seen = [];
  for (let hour = 0; hour < days*24; hour++) {
    const now = NOW + hour*HOUR, next = due(DEEP, settled(name => stored[name] || {}, name => kept.includes(name)), now);
    if (next) { stored[next.name] = { at: now, n: (stored[next.name]?.n || 0) + 1 }; seen.push([next.name, hour/24]); }
  }
  return seen;
};

test("the three cards take turns and then stop for good", () => {
  const seen = diary(400), gaps = seen.slice(1).map(([, day], i) => day - seen[i][1]);
  assert.deepEqual(seen.slice(0, 5).map(([name]) => name), ["community", "watch", "backer", "community", "watch"]);
  assert.ok(Math.min(...gaps) >= 44/24, "never two within two days");
  assert.ok(seen.filter(([, day]) => day < 30).length <= 5, "five cards in the heaviest month");
  for (const name of CARDS) assert.equal(seen.filter(([n]) => n === name).length, 3, name);
});

test("a backer skips the Backer Club and nothing else", () => {
  const seen = diary(400, ["backer"]).map(([name]) => name);
  assert.deepEqual([...new Set(seen)], ["community", "watch"]);
  assert.equal(seen.length, 6, "both cards keep all their turns");
  assert.ok(!diary(400, ["community"]).some(([name]) => name === "community"), "joining settles the community card");
  const paid = settled(name => ({ community: { at: 5, n: 1 }, backer: { at: 9, n: 1 } })[name] || {}, name => name === "backer");
  assert.equal(held(paid), "community", "and the cat on the edge lets go of it");
});

test("each card keeps its own silence, twice as long every time, and gives up after three", () => {
  const others = { community: { done: 1 }, watch: { done: 1 }, backer: { done: 1 } };
  for (const [name, rest] of [["community", 10], ["watch", 14], ["backer", 30]]) {
    const seen = (n, days) => ({ ...others, [name]: { n, at: NOW - days*DAY } });
    assert.equal(card(DEEP, seen(1, rest - 1)), null);
    assert.equal(card(DEEP, seen(1, rest)), name + ":lessons");
    assert.equal(card(DEEP, seen(2, 2*rest - 1)), null);
    assert.equal(card(DEEP, seen(2, 2*rest)), name + ":lessons");
    assert.equal(card(DEEP, seen(3, 4000)), null);
  }
});

test("the cat on the edge holds the last card shown, until its door is taken", () => {
  assert.equal(held({}), "");
  assert.equal(held({ community: {}, watch: {}, backer: {} }), "");
  assert.equal(held({ community: { at: 5, n: 1 } }), "community");
  assert.equal(held({ community: { at: 5, n: 3 }, watch: { at: 7, n: 1 }, backer: { at: 9, n: 1 } }), "backer");
  assert.equal(held({ community: { at: 5, n: 1 }, watch: { at: 7, n: 1 }, backer: { at: 9, n: 1, done: 1 } }), "watch");
  assert.equal(held({ community: { at: 5, n: 1, done: 1 }, backer: { done: 1 } }), "");
});

test("every door opens the address the studio publishes, and the watch card has its lines", () => {
  const studio = fs.readFileSync(path.join(__dirname, "../../shared/studio.js"), "utf8");
  const { social } = JSON.parse(/const config = (\{[\s\S]*?\n  \});/.exec(studio)[1]);
  assert.deepEqual(Object.entries(LINKS).sort(), Object.entries(social).sort());
  for (const pool of ["lessons", "pyqs", "minutes", "yes", "no"]) assert.ok(WATCH[pool].length >= 4, pool);
});

test("timed papers are out of bounds, and a question has to be answered first", () => {
  for (const h of ["#mock", "#mock/run", "#sprint", "#panic", "#paper", "#paper/graphs", "#topic/graphs/test", "#mock-1"]) assert.equal(place(h), "timed", h);
  for (const h of ["#practice", "#practice?x=1", "#mistakes", "#pyq/a", "#pyqs", "#today", "#topic/graphs/lesson/2", "#topic/graphs/pyqs", "#cards-3"]) assert.equal(place(h), "question", h);
  for (const h of ["", "#", "#home", "#topic/graphs", "#t-rank", "#topic-graphs", "#cheat", "#analysis"]) assert.equal(place(h), "open", h);
});
