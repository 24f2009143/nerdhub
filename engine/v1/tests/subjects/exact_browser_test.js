"use strict";
/* Built, locally served PYQs. Verify every exact visual family across 360px/1280px light/dark without recording bank text or ids. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { match } = require("../../surfaces/_recipes");
const { open } = require("../../../../tests/chrome");

const topics = [
  ["pdsa/et", "pd-strings"], ["pdsa/et", "pd-heaps"], ["pdsa/et", "pd-divide"], ["pdsa/et", "pd-linear"],
  ["pdsa/et", "pd-dp"], ["pdsa/et", "pd-greedy"], ["pdsa/et", "pd-trees"], ["pdsa/et", "pd-mst"],
  ["pdsa/et", "pd-paths"], ["pdsa/et", "pd-flows"], ["pdsa/et", "pd-graphs"],
  ["mlt/endterm", "et-clustering"], ["mlt/endterm", "et-estimation"], ["mlt/endterm", "et-svm"], ["mlt/endterm", "et-trees-knn"],
  ["mlf/et", "et-multivariable"], ["mlf/et", "et-distributions"], ["mlf/et", "et-eigen"], ["mlf/et", "et-probability"], ["mlf/et", "et-bounds"],
  ["mad1/et", "md-perf"], ["mad1/et", "md-frontend"],
  ["math2/et", "m2-orthogonality"], ["stats1/et", "s1-distributions"],
  ["math1/et", "m1-graphs"], ["math1/et", "m1-quadratics"],
  ["stats2/et", "s2-bayes"], ["stats2/et", "s2-testing"],
  ["dbms/et", "db-fd"], ["dbms/et", "db-index"], ["dbms/et", "db-query"], ["dbms/et", "db-storage"], ["dbms/et", "db-txn"],
  ["python/et", "py-dicts"], ["python/et", "py-lists"],
  ["sc/et", "sc-procs"],
  ["ba/et", "ba-assoc"], ["ba/et", "ba-hypothesis"], ["ba/et", "ba-logreg"],
  ["bdm/et", "bd-ops"],
  ["mlp/et", "mp-linear"], ["mlp/et", "mp-prep"]
];
const exact = "document.querySelectorAll('.nh-exact')";
const seen = new Set();
(async () => {
  const c = await open(path.resolve(process.argv[2] || path.join(__dirname, "../../../../dist")));
  try {
    for (const width of [360, 1280]) {
      await c.size(width, 820);
      for (const [course, topic] of topics) {
        const context = [topic, width].join(" ");
        await c.dark(false);
        await c.goto("/" + course + "/#topic/" + topic + "/pyqs", "document.querySelector('.nh-q[data-uid]')");
        // Select cases outside the page so the real reveal has to load the matcher.
        assert.equal(await c.run("!!NHEngine.recipes"), false, context + " eager matcher");
        const cases = await c.run(`Array.from(document.querySelectorAll(".nh-q[data-uid]"), card => nhApp.findQuestion(card.dataset.uid))`);
        const selected = cases.map(q => !q.viz && !!match(q));   /* a picture of its own comes first: tests/solution_picture_browser_test.js */
        const count = await c.run(`(() => {
          let n = 0;
          const selected = ${JSON.stringify(selected)};
          for (const [i, card] of [...document.querySelectorAll(".nh-q[data-uid]")].entries()) {
            if (!selected[i]) continue;
            const q = nhApp.findQuestion(card.dataset.uid);
            if (nhApp.isReserved(q)) throw Error("reserved");
            card.querySelector("[data-act=hint]")?.click();
            if (card.querySelector("[data-visual=exact]")) throw Error("early visual");
            card.querySelector("[data-act=show]").click();
            n++;
          }
          return n;
        })()`);
        if (!count) continue;
        await c.until(exact + ".length === " + count);
        await c.until("window.anime && document.fonts.status === 'loaded'");
        /* the theme is an attribute of the open page: both are checked on one load */
        for (const dark of [false, true]) {
        await c.dark(dark);
        const kinds = await c.run(`(() => {
          const out = {};
          for (const [i, el] of [...${exact}].entries()) {
            const card = el.closest(".nh-q"), kind = NHEngine.recipes.match(nhApp.findQuestion(card.dataset.uid)).kind;
            if (card.querySelector(".nh-lent") || !el.offsetWidth || el.scrollWidth > el.clientWidth + 1) throw Error(kind + " layout");
            const range = el.querySelector("input[type=range]");
            if (range) {
              for (let k = 1; k <= +range.max; k++) {
                range.value = k;
                range.dispatchEvent(new Event("input", { bubbles: true }));
                const svg = el.querySelector("svg.nh-plot");
                if (+el.dataset.i !== k - 1 || !svg || !svg.getAttribute("aria-label") || /NaN|Infinity|undefined/.test(svg.outerHTML)) throw Error(kind + " frame " + k);
              }
              el.querySelector("[data-a=reset]").click();
              if (+range.max >= 2) {
                el.querySelector("[data-a=next]").click();
                if (el.dataset.i !== "1") throw Error(kind + " next");
              }
            } else {
              const svg = el.querySelector("svg.nh-plot");
              if (!svg || !svg.getAttribute("aria-label") || /NaN|Infinity|undefined/.test(svg.outerHTML)) throw Error(kind + " single frame");
            }
            out[kind] = (out[kind] || 0) + 1;
          }
          if (document.documentElement.scrollWidth > innerWidth) throw Error("page overflow");
          return out;
        })()`);
        for (const k of Object.keys(kinds)) seen.add(k);
        assert.deepEqual(c.errors, [], context);
        console.log("PASS", context, dark ? "dark" : "light", count, Object.keys(kinds).join(","));
        }
      }
    }
    console.log("VERIFIED KINDS (" + seen.size + "):", [...seen].sort().join(", "));
    assert.ok(seen.size >= 40, "expected >= 40 distinct visual kinds verified in Chrome, got " + seen.size);
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
