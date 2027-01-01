#!/usr/bin/env node
/* Update only the generated hub and catalog-owned outputs. No private sources needed: what this writes is the public half
 * (no past questions); tools/assemble-build.mjs writes the full pages and search index into the build. */
"use strict";
const fs = require("node:fs"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const { esc, marker, markAttr, page } = require("./lib/exam-pages");
const { generate } = require("./lib/generated");
const { sitemap, sitemapPaths } = require("./lib/sitemap");

const SKIP_DIRS = new Set(["tools", "tests", "node_modules", "dist", "public", "docs"]);
const NOT_SUBJECTS = new Set([...require("./lib/catalog").SHARED_DIRS, "cheatsheets"]);

/* The console on the hub: one key for each subject, by level, opening its End term. The function keys above it change what a key opens. */
function keypad(destinations) {
  const labels = { foundation: "Foundation", programming: "Programming", "data-science": "Data Science", degree: "Degree" };
  const home = new Map();
  for (const e of destinations) if (!home.has(e.subject) || e.exam === "et") home.set(e.subject, e);
  const rows = require("./lib/catalog").levels.map(level => {
    const list = [...home.values()].filter(e => e.level === level);
    if (!list.length) return "";
    return '        <p class="pad__label" id="pad-' + level + '">' + labels[level] + '</p>\n        <ul class="pad__row" aria-labelledby="pad-' + level + '">\n' + list.map(e => {
      const also = destinations.filter(o => o.subject === e.subject && o !== e).map(o => o.label);
      return '          <li><a class="pad__key" href="/' + e.dir + '/" data-subject="' + e.subject + '" data-home="/' + e.dir + '/" data-name="' + esc(e.title) + '" data-facts="' +
        esc(e.label + (e.questions ? " · " + e.questions + " past questions" : "") + (also.length ? " · also " + also.join(", ") : "")) + '"><b>' + esc(e.short) + "</b>" +
        (e.questions ? "<small>" + e.questions + "</small>" : "") + "</a></li>";
    }).join("\n") + "\n        </ul>";
  }).filter(Boolean);
  return "\n" + rows.join("\n") + "\n        ";
}

/* The hub: the exam links on each subject's card, and a plain card for a subject or OPPE course that has no designed one yet. */
function hub(html, destinations, oppes) {
  const start = "<!-- catalog:cards -->", end = "<!-- end catalog:cards -->";
  if (!html.includes(start) || !html.includes(end)) throw Error("index.html: missing catalog card markers");
  const chips = list => list.length === 1 && list[0].legacy ? '<span class="card__exam">' + esc(list[0].label) + "</span>"
    : list.map(e => '<a class="card__exam" href="/' + e.dir + '/" aria-label="' + esc(e.short + " " + e.label) + '">' + esc(e.label) + "</a>").join("");
  const progress = list => list.filter(e => e.progress).sort((a, b) => Number(b.legacy) - Number(a.legacy)).map(e =>
    '<div data-progress="' + e.dir + '" hidden><span class="card__done" hidden></span>' +
    '<div class="card__meter" role="progressbar" aria-label="' + esc(e.short + " " + e.label) + ' past questions solved" aria-valuemin="0" hidden><i class="card__tried"></i><i class="card__solved"></i></div></div>'
  ).join("");
  const order = ["q1", "q2", "et"], bySubject = new Map();
  for (const e of destinations) bySubject.set(e.subject, [...(bySubject.get(e.subject) || []), e]);
  const plain = [];
  for (const [subject, list] of bySubject) {
    list.sort((a, b) => order.indexOf(a.exam) - order.indexOf(b.exam));
    const head = new RegExp('(<div class="card__head"><h2 id="w-' + subject + '"[^>]*><a href="/' + subject + '/(?:[a-z0-9]+/)?">([^<]*)</a></h2>)(?:<(span|a) class="card__exam"[^>]*>[^<]*</\\3>)*');
    const m = head.exec(html);
    if (m) {
      html = html.replace(head, (_, open) => open + chips(list));
      const slots = new RegExp('(<li [^>]*data-subject="' + subject + '"[^>]*>[\\s\\S]*?</h2>[^\\n]*?</div>)(?:\\n          <div data-progress=[^\\n]*)?');
      html = html.replace(slots, (_, heading) => heading + "\n          " + progress(list));
      html = html.replace(new RegExp('data-subject="' + subject + '"(?: data-level="[^"]*")?(?: data-accent="[^"]*")?'), 'data-subject="' + subject + '" data-level="' + list[0].level + '" data-accent="' + list[0].accent + '"');
    } else {
      const e = list[0];
      plain.push('<li class="card" data-subject="' + subject + '" data-level="' + e.level + '" data-accent="' + e.accent + '"><div class="card__head"><h2 id="w-' + subject + '" tabindex="-1">' + esc(e.short) + "</h2>" + chips(list) +
        '</div>' + progress(list) + '<p class="card__line">' + esc(e.title) + "</p></li>");
    }
  }
  for (const e of oppes.filter(item => !html.includes('data-oppe="' + item.id + '"'))) plain.push('<li class="card"><div class="card__head"><h2>' + esc(e.short) + ' OPPE</h2></div><p class="card__line">' + esc(e.title + " · " + e.detail) +
    '</p><div class="card__actions"><a class="nh-btn nh-btn--primary card__go" href="/' + e.dir + '/">Open ' + esc(e.short) + " →</a></div></li>");
  return html.slice(0, html.indexOf(start) + start.length) + plain.map(c => "\n        " + c).join("") + html.slice(html.indexOf(end));
}

function run(write) {
  const catalog = require("./lib/catalog");
  const { exams, oppes, legacy, ready } = catalog;
  const search = require("./build-search");
  const publicTree = require("./lib/tree").openTree(root);
  const cli = path.join(__dirname, "banks/cli.js");
  const result = spawnSync(process.execPath, [cli, "check", "--quiet"], { encoding: "utf8" });
  if (result.status !== 0) throw Error((result.stdout + result.stderr).trim() || "Bank validation failed");
  const registered = new Set([...ready, ...oppes].map(e => e.dir));
  for (const parent of fs.readdirSync(root, { withFileTypes: true })) {
    if (!parent.isDirectory() || SKIP_DIRS.has(parent.name)) continue;
    const subdirs = parent.name === "oppe" ? fs.readdirSync(path.join(root, "oppe")) : [".", ...Object.keys(catalog.labels)];
    for (const sub of subdirs) {
      const dir = sub === "." ? parent.name : parent.name + "/" + sub;
      if (sub === "." && NOT_SUBJECTS.has(parent.name)) continue;
      if (!registered.has(dir) && fs.existsSync(path.join(root, dir, "index.html"))) {
        throw Error(dir + ": missing catalog registration");
      }
    }
  }
  const outputs = new Map();
  for (const e of oppes) {
    const file = e.dir + "/index.html";
    if (!read(file).trim()) throw Error(file + ": empty OPPE landing page");
  }
  // The pilot and legacy shell own their HTML. Only regenerate the script metadata.
  const destinations = exams.concat(legacy);
  const order = Object.keys(catalog.labels);
  destinations.sort((a, b) => order.indexOf(a.exam) - order.indexOf(b.exam));
  const targets = new Set();
  for (const e of destinations) {
    const prefix = e.dir + "/";
    const siblings = {};
    for (const other of destinations) {
      if (other.subject !== e.subject || other === e) continue;
      const url = path.posix.relative(e.dir, other.dir) + "/";
      if (other.exam === e.exam || siblings[other.exam] || url === "/") {
        throw Error(e.dir + ": invalid sibling " + other.dir);
      }
      const target = new URL(url, "https://local/" + prefix);
      if (target.pathname !== "/" + other.dir + "/") throw Error(e.dir + ": invalid destination " + url);
      targets.add(target.pathname.slice(1) + "index.html");
      siblings[other.exam] = { status: "elsewhere", url, label: other.label };
    }
    const file = prefix + "index.html";
    if (e.legacy || e.pilot) {
      const html = read(file);
      if (!html.trim()) throw Error(file + ": empty exam destination");
      // A legacy page with no other exam has nothing to link; one with other exams must load the adapter.
      if (e.legacy && !Object.keys(siblings).length) continue;
      const src = e.pilot ? "js/start.js" : "js/courses.js";
      const tag = '<script data-siblings="' + esc(JSON.stringify(siblings)) + '"' + (e.pilot ? markAttr(e) : "") + ' src="' + src + '"></script>';
      const updated = html.replace(/<script(?: data-siblings="[^"]*")?(?: data-mark="[^"]*")? src="([^"]+)"><\/script>/g,
        (original, path) => path === src ? tag : original);
      if (!updated.includes(tag) || !fs.existsSync(path.join(root, prefix, src))) throw Error(file + ": missing sibling adapter");
      outputs.set(file, updated);
    } else {
      outputs.set(file, page(e, siblings));
    }
  }
  const study = require("./build-study").buildStudy(publicTree, true);
  for (const [file, text] of study.files) outputs.set(file, text);
  for (const file of targets) {
    if (!(outputs.get(file) || read(file)).trim()) throw Error(file + ": missing exam destination");
  }
  const index = search.build(publicTree, true);
  if (new Set(index.map(r => r[4])).size !== index.length) throw Error("Duplicate search route");
  for (const [file, text] of search.files(index)) outputs.set(file, text);
  for (const [file, text] of generate(catalog, file => outputs.get(file) ?? read(file))) outputs.set(file, text);
  const { fill } = require("./lib/generated");
  const total = catalog.ready.reduce((sum, e) => sum + (e.questions || 0), 0);
  let front = hub(outputs.get("index.html"), destinations, oppes);
  front = fill(front, "keys", keypad(destinations), "index.html");
  front = fill(front, "total", total.toLocaleString("en-IN"), "index.html");
  outputs.set("index.html", front);
  const current = file => (fs.existsSync(path.join(root, file)) ? read(file) : null);
  const paths = sitemapPaths(catalog, study.files.keys());
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  outputs.set("sitemap.xml", sitemap(read("sitemap.xml"), paths, new Set(write ? paths.filter(p => outputs.has(p + "index.html") && outputs.get(p + "index.html") !== current(p + "index.html")) : []), today));
  const changed = [];
  for (const [file, text] of outputs) {
    const old = current(file);
    if (old === text) continue;
    if (old !== null && text.includes(marker) && !old.includes(marker)) throw Error(file + ": refusing to overwrite hand-authored page");
    changed.push(file);
  }
  if (!write && changed.length) throw Error("Run node tools/entries.js write for " + changed.join(", "));
  // a topic, a problem or an exam that is gone leaves no page behind
  const stale = legacy.concat(exams).flatMap(e => {
    const dir = path.join(root, e.dir, "study");
    return fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map(f => e.dir + "/study/" + f.split(path.sep).join("/")).filter(f => f.endsWith("/index.html")) : [];
  }).concat(fs.existsSync(path.join(root, search.SHARDS)) ? fs.readdirSync(path.join(root, search.SHARDS)).map(f => search.SHARDS + f) : [])
    .filter(f => fs.existsSync(path.join(root, f)) && !outputs.has(f));
  if (stale.length) throw Error("These pages are no longer generated; delete them: " + stale.join(", "));
  for (const file of changed) {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, outputs.get(file));
  }
}
try {
  if (!["check", "write"].includes(process.argv[2])) throw Error("Usage: node tools/entries.js check|write");
  run(process.argv[2] === "write");
} catch (err) { console.error(err.message); process.exitCode = 1; }
