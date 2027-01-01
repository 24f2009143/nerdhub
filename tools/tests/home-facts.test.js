"use strict";
/* The front page's built numbers: from made-up data, since the real files are private. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { homeFacts, matches, shares } = require("../lib/home-facts");

const tree = files => ({ exists: f => f in files, read: f => files[f] });
const exams = [{ id: "a-et", exam: "et", dir: "a/et" }, { id: "b-q1", exam: "q1", dir: "b/q1" }];
const paper = items => "APP.backtest = " + JSON.stringify({ items }) + ";";
const home = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");

test("percentages are whole and add to 100", () => {
  assert.deepEqual(shares([1, 1, 1]), [34, 33, 33]);
  assert.equal(shares([556, 1266.5, 141, 511.5]).reduce((a, b) => a + b), 100);
});

test("only End Term papers are counted, and an unknown kind of match stops the build", () => {
  const files = { "a/et/js/data/backtest.js": paper([{ cat: "direct", marks: 3 }, { cat: "new", marks: 1 }]), "b/q1/js/data/backtest.js": paper([{ cat: "new", marks: 9 }]) };
  assert.deepEqual(matches(tree(files), exams), { marks: { direct: 3, twist: 0, multi: 0, new: 1 }, questions: 2, subjects: 1 });
  assert.throws(() => matches(tree({ "a/et/js/data/backtest.js": paper([{ cat: "guess", marks: 1 }]) }), exams), /unknown kind/);
});

test("the built page states the numbers; a build without the data states none", () => {
  const built = homeFacts(home, tree({ "a/et/js/data/backtest.js": paper([{ cat: "twist", marks: 3 }, { cat: "new", marks: 1 }]),
    "key-ledger/entries.json": JSON.stringify([{ id: "1", exam: "a-et", paper: "1 Feb 2026", qno: 1, kind: "key-wrong", official: "A", correct: "B", proof: "p" }]) }), exams);
  assert.match(built, /<b>75<small>%<\/small><\/b>/);
  assert.match(built, /We found <b>1<\/b> past questions/);
  assert.equal(homeFacts(home, tree({}), exams), home);
  assert.doesNotMatch(home.slice(home.indexOf("build:proof"), home.indexOf("end build:proof")), /\d%/);
});

test("the question counts written on the subject cards are the ones in catalog.json", () => {
  const exams = require("../lib/catalog").ready, label = { "Quiz 1": "q1", "Quiz 2": "q2", "End term": "et" };
  let seen = 0;
  for (const card of home.split('<li class="card ').slice(1)) {
    const subject = /data-subject="([^"]+)"/.exec(card)?.[1], facts = /class="card__facts">(.*?)<\/p>/.exec(card)?.[1];
    if (!facts || !exams.some(e => e.subject === subject)) continue;
    const says = [...facts.matchAll(/(Quiz 1|Quiz 2|End term): <b>(\d+)<\/b>/g)].map(m => [label[m[1]], +m[2]]);
    if (!says.length) says.push(["et", +/<b>(\d+)<\/b> (?:past questions|Qs)/.exec(facts)[1]]);
    for (const [exam, n] of says) { seen++; assert.equal(n, exams.find(e => e.subject === subject && e.exam === exam).questions, subject + " " + exam + " on its card"); }
  }
  assert.ok(seen >= 20, "only " + seen + " counts read");
});
