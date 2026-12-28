"use strict";
/* A shared link: every exam page and the home page carry the whole set of tags, with the counts of catalog.json. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const catalog = require("../lib/catalog");
const { IMAGE, examShare, homeShare } = require("../lib/share-meta");
const root = path.resolve(__dirname, "../..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const content = (html, name) => (html.match(new RegExp('<meta (?:name|property)="' + name + '" content="([^"]*)">')) || [])[1];

test("the home page and every exam page carry their tags, and the card exists", () => {
  for (const [dir, tags] of [["", homeShare(catalog)], ...catalog.ready.map(e => [e.dir + "/", examShare(e)])]) {
    const html = read(dir + "index.html");
    assert.ok(html.includes(tags), dir + "index.html: run node tools/entries.js write");
    assert.equal((html.match(/<title>/g) || []).length, 1, dir);
    for (const name of ["og:image", "twitter:image"]) assert.equal(content(html, name), IMAGE, dir + " " + name);
    for (const name of ["description", "og:title", "og:description", "twitter:title", "twitter:description"]) assert.equal((html.match(new RegExp('="' + name + '" ', "g")) || []).length, 1, dir + " " + name);
  }
  const png = fs.readFileSync(path.join(root, new URL(IMAGE).pathname.slice(1)));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(png.length < 300 * 1024, "a chat app drops a heavy preview");
});

test("the numbers follow the catalog", () => {
  const e = catalog.ready.find(x => x.exam === "et");
  assert.match(examShare({ ...e, questions: 1234 }), /<title>IITM BS [^<]* End Term PYQs &amp; Mock Test · nerdhub<\/title>/);
  assert.match(content(examShare({ ...e, questions: 1234 }), "description"), /^1,234 past /);
  assert.doesNotMatch(content(examShare({ ...e, questions: null }), "description"), /\d past/);
  const two = [{ ...e, questions: 1000 }, { ...e, questions: 5 }, { ...e, exam: "q1", questions: 900 }];
  assert.match(content(homeShare({ ready: two }), "description"), /^1,005 past End Term questions across 2 /);
});
