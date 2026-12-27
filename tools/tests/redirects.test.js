/* _redirects forwards an address that has no page to one that does. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");

test("every redirect leaves a free address for a page that exists, and is published", () => {
  const rules = fs.readFileSync(path.join(root, "_redirects"), "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/));
  assert.ok(rules.length);
  for (const [from, to, code] of rules) {
    assert.equal(code, "301", from);
    assert.ok(fs.existsSync(path.join(root, to.replace(":splat", ""), "index.html")), from + " goes nowhere: " + to);
    assert.ok(!fs.existsSync(path.join(root, from.replace("*", ""), "index.html")), from + " hides a page");
  }
  assert.equal(require("../lib/publish").leftOut("_redirects"), null);
});
