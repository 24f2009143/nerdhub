"use strict";
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { hash } = require("./probes/units");
const { ROUTES } = require("../../engine/v1/core/router");
const { TYPES } = require("../../engine/v1/surfaces/_blocks");
const figures = require("../../engine/v1/surfaces/_interactive").TYPES;
const { parse } = require("./schema");
const root = path.resolve(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const files = (...globs) => git("ls-files", "-co", "--exclude-standard", "-z", "--", ...globs).split("\0").filter(Boolean).sort();
const load = name => parse(read("tools/features/" + name + ".json"));
const runtime = file => !file.includes("/tests/") && /\.(js|css)$/.test(file);
const normalized = file => read(file).replace(/\r\n/g, "\n").trim();
function fingerprints() {
  const source = files("engine/v1", "shared/exam-start.js", "tools/banks/lib/emit.js", "tools/banks/lib/canonical.js", "tools/banks/lib/exam-compiler.js",
    "tools/banks/lib/recap.js", "tools/banks/lib/et-*.js", "tools/lib/compile-exams.js", "tools/lib/exam-study.js",
    "tools/build-study.js", "dashboard.js", "pwa.js", "oppe/*.js").filter(runtime).filter(f => !f.includes("/vendor/"));
  const controls = source.flatMap(f => [...normalized(f).matchAll(/<(?:button|input|select|textarea|a\s)[^>]*>/g)].map(m => [f, m[0]]));
  const boot = read("engine/v1/boot.js");
  const registrations = ["OWNER", "MOVED", "FILES", "NAV", "MORE", "BOTTOM"].map(k => boot.split("const " + k + " = ")[1].split(";")[0]);
  const tabs = ["pdsa/js/pages1.js", "mlt/js/topic.js", ...["mlf", "java", "mad1"].map(s => s + "/js/pages-topic.js")]
    .map(f => read(f).match(/(?:var tabs=|const TABS = )\[\[.*?;/)?.[0]);
  const oppe = read("oppe/app.js").match(/const tabs = \{[\s\S]*?\n  \};/)[0];
  return { source: hash(source.map(f => [f, normalized(f)])), controls: hash(controls),
    registrations: hash([ROUTES, registrations, tabs, oppe, TYPES, figures]),
    storage: hash(require("../lib/catalog").exams.map(e => [e.id, read(e.dir + "/js/data/manifest.js").match(/"dataVersion":\s*(\d+)/)?.[1]])),
    spec: hash(["engine/v1/README.md", "tools/banks/README.md"].map(normalized)),
    fixtures: hash(files("engine/v1/tests/*.test.js", "tools/tests/features.test.js").map(normalized)) };
}
function newer(a, b) {
  const before = b.split(".").map(Number);
  for (const [i, n] of a.split(".").map(Number).entries()) if (n !== before[i]) return n > before[i];
  return false;
}
function inventory(m, receipt) {
  const errors = [], now = fingerprints(), links = load("registrations");
  for (const key of Object.keys(now)) if (receipt[key] !== now[key]) errors.push("unreviewed " + key + " change in tools/features/receipt.json");
  if (m.engine !== receipt.engine) errors.push("stale engine receipt");
  const expected = [...new Set(ROUTES.map(([name]) => name))].sort();
  if (hash(expected) !== hash(Object.keys(links.routes).sort())) errors.push("unmapped or removed router registration");
  const block = t => "block-" + t.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
  for (const id of [...Object.values(links).flatMap(x => Object.values(x)), ...TYPES.map(block), ...figures.map(t => "figure-" + t)]) {
    if (!m.registry[id]) errors.push("unregistered feature " + id);
  }
  let prior;
  try { prior = parse(git("show", "origin/main:tools/features/receipt.json")); } catch { /* first adoption or standalone checkout */ }
  if (prior && prior.source !== now.source) {
    if (!newer(m.engine, prior.engine)) errors.push("bump the engine version");
    if (prior.contract === receipt.contract || prior.spec === now.spec || prior.fixtures === now.fixtures) errors.push("update the contract, spec and consumer fixtures");
    if (prior.storage !== now.storage && receipt.migration?.storage !== now.storage) errors.push("storage migration review missing");
  }
  return errors;
}
function roadmap(m) {
  const lines = ["# Capability reviews", "", "Generated from the manifest. Each row counts explicit decisions across both targets.", "",
    "| Route | Live | Planned | Exempt |", "| --- | ---: | ---: | ---: |"];
  for (const [id, r] of Object.entries(m.routes)) {
    const cells = Object.values(r.public).concat(Object.values(r.hybrid));
    lines.push("| " + id + " | " + ["live", "planned", "exempt"].map(s => cells.filter(c => c.state === s).length).join(" | ") + " |");
  }
  return lines.join("\n") + "\n";
}
function docs(m) {
  const errors = [], owners = load("docs"), seen = new Set();
  const actual = files("*.md").filter(f => !/(^|\/)(vendor|node_modules)\//.test(f));
  for (const f of new Set([...actual, ...Object.keys(owners)])) {
    const rule = owners[f];
    if (!rule || !actual.includes(f)) { errors.push(f + ": update tools/features/docs.json"); continue; }
    if (!rule.owner || !rule.check || !owners[rule.canonical] || owners[rule.canonical].canonical !== rule.canonical ||
        rule.features.some(id => !m.registry[id]) || read(f).trimEnd().split("\n").length > rule.budget) errors.push(f + ": invalid owner, canonical path, feature or line budget");
    for (const key of rule.keys) { if (seen.has(key)) errors.push("duplicate governing key " + key); seen.add(key); }
  }
  if (read("tools/features/roadmap.md") !== roadmap(m)) errors.push("tools/features/roadmap.md: regenerate from manifest");
  return errors;
}
function releaseErrors(rows, env = process.env) {
  const errors = rows.filter(r => r.skip || !r.ok || /\d+ need packs/.test(r.detail)).map(r => "required check incomplete: " + r.name);
  const payload = JSON.stringify({ tree: git("rev-parse", "HEAD^{tree}"), packs: parse(read("packs.lock.json")).commit,
    contract: hash(load("manifest")), schema: hash(load("schema")), receipt: hash(load("receipt")) });
  if (git("status", "--porcelain")) errors.push("release needs a clean public tree");
  try {
    if (!crypto.verify(null, Buffer.from(payload), env.NERDHUB_REVIEW_PUBLIC_KEY, Buffer.from(env.NERDHUB_REVIEW_SIGNATURE, "base64"))) throw Error();
  } catch { errors.push("missing or invalid signed release evidence for " + payload); }
  return errors;
}
module.exports = { inventory, fingerprints, roadmap, docs, releaseErrors };
