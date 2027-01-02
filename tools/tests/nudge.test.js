"use strict";
/* shared/nudge.js without a browser: what a sitting is, which card or milestone is due, and where the cat may never speak. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const box = { window: {}, URL };
for (const name of ["support", "cat", "nudge"]) vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../shared/" + name + ".js"), "utf8"), box);
const { sitting, answer, streak, due, milestone, facts, settled, place, off, CARDS, EARNED, GATE } = box.window.nhNudge, { TALK, MARKS } = box.window.nhCat;
const plain = value => JSON.parse(JSON.stringify(value));
const MINUTE = 60000, HOUR = 60*MINUTE, DAY = 24*HOUR, NOW = Date.parse("2027-01-02T10:00:00Z"), START = NOW - 3*HOUR;
const work = (done = {}) => ({ ...sitting(null, START), ...done });
const card = (done, state = {}, now = NOW, peak) => { const d = due(work(done), state, now, peak); return d && d.name + ":" + d.why; };
const DEEP = { lessons: 9, pyqs: 90, minutes: 300 };

test("a sitting goes on through a short break and a late night, and ends with half an hour away or the morning", () => {
  const kept = { ...work({ pyqs: 7 }), seen: NOW };
  assert.equal(sitting(kept, NOW + 29*MINUTE).pyqs, 7);
  assert.deepEqual(plain(sitting(kept, NOW + 30*MINUTE)), { start: NOW + 30*MINUTE, seen: NOW + 30*MINUTE, lessons: 0, pyqs: 0, right: 0, run: 0, best: 0, papers: 0, minutes: 0 });
  const ist = time => Date.parse(time + "+05:30"), night = { ...work({ pyqs: 7 }), start: ist("2027-01-02T23:00"), seen: ist("2027-01-03T00:20") };
  assert.equal(sitting(night, ist("2027-01-03T00:30")).pyqs, 7, "midnight is not the end of anything");
  night.seen = ist("2027-01-03T03:55");
  assert.equal(sitting(night, ist("2027-01-03T04:01")).pyqs, 0, "four in the morning is");
  assert.equal(sitting({ lessons: 3 }, NOW).lessons, 0, "the counts kept before sittings existed are not one");
  assert.equal(sitting({ ...kept, start: NOW + DAY, seen: NOW + DAY }, NOW).pyqs, 0, "nor is one from the future");
});

test("a run grows with right answers, ends with a wrong one, and the best is kept", () => {
  let w = work();
  for (const ok of [true, true, true, false, true]) w = answer(w, ok);
  assert.deepEqual([w.pyqs, w.right, w.run, w.best], [5, 4, 1, 3]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 10, 15].filter(streak), [3, 5, 10, 15]);
});

test("nothing is asked before something is earned, and community speaks first", () => {
  assert.equal(card({}), null);
  assert.equal(card({ pyqs: 1, minutes: 0.9 }), null);
  assert.equal(card({ lessons: 1 }), "community:lessons");
  assert.equal(card({ pyqs: 2 }), "community:pyqs");
  assert.equal(card({ minutes: 1 }), "community:minutes", "one minute of study, no more");
  assert.equal(card(DEEP), "community:lessons", "never the money first");
  assert.equal(card({ pyqs: 1 }, {}, NOW, "streak"), "community:streak", "a good moment stands in for the count");
  assert.equal(card({}, { community: { at: 1 }, watch: { at: 2 } }, NOW, "result"), "community:result", "what was heard in an earlier sitting does not put the money first in this one");
});

test("the Backer Club speaks last, and no two asks come within four minutes", () => {
  const heard = (c, w) => ({ community: { at: NOW - c*MINUTE }, ...(w && { watch: { at: NOW - w*MINUTE } }) });
  assert.equal(card(DEEP, heard(3.9)), null);
  assert.equal(card(DEEP, heard(4)), "watch:lessons");
  assert.equal(card({ lessons: 1, pyqs: 4, minutes: 4.9 }, heard(4)), null);
  assert.equal(card(DEEP, heard(8, 3.9)), null);
  assert.equal(card(DEEP, heard(8, 4)), "backer:lessons");
  assert.equal(card({ lessons: 2, pyqs: 9, minutes: 9.9 }, heard(8, 4)), null);
  for (const [name, state] of [["watch", heard(4)], ["backer", heard(8, 4)]]) for (const why of ["lessons", "pyqs", "minutes"])
    assert.equal(card({ [why]: EARNED[name][why] }, state), name + ":" + why, "any one of them is enough");
  assert.equal(card(DEEP, { community: { done: 1 } }), "watch:lessons", "someone who already joined is not asked to");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 } }), "backer:lessons");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 }, backer: { done: 1 } }), null);
  assert.equal(card({ ...DEEP, gateAt: NOW - 3*MINUTE }), null, "a milestone counts as an ask");
  assert.equal(card({ ...DEEP, gateAt: NOW - HOUR }, heard(99, 98)), null, "and it has asked about money for this sitting");
});

test("the numbers are the ones the studio chose", () => {
  assert.deepEqual(plain(EARNED), { community: { lessons: 1, pyqs: 2, minutes: 1 }, watch: { lessons: 2, pyqs: 5, minutes: 5 }, backer: { lessons: 3, pyqs: 10, minutes: 10 } });
  assert.deepEqual(plain(GATE), { from: 12, by: 15, apart: 30*MINUTE });
});

/* a student who studies `hours` a day for `days` days from nine in the morning, one question every five minutes, and closes everything */
function diary(days, hours, kept = []) {
  const stored = {}, seen = [];
  let now, w;
  for (let day = 0; day < days; day++) for (let minute = 0; minute < hours*60; minute++) {
    now = Date.parse("2027-02-01T09:00+05:30") + day*DAY + minute*MINUTE;
    w = sitting(w, now);
    w = { ...w, seen: now, minutes: w.minutes + 1, ...(minute % 5 === 4 && { pyqs: w.pyqs + 1 }) };
    const state = settled(name => stored[name] || {}, name => kept.includes(name)), stop = milestone(w, now);
    if (stop) { w = { ...w, gateAt: now, gated: { ...w.gated, [stop]: 1 } }; seen.push([stop, day]); continue; }
    const next = due(w, state, now);
    if (next) { stored[next.name] = { at: now }; seen.push([next.name, day]); }
  }
  return seen;
}

test("every sitting starts afresh, and none of them ever burns out", () => {
  const seen = diary(60, 3);
  assert.deepEqual(seen.filter(([, day]) => day === 0).map(([name]) => name), ["community", "watch", "backer", "pyqs"]);
  for (const day of [1, 30, 59]) assert.deepEqual(seen.filter(([, d]) => d === day).map(([name]) => name).sort(), ["backer", "community", "pyqs", "watch"], "day " + day);
});

test("a backer is never asked for money again, and keeps the rest", () => {
  assert.deepEqual([...new Set(diary(30, 3, ["backer"]).map(([name]) => name))].sort(), ["community", "pyqs", "watch"]);
  assert.ok(!diary(30, 3, ["community"]).some(([name]) => name === "community"), "joining settles the community card");
  assert.equal(settled(() => ({}), name => name === "backer").backer.done, 1);
});

test("a milestone comes once a sitting for each kind, half an hour apart, and a paper goes first", () => {
  const paper = { score: 60 }, at = (done, handed) => milestone(work(done), NOW, handed);
  assert.equal(at({ pyqs: 11 }), "");
  assert.equal(at({ pyqs: 12 }), "pyqs");
  assert.equal(at({ pyqs: 0 }, paper), "paper");
  assert.equal(at({ pyqs: 40 }, paper), "paper");
  assert.equal(at({ pyqs: 40, gateAt: NOW - 29*MINUTE, gated: { paper: 1 } }), "");
  assert.equal(at({ pyqs: 40, gateAt: NOW - 30*MINUTE, gated: { paper: 1 } }, paper), "pyqs");
  assert.equal(at({ pyqs: 400, gateAt: NOW - 2*HOUR, gated: { paper: 1, pyqs: 1 } }, paper), "");
});

test("the milestone repeats what the student did, and never rubs in a poor score", () => {
  const w = work({ pyqs: 13, right: 9, best: 5, minutes: 41.3 });
  assert.deepEqual(plain(facts(w)), [["Past questions", 13], ["Right", 9], ["Best run", 5], ["Charged", "₹0"]]);
  assert.deepEqual(plain(facts({ ...w, best: 2 })), [["Past questions", 13], ["Right", 9], ["Studying", "41 min"], ["Charged", "₹0"]]);
  assert.deepEqual(plain(facts(w, { score: 68, questions: 25, seconds: 3480 })), [["Score", "68%"], ["Questions", 25], ["On the clock", "58 min"], ["Charged", "₹0"]]);
  assert.deepEqual(plain(facts(work(), { score: 12, questions: 25, seconds: 3480 })), [["Questions", 25], ["On the clock", "58 min"], ["Charged", "₹0"]]);
});

test("every moment has its lines and every door its sign", () => {
  const size = (pool, least, name) => assert.ok(pool?.length >= least && new Set(pool.map(String)).size === pool.length, name);
  for (const name of CARDS) for (const why of ["lessons", "pyqs", "minutes", "streak", "result", "no"]) size(TALK.nudge[name][why], 4, name + " " + why);
  for (const name of ["community", "watch", "doors"]) size(TALK.nudge[name].yes, 4, name + " yes");
  size(TALK.nudge.doors.no, 4, "doors no");
  for (const what of ["right", "streak", "lesson", "sprint", "paper", "perch", "back"]) size(TALK.nudge[what], 5, what);
  for (const what of ["right", "streak", "lesson", "sprint", "paper"]) for (const line of TALK.nudge[what]) {
    const said = typeof line === "function" ? line(15) : line;
    assert.ok(said.length <= 75 && !/[!?]|please|support|₹/i.test(said), "one short line that asks for nothing: " + said);
  }
  for (const pool of ["gatepyqs", "gatepaper", "gatefollow", "gateno", "gatebacked"]) size(TALK[pool], 3, pool);
  for (const line of TALK.gatebacked) assert.doesNotMatch(line, /₹|suggest/, line);
  for (const site of Object.keys(box.window.nhSupport.social)) assert.match(MARKS[site.toLowerCase()], /^<svg/, site);
});

test("a question has to be answered first, and no address is silent for its name alone", () => {
  for (const h of ["#sprint", "#paper", "#paper/graphs", "#topic/graphs/test", "#practice", "#practice?x=1", "#mistakes", "#pyq/a", "#pyqs", "#today", "#topic/graphs/lesson/2", "#topic/graphs/pyqs", "#cards-3", "#solve/a1"]) assert.equal(place(h), "question", h);
  for (const h of ["", "#", "#home", "#topic/graphs", "#t-rank", "#topic-graphs", "#cheat", "#analysis", "#mock", "#panic", "#exam/et"]) assert.equal(place(h), "open", h);
});

test("/backer/ has no cat, and every other page may", () => {
  for (const p of ["/backer/", "/backer", "/backer/index.html"]) assert.equal(off(p), true, p);
  for (const p of ["/", "/pdsa/et/", "/mlt/", "/mad1/", "/backers/", "/iitm-bs/"]) assert.equal(off(p), false, p);
});

/* nudge.js reads the clocks off the page (ticking()). A screen that draws its clock another way, or a new one, has to be added there */
test("every countdown in a course app is one the nudge can see", () => {
  const root = path.join(__dirname, "../.."), read = file => fs.readFileSync(path.join(root, file), "utf8");
  const clocks = {
    "engine/v1/surfaces/mock.js": ['app.chrome("mock")'],
    "engine/v1/surfaces/run.js": ['class="nh-drill-bar"', `.join("") + '<div data-r="sum"></div>'`, "sum.innerHTML ="],
    "engine/v1/surfaces/mistakes.js": ['class="nh-drill-bar"', `.join("") + '<div data-r="sum"></div>'`, "sum.innerHTML ="],
    "engine/v1/surfaces/panic.js": ['data-a="timer"', 't.textContent = "Stop"'],
    "mad1/js/pages-tools.js": ['el("div","timer")', "tm.remove()"],
    "mlf/js/pages-tools.js": ['el("div","timer")', "tm.remove()"],
    "java/js/pages-tools.js": ['el("div","timer")', "tm.remove()"],
    "pdsa/js/pages2.js": ['el("div","timer",', "tm.remove()"],
    "mlt/js/mock.js": ["class: 'mockbar'"],
    "oppe/app.js": ['<div class="toolbar row">', '? `<strong id="time"></strong>']
  };
  for (const [file, marks] of Object.entries(clocks)) for (const mark of marks) assert.ok(read(file).includes(mark), file + " no longer has " + mark);
  /* players and animations also tick; only a countdown works out what is left */
  const dirs = ["engine/v1/surfaces", "mad1/js", "mlf/js", "java/js", "pdsa/js", "mlt/js", "oppe"];
  const found = dirs.flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith(".js")).map(f => dir + "/" + f))
    .filter(file => /setInterval\(/.test(read(file)) && /\bleft\s*(?:--|<=)/.test(read(file)));
  assert.deepEqual(found.sort(), Object.keys(clocks).sort());
});
