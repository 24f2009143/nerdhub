"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app");
const { recapDue } = require("../core/select");
const { project } = require("../core/spine");
const old = NOW - 30 * 86400000;
const render = (app, hash) => surface("topic").render({ app, exam: "e1", route: app.router.parse(hash), state: app.store.get(), now: NOW }).html;

test("the newest topic read or answer, including a projected read, governs the 30-day boundary", () => {
  const state = project({}, { read: { "before:first": old } }, { links: [{ from: ["before:first"], to: ["t1:s1"] }] });
  assert.equal(recapDue({}, "t1", "e1", NOW), false);
  assert.equal(recapDue(state, "t1", "e1", NOW - 1), false);
  assert.equal(recapDue(state, "t1", "e1", NOW), true);
  state.ans = { "e1:1": { topic: "t2", t: NOW }, "e2:1": { topic: "t1", t: NOW } };
  assert.equal(recapDue(state, "t1", "e1", NOW), true);
  state.ans.check = { topic: "t1", t: old + 1 };
  assert.equal(recapDue(state, "t1", "e1", NOW), false);
  state.ans.check.t = old;
  state.read["t1:s2"] = NOW;
  assert.equal(recapDue(state, "t1", "e1", NOW), false);
});

test("Recap is optional, has two safe exits and never marks a lesson read", () => {
  const app = makeApp(), topic = app.data.topics.t1;
  assert.doesNotMatch(render(app, "#topic/t1"), /data-tab="recap"/);
  assert.match(render(app, "#topic/t1/recap"), /no recap/);
  topic.recap = { idea: EVIL, fig: { svg: "<svg></svg>", caption: EVIL }, moves: [EVIL], traps: [[EVIL, EVIL]],
    work: { problem: EVIL, lines: [EVIL], answer: EVIL }, checks: [] };
  const before = JSON.stringify(app.store.get());
  const html = render(app, "#topic/t1/recap");
  assert.equal(html.split("Go to past questions").length, 3);
  assert.doesNotMatch(html, /<script>|<img |nh-words|data-flow|<video/);
  assert.equal(JSON.stringify(app.store.get()), before);
  assert.doesNotMatch(render(app, "#topic/t1"), /Recap in 3 minutes/);
  app.store.update(s => { s.read["t1:s1"] = old; });
  assert.match(render(app, "#topic/t1"), /Recap in 3 minutes/);
});
