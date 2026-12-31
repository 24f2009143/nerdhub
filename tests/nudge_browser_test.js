"use strict";
/* The study nudge (shared/nudge.js) on a built course: it costs a page load nothing, asks for one thing at a time, keeps out of timed
 * papers and unanswered questions, and remembers. Usage: node tests/nudge_browser_test.js [--shots dir] */
const assert = require("node:assert/strict"), path = require("node:path"), fs = require("node:fs");
const { open } = require("./chrome");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const HOUR = 3600000, DEEP = { lessons: 9, pyqs: 90, minutes: 300 };

(async () => {
  const c = await open(path.join(__dirname, "../dist"));
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const stored = name => c.run("JSON.parse(localStorage.getItem('nh:nudge:" + name + "'))");
  const card = "document.querySelector('.nudge .kbcat-says')?.textContent";
  /* a clean browser with this much study behind it, on a page the student has already touched */
  async function at(hash, keys = {}) {
    await c.goto("/privacy.html", "document.body");
    await c.run("(()=>{localStorage.clear();const k=" + JSON.stringify(keys) + ";for(const n in k)localStorage.setItem(n,typeof k[n]==='string'?k[n]:JSON.stringify(k[n]))})()");
    await c.goto("/pdsa/et/" + hash, "document.querySelector('#nh-main h1,#nh-main h2')");
    await c.run("document.querySelector('h1,h2').click()");
    await c.until("window.nhNudge");
  }
  const quiet = async why => { await wait(2300); assert.equal(await c.run("!!document.querySelector('.nudge')"), false, why); };
  try {
    await c.send("Network.setBypassServiceWorker", { bypass: true });
    for (const width of [360, 1280]) for (const dark of [false, true]) {
      const label = width + "-" + (dark ? "dark" : "light");
      const look = async name => {
        const box = await c.run("(()=>{const r=document.querySelector('.nudge').getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('.nudge nav :is(a,button),.nudge-close')].every(e=>{const b=e.getBoundingClientRect();return b.height>=44&&e.scrollWidth<=e.clientWidth})]})()");
        assert.deepEqual(box, [true, true, true, true, true, true], name + " " + label);
        if (shots) { fs.mkdirSync(shots, { recursive: true }); await wait(400); await c.shot(path.join(shots, name + "-" + label + ".png")); }
      };
      await c.size(width, width === 360 ? 740 : 800);
      await c.dark(dark);
      await c.goto("/pdsa/et/", "document.querySelector('.nh-act-panic')");
      await wait(400);
      assert.ok(!c.network().urls.some(url => /\/shared\/(?:nudge|cat|studio)\./.test(url)), "nothing of it is part of the page load");

      /* one finished lesson: community, and not a word about money */
      await at("#home");
      await quiet("nothing is earned yet");
      await c.run("nhTrack('lesson_completed',{already_read:false})");
      await c.until(card);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.nudge nav a')].map(a=>new URL(a.href).hostname)"), ["www.reddit.com", "x.com", "github.com"]);
      assert.equal(await c.run("document.querySelectorAll('.nudge').length+'/'+!!document.querySelector('.nudge [data-studio]')+'/'+document.querySelectorAll('.nudge-mark svg').length"), "1/false/3");
      await look("community");
      await c.run("document.querySelector('.nudge-close').click()");
      await c.until("!document.querySelector('.nudge')");
      const seen = await stored("community");
      assert.ok(seen.n === 1 && !seen.done && Date.now() - seen.at < 20000);
      await c.run("location.hash='#cheat'"); await quiet("dismissed means dismissed");
      if (width === 1280 && !dark) {
        /* a tap is remembered for good */
        await at("#home", { "nh:nudge:work": { pyqs: 5 } });
        await c.until(card);
        await c.run("(()=>{const a=document.querySelector('.nudge nav a');a.addEventListener('click',e=>e.preventDefault());a.click()})()");
        assert.equal((await stored("community")).done, 1);
      }

      /* much later: the Backer Club, alone, with one button that opens the sliders */
      await at("#home", { "nh:nudge:work": DEEP, "nh:nudge:community": { n: 1, at: Date.now() - 30*HOUR } });
      await c.until(card);
      assert.equal(await c.run("document.querySelectorAll('.nudge nav > *').length+'/'+document.querySelectorAll('.nudge a').length+'/'+!!document.querySelector('.nudge nav [data-studio]')"), "1/0/true");
      await look("backer");
      await c.run("document.querySelector('.nudge [data-studio]').click()");
      await c.until("document.querySelector('.studio-buckets')");
      assert.equal(await c.run("!!document.querySelector('.nudge:not([hidden])')"), false);
      assert.equal((await stored("community")).n, 1, "the two are counted apart");
      assert.equal((await stored("backer")).n, 1);
    }

    /* ---------- where it never speaks ---------- */
    const due = { "nh:nudge:work": DEEP };
    for (const hash of ["#mock", "#sprint", "#panic", "#practice"]) { await at(hash, due); await quiet(hash); }
    /* a running paper reports its own questions: they neither count nor open a pause */
    await at("#home", { "nh:nudge:work": { pyqs: 4 } });
    await c.run("nhTrack('mock_started',{});nhTrack('pyq_answered',{});nhTrack('pyq_answered',{})");
    await c.run("location.hash='#cheat'"); await quiet("a paper is running");
    assert.equal((await stored("work")).pyqs, 4);
    await c.run("nhTrack('mock_completed',{});nhTrack('pyq_answered',{});location.hash='#home'");
    await c.until(card);
    await c.run("location.hash='#practice'"); await c.until("!document.querySelector('.nudge')");

    await at("#home", { ...due, "nh:studio:backer": "1", "nh:studio:community": "1" });
    await quiet("nothing left to ask");
    assert.deepEqual(c.errors, []);
    console.log("Study nudge browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
