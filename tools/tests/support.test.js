"use strict";
/* shared/support.js: every support address in one file, and a door only for an address that is there. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "../.."), read = file => fs.readFileSync(path.join(root, file), "utf8");
const box = { window: {}, URL };
vm.runInNewContext(read("shared/support.js"), box);
const { config, social, ASK, doors, publicUrl } = box.window.nhSupport, ids = list => [...list].map(door => door.id).join();

test("the doors are the ones the studio has: Razorpay, Dodo once it is set, GitHub Sponsors", () => {
  assert.equal(new URL(config.checkoutUrl).href, config.checkoutUrl);
  assert.equal(config.sponsorsUrl, "https://github.com/sponsors/krishnbhagat");
  assert.equal(ids(doors({ ...config, internationalUrl: "" })), "india,sponsors");
  const open = doors({ ...config, internationalUrl: "https://checkout.example/nerdhub" });
  assert.equal(ids(open), "india,abroad,sponsors", "one line opens it, between the other two");
  assert.match(open[1].title + open[1].note, /\$5–\$10.*outside India/);
  assert.match(open[0].title + open[0].note, /₹100.*India.*UPI/);
  assert.match(open[2].note, /Developers, alumni and companies.*open-source.*\$5–\$10/);
  assert.deepEqual({ ...ASK }, { rupees: "₹100", floor: "₹50", abroad: "$5–$10" });
});

test("an address that is empty, not https or carries a login has no door", () => {
  for (const url of ["", undefined, "soon", "http://a.example/", "javascript:alert(1)", "https://u:p@a.example/"]) {
    assert.equal(publicUrl(url), null, String(url));
    assert.equal(ids(doors({ checkoutUrl: url, internationalUrl: url, sponsorsUrl: url })), "");
  }
  assert.ok(!doors({ checkoutUrl: 'https://a.example/?q="x"' })[0].url.includes('"'));
  for (const [site, url] of Object.entries(social)) assert.ok(publicUrl(url), site);
});

test("no other script carries a support address of its own", () => {
  for (const file of ["shared/nudge.js", "shared/studio.js", "shared/cat.js", "shared/theme-boot.js", "pwa.js"])
    assert.doesNotMatch(read(file), /rzp\.io|github\.com\/|dodo|youtube\.com|x\.com\//i, file);
});

test("the repository's Sponsor button names the same account", () => {
  assert.match(read(".github/FUNDING.yml"), /^github: krishnbhagat$/m);
});
