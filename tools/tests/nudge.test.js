"use strict";
/* shared/nudge.js without a browser: which card is due, how long it then stays away, and where it may never speak. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../shared/nudge.js"), "utf8"), box);
const { due, held, settled, place, off, CARDS, EARNED, REST, TRIES, LINKS, WATCH } = box.window.nhNudge;
const MINUTE = 60000, HOUR = 60*MINUTE, DAY = 24*HOUR, NOW = Date.parse("2027-01-02T10:00:00Z");
const card = (work, state = {}, now = NOW) => { const d = due(work, state, now); return d && d.name + ":" + d.why; };
const DEEP = { lessons: 9, pyqs: 90, minutes: 300 };

test("nothing is asked before something is earned, and community speaks first", () => {
  assert.equal(card({}), null);
  assert.equal(card({ lessons: 0, pyqs: 1, minutes: 0.9 }), null);
  assert.equal(card({ lessons: 1 }), "community:lessons");
  assert.equal(card({ pyqs: 2 }), "community:pyqs");
  assert.equal(card({ minutes: 1 }), "community:minutes", "one minute of study, no more");
  assert.equal(card(DEEP), "community:lessons", "never the money first");
});

test("the Backer Club speaks last, and no two cards come within four minutes", () => {
  const heard = (c, w) => ({ community: { at: NOW - c*MINUTE, n: 1 }, ...(w && { watch: { at: NOW - w*MINUTE, n: 1 } }) });
  assert.equal(card(DEEP, heard(3.9)), null);
  assert.equal(card(DEEP, heard(4)), "watch:lessons");
  assert.equal(card({ lessons: 1, pyqs: 4, minutes: 4.9 }, heard(4)), null);
  assert.equal(card(DEEP, heard(8, 3.9)), null);
  assert.equal(card(DEEP, heard(8, 4)), "backer:lessons");
  assert.equal(card({ lessons: 2, pyqs: 9, minutes: 9.9 }, heard(8, 4)), null);
  for (const [name, state] of [["watch", heard(4)], ["backer", heard(8, 4)]]) for (const why of ["lessons", "pyqs", "minutes"])
    assert.equal(card({ [why]: EARNED[name][why] }, state), name + ":" + why, "any one milestone is enough");
  assert.equal(card(DEEP, { community: { done: 1 } }), "watch:lessons", "someone who already joined is not asked to");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 } }), "backer:lessons");
  assert.equal(card(DEEP, { community: { done: 1 }, watch: { done: 1 }, backer: { done: 1 } }), null);
});

test("the milestones and silences are the ones the studio chose", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(EARNED)), { community: { lessons: 1, pyqs: 2, minutes: 1 }, watch: { lessons: 2, pyqs: 5, minutes: 5 }, backer: { lessons: 3, pyqs: 10, minutes: 10 } });
  assert.deepEqual([REST.community, REST.watch, REST.backer, TRIES], [0.5, 1, 1, 5]);
});

test("one sitting of ten minutes meets all three, once each", () => {
  const stored = {}, seen = [];
  for (let second = 0; second <= 720; second += 5) {
    const now = NOW + second*1000, next = due({ minutes: second/60 }, settled(name => stored[name] || {}, () => false), now);
    if (next) { stored[next.name] = { at: now, n: 1 }; seen.push([next.name, second/60]); }
  }
  assert.deepEqual(seen, [["community", 1], ["watch", 5], ["backer", 10]]);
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
  const seen = diary(400);
  assert.deepEqual(seen.slice(0, 3).map(([name]) => name), ["community", "watch", "backer"]);
  for (const name of CARDS) assert.equal(seen.filter(([n]) => n === name).length, 5, name);
  for (const [, from] of seen) assert.ok(seen.filter(([, day]) => day >= from && day < from + 1).length <= 4, "four cards in the heaviest day");
  assert.ok(seen.at(-1)[1] < 17, "and all of it is over in about two weeks");
});

test("a backer skips the Backer Club and nothing else", () => {
  const seen = diary(400, ["backer"]).map(([name]) => name);
  assert.deepEqual([...new Set(seen)], ["community", "watch"]);
  assert.equal(seen.length, 10, "both cards keep all their turns");
  assert.ok(!diary(400, ["community"]).some(([name]) => name === "community"), "joining settles the community card");
  const paid = settled(name => ({ community: { at: 5, n: 1 }, backer: { at: 9, n: 1 } })[name] || {}, name => name === "backer");
  assert.equal(held(paid), "community", "and the cat on the edge lets go of it");
});

test("each card keeps its own silence, twice as long every time, and gives up after five", () => {
  const others = { community: { done: 1 }, watch: { done: 1 }, backer: { done: 1 } };
  for (const [name, rest] of [["community", 12], ["watch", 24], ["backer", 24]]) {
    const seen = (n, hours) => ({ ...others, [name]: { n, at: NOW - hours*HOUR } });
    for (let n = 1; n < 5; n++) {
      assert.equal(card(DEEP, seen(n, rest*2**(n - 1) - 0.1)), null, name + " " + n);
      assert.equal(card(DEEP, seen(n, rest*2**(n - 1))), name + ":lessons", name + " " + n);
    }
    assert.equal(card(DEEP, seen(5, 4000*24)), null);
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

test("a question has to be answered first, and no address is silent for its name alone", () => {
  for (const h of ["#sprint", "#paper", "#paper/graphs", "#topic/graphs/test", "#practice", "#practice?x=1", "#mistakes", "#pyq/a", "#pyqs", "#today", "#topic/graphs/lesson/2", "#topic/graphs/pyqs", "#cards-3"]) assert.equal(place(h), "question", h);
  for (const h of ["", "#", "#home", "#topic/graphs", "#t-rank", "#topic-graphs", "#cheat", "#analysis", "#mock", "#panic", "#exam/et"]) assert.equal(place(h), "open", h);
});

test("/backer/ has no nudge, and every other page may", () => {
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
    "mlt/js/mock.js": ["class: 'mockbar'"]
  };
  for (const [file, marks] of Object.entries(clocks)) for (const mark of marks) assert.ok(read(file).includes(mark), file + " no longer has " + mark);
  /* players and animations also tick; only a countdown works out what is left */
  const dirs = ["engine/v1/surfaces", "mad1/js", "mlf/js", "java/js", "pdsa/js", "mlt/js"];
  const found = dirs.flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith(".js")).map(f => dir + "/" + f))
    .filter(file => /setInterval\(/.test(read(file)) && /\bleft\s*(?:--|<=)/.test(read(file)));
  assert.deepEqual(found.sort(), Object.keys(clocks).sort());
});
