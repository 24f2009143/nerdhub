"use strict";
/* Built, locally served PYQs. Resolve examples from the current packs without recording any question text or ids. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { open } = require("../../../../tests/chrome");

const topics = [
  ["pdsa/et", "pd-strings", 23], ["pdsa/et", "pd-heaps", 8], ["mlt/endterm", "et-clustering", 4],
  ["mlf/et", "et-multivariable", 6], ["mad1/et", "md-perf", 5]
];
const exact = "document.querySelectorAll('.nh-exact')";
(async () => {
  const c = await open(path.resolve(__dirname, "../../../../dist"));
  try {
    for (const width of [360, 1280]) for (const dark of [false, true]) {
      await c.size(width, 820);
      await c.dark(dark);
      for (const [course, topic, expected] of topics) {
        const context = [topic, width, dark ? "dark" : "light"].join(" ");
        await c.goto("/" + course + "/#topic/" + topic + "/pyqs", "document.querySelector('.nh-q[data-uid]')");
        assert.equal(c.network().urls.some(url => url.includes("/diagrams.")), false, context);
        const count = await c.run(`(() => {
          let n = 0;
          for (const card of document.querySelectorAll(".nh-q[data-uid]")) {
            const q = nhApp.findQuestion(card.dataset.uid);
            if (!NHEngine.recipes.match(q)) continue;
            if (nhApp.isReserved(q)) throw Error("reserved");
            card.querySelector("[data-act=hint]")?.click();
            if (card.querySelector("[data-visual=exact]")) throw Error("early visual");
            card.querySelector("[data-act=show]").click();
            n++;
          }
          return n;
        })()`);
        assert.equal(count, expected, context);
        await c.until(exact + ".length === " + count);
        await c.until("window.anime && document.fonts.status === 'loaded'");
        assert.equal(c.network().urls.filter(url => url.includes("/diagrams.")).length, 1, context);
        const kinds = await c.run(`(() => {
          const samples = {};
          for (const [i, el] of [...${exact}].entries()) {
            const card = el.closest(".nh-q"), kind = NHEngine.recipes.match(nhApp.findQuestion(card.dataset.uid)).kind;
            if (card.querySelector(".nh-lent") || !el.offsetWidth || el.scrollWidth > el.clientWidth + 1) throw Error(kind + " layout");
            const range = el.querySelector("input[type=range]");
            for (let k = 1; k <= +range.max; k++) {
              range.value = k;
              range.dispatchEvent(new Event("input", { bubbles: true }));
              const svg = el.querySelector("svg.nh-plot");
              if (+el.dataset.i !== k - 1 || !svg || !svg.getAttribute("aria-label") || /NaN|Infinity|undefined/.test(svg.outerHTML)) throw Error(kind + " frame " + k);
            }
            el.querySelector("[data-a=reset]").click();
            if (el.dataset.i !== "0") throw Error(kind + " reset");
            el.querySelector("[data-a=next]").click();
            if (el.dataset.i !== "1") throw Error(kind + " next");
            if (samples[kind] == null || kind !== "descent") samples[kind] = i;
          }
          if (document.documentElement.scrollWidth > innerWidth) throw Error("page overflow");
          return samples;
        })()`);
        await c.until(`[...${exact}].every(el => !el.__motion.busy())`);
        for (const [kind, i] of Object.entries(kinds)) {
          const el = exact + "[" + i + "]";
          await c.run(`(() => { const w = ${el}; w.focus({preventScroll:true}); w.scrollIntoView({block:"center",behavior:"instant"}); })()`);
          const jumps = { nearest: 3, prefix: 4, rolling: 1 };
          const moves = jumps[kind] || 1;
          for (let k = 0; k < moves; k++) await c.key("ArrowRight");
          await c.until(el + ".dataset.i === '" + (moves + 1) + "' && !" + el + ".__motion.busy()");
          if (process.env.NH_SHOTS) await c.shot(path.join(process.env.NH_SHOTS, kind + "-" + width + "-" + dark + ".png"));
        }
        if (topic === "pd-strings") {
          const el = exact + "[" + kinds.rolling + "]";
          const card = el + ".closest('.nh-q')";
          const press = selector => c.run(card + ".querySelector('" + selector + "').click()");
          await press("[data-act=view][data-view=steps]");
          assert.ok(await c.run(el + ".offsetWidth === 0"));
          await press("[data-act=view][data-view=visual]");
          assert.ok(await c.run(el + ".offsetWidth > 0"));
          await press("[data-act=view][data-view=split]");
          await press("[data-act=step]");
          await c.until(exact + ".length === " + count + " && " + el + ".dataset.i === '2'");
          if (width === 360 && !dark) {
            await press("[data-a=play]");
            await c.until(el + ".dataset.i === '3'");
            await press("[data-a=play]");
            await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
            await press("[data-a=next]");
            assert.ok(await c.run(el + ".dataset.i === '4' && !" + el + ".__motion.busy()"));
            await c.dark(dark);
          }
        }
        assert.deepEqual(c.errors, [], context);
        console.log("PASS", context, count);
      }
    }
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
