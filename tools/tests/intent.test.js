"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { paths, verify } = require("../lib/intent");
const { maps, routes } = require("../lib/seo-build");
const { ready } = require("../lib/catalog");
const { HOST } = require("../lib/study-html");

test("hybrid-only study pages have one canonical sitemap entry outside function routes", () => {
  const pages = paths(), live = maps(["/example/"]);
  assert.equal(pages.length, 38);
  assert.equal(new Set(pages).size, pages.length);
  assert.equal(maps([]).has("sitemap-intent.xml"), false);
  assert.equal(live.get("sitemap-index.xml").split("/sitemap-intent.xml").length, 2);
  for (const e of ready) {
    assert.ok(!pages.includes(e.dir + "/"));
    assert.ok(pages.includes(e.subject + "/syllabus/"));
  }
  for (const p of pages) {
    assert.equal(live.get("sitemap-intent.xml").split("<loc>" + HOST + "/" + p + "</loc>").length, 2);
    assert.ok(!JSON.parse(routes()).include.some(x => ("/" + p).startsWith(x.slice(0, -1))));
  }
});

test("every page loads the shared analytics script once; missing links and direct proxy addresses are rejected", () => {
  const files = new Set([...paths().map(p => p + "index.html"), "shared/analytics.js"]);
  let extra = "", analytics = '<script defer src="/shared/analytics.js"></script>';
  const read = f => f === "_routes.json" ? routes() :
    '<link rel="canonical" href="' + HOST + "/" + f.slice(0, -10) + '"><a href="/study-plan/">Home</a>' + analytics + extra;
  verify(files, read);
  const tag = analytics;
  for (const wrong of ["", tag + tag, '<script defer src="/ph/a.js"></script>']) {
    analytics = wrong;
    assert.throws(() => verify(files, read), /Analytics must load once/);
  }
  analytics = tag;
  extra = '<a href="/missing/">Missing</a>';
  assert.throws(() => verify(files, read), /Missing or dynamic/);
  files.add("nb/a.js");
  extra = '<script src="/nb/a.js"></script>';
  assert.throws(() => verify(files, read), /Missing or dynamic/);
});
