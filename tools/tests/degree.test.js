"use strict";
/* The /iitm-bs/ guides: current, honest in their arithmetic, and readable by a search engine without scripts. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { build, stale, degreePaths, plain } = require("../lib/degree");
const F = require("../degree/facts"), pages = require("../degree/pages"), ROOT = path.resolve(__dirname, "../..");
const html = [...build()].filter(([f]) => f.endsWith(".html"));

test("the pages on disk are what the sources make", () => assert.deepEqual(stale(ROOT), []));

test("the figures add up to the totals IIT Madras prints", () => {
  assert.equal(F.sum(F.STARTED), F.DONE.started);
  assert.equal(F.sum(F.BATCH25.status.map(r => r[1])), F.BATCH25.total);
  assert.equal(F.DERIVED.disclosed + F.BATCH25.undisclosed, F.BATCH25.working);
  assert.equal(F.BATCH25.dual + F.BATCH25.standalone, F.BATCH25.total);
  assert.deepEqual([F.DERIVED.jobs.secured, F.DERIVED.jobs.applied, F.DERIVED.internships.secured, F.DERIVED.internships.applied], [83, 125, 198, 312]);
  const [f, one, two] = F.FEES.exits;
  assert.equal(f.credits * F.FEES.perCredit.foundation, f.low);
  assert.equal(f.low + (one.credits - f.credits) * F.FEES.perCredit.diploma, one.low);
  assert.equal(f.low + (two.credits - f.credits) * F.FEES.perCredit.diploma, two.low);
  assert.equal(F.DERIVED.btech - F.DERIVED.btechOther, 8 * F.FEES.btech.tuition);
  assert.equal(F.inr(1234567), "₹12,34,567");
  assert.equal(F.inr(934608), "₹9,34,608");
});

test("the placement cell's figures add up, and a job is never counted as an internship", () => {
  const T = F.TRACKER26, parts = o => F.sum(Object.entries(o).filter(([k]) => k !== "total").map(([, n]) => n));
  assert.equal(parts(T.offers), T.offers.total);
  assert.equal(parts(T.openings), T.openings.total);
  assert.equal(F.sum(F.RIVALS.patna), 451200);
});

test("the pages say who is speaking, answer plainly, and carry nobody's details", () => {
  for (const [f, text] of html) {
    const shown = plain(text.replace(/<script[\s\S]*?<\/script>/g, ""));
    assert.doesNotMatch(shown, /we could not open|did not open|did not check|we print no number|ask (?:yours|the others|them) in writing|instead of trusting a screenshot/i, f);
    assert.doesNotMatch(shown, /\b2[1-9][a-z]{1,2}\d{7}\b/i, f + " shows a roll number");
    const mail = (shown.match(/[\w.+-]+@[\w.-]+\w/g) || []).filter(a => !/^(?:(?:support|academic\.documents)@study\.iitm\.ac\.in|support@nerdhub\.tech)$/.test(a));
    assert.deepEqual(mail, [], f);
    assert.match(shown, /ask for a correction or removal at support@nerdhub\.tech/, f);
    /* a forum thread may be linked only where an office of IIT Madras answered in it */
    for (const [, to] of text.matchAll(/href="(https:\/\/discourse[^"]*)"/g)) assert.equal(to, F.SOURCES.tracker26[1], f);
    assert.equal((text.match(/class="dg-said /g) || []).length, (text.match(/class="dg-who"/g) || []).length, f);
  }
  assert.ok(html.filter(([, t]) => t.includes("dg-students")).length >= 6);
});

test("each page has one heading, its own title and description, and a canonical address", () => {
  for (const key of ["title", "desc", "h1", "slug"]) assert.equal(new Set(pages.map(p => p[key])).size, pages.length, key);
  for (const p of pages) { assert.ok(p.title.length <= 62, p.slug + " title"); assert.ok(p.desc.length >= 110 && p.desc.length <= 160, p.slug + " description"); }
  for (const [f, text] of html) {
    assert.equal(text.match(/<h1>/g).length, 1, f);
    assert.ok(text.includes('<link rel="canonical" href="https://nerdhub.tech/' + f.replace("index.html", "") + '">'), f);
    const ids = [...text.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, f + " repeats an id");
    for (const [, to] of text.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(to), f + " #" + to);
  }
});

test("structured data is valid and says only what the page shows", () => {
  for (const [f, text] of html) {
    const ld = [...text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    assert.ok(["Article", "BreadcrumbList", "FAQPage"].every(t => ld.some(x => x["@type"] === t)), f);
    const shown = plain(text.replace(/<script[\s\S]*?<\/script>/g, ""));
    for (const q of ld.find(x => x["@type"] === "FAQPage").mainEntity) { assert.ok(shown.includes(q.name), f + ": " + q.name); assert.ok(shown.includes(q.acceptedAnswer.text), f + ": " + q.acceptedAnswer.text); }
  }
});

test("every page cites a source and leads somewhere useful, and every guide is linked from the front page", () => {
  const front = html.find(([f]) => f === "iitm-bs/index.html")[1];
  for (const p of pages) {
    const text = html.find(([f]) => f === "iitm-bs/" + p.slug + "index.html")[1];
    assert.match(text.split('class="dg-sources"')[1], /<li><a href="https:/, p.slug);
    assert.ok(p.next.some(([to]) => !to.startsWith("/iitm-bs/")), p.slug + " links to no tool or bank");
    for (const [, to] of text.matchAll(/href="(\/[^"#?]*)/g)) {
      const at = path.join(ROOT, to);
      assert.ok(fs.existsSync(at) && (!to.endsWith("/") || fs.existsSync(path.join(at, "index.html"))), p.slug + " links to " + to);
    }
    if (p.slug) assert.ok(front.includes('href="/iitm-bs/' + p.slug + '"'), p.slug + " is not on the front page");
  }
});

test("every guide counts its visits once", () => {
  for (const [f, text] of html) assert.equal(text.split('<script defer src="/shared/analytics.js"></script>').length, 2, f);
});

test("the guides have a sitemap of their own", () => {
  const xml = require("../lib/seo-build").maps([]);
  assert.match(xml.get("sitemap-index.xml"), /sitemap-iitm-bs\.xml/);
  assert.equal(xml.get("sitemap-iitm-bs.xml").match(/<loc>/g).length, pages.length);
  for (const p of degreePaths()) assert.ok(xml.get("sitemap-iitm-bs.xml").includes("<loc>https://nerdhub.tech/" + p + "</loc><lastmod>" + F.REVIEWED + "</lastmod>"), p);
});
