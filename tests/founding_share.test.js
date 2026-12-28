"use strict";
/* shared/founding-pass.js: the links its Share buttons give out, and which clicks it answers. The page is stubbed. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");

const SOURCE = fs.readFileSync(path.join(__dirname, "../shared/founding-pass.js"), "utf8");

function load(href, cache) {
  const listeners = [], shared = [], at = new URL(href);
  const location = { href, origin: at.origin, pathname: at.pathname, search: at.search, hash: at.hash };
  const stored = new Map(cache ? [["nh:fp:v1", JSON.stringify(cache)]] : []);
  const window = { location };
  const document = { readyState: "loading", body: null, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, addEventListener: (type, fn) => listeners.push({ type, fn }) };
  const navigator = { userAgent: "node", share: d => { shared.push(d.url); return Promise.resolve(); } };
  const localStorage = { getItem: k => (stored.has(k) ? stored.get(k) : null), setItem: (k, v) => stored.set(k, String(v)), removeItem: k => stored.delete(k) };
  vm.runInNewContext(SOURCE, { window, document, location, navigator, localStorage, URL, URLSearchParams, setTimeout, clearTimeout, Date, console });
  const click = node => {
    const event = { target: node, stopped: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() { this.stopped = true; } };
    listeners.filter(l => l.type === "click").forEach(l => l.fn(event));
    return event;
  };
  return { share: rel => window.NH_FP.shareUrl(rel), click, shared };
}
/* an element that matches the selectors listed, standing in for closest() */
const button = (selectors, link) => {
  const node = { getAttribute: () => link };
  node.closest = s => (selectors.includes(s) ? node : null);
  return node;
};
const SIGNED_IN = { inviteCode: "KMNPQRST", passesEarned: 1, passesAllocated: 0, subjectPasses: {}, allAccessPasses: 0, monthKey: "2000-01", monthCount: 0, monthSubs: [] };

test("a shared page address keeps its path and #hash and leaves the sender's query behind", () => {
  const page = "https://nerdhub.tech/dbms/et/?inv=ABCDEFGH&sub=mlt&utm_source=share&utm_campaign=x&fbclid=1&guide=1&import=1#topic/sql";
  assert.equal(load(page).share(), "https://nerdhub.tech/dbms/et/?utm_source=share#topic/sql");
  assert.equal(load(page, SIGNED_IN).share(), "https://nerdhub.tech/dbms/et/?inv=KMNPQRST#topic/sql");
});

test("a shared MLT question keeps ?pyq= and its topic, however it was reached", () => {
  const page = "https://nerdhub.tech/mlt/?pyq=12&inv=ABCDEFGH#t-knn";
  assert.equal(load(page).share(), "https://nerdhub.tech/mlt/?pyq=12&utm_source=share#t-knn");
  assert.equal(load(page, SIGNED_IN).share("?pyq=34#t-svm"), "https://nerdhub.tech/mlt/?pyq=34&inv=KMNPQRST#t-svm");
  assert.equal(load("https://nerdhub.tech/mad1/?pyq=12").share("#pyq/e1:9"), "https://nerdhub.tech/mad1/?utm_source=share#pyq/e1:9");
  assert.equal(load("https://nerdhub.tech/mlt/?pyq=%3Cx%3E").share(), "https://nerdhub.tech/mlt/?utm_source=share");
});

test("Share on a question card is answered; the study planner's and Mistakes' own share buttons are left alone", () => {
  const page = load("https://nerdhub.tech/dbms/et/");
  const card = page.click(button(["button.nh-qshare[data-share]", "[data-share]"], "#pyq/e1:9"));
  assert.ok(card.prevented && card.stopped);
  assert.deepEqual(page.shared, ["https://nerdhub.tech/dbms/et/?utm_source=share#pyq/e1:9"]);
  for (const token of ["day", "triage", "mistakes"]) {
    const own = page.click(button(["[data-share]"], token));
    assert.ok(!own.prevented && !own.stopped, token + " reaches its own handler");
  }
  assert.equal(page.shared.length, 1);
});
