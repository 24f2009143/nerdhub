"use strict";
// The built topic carries Recap. All four viewport/theme combinations use one brokered browser.
const assert = require("node:assert/strict");
const path = require("node:path");
const { open } = require("../../../../tests/chrome");

(async () => {
  const c = await open(path.resolve(__dirname, "../../../../dist"));
  const panel = "document.querySelector('.nh-recap')";
  const state = "nhApp.store.get()";
  try {
    for (const width of [360, 1280]) for (const dark of [false, true]) {
      await c.size(width, 740);
      await c.dark(dark);
      for (const [course, id] of [["mlf", "et-pca"], ["java", "jv-objects"], ["mad1", "md-security"]]) {
        const url = "/" + course + "/et/#topic/" + id;
        await c.goto(url + "/recap", panel);
        const errors = await c.run(`(() => {
          const main = ${panel}, bad = [];
          if (document.documentElement.scrollWidth > innerWidth) bad.push("overflow");
          if (main.querySelector(".katex-error, .nh-flow, video, .nh-words")) bad.push("unexpected content");
          if (main.querySelectorAll("a[href$='/pyqs']").length !== 2 || main.querySelector("a").getBoundingClientRect().bottom > innerHeight) bad.push("paper shortcut");
          if (document.querySelectorAll(".nh-tabs").length !== 1 || [...document.querySelectorAll(".nh-tabs a")].map(a => a.dataset.tab).join("|") !== "learn|pyqs|revise" ||
              document.querySelector(".nh-tabs [data-tab=recap]") || !document.querySelector(".nh-tabs [data-tab=learn][aria-current]")) bad.push("tabs");
          for (const b of document.querySelectorAll(".nh-tabs a, .nh-recap a, .nh-recap summary")) {
            if (b.offsetParent && b.getBoundingClientRect().height < 44) bad.push(b.textContent);
          }
          return bad;
        })()`);
        assert.deepEqual(errors, [], url + " " + width + " " + dark + " " + errors);
        if (course === "mlf") {
          const before = await c.run(`JSON.stringify([${state}.read,${state}.ans])`);
          await c.run(`(${panel}.querySelector("summary").click(),true)`);
          await c.until(`${panel}.querySelector("form")`);
          await c.run(`(() => {
            const f = ${panel}.querySelector("form"), a = f.querySelector("input[type=text]");
            if (a) { a.value="-987654"; a.dispatchEvent(new Event("input", {bubbles:true})); }
            else f.querySelector(".nh-opt input").click();
            f.requestSubmit(); return true;
          })()`);
          await c.until(`Object.keys(${state}.flash).length > 0`);
          assert.equal(await c.run(`JSON.stringify([${state}.read,${state}.ans])`), before);
          await c.run(`(nhApp.store.update(s=>{s.read["et-pca:covariance-matrix"]=Date.now()-31*86400000}),true)`);
          await c.goto(url, "document.querySelector('.nh-btn-primary[href$=\"/recap\"]')");
        }
        assert.deepEqual(c.errors, []);
      }
    }
    console.log("PASS Recap, 3 pilots at 360 and 1280 in light and dark");
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
