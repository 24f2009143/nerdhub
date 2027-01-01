"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { ready, exams } = require("./catalog");
const { readEntries } = require("./key-ledger");
const { load } = require("../build-search");
const { collect } = require("./seo-data");
const landing = require("./seo-landing");
const edge = require("./seo-edge");
const { sitemap } = require("./sitemap");
const { HOST } = require("./study-html");

function routes() {
  const include = ["/e/*", "/nb/*", ...ready.map(e => "/" + e.dir + (e.legacy ? "/q2" : "") + "/questions/*"),
    ...exams.map(e => "/key-ledger/" + e.id + "/*")];
  // Scope by prefix. A global /*.js exclusion would break the dynamic /nb/a.js proxy.
  const exclude = ["/assets/*", "/icons/*", "/engine/*", "/shared/*", ...[
    "mjs", "css", "png", "jpg", "jpeg", "webp", "svg", "avif", "gif", "ico", "xml", "woff", "woff2", "wasm", "pdf"
  ].map(ext => "/*." + ext)];
  if (include.length + exclude.length > 100) throw Error("Pages route limit exceeded");
  return JSON.stringify({ version: 1, include, exclude }, null, 2) + "\n";
}
function maps(urls) {
  const files = new Map(), children = ["sitemap.xml"];
  for (const name of ["questions", "disputes"]) {
    const group = urls.filter(u => u.startsWith("/key-ledger/") === (name === "disputes")).sort();
    for (let i = 0; i < group.length; i += 2000) {
      const file = "sitemap-" + name + "-" + (1 + i / 2000) + ".xml";
      children.push(file);
      files.set(file, sitemap("", group.slice(i, i + 2000).map(u => u.slice(1))));
    }
  }
  files.set("sitemap-index.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    children.map(f => "  <sitemap><loc>" + HOST + "/" + f + "</loc></sitemap>\n").join("") + "</sitemapindex>\n");
  return files;
}
function publish(tree, live) {
  const write = (file, text) => {
    if (Buffer.byteLength(text) > 25 * 1024 * 1024) throw Error("Oversize asset " + file);
    fs.writeFileSync(path.join(tree.root, file), text);
  };
  const ledger = new Map(readEntries(tree, exams).map(x => [x.exam + "/" + x.id, x]));
  const box = { PDSA: { topics: {} } };
  box.window = box;
  if (live) for (const file of ["pdsa/js/core.js", "pdsa/js/blocks.js"]) vm.runInNewContext(tree.read(file), box, { filename: file });
  const shards = new Map(), urls = [];
  for (const e of ready) {
    const data = load(e.dir, tree, !live);
    const { topics, pages } = collect(e, data, ledger, box.PDSA);
    const file = e.dir + "/index.html";
    write(file, landing.exam(tree.read(file), e, topics, live));
    for (const [url, record] of pages) {
      const key = edge.shard(url);
      if (!shards.has(key)) shards.set(key, {});
      if (shards.get(key)[url]) throw Error("Duplicate SEO URL " + url);
      shards.get(key)[url] = record;
      if (!record.to) urls.push(url);
    }
  }
  if (urls.filter(u => u.startsWith("/key-ledger/")).length !== ledger.size) throw Error("Unmatched or held ledger entry");
  write("oppe/index.html", landing.oppe(tree.read("oppe/index.html"), JSON.parse(tree.read("oppe/bank.json"))));
  fs.mkdirSync(path.join(tree.root, "assets/seo"), { recursive: true });
  for (const [file, rows] of shards) write(file, JSON.stringify(rows));
  for (const [file, xml] of maps(urls)) write(file, xml);
  write("_routes.json", routes());
  const count = fs.readdirSync(tree.root, { recursive: true, withFileTypes: true }).filter(x => !x.isDirectory()).length;
  if (count >= 20000) throw Error("Pages file budget exceeded: " + count);
  console.log("SEO: " + urls.length + " canonical pages in " + shards.size + " shards, " + count + " total deployment files");
}

// Resolve only concrete records, including redirects, never a whole URL prefix.
function verify(dir, files, errors) {
  const read = f => fs.readFileSync(path.join(dir, f), "utf8");
  const all = new Set(), canonical = new Set(), refs = [];
  const bad = reason => errors.push("links: SEO " + reason);
  try {
    if (read("_routes.json") !== routes()) bad("route rules differ from the catalog");
    const prefixes = JSON.parse(routes()).include.map(x => x.slice(1, -1));
    for (const f of files) {
      if (prefixes.some(prefix => f.startsWith(prefix))) bad("static file inside function namespace " + f);
      if (!/^assets\/seo\/\d+\.json$/.test(f)) continue;
      for (const [url, r] of Object.entries(JSON.parse(read(f)))) {
        if (!edge.route.test(url) || edge.shard(url) !== f || all.has(url)) bad("invalid record " + url);
        all.add(url);
        if (r.to) { refs.push(r.to.split("#")[0]); continue; }
        canonical.add(url);
        if (!r.question || !r.solution || !r.jump.startsWith(r.home) || !files.has(r.home.slice(1) + "index.html") ||
            !edge.render(url, r).includes('rel="canonical" href="' + HOST + url + '"')) bad("incomplete record " + url);
        for (const [to] of r.related) refs.push(to);
        if (r.cross) refs.push(r.cross.split("#")[0]);
      }
    }
    for (const u of refs) if (!canonical.has(u)) bad("missing target " + u);
    for (const [f, xml] of maps([...canonical])) if (read(f) !== xml) bad("incorrect " + f);
  } catch (err) { bad(err.message); }
  return all;
}
module.exports = { publish, verify, maps, routes };
