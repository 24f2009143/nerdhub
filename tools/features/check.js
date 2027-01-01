"use strict";
const fs = require("node:fs"), path = require("node:path");
const { parse, validate } = require("./schema");
const { routes, names, routerErrors, privateOnly, evidence } = require("./probes");
const { hash } = require("./probes/units");
const { packsDir } = require("../lib/packs");
const { inventory, docs, releaseErrors } = require("./inventory");
const root = path.resolve(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const load = file => parse(read("tools/features/" + file + ".json"));
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const same = (a, b) => JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort());
/* what an exam that opens with past questions alone may still be missing. The evidence check fails it as soon as one unit of any of them exists. */
const QUESTIONS_ONLY = new Set(["teach-before-ask", "recap", "proof"]);
function rules(m, roster = routes(), day = today(), review = load("review")) {
  const errors = validate(m, load("schema"));
  if (errors.length) return errors;
  const { registry, routes: map } = m, done = new Set(), active = new Set(), anchors = new Map();
  if (m.engine !== read("engine/v1/boot.js").match(/const VERSION = "([^"]+)"/)?.[1]) errors.push("engine VERSION mismatch");
  if (!same(registry, names)) errors.push("registry and named probes differ");
  if (!same(map, Object.fromEntries(roster.map(e => [e.id, true])))) errors.push("catalog and manifest route IDs differ");
  function visit(id) {
    if (done.has(id)) return;
    if (active.has(id)) { errors.push("dependency cycle at " + id); return; }
    if (!Object.hasOwn(registry, id)) { errors.push("unknown dependency " + id); return; }
    active.add(id);
    const f = registry[id];
    if (f.probe !== id || !Object.hasOwn(review.owners, f.owner)) errors.push(id + ": unknown owner or probe");
    if (!anchors.has(f.spec)) {
      const [file, anchor] = f.spec.split("#");
      const exists = !file.includes("..") && fs.existsSync(path.join(root, file)) &&
        read(file).split("\n").some(line => /^#+ /.test(line) && line.replace(/^#+ /, "").toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-") === anchor);
      anchors.set(f.spec, exists);
      if (!exists) errors.push("missing spec " + f.spec);
    }
    f.depends.forEach(visit);
    active.delete(id);
    done.add(id);
  }
  Object.keys(registry).forEach(visit);
  for (const e of roster) {
    const route = map[e.id];
    if (!route || route.adapter !== e.adapter) { errors.push(e.id + ": adapter missing or wrong"); continue; }
    const v1 = e.adapter.startsWith("v1"), written = !["oppe", "arena"].includes(e.adapter);
    for (const target of ["public", "hybrid"]) {
      const cells = route[target];
      if (!same(cells, registry)) { errors.push(e.id + "/" + target + ": decision keys differ"); continue; }
      for (const [id, d] of Object.entries(cells)) {
        const f = registry[id], fail = why => errors.push([e.id, target, id, why].join("/"));
        if (f.owner !== d.owner || !Object.hasOwn(review.owners, d.owner)) fail("unknown owner");
        if (/\b(todo|tbd|placeholder|fixme|unknown|lorem)\b/i.test(d.reason) || new Set(d.reason.trim()).size < 5) fail("placeholder reason");
        if (d.review < day || d.due && (d.due < day || d.review > d.due)) fail("review or due date expired or out of order");
        if (d.ticket && review.tickets[d.ticket]?.owner !== d.owner) fail("unresolved ticket");
        if (d.approval && !Object.hasOwn(review.scopes, d.approval)) fail("unresolved scope");
        const applicable = ["entry", "resume", "hub", "signed-out"].includes(id) || (id === "samples" && !written) ||
          (written && id === "dashboard") || (v1 && (["teach-before-ask", "recap", "week-map"].includes(id) || (id === "problem-link" && cells.upsolve?.state === "live") ||
          (target === "hybrid" && ["bank", "pyq-injection", "protected", "grading", "proof", "history"].includes(id))));
        if (applicable && d.approval !== "questions-only" && (f.policy !== "required" || d.state !== "live")) fail("required capability");
        if (target === "public" && written && privateOnly.has(id) && d.surface !== "hidden") fail("private surface");
        if (d.approval === "single-exam" && roster.some(x => x.subject === e.subject && x.id !== e.id)) fail("sibling exists");
        if (d.approval === "questions-only" && !(e.tier === "A" && QUESTIONS_ONLY.has(id))) fail("invalid questions-only exemption");
        if (d.approval === "public-only" && target !== "public") fail("invalid public exemption");
        if (d.approval === "legacy-scope" && !e.legacy) fail("invalid legacy exemption");
        if (d.surface !== "hidden") for (const dep of f.depends) {
          if (!cells[dep] || cells[dep].surface === "hidden") fail("missing dependency " + dep);
        }
      }
    }
  }
  return errors;
}
function contract() {
  const m = load("manifest"), baseline = load("baseline"), receipt = load("receipt");
  const errors = [...rules(m), ...routerErrors(), ...inventory(m, receipt), ...docs(m)];
  if (receipt.contract !== hash(m) || receipt.baseline !== hash(baseline)) errors.push("feature contract or baseline changed without a matching review receipt");
  if (!errors.length) errors.push(...evidence(m, baseline, null).errors);
  return { errors, detail: Object.keys(m.routes).length + " routes × " + Object.keys(m.registry).length + " features × 2 targets, public checked" };
}
function hybrid(packs, release) {
  if (!packs) throw Error("hybrid evidence needs packs");
  const result = evidence(load("manifest"), load("baseline"), packs, release);
  return { ...result, detail: "hybrid registrations and stable bindings, " + result.notes.length + " open reviews" };
}
module.exports = { rules, contract, hybrid, releaseErrors, load, today };
if (require.main === module) {
  const packs = packsDir(), result = contract();
  if (!result.errors.length && packs) {
    const full = hybrid(packs, false);
    result.errors.push(...full.errors);
    console.log(full.detail, ...full.notes);
  } else if (!packs) console.log("SKIP hybrid evidence (no packs)");
  if (result.errors.length) { console.error(result.errors.slice(0, 30).join("\n")); process.exitCode = 1; }
  else console.log(result.detail);
}
