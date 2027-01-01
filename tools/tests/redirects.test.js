/* _redirects forwards an address that has no page to one that does. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");

/* a rule with :names is for an address of many exams: a real one is put in to see where it leads */
const ONE = { ":subject": "tds", ":exam": "et", ":id": "640653123" };
const real = p => p.replace(/:(?:subject|exam|id)/g, n => ONE[n]);

test("the first address of a solved question leads to the function that writes it, for every exam and both spellings", () => {
  const { ready } = require("../lib/catalog"), { questionsOf, route } = require("../lib/seo-edge"), { dynamic } = require("../lib/seo-build");
  const rules = fs.readFileSync(path.join(root, "_redirects"), "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/));
  /* as Cloudflare reads them: in order, a :name is one path segment, * is the rest */
  const follow = at => {
    for (const [from, to] of rules) {
      const names = [], m = new RegExp("^" + from.replace(/:\w+|\*/g, n => (names.push(n === "*" ? ":splat" : n), n === "*" ? "(.*)" : "([^/]+)")) + "$").exec(at);
      if (m) return names.reduce((u, n, i) => u.replace(n, m[i + 1]), to);
    }
    return at;
  };
  for (const e of ready) for (const end of ["", "/"]) {
    const was = "/" + e.dir + (e.legacy ? "/q2" : "") + "/questions/6406531234" + end, now = follow(was);
    assert.equal(now, questionsOf(e) + "6406531234/");
    assert.ok(route.test(now) && dynamic(now) && !dynamic(was), "a redirect is read only where no function runs: " + was);
    assert.equal(follow(now), now);
  }
  assert.equal(follow(follow("/mlt/et/questions/7/")), "/q/mlt/endterm/7/");
  for (const at of ["/tds/et/", "/tds/et/study/", "/pyq/bsma1001/questions/"]) assert.equal(follow(at), at);
});

test("every redirect leaves a free address for a page that exists, and is published", () => {
  const rules = fs.readFileSync(path.join(root, "_redirects"), "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/));
  assert.ok(rules.length);
  for (const [from, to, code] of rules) {
    assert.equal(code, "301", from);
    if (from.includes(":")) { assert.match(real(to), require("../lib/seo-edge").route, from); continue; }
    assert.ok(fs.existsSync(path.join(root, to.replace(":splat", ""), "index.html")), from + " goes nowhere: " + to);
    assert.ok(!fs.existsSync(path.join(root, from.replace("*", ""), "index.html")), from + " hides a page");
  }
  assert.equal(require("../lib/publish").leftOut("_redirects"), null);
});

test("each subject without an older site at its root sends both spellings of the bare address to its End Term page", () => {
  const { loadCatalog } = require("../lib/catalog"), c = loadCatalog(path.join(root, "catalog.json"));
  const rules = new Map(fs.readFileSync(path.join(root, "_redirects"), "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/)));
  const taken = new Set(c.all.map(e => e.dir));   /* pdsa, mlt, mad1, mlf, java: their Quiz 2 sites are served there */
  for (const e of c.ready.filter(x => x.exam === "et")) {
    for (const from of ["/" + e.subject, "/" + e.subject + "/"]) assert.equal(rules.get(from), taken.has(e.subject) ? undefined : "/" + e.dir + "/", from);
  }
  for (const s of taken) assert.ok(!rules.has("/" + s) && !rules.has("/" + s + "/"), s + " is served, not redirected");
});
