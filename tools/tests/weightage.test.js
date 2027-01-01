"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { analyse, guides } = require("../lib/weightage");
const { maps } = require("../lib/seo-build");
const { sitemapPaths, sheetPaths, hasSheet } = require("../lib/sitemap");
const catalog = require("../lib/catalog");
const root = path.resolve(__dirname, "../..");

const exam = { id: "stats1-et", subject: "stats1", dir: "stats1/et", exam: "et", title: "Statistics I", short: "Stats 1", label: "End Term", level: "foundation", accent: "sapphire", questions: 6 };
const q = (id, paper, date, marks, patternId, more = {}) => ({ id, qno: 1, paper, date, marks, type: "MCQ", stem: "Task " + id, options: ["one", "two"], key: [0], pattern: patternId, sol: { steps: ["Count."] }, ...more });
const data = () => ({ reserved: new Set(["9"]), rows: [
  { m: { id: "a", name: "Counting" }, t: {}, qs: [q("1", "May 2024", "2024-05-05", 3, "p"), q("2", "Sep 2024", "2024-09-01", 1, "p"), q("9", "Dec 2025", "2025-12-21", 50, "p")] },
  { m: { id: "b", name: "Averages" }, t: {}, qs: [q("3", "May 2024", "2024-05-05", 1, "r"), q("4", "Sep 2024", "2024-09-01", 3, "r"), q("5", "Sep 2024", "2024-09-01", 2, "r")] }
] });

test("weightage counts published marks and leaves the reserved paper out", () => {
  const x = analyse(exam, data(), new Set(["stats1-et/4"]), true);
  assert.equal(x.total, 1000);
  assert.equal(x.reserved, 1);
  assert.equal(x.count, 5);
  assert.deepEqual(x.topics.map(t => [t.name, t.share]), [["Averages", "60.00%"], ["Counting", "40.00%"]]);
  assert.equal(x.disputes, 1);
  assert.ok(!JSON.stringify(x.sits).includes("2025"));
});

test("each guide, formula sheet and exam page link to each other in the full build only", () => {
  const sheet = fs.readFileSync(path.join(root, "stats1/formula-sheet/index.html"), "utf8");
  const pages = { "index.html": '<a href="/guide/">How to use nerdhub</a>', "stats1/et/index.html": "<body></body>", "stats1/formula-sheet/index.html": sheet };
  const files = guides([exam], f => pages[f], data, [{ exam: "stats1-et", id: "4" }], true);
  assert.match(files.get("stats1/important-topics/index.html"), /href="\/stats1\/formula-sheet\/"/);
  assert.match(files.get("important-topics/index.html"), /href="\/cheatsheets\/"/);
  assert.match(files.get("stats1/formula-sheet/index.html"), /href="\/stats1\/important-topics\/"/);
  assert.match(files.get("stats1/et/index.html"), /href="\/stats1\/important-topics\/"/);
  assert.throws(() => guides([exam], f => pages[f], data, [{ exam: "stats1-et", id: "gone" }], true), /ledger mismatch/);
  // a build without question packs has no guides, so no stored page may name one
  for (const e of catalog.ready) if (hasSheet(e.subject)) assert.ok(!fs.readFileSync(path.join(root, e.subject, "formula-sheet/index.html"), "utf8").includes("important-topics"), e.subject);
});

test("sheets and guides each stand in one sitemap", () => {
  const sheets = sheetPaths(catalog), main = sitemapPaths(catalog, ["important-topics/index.html", "stats1/important-topics/index.html"]);
  assert.equal(sheets.length, 2 + new Set(catalog.ready.map(e => e.subject)).size);
  assert.deepEqual(sheets.filter(p => main.includes(p)), []);
  assert.equal(main.filter(p => p.endsWith("important-topics/")).length, 2);
  const xml = maps([]);
  assert.match(xml.get("sitemap-index.xml"), /sitemap-cheatsheets\.xml/);
  for (const p of sheets) assert.ok(xml.get("sitemap-cheatsheets.xml").includes("nerdhub.tech/" + p + "<"), p);
  for (const e of catalog.oppes) assert.ok(main.includes(e.dir + "/"), e.dir);
});
