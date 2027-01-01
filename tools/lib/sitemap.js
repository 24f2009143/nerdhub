"use strict";
const fs = require("node:fs"), path = require("node:path");
/* sitemap.xml: the hub, every exam in catalog.json, the guide, the Key Ledger, OPPE, and every generated study page. */
const calculatorPaths = [
  "tools/end-term/",
  "tools/grade/",
  "tools/cgpa/",
  "tools/passing-marks/",
  "qualifier/",
  "tools/grade/math1/",
  "tools/grade/english1/",
  "tools/grade/ct/",
  "tools/grade/stats1/",
  "tools/grade/math2/",
  "tools/grade/english2/",
  "tools/grade/python/",
  "tools/grade/stats2/",
  "tools/grade/mlf/",
  "tools/grade/mlt/",
  "tools/grade/mlp/",
  "tools/grade/bdm/",
  "tools/grade/ba/",
  "tools/grade/tds/",
  "tools/grade/pdsa/",
  "tools/grade/dbms/",
  "tools/grade/mad1/",
  "tools/grade/java/",
  "tools/grade/sc/",
  "tools/grade/mad2/"
];
const HOST = "https://nerdhub.tech/";

/** the paths to list, in order. files: names of the generated study pages */
function sitemapPaths(catalog, files) {
  const study = [...files].filter(f => /(?:^|\/)important-topics\/index\.html$/.test(f) || /\/study\/.*index\.html$|\/study\/index\.html$/.test(f)).map(f => f.slice(0, -"index.html".length)).sort();
  return ["", ...catalog.ready.map(e => e.dir + "/"), "guide/", "key-ledger/", "oppe/", ...catalog.oppes.map(e => e.dir + "/"), ...study, ...calculatorPaths];
}

/** the sitemap for these paths. A date is kept from the old one; today is given to paths in `changed`; a page with neither has none */
function sitemap(old, paths, changed = new Set(), today = "") {
  if (new Set(paths).size !== paths.length) throw Error("sitemap.xml: a page is listed twice");
  const dates = new Map([...old.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + paths.map(p => {
    const date = changed.has(p) ? today : dates.get(HOST + p);
    return "  <url><loc>" + HOST + p + "</loc>" + (date ? "<lastmod>" + date + "</lastmod>" : "") + "</url>\n";
  }).join("") + "</urlset>\n";
}

/** a subject's formula sheet is a page kept in this repository */
const hasSheet = subject => fs.existsSync(path.join(__dirname, "../..", subject, "formula-sheet/index.html"));
/** the cheat sheet hub, the tools list and every formula sheet: they have a sitemap of their own */
const sheetPaths = catalog => ["cheatsheets/", "tools/", ...catalog.ready.filter(e => e.exam === "et" && hasSheet(e.subject)).map(e => e.subject + "/formula-sheet/")];

module.exports = { sitemap, sitemapPaths, sheetPaths, hasSheet, calculatorPaths };
