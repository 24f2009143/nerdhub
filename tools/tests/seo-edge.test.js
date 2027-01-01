"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { collect } = require("../lib/seo-data");
const { onRequest, shard } = require("../lib/seo-edge");
const { maps, routes, dynamic } = require("../lib/seo-build");

test("edge serves only eligible records, one explanation per exercise, and genuine dispute pages", async () => {
  const e = { id: "demo-et", dir: "demo/et", exam: "et", title: "Demo", short: "Demo", label: "End term", level: "degree", accent: "sapphire" };
  const q = { id: "1", qno: 1, marks: 2, type: "MCQ", paper: "1 Apr 2025", stem: "Choose <script>alert(1)</script>",
    options: ["one", "two"], key: [1], sol: { steps: ["Count both objects."], optionNotes: { A: { why: "One is missing." } } } };
  const qs = [q, { ...q, id: "2", qno: 2 }, { ...q, id: "3" },
    { ...q, id: "4", sol: { keyNote: { hold: true } } }, { ...q, id: "5", stem: "Different task.", sol: { ...q.sol, choiceAnalysis: { B: "Two also counts both." } } }];
  const data = { rows: [{ m: { name: "Counting" }, t: {}, qs }], reserved: new Set(["3"]) };
  const ledger = new Map([["demo-et/1", { paper: q.paper, qno: 1, official: "A", correct: "B", proof: "Independent proof" }]]);
  const { pages } = collect(e, data, ledger);
  const base = "/q/demo/et/", origin = "https://nerdhub.tech";
  const fetch = async (path, method = "GET", agent = "Googlebot") => onRequest({
    request: new Request(origin + path, { method, headers: { "User-Agent": agent } }),
    env: { ASSETS: { fetch: async url => Response.json(Object.fromEntries([...pages].filter(([p]) => url === origin + "/" + shard(p)))) } }
  });
  const response = await fetch(base + "1/");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "public, s-maxage=86400");
  const html = await response.text();
  assert.equal(html, await (await fetch(base + "1/?ref=web", "GET", "Mozilla")).text());
  assert.match(html, /Question ID 1/);
  assert.match(html, /One is missing/);
  assert.match(html, /Count both objects/);
  // a neutral note may stand beside an accepted choice, and is no wrong-answer feedback
  assert.match(await (await fetch(base + "5/")).text(), /Two also counts both/);
  assert.ok(!html.includes("<script>alert"));
  assert.match(html, /href="\/demo\/et\/#pyq\/et:1"/);
  assert.equal(await (await fetch(base + "1/", "HEAD")).text(), "");
  assert.equal((await fetch(base + "1/", "POST")).status, 405);
  assert.equal((await fetch(base + "2/")).headers.get("location"), origin + base + "1/#id-2");
  for (const id of ["3", "4", "unknown"]) assert.equal((await fetch(base + id + "/")).status, 404);
  assert.match(await (await fetch("/key-ledger/demo-et/1/")).text(), /Independent proof/);
  const xml = maps([...pages.keys()].filter(k => !pages.get(k).to));
  assert.ok(xml.get("sitemap-index.xml").includes("/sitemap-disputes-1.xml"));
  assert.ok(!xml.get("sitemap-questions-1.xml").includes(base + "2/"));
  const rules = JSON.parse(routes());
  assert.ok(rules.include.includes("/nb/*") && rules.include.includes("/e/*"));
  assert.ok(!rules.exclude.includes("/*.js"));
});

test("the function rules are a handful, are the same for any number of exams, and leave every plain page alone", () => {
  const rules = JSON.parse(routes()), { ready } = require("../lib/catalog");
  const all = [...rules.include, ...rules.exclude], text = JSON.stringify(rules);
  assert.ok(all.length <= 10, all.length + " of Cloudflare's 100 rules: add a folder, not a rule for each exam");
  for (const e of ready) assert.ok(!text.includes("/" + e.dir) && !dynamic("/" + e.dir + "/") && !dynamic("/" + e.dir + "/study/"), e.id);
  /* only the two documented forms: a whole folder, or one exact address */
  for (const r of all) assert.match(r, /^\/[a-z0-9-]+\/(?:\*|[a-z0-9-]+\.json)?$/);
  for (const p of ["/", "/key-ledger/", "/key-ledger", "/key-ledger/entries.json", "/assets/seo/1.json", "/engine/v1/boot.js", "/here", "/qualifier/", "/english1/et/"]) assert.ok(!dynamic(p), p);
  for (const p of ["/nb/a.js", "/e/", "/q/new-subject/q3/1/", "/key-ledger/new-subject-q3/1/"]) assert.ok(dynamic(p), p);
});
