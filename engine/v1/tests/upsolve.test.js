"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");

const problem = (id, topic, twist, o) => Object.assign({
  id, topic, twist, title: "Title " + id + " " + EVIL, type: "MCQ", stem: "Stem " + EVIL, options: ["a", "b", "c", "d"], key: "B", hints: ["h"],
  shortcut: "Shortcut of " + id + " " + EVIL, sol: { idea: "i", steps: ["SECRET-" + id, "two"], trap: "t", optionNotes: { A: { why: "wa", step: 0 }, C: { why: "wc", step: 1 }, D: { why: "wd", step: 1 } } }
}, o);
const PROBLEMS = [problem("up-b", "t2", "rank"), problem("up-a", "t1", "sign"), problem("up-c", "t1", "rank")];

/* the made-up course with an Upsolve set; `loads` records what the page asked for */
function withUpsolve() {
  const app = makeApp(), loads = [];
  app.manifest.upsolve = { file: "js/data/upsolve.js", topics: { t1: 2, t2: 1 } };
  app.loadData = async f => { loads.push(f); app.data.upsolve = { problems: JSON.parse(JSON.stringify(PROBLEMS)) }; return true; };
  return { app, loads };
}
const ctxOf = (app, hash) => ({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW });

test("upsolve has its own route, for the course and for one topic", () => {
  const app = makeApp();
  assert.equal(app.router.parse("#upsolve").name, "upsolve");
  const one = app.router.parse("#upsolve/t1");
  assert.equal(one.name, "upsolve.topic");
  assert.equal(one.params.id, "t1");
  assert.equal(app.href("upsolve.topic", { id: "t1" }), "#upsolve/t1");
  const problem = app.router.parse("#upsolve/t1/up-a");   /* the address on a problem's plain page */
  assert.deepEqual([problem.name, problem.params], ["upsolve.topic", { id: "t1", problem: "up-a" }]);
});

test("the problems load only when the page asks, from the file the manifest names", async () => {
  const { app, loads } = withUpsolve(), s = surface("upsolve");
  assert.deepEqual(loads, []);
  assert.ok(!app.data.upsolve);
  await s.need(ctxOf(app, "#upsolve"));
  assert.deepEqual(loads, ["js/data/upsolve.js"]);
});

test("a course without Upsolve loads nothing and says there are none", () => {
  const app = makeApp(), s = surface("upsolve");
  app.loadData = async () => { throw new Error("nothing to load"); };
  assert.equal(s.need(ctxOf(app, "#upsolve")), null);
  assert.match(s.render(ctxOf(app, "#upsolve")).html, /no Upsolve problems/);
});

test("a file that will not load is an error, not an empty page", async () => {
  const { app } = withUpsolve(), s = surface("upsolve");
  app.loadData = async () => false;
  await assert.rejects(s.need(ctxOf(app, "#upsolve")), /upsolve\.js/);
});

test("the page offers the topics that have problems and only the twists in use", async () => {
  const { app } = withUpsolve(), s = surface("upsolve");
  await s.need(ctxOf(app, "#upsolve/t1"));
  const out = s.render(ctxOf(app, "#upsolve/t1"));
  assert.match(out.html, /<option value="t1" selected>/);
  assert.match(out.html, /<option value="rank">Rank trick<\/option>/);
  assert.match(out.html, /<option value="sign">Sign flip<\/option>/);
  assert.ok(!/value="boundary"/.test(out.html));
  assert.ok(!/SECRET-/.test(out.html), "no solution before an answer");
  assert.equal(typeof out.mount, "function");
  assert.match(s.render(ctxOf(app, "#upsolve/nope")).html, /<option value="">All topics<\/option>/);
});

test("problems come in the order the course teaches its topics, and filter by topic and twist", () => {
  const s = surface("upsolve"), manifest = { topics: [{ id: "t1" }, { id: "t2" }] }, ids = l => l.map(p => p.id);
  assert.deepEqual(ids(s.pick(manifest, PROBLEMS, "", "")), ["up-a", "up-c", "up-b"]);
  assert.deepEqual(ids(s.pick(manifest, PROBLEMS, "t1", "")), ["up-a", "up-c"]);
  assert.deepEqual(ids(s.pick(manifest, PROBLEMS, "", "rank")), ["up-c", "up-b"]);
  assert.deepEqual(ids(s.pick(manifest, PROBLEMS, "t2", "sign")), []);
});

test("a problem's card has its own id, shows the shortcut after a miss and escapes what it says", () => {
  const s = surface("upsolve"), Card = surface("_qcard"), q = s.prepared(PROBLEMS[1]);
  assert.equal(q.uid, "up:t1:up-a");
  const fresh = Card.html(q, Card.newState(), { calm: true, mode: "practice", seed: 1 });
  assert.ok(!/Shortcut of|SECRET-/.test(fresh), "nothing is given away before an answer");
  const missed = Card.html(q, Object.assign(Card.newState(), { phase: "done", tried: true, selected: ["A"], res: { verdict: "incorrect", ok: false } }), { calm: true, mode: "practice", seed: 1 });
  assert.match(missed, /class="nh-shortcut"><b>Shortcut<\/b> Shortcut of up-a/);
  assert.match(missed, /wa/);
  assert.ok(!/<img|<script/i.test(missed));
});

test("a topic's past questions end with a way in, only when it has unseen ones", async () => {
  const bridge = /class="nh-bridge[^"]*">Finished the PYQs\? <a href="#upsolve\/t1">/;
  const render = async app => {
    const s = surface("topic"), ctx = ctxOf(app, "#topic/t1/pyqs");
    if (s.need) await s.need(ctx);
    return s.render(ctx).html;
  };
  assert.match(await render(withUpsolve().app), bridge);
  assert.ok(!/nh-bridge/.test(await render(makeApp())));
});

test("the line over a problem says its number and the exam it grew from, leaving out an unknown term", () => {
  const s = surface("upsolve");
  assert.equal(s.provenance({ source: { exam: "GATE DA", term: "2025", q: "Q38" } }, 7), '<p class="nh-up-src">UP-07 · Adapted from GATE DA · 2025 · Q38</p>');
  assert.equal(s.provenance({ source: { exam: "Notes <b>", term: "", q: "1(c)" } }, 12), '<p class="nh-up-src">UP-12 · Adapted from Notes &lt;b&gt; · 1(c)</p>');
  assert.equal(s.provenance({}, 1), "");
});

test("Upsolve lives under Practice and topic links keep the three topic tabs", async () => {
  const { app, loads } = withUpsolve(), s = surface("topic");
  const draw = async hash => { await s.need(ctxOf(app, hash)); return s.render(ctxOf(app, hash)); };
  const tabs = html => [...(/<nav class="nh-tabs"[\s\S]*?<\/nav>/.exec(html) || [""])[0].matchAll(/data-tab="(\w+)"/g)].map(m => m[1]);
  const pyqs = await draw("#topic/t1/pyqs");
  assert.deepEqual(loads, [], "the problems are not fetched for the past questions");
  assert.deepEqual(tabs(pyqs.html), ["learn", "pyqs", "revise"]);
  const practice = surface("upsolve").render(ctxOf(app, "#upsolve")).html;
  assert.match(practice, /Next question.*My mistakes.*Timed paper.*aria-current="page">Upsolve/);
  const tab = await draw("#upsolve/t1");
  assert.deepEqual(loads, ["js/data/upsolve.js"]);
  assert.deepEqual(tabs(tab.html), tabs(pyqs.html));
  assert.match(tab.html, /data-tab="pyqs" aria-current="page"/);
  assert.match(tab.title, /^Upsolve · /);
  assert.ok(!/data-up="topic"/.test(tab.html), "nothing to filter inside one topic");
  delete app.manifest.upsolve.topics.t1;
  assert.ok(!tabs((await draw("#topic/t1/pyqs")).html).includes("upsolve"));
  assert.match((await draw("#upsolve/t1")).html, /data-up="topic"/);
});

test("the PYQs strip always offers available Upsolve problems, even without a quick check", async () => {
  const { app, loads } = withUpsolve(), s = surface("topic");
  const modes = async hash => {
    const ctx = ctxOf(app, hash);
    await s.need(ctx);
    return /<nav class="nh-pyq-mode".*?<\/nav>/.exec(s.render(ctx).html)?.[0] || "";
  };
  assert.match(await modes("#topic/t1/pyqs"), /All PYQs.*Quick 2-Q check.*href="#upsolve\/t1">Upsolve 2</);
  app.setPref("upsolve", { "up:t1:up-a": { ok: 0 }, "up:t2:up-b": { ok: 1 } });
  assert.match(await modes("#topic/t1/test"), /aria-current="page">Quick.*Upsolve 1\/2/);
  app.data.topics.t1.test = [];
  assert.match(await modes("#topic/t1/pyqs"), /All PYQs[^<]*<\/a><a [^>]*>Upsolve 1\/2/);
  assert.deepEqual(loads, []);
  assert.match(await modes("#upsolve/t1"), /aria-current="page">Upsolve 1\/2/);
  delete app.manifest.upsolve;
  assert.equal(await modes("#topic/t1/pyqs"), "");
});
