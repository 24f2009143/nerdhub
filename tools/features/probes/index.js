"use strict";
const { course } = require("./course");
const { questions, records } = require("./questions");
const { measure, hash, digest, assess } = require("./units");
const names = require("./names.json"), legacy = require("./legacy.json"), privateOnly = new Set(require("./private.json"));
const catalog = require("../../lib/catalog");
const { ROUTES, createRouter } = require("../../../engine/v1/core/router");
const { openTree } = require("../../lib/tree");
const path = require("node:path");
const root = path.resolve(__dirname, "../../..");
const surfaces = {
  entry: "boot", resume: "core/store", theme: "core/theme", filter: "practice", pins: "pinned", mistakes: "mistakes",
  hub: "/index.html", "hub-search": "/search.js", transfer: "/shared/progress-transfer.js", "signed-out": "core/store",
  guide: "guide", art: "/shared/topic-art.js", sync: "/shared/exam-sync.js", reports: "core/report", tracking: "_qcard",
  ink: "/shared/writing.js", solve: "/shared/solve.js", pwa: "/pwa.js", pass: "/shared/founding-pass.js",
  weighting: "_charts", readiness: "home", "next-task": "home", "personal-date": "home", today: "today", panic: "panic",
  "panic-target": "panic", pace: "core/pacing", parked: "_nudge", scoreboard: "run", sprint: "run", tonight: "run",
  study: "/tools/lib/exam-study.js", roadmap: "_overview", "lesson-rail": "_lesson", classroom: "_classroom", revise: "topic",
  "question-link": "topic", practice: "practice", mock: "mock", history: "mistakes", doubt: "/engine/v1/ai/doubtDrawer.js",
  cover: "_qcard", "mistake-tags": "mistakes", offline: "settings", share: "share", backup: "settings", "mock-pacing": "mock", paper: "run"
};
const fileFor = name => name.startsWith("/") ? name.slice(1) : "engine/v1/" + (name === "boot" || name.startsWith("core/") ? "" : "surfaces/") + name + ".js";
function routes(c = catalog) {
  return [...c.ready.map(e => ({ ...e, adapter: e.legacy ? "legacy" : e.pilot ? "v1-own" : "v1" })),
    ...[{ id: "pdsa", dir: "oppe" }, ...c.oppes].map(e => ({ ...e, id: e.id + "-oppe", adapter: "oppe" }))];
}
function routerErrors(list = ROUTES, router = createRouter()) {
  const errors = [];
  for (const [name, pattern] of list) {
    const h = "#" + pattern.replace(/:(\w+)/g, (_, k) => k === "n" ? "1" : k + "-x");
    const a = router.parse(h), b = router.parse(router.format(a.name, a.params));
    if (!a.known || a.name !== name || a.hash !== h || hash(a.params) !== hash(b.params)) errors.push("lossy route " + pattern);
  }
  return errors;
}
function exampleErrors(bank, example) {
  return bank.some(q => example({ ...q, id: "unbound-" + q.id }) != null) ? ["reference keyed by position"] : [];
}
function coding(out, tree, e) {
  const { flag, units } = out;
  const bank = JSON.parse(tree.read(e.dir + "/bank.json")), { lessons } = require("../../../oppe/learn.js");
  const { example } = require("../../../oppe/examples.js"), { clips } = require("../../../oppe/clips.js");
  const { completePapers, variations } = require("../../../oppe/extensions.js");
  const app = tree.read(e.dir + "/app.js");
  for (const k of ["entry", "resume", "theme", "filter", "pins", "mistakes", "signed-out", "editor"]) flag(k, app.length && tree.exists(e.dir + "/index.html"), hash(app));
  for (const k of ["hub", "hub-search", "transfer"]) flag(k, tree.exists(fileFor(surfaces[k])));
  units("lessons", bank, q => lessons[q.pattern], q => lessons[q.pattern]);
  units("worked", bank, example, example, exampleErrors(bank, example));
  units("samples", bank, q => q.sample_input && q.sample_output && q.extra?.length && q.check?.length, q => [q.sample_input, q.sample_output, q.extra, q.check]);
  units("hints", bank, q => q.hint, q => q.hint);
  units("upsolve", bank, q => variations(q).length);
  for (const key of ["sets", "timed-code"]) flag(key, completePapers(bank).size);
  flag("distribution", tree.read("oppe/learn.js").includes("Practice distribution"));
  for (const key of ["bilingual", "lesson-clips", "video-window"]) units(key, bank, q =>
    ["hi", "en"].every(lang => {
      const v = clips[q.pattern]?.[lang];
      return v && lessons[q.pattern] && (key !== "video-window" || v.end > v.start);
    }), q => clips[q.pattern]);
}
function observe(e, tree, ledger) {
  const target = tree.packs ? "hybrid" : "public", out = measure(e.id, target), { cells, flag } = out;
  let stats = {};
  if (e.adapter === "oppe") coding(out, tree, e);
  else {
    const page = tree.read(e.dir + "/index.html"), dashboard = tree.read("dashboard.js");
    const key = e.legacy ? e.dir : e.pilot ? e.subject : e.id;
    const selector = 'data-progress="' + e.dir + '"';
    flag("dashboard", e.progress && tree.read("index.html").split(selector).length === 2 &&
      dashboard.includes('slug: "' + e.dir + '"' + (e.legacy ? "" : ', store: "' + key + '", exam: "' + e.exam + '"')), [key, e.questions]);
    flag("exam-switcher", catalog.ready.some(x => x.subject === e.subject && x.id !== e.id) && page.includes("data-siblings"));
    if (e.legacy) {
      // The older implementations have no v1 registrations. Bind their reviewed capabilities to the executable adapter and data.
      const folder = e.dir + "/js";
      const bindings = [page, ...tree.list(folder).filter(f => f.endsWith(".js")).map(f => tree.read(folder + "/" + f))];
      const fingerprint = hash(bindings);
      for (const k of legacy[e.id]) if (!cells[k]) flag(k, page.includes("js/") && bindings.length > 1, fingerprint);
    } else {
      const data = require("../../lib/compile-exams").compileExam(e, tree, !!tree.packs);
      const inv = course(out, e, data, tree);
      stats = questions(out, e, inv, data.APP, ledger);
      for (const [k, file] of Object.entries(surfaces)) flag(k, tree.exists(fileFor(file)), file);
    }
  }
  for (const k of Object.keys(names)) {
    if (!cells[k]) flag(k, false);
    if (!tree.packs && e.adapter !== "oppe" && privateOnly.has(k)) {
      if (cells[k].covered.length && !e.legacy && !surfaces[k]) cells[k].invalid.push("private coverage in public target");
      cells[k] = { ...cells[k], covered: [], visible: false, limited: false, artifacts: [] };
    }
  }
  return { cells, ...stats };
}
function evidence(manifest, baseline, packs, release = false) {
  const tree = openTree(root, packs), ledger = records(packs), errors = [], notes = [];
  const target = packs ? "hybrid" : "public";
  if (ledger.rows.concat(ledger.entries).some(r => !catalog.exams.some(e => e.id === r.exam))) errors.push("ledger has an unknown exam");
  for (const e of routes()) {
    const { cells, unresolved } = observe(e, tree, ledger);
    if (unresolved) (release ? errors : notes).push(e.id + ": " + unresolved + " disputes need private disposition");
    for (const [key, spec] of Object.entries(manifest.registry)) {
      const cell = cells[spec.probe], decision = manifest.routes[e.id][target][key];
      const why = assess(cell, decision, baseline[target][e.id]?.[key]);
      if (why) errors.push([e.id, target, key, decision.state, cell ? cell.covered.length + "/" + cell.eligible.length : "unknown",
        why, spec.spec, spec.owner, "node tools/features/check.js"].join(" · "));
    }
    for (const k of Object.keys(cells)) if (!manifest.registry[k]) errors.push("unregistered probe " + k);
  }
  return { errors, notes };
}
module.exports = { names, routes, routerErrors, observe, digest, evidence, exampleErrors, privateOnly };
