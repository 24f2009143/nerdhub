"use strict";
/* pwa.js, the script every course page starts: what it fetches with the page, and what waits for the student's first touch. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../../pwa.js"), "utf8");
const SUBJECT = source.match(/\/\^\\\/\(([a-z0-9]+)\|/)[1];   /* the first course in its own list */

function page(online = true) {
  const heard = {}, fetched = [], noop = () => {};
  const listen = (type, fn) => (heard[type] ||= new Set()).add(fn);
  const box = {
    location: { pathname: "/" + SUBJECT + "/et/", hash: "", search: "", protocol: "https:" }, navigator: { onLine: online }, localStorage: { getItem: () => null, setItem: noop }, URLSearchParams,
    document: { querySelector: () => null, addEventListener: noop, createElement: () => ({}), head: { appendChild: file => { fetched.push(file.src); return file; } } },
    addEventListener: listen, removeEventListener: (type, fn) => heard[type]?.delete(fn)
  };
  box.window = box;
  vm.runInNewContext(source, box);
  return { box, fetched, touch: type => [...(heard[type] || [])].forEach(fn => fn({ target: { closest: () => null } })) };
}
const STUDIO = /\/(?:nudge|cat|studio|support)\.js$/;

test("a page load fetches no part of the studio", () => {
  assert.deepEqual(page().fetched.filter(src => STUDIO.test(src)), []);
});

/* shared/theme-boot.js is the one script every page has */
function boot(pathname, { online = true, framed = false, protocol = "https:" } = {}) {
  const heard = {}, later = [], fetched = [], noop = () => {};
  const element = { getAttribute: () => null, setAttribute: noop, appendChild: file => { if (file.src) fetched.push(file.src); } };
  const box = { location: { pathname, protocol }, navigator: { onLine: online }, localStorage: { length: 0, getItem: () => null }, MutationObserver: class { observe() {} }, setTimeout: (fn, ms) => later.push([fn, ms]),
    document: { documentElement: element, head: element, querySelector: () => null, createElement: () => ({}), addEventListener: noop }, addEventListener: (type, fn) => { heard[type] = fn; } };
  box.window = box; box.top = framed ? {} : box;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../../shared/theme-boot.js"), "utf8"), box);
  return { box, fetched, later, load: () => { heard.load?.(); later.splice(0).forEach(([fn]) => fn()); }, online: () => heard.online?.() };
}

test("the studio cat takes its place on every page, a moment after the page's own load", () => {
  for (const page of ["/", "/" + SUBJECT + "/et/", "/oppe/python/", "/cheatsheets/", "/iitm-bs/fees/", "/backers/"]) {
    const p = boot(page);
    assert.deepEqual(p.fetched, [], "nothing with the page: " + page);
    p.load();
    assert.deepEqual(p.fetched, ["/shared/nudge.js"], page);
  }
  for (const page of ["/backer/", "/privacy", "/terms.html", "/refunds", "/contact.html"]) { const p = boot(page); p.load(); assert.deepEqual(p.fetched, [], page); }
  for (const how of [{ framed: true }, { protocol: "file:" }]) { const p = boot("/", how); p.load(); assert.deepEqual(p.fetched, []); }
});

test("without a connection the cat waits for one", () => {
  const p = boot("/", { online: false });
  p.load();
  assert.deepEqual(p.fetched, []);
  p.box.navigator.onLine = true;
  p.online();
  assert.deepEqual(p.fetched, ["/shared/nudge.js"]);
});

test("calls made before analytics arrives wait in one short queue", () => {
  const { box } = page();
  box.nhTrack("a", { b: 1 });
  box.nhIdentify("u");
  assert.equal(box.nhq.map(([kind, args]) => kind + ":" + args[0]).join(), "track:a,identify:u");
  for (let i = 0; i < 400; i++) box.nhTrack("more");
  assert.equal(box.nhq.length, 300);
  box.nhq = null;   /* analytics.js has taken it */
  assert.doesNotThrow(() => box.nhTrack("late"));
});
