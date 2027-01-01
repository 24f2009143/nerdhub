"use strict";
/* Run on the hashed build. Keep every viewport/theme pair even in the fast suite. */
const assert = require("node:assert/strict");
const path = require("node:path"), fs = require("node:fs");
const { open } = require("./chrome");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const revise = "/pdsa/et/#topic/pd-analysis/revise";
const sheet = "document.querySelector('.nh-idea [data-drill]')";
const maps = require("../tools/lib/catalog").exams.filter(e => !e.legacy && e.exam === "et").map(e => e.dir);
(async () => {
  const c = await open(path.join(__dirname, "../dist"));
  const check = async name => {
    await c.run("document.fonts.ready.then(()=>true)");
    assert.deepEqual(c.errors, [], name);
    assert.ok(await c.run("document.documentElement.scrollWidth <= document.documentElement.clientWidth && !document.querySelector('[data-retry], .katex-error')"), name);
    if (shots) {
      fs.mkdirSync(shots, { recursive: true });
      await c.shot(path.join(shots, name + ".png"));
    }
  };
  const click = selector => c.run('document.querySelector(' + JSON.stringify(selector) + ').click()');
  try {
    /* formulas longer than the line: a list of numbers, relational algebra, a class name in a rule. Every step and hint is open. */
    for (const width of [1280, 360]) for (const [course, topic] of [["pdsa", "pd-strings"], ["dbms", "db-algebra"], ["mlp", "mp-metrics"], ["python", "py-recursion"]]) {
      const name = "long-formulas-" + course + "-" + width;
      await c.size(width, width === 360 ? 740 : 860);
      await c.goto("/" + course + "/et/?w=" + width + "#topic/" + topic + "/pyqs", "document.querySelector('.nh-q[data-uid]')");
      const opened = await c.run(`(()=>{const list=[...document.querySelectorAll('.nh-q[data-uid]')];
        for(const q of list){for(let n=0,b;n<9&&(b=q.querySelector('[data-act=hint]'));n++)b.click();q.querySelector('[data-act=show]')?.click()}return list.length})()`);
      await c.until("document.querySelectorAll('.nh-q .nh-steps').length >= " + Math.ceil(opened / 2));
      await c.run("document.querySelectorAll('.nh-q [data-act=allsteps]').forEach(b=>b.click())");
      await check(name);
    }
    for (const width of [1280, 360]) for (const dark of [false, true]) {
      const tag = width + (dark ? "-dark" : "-light");
      await c.size(width, width === 360 ? 740 : 860);
      await c.dark(dark);
      await c.goto(revise, sheet);
      await check("sheet-" + tag);
      await c.idle(250); assert.ok(!c.network().urls.some(url => url.includes("/surfaces/cheat.js")), "no loose override");
      assert.ok(await c.run(`!document.querySelector('.nh-sheet-views, .nh-deck, .nh-drill .nh-q') &&
        !/Exam question:|In plain words:|Ten times\\./.test(document.querySelector('#nh-main').innerText)`));
      await click('[data-a="hide"]');
      const shown = "[...document.querySelectorAll('.nh-idea > [data-ans]')].filter(el=>el.getClientRects().length).length";
      assert.equal(await c.run(shown), 0);
      await click("[data-reveal]");
      assert.equal(await c.run(shown), 1);
      await click('[data-a="hide"]');
      await click(".nh-idea [data-drill]");
      await c.until("document.querySelector('.nh-drill .nh-q')");
      await c.until("navigator.serviceWorker.controller");
      /* Simulate an old, unversioned API left by a previous visit. */
      await c.run(`(async()=>{
        const cache = await caches.open((await caches.keys()).find(k=>k.startsWith('nerdhub-v')));
        await cache.put('/engine/v1/surfaces/cheat.js', new Response('NHEngine.surfaces.cheat = {};', {headers:{'Content-Type':'text/javascript'}}));
        window.beforeRefresh = true;
      })()`);
      await c.send("Page.reload");
      await c.until("!window.beforeRefresh && " + sheet);
      for (const old of ["teacher", "revise/flashcards"]) {
        await c.run('location.hash="#topic/pd-analysis/' + old + '"');
        await c.until("location.hash === '#topic/pd-analysis/revise' && " + sheet);
      }
      await c.run("location.hash='#pinned'");
      await c.until("nhApp.route().name === 'pinned' && document.querySelector('#nh-main:not([aria-busy]) h1')");
      await c.run("location.hash='#topic/pd-analysis/revise'");
      await c.until(sheet);
      await c.idle(250); assert.ok(!c.network().urls.some(url => url.includes("/surfaces/cheat.js")), "no loose override after pinned");
      for (const course of maps) {
        await c.goto("/" + course + "/", "document.querySelector('.nh-mapbox svg')");
        await c.run("document.querySelector('.nh-mapbox').scrollIntoView({block:'center',behavior:'instant'})");
        assert.equal(await c.run("document.documentElement.dataset.theme"), dark ? "dark" : "light");
        await check(course.split("/")[0] + "-" + tag);
        const count = await c.run("nhApp.manifest.topics.filter(t=>t.status==='ready').length");
        const stats = await c.run(`(()=>{
          const map = [...document.querySelectorAll('.nh-map')].find(m=>m.getClientRects().length);
          const nodes = [...map.querySelectorAll('[data-map]')], bounds = map.getBoundingClientRect();
          const boxes = nodes.map(n=>n.getBoundingClientRect()), panel = map.closest('.nh-mapbox').getBoundingClientRect();
          const bar = Math.max(0, ...[...document.querySelectorAll('.nh-top')].map(t=>t.getBoundingClientRect().bottom));
          return [nodes.length,
            map.querySelectorAll('.nh-map-ring').length===nodes.length && map.querySelectorAll('.nh-map-flag').length===1,
            map.querySelectorAll('.nh-map-e line[data-from]').length > 0,
            boxes.every(b=>b.left>=bounds.left-1 && b.right<=bounds.right+1 && b.bottom<=bounds.bottom+1 && b.top>=bounds.top-1),
            innerWidth < 700 || panel.height <= innerHeight - bar];
        })()`);
        assert.deepEqual(stats, [count, true, true, true, true], course + " " + tag);
        const node = (width === 360 ? ".nh-map-tall" : ".nh-map-wide") + " [data-map]";
        await c.run('document.querySelector("' + node + '").dispatchEvent(new PointerEvent("pointerover",{bubbles:true,pointerType:"mouse"}))');
        await c.until("document.querySelector('.nh-mapbox[data-focus] [data-chosen=true]')");
        await c.run('document.querySelector("' + node + '").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))');
        await c.run('document.querySelector("' + node + '").focus()');
        await c.until("document.querySelector('.nh-mapinfo:not([hidden]) a')");
        if (course === "pdsa/et") {
          if (shots) await c.shot(path.join(shots, "path-" + tag + ".png"));
          assert.ok(await c.run("document.querySelectorAll('.nh-map-e [data-rel]').length > 2"));
        }
        await c.key("Escape");
        await c.until("!document.querySelector('.nh-mapbox[data-focus]')");
      }
      console.log("PASS " + tag + " revision, refresh, bookmarks and " + maps.length + " maps");
    }
  } finally { await c.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
