"use strict";
// Test the compiled topic. The Chrome driver blocks outside requests, including the embed.
const assert = require("node:assert/strict");
const path = require("node:path");
const { open } = require("../../../../tests/chrome");
const { exams } = require("../../../../tools/lib/catalog");

(async () => {
  const c = await open(path.resolve(__dirname, "../../../../dist"));
  try {
    for (const id of ["mlt-et", "pdsa-et", "mlf-et", "mad1-et"]) {
      const { dir } = exams.find(e => e.id === id);
      const topics = require("../../../../tools/banks/" + id + "/clips.json");
      const langs = ["english", "hinglish"];
      const [topic, clips] = Object.entries(topics).find(([, list]) =>
        langs.every(lang => list.some(v => v.lang === lang && v.startSec > 0)));
      for (const width of [360, 1280]) for (const dark of [false, true]) {
        const where = [id, topic, width, dark ? "dark" : "light"].join(" ");
        await c.size(width, 800);
        await c.dark(dark);
        await c.goto("/" + dir + "/#topic/" + topic, "document.querySelector('.nh-vids [data-vlang]')");
        await c.run("document.querySelector('.nh-vids').open = true");
        await c.until("document.querySelector('.nh-vids [data-vlang]').offsetWidth > 0");
        assert.equal(await c.run("matchMedia('(prefers-color-scheme: dark)').matches"), dark);
        for (const lang of [...langs, "english"]) {
          const v = clips.find(x => x.lang === lang && x.startSec > 0);
          const card = `document.querySelector('.nh-vids [data-lang="${lang}"] [data-play="${v.videoId}"][data-start="${v.startSec}"]').closest('li')`;
          const pick = `document.querySelector('.nh-vids [data-vlang="${lang}"]')`;
          await c.run(pick + ".click()");
          assert.equal(await c.run(pick + ".getAttribute('aria-pressed')"), "true", where);
          assert.equal(await c.run("document.querySelectorAll('.nh-vids iframe').length"), 0, where);
          assert.deepEqual(await c.run("[...document.querySelectorAll('.nh-clips li')].filter(el => el.offsetWidth).map(el => el.dataset.lang)"),
            clips.filter(x => x.lang === lang).map(x => x.lang), where);
          const note = await c.run(`[...${card}.querySelectorAll('.nh-clip-trap')].find(p => p.offsetWidth && p.textContent.startsWith('Watch out:'))?.innerText`);
          assert.equal(note, "Watch out: " + v.misses, where);
          await c.run(card + ".querySelector('[data-play]').click()");
          const src = await c.run(card + ".querySelector('iframe').src");
          assert.equal(src, `https://www.youtube-nocookie.com/embed/${v.videoId}?start=${v.startSec}&end=${v.endSec}&rel=0&autoplay=1`, where);
          assert.ok(await c.run("document.documentElement.scrollWidth <= innerWidth"), where);
        }
        await c.run("document.querySelector('.nh-vids summary').click()");
        await c.until("!document.querySelector('.nh-vids iframe')");
        assert.deepEqual(c.errors, []);
        console.log("PASS", where);
      }
    }
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
