#!/usr/bin/env node
"use strict";
/* node tools/build-degree.js write   writes /iitm-bs/ from tools/degree/
 * node tools/build-degree.js check   fails when a page on disk is not what the sources make */
const fs = require("node:fs"), path = require("node:path");
const { build, stale } = require("./lib/degree");
const root = path.resolve(__dirname, ".."), mode = process.argv[2];
if (mode === "write") {
  for (const [f, text] of build()) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), text); }
  console.log("wrote " + build().size + " files in iitm-bs/");
} else if (mode === "check") {
  const bad = stale(root);
  if (bad.length) { console.error("out of date, run node tools/build-degree.js write:\n  " + bad.join("\n  ")); process.exit(1); }
  console.log("iitm-bs/ is current");
} else { console.error("usage: node tools/build-degree.js write|check"); process.exit(2); }
