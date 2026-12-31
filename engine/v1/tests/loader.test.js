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
const STUDIO = /\/(?:nudge|cat|studio)\.js$/;

test("a page load fetches no part of the studio", () => {
  assert.deepEqual(page().fetched.filter(src => STUDIO.test(src)), []);
});

test("the first touch of any kind fetches the study nudge, once", () => {
  for (const type of ["click", "keydown", "pointerdown", "wheel"]) {
    const p = page();
    p.touch(type);
    for (const again of ["click", "keydown", "pointerdown", "wheel"]) p.touch(again);
    assert.deepEqual(p.fetched.filter(src => STUDIO.test(src)), ["/shared/nudge.js"], type);
  }
});

test("without a connection it waits for a later touch", () => {
  const p = page(false);
  p.touch("click");
  assert.equal(p.fetched.some(src => STUDIO.test(src)), false);
  p.box.navigator.onLine = true;
  p.touch("wheel");
  assert.equal(p.fetched.filter(src => STUDIO.test(src)).length, 1);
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
