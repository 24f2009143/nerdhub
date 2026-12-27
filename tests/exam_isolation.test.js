"use strict";
/* Each exam of a subject keeps its own saved progress: resetting one, or restoring a backup into it, must not reach another.
 * Runs each v1 exam page's real starter script (which names its store) with the real engine store, and each Quiz 2 page's own
 * reset, all on one browser storage as on the live site. A new exam of these subjects is picked up from catalog.json. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ROOT = path.resolve(__dirname, "..");
const { createStore, memoryStorage } = require(path.join(ROOT, "engine/v1/core/store.js"));
const { merge } = require(path.join(ROOT, "engine/v1/core/merge.js"));

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const catalog = JSON.parse(read("catalog.json"));

/** what a v1 exam page hands the engine and the sync, by running its own scripts */
async function starter(route) {
  const tag = [...read(route + "/index.html").matchAll(/<script([^>]*?) src="([^"]+)"><\/script>/g)].find(m => /(^|\/)(exam-)?start\.js$/.test(m[2]));
  const attr = name => { const m = new RegExp("data-" + name + '="([^"]*)"').exec(tag[1]); return m ? m[1].replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&") : undefined; };
  const out = {};
  const box = { APP: {}, document: { currentScript: { dataset: { siblings: attr("siblings"), mark: attr("mark") } }, documentElement: { dataset: {}, setAttribute() {} } } };
  box.window = box; box.self = box;
  vm.createContext(box);
  const run = rel => vm.runInContext(read(rel), box, { filename: rel });
  run("shared/exam-sync.js");
  box.NHExamSync.start = (app, win, kind) => { out.sync = kind; };
  box.NHEngine = { start: o => { out.manifest = o.manifest; return Promise.resolve({}); } };
  run(route + "/js/data/manifest.js");
  if (tag[2].endsWith("exam-start.js")) run("shared/exam-start.js");
  else { run(route + "/js/sync.js"); run(route + "/js/start.js"); }
  await new Promise(setImmediate);   /* the sync starts once the engine has */
  return out;
}

/** the Quiz 2 page of a subject on `storage`: saves one answer and returns its own "reset everything" */
function quiz2(subject, storage) {
  const box = { localStorage: storage, document: { getElementById: () => null, createElement: () => ({}), addEventListener() {} }, addEventListener() {}, location: { hash: "" }, console };
  box.window = box; box.self = box;
  vm.createContext(box);
  const run = (rel, code = read(rel)) => vm.runInContext(code, box, { filename: rel });
  if (subject === "mlt") {
    /* its store is one block of engine.js; the rest of that file draws the page */
    const block = /const Store = \(function \(\) \{[\s\S]*?\n  \}\)\(\);/.exec(read("mlt/js/engine.js"))[0];
    box.dispatchEvent = () => {};
    box.CustomEvent = class {};
    const store = run("mlt/js/engine.js", block + "\nStore;");
    store.s.topics.zz = { read: { s1: 1 }, q: {}, pyq: {}, check: {}, concept: {} };
    store.save();
    return { key: "mltq2.v1", reset: () => store.resetAll() };
  }
  if (subject === "pdsa") {
    run("pdsa/js/core.js");
    box.PDSA.load().read["zz/1"] = 1; box.PDSA.save();
    /* its reset is the button's own handler in app.js */
    const handler = read("pdsa/js/app.js").split("\n").find(l => l.includes('$("#b-reset2").onclick'));
    const button = { dataset: { s: "1" } };
    Object.assign(box, { $: () => button, location: { reload() {} } });
    box.PDSA.marks = { clearReports() {} };
    run("pdsa/js/app.js", "var P = PDSA;\n" + handler);
    return { key: "pdsa-q2-v1", reset: () => button.onclick() };
  }
  box.APP = {};
  run(subject + "/js/data/manifest.js");
  run(subject + "/js/core.js");
  box.APP.load().read["zz:1"] = 1; box.APP.save();
  return { key: box.APP.storeKey(), reset: () => box.APP.resetState() };
}

/** every exam of one subject, each with progress saved, on one storage */
async function device(subject) {
  const storage = memoryStorage();
  const q2 = quiz2(subject.id, storage);
  const exams = await Promise.all(Object.entries(subject.exams).filter(([, e]) => e.engine !== "legacy" && e.status !== "planned").map(async ([exam, e]) => {
    const route = e.route || subject.id + "/" + exam, page = await starter(route);
    const store = createStore({ slug: page.manifest.slug, dataVersion: page.manifest.dataVersion || 1, legacyStorageKeys: page.manifest.legacyStorageKeys || [], storage, merge });
    store.update(s => { s.ans[exam + ":1"] = { n: 1, ok: true, t: 1, pyq: true }; });
    return { exam, route, page, store, key: "nerdhub:" + page.manifest.slug + ":v" + (page.manifest.dataVersion || 1) };
  }));
  const keys = [q2.key, ...exams.map(e => e.key)];
  return { storage, q2, exams, keys, held: except => Object.fromEntries(keys.filter(k => k !== except).map(k => [k, storage.getItem(k)])) };
}

const SUBJECTS = catalog.subjects.filter(s => Object.values(s.exams).some(e => e.engine === "legacy"));

test("the catalog still has the Quiz 2 pages of their own, so the checks below cannot pass by finding none", () => {
  assert.ok(SUBJECTS.length >= 5, "found " + SUBJECTS.map(s => s.id).join(", "));
});

for (const subject of SUBJECTS) {
  test(subject.id + ": every exam has its own storage key, with progress in it", async () => {
    const d = await device(subject);
    assert.ok(d.exams.length >= 1, "no v1 exam to compare with");
    assert.equal(new Set(d.keys).size, d.keys.length, "two exams share a key: " + d.keys.join(", "));
    d.keys.forEach(k => assert.ok(d.storage.getItem(k), "nothing saved under " + k));
  });

  test(subject.id + ": resetting Quiz 2 leaves every other exam's progress as it was", async () => {
    const d = await device(subject), before = d.held(d.q2.key);
    d.q2.reset();
    assert.deepEqual(d.held(d.q2.key), before);
  });

  test(subject.id + ": resetting another exam, or restoring a backup into it, leaves Quiz 2 and the rest as they were", async () => {
    const d = await device(subject);
    for (const e of d.exams) {
      const before = d.held(e.key), backup = e.store.export();
      e.store.reset();
      assert.deepEqual(d.held(e.key), before, e.exam + " reset");
      e.store.import(backup, { mode: "replace" });
      assert.deepEqual(d.held(e.key), before, e.exam + " restore");
    }
  });

  test(subject.id + ": every exam syncs to its own cloud record", async () => {
    const paths = (await device(subject)).exams.map(e => e.page.sync.path("u1").join("/"));
    assert.equal(new Set(paths).size, paths.length, paths.join(", "));
    /* MLT End term keeps its answers inside the Quiz 2 record users/{uid}: tests/mlt_reset.test.js holds that one */
    paths.forEach(p => assert.match(p, /^(progress\/u1\/exams\/[a-z0-9-]+|users\/u1)$/));
    assert.ok(!paths.includes(subject.id + "/u1"), "an exam syncs into the Quiz 2 collection");
  });
}
