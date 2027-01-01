"use strict";
/* The study nudge (shared/nudge.js) on a built course: it costs a page load nothing, asks for one thing at a time, keeps out of timed
 * papers and unanswered questions, and remembers. Closed, it becomes the cat on the right edge, which brings the same card back. Usage: node tests/nudge_browser_test.js [--shots dir] */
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
  const tap = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))");
  const perched = "(p=>!!p&&!p.matches('.is-away')&&getComputedStyle(p).visibility==='visible')(document.querySelector('.nudge-perch'))";
  /* what the cat on the edge covers once it has stopped moving: it hugs the right edge, clears the phone's bar and touches no line of text */
  const perch = () => c.run(`(async()=>{
    const p=document.querySelector('.nudge-perch'),b=p.querySelector('button'),wide=document.documentElement.clientWidth;
    await Promise.allSettled(p.getAnimations({subtree:true}).map(a=>a.finished));
    const r=b.getBoundingClientRect(),tucked=p.classList.contains('is-tucked'),art=b.querySelector('svg').getBoundingClientRect(),bar=document.querySelector('.nh-bottom,.nh-qnav')?.getBoundingClientRect();
    const left=tucked?wide-parseFloat(getComputedStyle(p).getPropertyValue('--ears')):r.left,range=document.createRange(),over=[];
    const walk=document.createTreeWalker(document.querySelector('#nh-main'),NodeFilter.SHOW_TEXT);
    for(let n;n=walk.nextNode();)if(n.data.trim()&&n.parentElement.checkVisibility()){range.selectNodeContents(n);for(const l of range.getClientRects())if(l.width>1&&l.right>left&&l.left<r.right&&l.top<r.bottom&&l.bottom>r.top)over.push(n.data.trim().slice(0,30))}
    return {tucked,edge:Math.round(r.right)===wide,shows:art.left<wide-8,clearOfBar:!bar||!bar.height||r.bottom<=bar.top,onScreen:r.top>=0&&r.bottom<=innerHeight,overflow:document.documentElement.scrollWidth-wide,over,name:b.ariaLabel}})()`);
  const quiet = async why => { await wait(2300); assert.equal(await c.run("!!document.querySelector('.nudge')"), false, why); };
  try {
    await c.send("Network.setBypassServiceWorker", { bypass: true });
    for (const width of [360, 1280]) for (const dark of [false, true]) {
      const label = width + "-" + (dark ? "dark" : "light");
      const look = async name => {
        const box = await c.run("(()=>{const r=document.querySelector('.nudge').getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,document.documentElement.scrollWidth<=document.documentElement.clientWidth,[...document.querySelectorAll('.nudge nav :is(a,button),.nudge-close')].every(e=>{const b=e.getBoundingClientRect();return b.height>=44&&e.scrollWidth<=e.clientWidth})]})()");
        assert.deepEqual(box, [true, true, true, true, true, true], name + " " + label);
        if (shots) { fs.mkdirSync(shots, { recursive: true }); await wait(400); await c.shot(path.join(shots, name + "-" + label + ".png")); }
      };
      await c.size(width, width === 360 ? 740 : 800);
      await c.dark(dark);
      await c.goto("/pdsa/et/", "document.querySelector('.nh-act-panic')");
      await wait(400);
      await c.idle(250); assert.ok(!c.network().urls.some(url => /\/shared\/(?:nudge|cat|studio)\./.test(url)), "nothing of it is part of the page load");

      /* one finished lesson: community, and not a word about money */
      await at("#home");
      await quiet("nothing is earned yet");
      await c.run("nhTrack('lesson_completed',{already_read:false})");
      await c.until(card);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.nudge nav a')].map(a=>new URL(a.href).hostname)"), ["www.reddit.com", "x.com", "github.com", "www.linkedin.com"]);
      assert.equal(await c.run("document.querySelectorAll('.nudge').length+'/'+!!document.querySelector('.nudge [data-studio]')+'/'+document.querySelectorAll('.nudge-mark svg').length"), "1/false/4");
      await look("community");
      await tap(".nudge-close");
      await c.until("!document.querySelector('.nudge')");
      const seen = await stored("community");
      /* it moves to the right edge, says where it went, and stops talking */
      await c.until(perched + "&&nhCat.TALK.nudge.perch.includes(document.querySelector('.nudge-perch p').textContent)");
      assert.equal((await perch()).tucked, false, "it arrives in full view");
      if (shots) await c.shot(path.join(shots, "perch-" + label + ".png"));
      await c.until("!document.querySelector('.nudge-perch p').textContent");
      for (const y of [0, 300, 700, 1e6]) {
        await c.run("scrollTo(0," + y + ")"); await wait(700);
        const { tucked, over, name, ...rest } = await perch();
        assert.deepEqual([rest, over], [{ edge: true, shows: true, clearOfBar: true, onScreen: true, overflow: 0 }, []], "at " + y + " " + label);
        assert.ok(name);
        if (shots) await c.shot(path.join(shots, (tucked ? "ears-" : "lean-") + y + "-" + label + ".png"));
      }
      /* a tap brings the same card back, and that is not counted as asking again */
      await tap(".nudge-perch button");
      await c.until(card);
      assert.ok(await c.run("nhCat.TALK.nudge.back.includes(" + card + ")&&document.querySelector('.nudge').dataset.nudge==='community'&&!(" + perched + ")"));
      assert.deepEqual(await stored("community"), seen);
      await look("again");
      await tap(".nudge-close");
      await c.until("!document.querySelector('.nudge')&&" + perched);
      assert.ok(seen.n === 1 && !seen.done && Date.now() - seen.at < 20000);
      await c.run("location.hash='#cheat'"); await quiet("dismissed means dismissed");
      if (width === 1280 && !dark) {
        /* a tap is remembered for good */
        await at("#home", { "nh:nudge:work": { pyqs: 5 } });
        await c.until(card);
        await c.run("(()=>{const a=document.querySelector('.nudge nav a');a.addEventListener('click',e=>e.preventDefault());a.click()})()");
        assert.equal((await stored("community")).done, 1);
        await c.until("!document.querySelector('.nudge')");
        await wait(500); assert.equal(await c.run("!!document.querySelector('.nudge-perch')"), false, "nothing left to hold");
        /* by keyboard: closing leaves the focus on the cat, and opening moves it into the card */
        await at("#home", { "nh:nudge:work": { pyqs: 5 } });
        await c.until(card);
        await c.run("document.querySelector('.nudge-close').click()");
        await c.until("document.activeElement.matches('.nudge-perch button')&&!document.querySelector('.nudge')");
        await c.run("document.activeElement.click()");
        await c.until("document.activeElement.matches('.nudge nav a')");
        /* the clock itself: at two minutes of study, and not before */
        await at("#home", { "nh:nudge:work": { minutes: 1.88 } });
        await wait(3000); assert.equal(await c.run("!!document.querySelector('.nudge')"), false, "not at 1:53");
        await c.until(card, 30000);
        const { minutes } = await stored("work");
        assert.ok(minutes >= 2 && minutes < 2.4, "it came at " + minutes);
      }

      /* another day: watch and follow, still not a word about money. A backer gets it too */
      await at("#home", { "nh:nudge:work": DEEP, "nh:nudge:community": { n: 1, at: Date.now() - 50*HOUR }, ...(dark && { "nh:studio:backer": "1" }) });
      await c.until(card);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.nudge nav a')].map(a=>new URL(a.href).hostname)"), ["www.youtube.com", "www.instagram.com", "www.twitch.tv"]);
      assert.equal(await c.run("document.querySelector('.nudge').dataset.nudge+'/'+!!document.querySelector('.nudge [data-studio]')+'/'+document.querySelectorAll('.nudge-mark svg').length+'/'+nhNudge.WATCH.lessons.includes(" + card + ")"), "watch/false/3/true");
      await look("watch");

      /* much later: the Backer Club, alone, with one button that opens the sliders */
      await at("#home", { "nh:nudge:work": DEEP, "nh:nudge:community": { n: 1, at: Date.now() - 100*HOUR }, "nh:nudge:watch": { n: 1, at: Date.now() - 50*HOUR } });
      await c.until(card);
      assert.equal(await c.run("document.querySelectorAll('.nudge nav > *').length+'/'+document.querySelectorAll('.nudge a').length+'/'+!!document.querySelector('.nudge nav [data-studio]')"), "1/0/true");
      await look("backer");
      await c.run("document.querySelector('.nudge [data-studio]').click()");
      await c.until("document.querySelector('.studio-buckets')");
      assert.equal(await c.run("!!document.querySelector('.nudge:not([hidden])')"), false);
      assert.equal((await stored("community")).n, 1, "the two are counted apart");
      assert.equal((await stored("backer")).n, 1);
      /* left without backing: the cat keeps the Backer Club card, alone, and not the community one */
      assert.equal(await c.run(perched), false, "not behind an open dialog");
      await c.run("document.querySelector('.studio-sheet').close()");
      await c.until(perched);
      await tap(".nudge-perch button");
      await c.until(card);
      assert.equal(await c.run("document.querySelector('.nudge').dataset.nudge+'/'+document.querySelectorAll('.nudge a').length"), "backer/0");
      assert.equal((await stored("backer")).n, 1);
    }

    /* ---------- the cat stays on the edge ---------- */
    const kept = { "nh:nudge:community": { n: 1, at: Date.now() - HOUR } };
    await c.size(360, 740);
    await at("#home", kept);
    await c.until(perched);
    await c.goto("/mlf/et/", "document.querySelector('#nh-main h1')"); await wait(1200);
    await c.idle(250); assert.ok(!c.network().urls.some(url => /\/shared\/(?:nudge|cat)\./.test(url)), "a page load costs nothing, with a cat waiting too");
    await c.run("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");   /* a thumb that only scrolls */
    await c.until(perched);
    /* beside a question it ducks, and a timed paper or focus mode has no cat */
    await c.run("location.hash='#practice'"); await wait(1200);
    assert.equal((await perch()).tucked, true);
    await c.run("location.hash='#mock'"); await c.until("!document.querySelector('.nudge-perch')");
    await c.run("location.hash='#home'"); await c.until(perched);
    await c.run("nhTrack('mock_started',{})"); await c.until("!document.querySelector('.nudge-perch')");
    await c.run("location.hash='#cheat'"); await wait(900); assert.equal(await c.run("!!document.querySelector('.nudge-perch')"), false, "a paper is running");
    await c.run("nhTrack('mock_completed',{})"); await c.until(perched);
    await c.run("document.documentElement.dataset.focus='on'"); assert.equal(await c.run(perched), false);
    /* the older course apps have it too */
    await c.goto("/mad1/", "document.querySelector('h1,h2')");
    await c.run("document.querySelector('h1,h2').click()"); await c.until(perched);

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

    /* a backer between cards: the Backer Club is the last one shown, yet the cat holds the watch card */
    await at("#home", { ...due, "nh:studio:backer": "1", "nh:nudge:community": { n: 1, at: Date.now() - 90*HOUR }, "nh:nudge:watch": { n: 1, at: Date.now() - 50*HOUR }, "nh:nudge:backer": { n: 1, at: Date.now() - 48*HOUR } });
    await quiet("never the Backer Club again");
    await c.until(perched);
    await tap(".nudge-perch button");
    await c.until(card);
    assert.equal(await c.run("document.querySelector('.nudge').dataset.nudge"), "watch");

    await at("#home", { ...due, "nh:studio:backer": "1", "nh:studio:community": "1", "nh:nudge:watch": { done: 1 } });
    await quiet("nothing left to ask");
    assert.equal(await c.run("!!document.querySelector('.nudge-perch')"), false);
    assert.deepEqual(c.errors, []);
    console.log("Study nudge browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
