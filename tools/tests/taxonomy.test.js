"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { collect } = require("../lib/seo-data");
const { publish, period, ranking } = require("../lib/taxonomy");
const { maps, routes } = require("../lib/seo-build");

test("group estimates preserve the sitting year and account for delayed end terms", () => {
  assert.equal(period("03 Sep 2023 FN", "et").term, "May");
  assert.equal(period("10 May 2026", "et").term, "January");
  assert.equal(period("2024 Mar 24", "q2").month, "2024-03");
  assert.throws(() => period("unknown", "q1"));
  const rows = ["A", "A", "B"].map(sitting => ({ sitting }));
  assert.equal(ranking(rows, () => "pattern")[0].count, 2);
  assert.deepEqual(ranking(rows.slice(0, 2), () => "pattern"), []);
});

test("archive uses public IDs only, keeps repeated sittings, links the proof and emits stable HTML", () => {
  const e = require("../lib/catalog").ready.find(x => x.id === "math1-et");
  const q = { id: "1", qno: 1, marks: 1, type: "MCQ", paper: "3 Sep 2023 FN", stem: "Test <tag>",
    pattern: "Counting", options: ["one", "two"], key: [0], sol: { steps: ["Count the elements."] } };
  const qs = [q, { ...q, id: "2", paper: "3 Sep 2023 AN" },
    { ...q, id: "3", stem: "Reserved paper" },
    { ...q, id: "4", stem: "Held problem", sol: { keyNote: { hold: true } } }];
  const data = { rows: [{ m: { id: "m1-sets", name: "Sets" }, t: {}, qs }], reserved: new Set(["3"]) };
  const ledger = new Map([["math1-et/1", { paper: q.paper, qno: 1, official: "B", correct: "A", proof: "Verified proof" }]]);
  const bank = { e, data, ...collect(e, data, ledger) };
  const root = mkdtempSync(join(tmpdir(), "nh-taxonomy-"));
  try {
    function run() {
      const files = new Map();
      const paths = publish({ root, exists: () => false }, [bank], {}, (k, v) => files.set(k, v));
      const xml = maps([], paths);
      assert.match(xml.get("sitemap-index.xml"), /sitemap-taxonomy/);
      assert.equal(maps([]).has("sitemap-taxonomy.xml"), false);
      for (const p of paths) {
        assert.ok(!JSON.parse(routes()).include.some(r => ("/" + p).startsWith(r.slice(0, -1))));
        assert.ok(xml.get("sitemap-taxonomy.xml").includes("/" + p + "</loc>"));
        const html = files.get(p + "index.html");
        assert.match(html, /Count the elements/);
        assert.doesNotMatch(html, /Reserved paper|Held problem|<tag>/);
      }
      assert.match(files.get("pyq/bsma1001/week/1/index.html"), /Verified proof/);
      assert.match(files.get("pyq/bsma1001/most-repeated/index.html"), /2 sittings/);
      assert.equal(paths.filter(p => p.includes("et-3-sep")).length, 2);
      assert.match(files.get("assets/pyq-print.css"), /@media print/);
      return files;
    }
    assert.deepEqual(run(), run());
  } finally { rmSync(root, { recursive: true, force: true }); }
});
