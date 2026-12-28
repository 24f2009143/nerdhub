#!/usr/bin/env node
/* Every page of the public build (no private packs) in a real browser, at 360 px and 1280 px, light and dark: it loads, asks for
 * nothing outside the site or missing from it, logs no error, and does not scroll sideways. This is the browser check CI runs,
 * so what it prints comes from public files only. It refuses a build that was made with the packs.
 *
 *   NERDHUB_PACKS_DIR= NERDHUB_BUILD_OUT=/tmp/public node tools/assemble-build.mjs
 *   node tests/public_layout.js /tmp/public [--shard 1/4] */
"use strict";
const fs = require("node:fs"), path = require("node:path");
const { open } = require("./chrome.js");
const { privateBuildFiles, walk } = require("../tools/lib/packs.js");

const root = path.resolve(process.argv[2] || "dist");
const shard = (process.argv.includes("--shard") ? process.argv[process.argv.indexOf("--shard") + 1] : "1/1").split("/").map(Number);
const SIZES = [[360, 740], [1280, 900]];
/* two frames after the fonts: the layout is then what a person sees */
const LOOK = `document.fonts.ready.then(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(
  document.documentElement.scrollWidth - document.documentElement.clientWidth)))))`;

(async () => {
  const files = walk(root);
  const secret = privateBuildFiles(files, f => fs.readFileSync(path.join(root, f), "utf8"));
  if (secret.length) throw new Error("this build holds private files (" + secret.length + "): build it with NERDHUB_PACKS_DIR=");
  const pages = files.filter(f => /(^|\/)index\.html$/.test(f)).map(f => "/" + f.replace(/index\.html$/, "")).sort()
    .filter((_, i) => i % shard[1] === shard[0] - 1);
  if (!pages.length) throw new Error("no pages under " + root);
  const c = await open(root), problems = [];
  let checks = 0;
  try {
    for (const [width, height] of SIZES) {
      await c.size(width, height);
      for (const page of pages) {
        c.errors.length = 0;
        const bad = why => problems.push(`${page} at ${width}px: ${why}`);
        try {
          await c.dark(false);
          await c.goto(page);
          for (const theme of ["light", "dark"]) {
            await c.dark(theme === "dark");
            const over = await c.run(LOOK);
            checks++;
            if (over > 1) bad(`${theme}: the page scrolls sideways by ${over}px`);
          }
        } catch (e) { bad(e.message.split("\n")[0]); }
        for (const e of new Set(c.errors)) bad(e.split("\n")[0]);
      }
    }
  } finally { await c.close(); }
  for (const p of problems.slice(0, 80)) console.log("FAIL " + p);
  console.log(`public_layout: ${pages.length} pages, ${checks} checks, ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(2); });
