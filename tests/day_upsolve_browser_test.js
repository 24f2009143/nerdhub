"use strict";
// Run against the assembled hybrid site with a new, dark-OS Chrome profile.
const { open } = require("./chrome");
const { exams, legacy, exam } = require("../tools/lib/catalog");
const path = require("node:path"), fs = require("node:fs"), assert = require("node:assert/strict");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const mlt = "/" + exam("mlt-et").dir + "/";
const ready = "document.querySelector('#nh-main:not([aria-busy]) h1')";
const strip = ".nh-pyq-mode", link = strip + " a[href^='#upsolve/']";
const sample = `window.framesSeen = 0; window.darkFrame = false;
  requestAnimationFrame(function check() {
    const root = document.documentElement;
    if (root && getComputedStyle(root).getPropertyValue('--nh-canvas')) {
      framesSeen++;
      if (getComputedStyle(root).colorScheme === 'dark' || root.dataset.theme === 'dark') darkFrame = true;
    }
    requestAnimationFrame(check);
  });`;

(async () => {
  const c = await open(path.resolve(__dirname, "../dist"));
  const see = async (selector, name) => {
    await c.until(`document.querySelector("${selector}")?.getBoundingClientRect().height > 0`);
    await c.run(`document.fonts.ready.then(() => document.querySelector("${selector}").scrollIntoView({block:"center",behavior:"instant"}))`);
    assert.ok(await c.run(`document.documentElement.scrollWidth <= document.documentElement.clientWidth && [...document.querySelectorAll("${selector}")].every(a=>{
      const b=a.getBoundingClientRect();return b.left>=0 && b.right<=innerWidth && b.top>=0 && b.bottom<=innerHeight
    })`), name);
    if (shots) {
      fs.mkdirSync(shots, { recursive: true });
      await c.shot(path.join(shots, name + ".png"));
    }
  };
  const visit = async (url, signal) => {
    await c.goto(url, signal);
    await c.until("framesSeen > 0");
    assert.equal(await c.run("matchMedia('(prefers-color-scheme: dark)').matches && !darkFrame && getComputedStyle(document.documentElement).colorScheme === 'light'"), true, url);
  };
  try {
    await c.osDark(true);
    const hook = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: sample });
    for (const width of [1280, 360]) {
      await c.size(width, width === 360 ? 740 : 900);
      await visit("/");
      await see(".hub-header", "day-" + width);
      await c.until("navigator.serviceWorker.controller");
      for (const e of [...legacy, ...exams.filter(e => e.exam === "et")]) {
        await visit("/" + e.dir + "/", e.legacy ? "document.documentElement.dataset.theme" : ready);
        if (!e.legacy) assert.equal(await c.run("document.querySelectorAll('.nh-hero a[href=\"#upsolve\"]').length"), Number(e.id === "mlt-et"), e.id);
      }
      console.log("PASS day from first frame on dark OS, hub, Quiz 2 and End Term", width);
    }
    for (const e of [...legacy, exam("pdsa-et")]) {
      const url = "/" + e.dir + "/";
      await c.goto(url, e.legacy ? "document.documentElement.dataset.theme" : ready);
      await c.run(`document.querySelector('${e.legacy ? "#b-theme,#btn-theme,#tb-theme" : "[data-tool=theme]"}').click()`);
      await c.until("document.documentElement.dataset.theme === 'dark'");
      await c.osDark(false);
      await c.goto(url);
      await c.until("document.documentElement.dataset.theme === 'dark'");
      assert.equal(await c.run("getComputedStyle(document.documentElement).colorScheme"), "dark", url);
      await c.osDark(true);
    }
    console.log("PASS saved dark toggles survive light OS reloads");
    for (const width of [1280, 360]) for (const mode of ["light", "dark"]) {
      const tag = width + "-" + mode;
      await c.size(width, width === 360 ? 740 : 900);
      await c.goto(mlt, ready);
      await c.run(`nhApp.setTheme("${mode}")`);
      await see(".nh-hero a[href='#upsolve']", "home-" + tag);
      const topics = await c.run("Object.entries(nhApp.manifest.upsolve.topics)");
      for (const [id, n] of topics) {
        await c.run(`location.hash = "#topic/${id}/pyqs"`);
        await c.until(`document.querySelector(".nh-pyq-mode a[href='#upsolve/${id}']")?.innerText === "Upsolve ${n}"`);
        assert.ok(await c.run(`document.querySelector("${link}").offsetWidth > 0 && document.querySelectorAll(".nh-thead .nh-tabs a").length === 3`), id);
      }
      assert.ok(await c.run("!nhApp.data.upsolve"));
      await see(link, "pyqs-" + tag);
      const quick = ".nh-pyq-mode a[href$='/test']";
      if (await c.run(`!!document.querySelector("${quick}")`)) {
        await c.run(`document.querySelector("${quick}").click()`);
        await c.until(`document.querySelector("${quick}")?.ariaCurrent === 'page'`);
        await see(link, "quick-" + tag);
      }
      await c.run(`document.querySelector("${link}").click()`);
      await c.until("document.querySelector('[data-up-q]')");
      assert.ok(await c.run(`document.querySelector("${link}").ariaCurrent === 'page' && !document.querySelector('[data-nav=practice][aria-current]') && !!document.querySelector('[data-nav=home][aria-current]')`));
      await see(link, "upsolve-" + tag);
      console.log("PASS", tag, topics.length, "MLT topic links, three tabs, home and nav");
    }
    assert.deepEqual(c.errors, []);
    await c.send("Page.removeScriptToEvaluateOnNewDocument", hook);
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
