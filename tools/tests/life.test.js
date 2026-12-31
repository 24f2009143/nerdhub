"use strict";
/* shared/life.js without a browser: the clock rules, the floor, the receipt's reactions and the exam-day silence. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const box = { window: {}, console };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../shared/life.js"), "utf8"), box);
const life = box.window.nhLife;
const ist = at => Date.parse(at + "+05:30");
const DAY = "2027-01-02T14:00:00", NIGHT = "2027-01-02T02:14:00", EXAM = "2027-01-10T02:14:00";

test("the count stays quiet below five, turns late at midnight in India and back at 4:30", () => {
  for (const n of [null, 0, 4, NaN]) assert.equal(life.presence(n, ist(DAY)), "");
  assert.equal(life.presence(5, ist(DAY)), "5 studying right now");
  assert.equal(life.presence(9, ist("2027-01-02T00:00:00")), "9 awake instead of sleeping");
  assert.equal(life.presence(9, ist("2027-01-02T04:29:00")), "9 awake instead of sleeping");
  assert.equal(life.presence(9, ist("2027-01-02T04:30:00")), "9 studying right now");
  assert.equal(life.presence(9, ist("2027-01-01T23:59:00")), "9 studying right now");
});

test("a receipt reacts to how the session went, in this order", () => {
  const stamp = (facts, at = DAY) => life.verdict({ recovered: 0, ...facts, now: ist(at) })?.stamp ?? null;
  assert.equal(stamp({ count: 2, right: 2 }), "WARM-UP");
  assert.equal(stamp({ count: 10, right: 10 }), "SUSPICIOUS");
  assert.equal(stamp({ count: 7, right: 7 }), null, "a short perfect run is just a run");
  assert.equal(stamp({ count: 6, right: 4, recovered: 2 }), "REVIVED");
  assert.equal(stamp({ count: 8, right: 2 }), "FIELD DATA");
  assert.equal(stamp({ count: 30, right: 20 }), "LONG HAUL");
  assert.equal(stamp({ count: 12, right: 8 }), null);
  assert.equal(stamp({ count: 12, right: NaN }), null, "no grades supplied, no judgement");
  assert.equal(stamp({ count: 12, right: 12 }, NIGHT), "NOCTURNAL");
  assert.equal(stamp({ count: 12, right: 12 }, "2027-01-02T00:30:00"), "SUSPICIOUS", "nocturnal starts at 1");
  assert.equal(stamp({ count: 12, right: 12 }, "2027-01-02T05:00:00"), "SUSPICIOUS", "and ends at 5");
  assert.match(life.verdict({ count: 2, right: 0, recovered: 0, now: ist(NIGHT) }).lines.join(" "), /2 questions at 02:14/);
});

test("exam day has no jokes", () => {
  const now = ist(EXAM);
  assert.equal(life.calm(now), true);
  assert.equal(life.calm(ist("2027-01-09T23:59:00")), false);
  assert.equal(life.calm(ist("2027-01-11T00:00:00")), false);
  for (const facts of [{ count: 1, right: 1 }, { count: 40, right: 40 }, { count: 9, right: 0 }]) {
    assert.equal(life.verdict({ recovered: 0, ...facts, now }).stamp, "GO WELL");
  }
  assert.equal(life.presence(20, now), "20 here with you today");
  assert.equal(life.noMatch("dijkstra", now), "No matches. Try fewer words.");
  assert.equal(life.witness(30, now), "Witnessed by 30 others, rooting for you.");
});

test("search roasts are stable for one query, and the eggs are exact words only", () => {
  const now = ist(DAY);
  assert.equal(life.noMatch("zzqx", now), life.noMatch("zzqx", now));
  assert.ok(life.noMatch("zzqx"), "the search dialog passes no time");
  assert.match(life.noMatch("zzqx", now), /zzqx/);
  for (const [q, key] of [["cat", "cat"], [" Cat ", "cat"], ["ram", "ram"], ["mac", "ram"], ["cooked", "cooked"], ["give up", "cooked"], ["sleep", "sleep"]]) {
    assert.equal(life.eggFor(q), key);
  }
  for (const q of ["categorical", "ram model", "catalan", ""]) assert.equal(life.eggFor(q), "");
});

test("a short absence is not remarked on, and the witness line needs the floor", () => {
  assert.equal(life.comeback(3), "");
  assert.match(life.comeback(5), /5 days/);
  assert.match(life.comeback(40), /40 days/);
  assert.equal(life.witness(3, ist(DAY)), "");
  assert.equal(life.witness(4, ist(NIGHT)), "Witnessed by 4 others, also awake.");
});

test("the margin, the eggs and the connection never carry question text or identifiers", () => {
  const source = fs.readFileSync(path.join(__dirname, "../../shared/life.js"), "utf8");
  assert.doesNotMatch(source, /\.nh-q\b|innerText|nhTrack|sendBeacon/);
});
