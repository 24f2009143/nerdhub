"use strict";
/* The study nudge (shared/nudge.js) on a built course: it costs a page load nothing, asks for one thing at a time, is silent while a
 * clock runs and beside unanswered questions, and remembers. Closed, it becomes the cat on the right edge, which brings the same card back. Usage: node tests/nudge_browser_test.js [--shots dir] */
const assert = require("node:assert/strict"), path = require("node:path"), fs = require("node:fs");
const { open } = require("./chrome");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const MINUTE = 60000, HOUR = 60*MINUTE, DEEP = { lessons: 9, pyqs: 90, minutes: 300 };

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
        await at("#home", { "nh:nudge:work": { pyqs: 2 } });
        await c.until(card);
        await c.run("(()=>{const a=document.querySelector('.nudge nav a');a.addEventListener('click',e=>e.preventDefault());a.click()})()");
        assert.equal((await stored("community")).done, 1);
        await c.until("!document.querySelector('.nudge')");
        await wait(500); assert.equal(await c.run("!!document.querySelector('.nudge-perch')"), false, "nothing left to hold");
        /* by keyboard: closing leaves the focus on the cat, and opening moves it into the card */
        await at("#home", { "nh:nudge:work": { pyqs: 2 } });
        await c.until(card);
        await c.run("document.querySelector('.nudge-close').click()");
        await c.until("document.activeElement.matches('.nudge-perch button')&&!document.querySelector('.nudge')");
        await c.run("document.activeElement.click()");
        await c.until("document.activeElement.matches('.nudge nav a')");
        /* the clock itself: at one minute of study, and not before */
        await at("#home", { "nh:nudge:work": { minutes: 0.88 } });
        await wait(3000); assert.equal(await c.run("!!document.querySelector('.nudge')"), false, "not at 0:53");
        await c.until(card, 30000);
        const { minutes } = await stored("work");
        assert.ok(minutes >= 1 && minutes < 1.4, "it came at " + minutes);
      }

      /* four minutes on: watch and follow, still not a word about money. A backer gets it too */
      await at("#home", { "nh:nudge:work": DEEP, "nh:nudge:community": { n: 1, at: Date.now() - 4*MINUTE }, ...(dark && { "nh:studio:backer": "1" }) });
      await c.until(card);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.nudge nav a')].map(a=>new URL(a.href).hostname)"), ["www.youtube.com", "www.instagram.com", "www.twitch.tv"]);
      assert.equal(await c.run("document.querySelector('.nudge').dataset.nudge+'/'+!!document.querySelector('.nudge [data-studio]')+'/'+document.querySelectorAll('.nudge-mark svg').length+'/'+nhNudge.WATCH.lessons.includes(" + card + ")"), "watch/false/3/true");
      await look("watch");

      /* four more: the Backer Club, alone, with one button that opens the sliders */
      await at("#home", { "nh:nudge:work": DEEP, "nh:nudge:community": { n: 1, at: Date.now() - 8*MINUTE }, "nh:nudge:watch": { n: 1, at: Date.now() - 4*MINUTE } });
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
    /* beside a question it ducks, and focus mode or a running paper has no cat. The setup page is no paper yet, and leaving one is enough */
    await c.run("location.hash='#practice'"); await wait(1200);
    assert.equal((await perch()).tucked, true);
    await c.run("location.hash='#mock'"); await c.until("document.querySelector('[data-a=start]')"); await wait(900);
    assert.equal(await c.run(perched), true, "no clock runs yet");
    await c.run("document.querySelector('[data-a=start]').click()");
    await c.until("document.querySelector('[data-chrome=mock]')&&!document.querySelector('.nudge-perch')");
    await c.run("location.hash='#home'"); await c.until(perched);
    await c.run("document.documentElement.dataset.focus='on'"); assert.equal(await c.run(perched), false);
    /* the older course apps have it too */
    await c.goto("/mad1/", "document.querySelector('h1,h2')");
    await c.run("document.querySelector('h1,h2').click()"); await c.until(perched);

    /* ---------- where it never speaks ---------- */
    const due = { "nh:nudge:work": DEEP };
    const silent = async why => { await wait(11500); assert.equal(await c.run("!!document.querySelector('.nudge,.nudge-perch')"), false, why); };   /* past the ten seconds of stillness */
    const click = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").click()");
    await at("#practice", due); await quiet("a question not answered yet");

    /* a real v1 paper. Its setup page may speak; starting takes an open card away. Its questions neither count nor open a pause */
    await at("#mock", { "nh:nudge:work": { pyqs: 2 } });
    await c.until(card);
    await click("[data-a=start]");
    await c.until("document.querySelector('[data-chrome=mock]')&&!document.querySelector('.nudge,.nudge-perch')");
    await c.run("nhTrack('pyq_answered',{});nhTrack('pyq_answered',{})");
    await silent("a paper is running");
    assert.equal((await stored("work")).pyqs, 2);
    /* handed in: the results are a page like any other, and the card waits on the edge */
    await click("[data-r=finish2]"); await c.until("document.querySelector('.nh-modal-actions .nh-btn-primary')");
    await click(".nh-modal-actions .nh-btn-primary");
    await c.until("document.querySelector('[data-phase=review]')&&" + perched);

    /* a sprint and a mistakes drill are silent until their score is shown, and their questions count */
    await at("#sprint", due);
    await c.run("nhTrack('pyq_answered',{})"); await silent("the sprint's clock runs");
    assert.equal((await stored("work")).pyqs, DEEP.pyqs + 1);
    await click("[data-a=end]"); await c.run("nhTrack('pyq_answered',{})");
    await c.until(card, 20000);
    await at("#practice", due); await c.until("document.querySelector('.nh-q[data-uid]')");
    await c.run("(()=>{const q=nhApp.findQuestion(document.querySelector('.nh-q[data-uid]').dataset.uid);nhApp.store.answer(q.uid,{ok:false,conf:'sure',resp:[0],topic:q.topic,concept:q.concept,marks:q.marks,exam:q.exam,pyq:true});location.hash='#mistakes'})()");
    await c.until("document.querySelector('[data-drill]')"); await click("[data-drill]");
    await c.until("document.querySelector('.nh-drill-bar')");
    await c.run("nhTrack('pyq_answered',{})"); await silent("the drill's clock runs");
    await click("[data-a=end]"); await c.run("nhTrack('pyq_answered',{})");
    await c.until(card, 20000);

    /* 24h Panic is a page to read. Only a timer on its checklist silences it, and for as long as it runs */
    await at("#panic", due);
    await c.until(card);
    await click("[data-a=timer]"); await c.until("!document.querySelector('.nudge,.nudge-perch')");
    await silent("a checklist timer runs");
    await click("[data-a=timer]"); await c.until(perched);

    /* the older courses: the tap on Start is the first on the page, so nudge.js arrives after mock_started. A paper left by a link reports
     * nothing, and the silence ends with it; one handed in ends the same way */
    for (const [page, start, clock] of [["/mad1/", "#mgo", ".timer"], ["/pdsa/", "#mgo", ".timer"], ["/mlt/", "#mk-go", ".mockbar"]]) {
      const begin = async () => {
        await c.goto("/privacy.html", "document.body");
        await c.run("(()=>{localStorage.clear();localStorage.setItem('nh:nudge:work','" + JSON.stringify(DEEP) + "')})()");
        await c.goto(page + "#mock", "document.querySelector('" + start + "')");
        assert.equal(await c.run("!!window.nhNudge"), false, "not fetched before the first tap");
        await click(start);
        await c.until("window.nhNudge&&document.querySelector('" + clock + "')");
      };
      await begin(); await silent(page + " a paper is running");
      await c.run("location.hash=''"); await c.until(card);
      await begin();
      await c.run("window.confirm=()=>true;[...document.querySelectorAll('button')].find(b=>/^Submit the (?:paper|test)$|^Submit test$/.test(b.textContent)).click()");
      await c.until("!document.querySelector('" + clock + "')");
      await c.until(card, 20000);
    }

    /* the eve and the day of the exam are days like any other. On the day the cat has no joke */
    for (const [day, left] of [["2027-01-09", 1], ["2027-01-10", 0]]) {
      const { identifier } = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `{const Real=Date,shift=Real.parse("${day}T12:00:00+05:30")-Real.now();window.Date=class extends Real{constructor(...a){if(a.length)super(...a);else super(Real.now()+shift)}static now(){return Real.now()+shift}}}` });
      await at("#home", due);
      await c.until(card);
      assert.equal(await c.run("nhLife.daysLeft(Date.now())"), left);
      assert.equal(await c.run("nhCat.calm()"), left === 0);
      await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
    }

    /* /backer/ is never interrupted: no card, no cat on the edge, nothing counted. The address is borrowed, so the page need not exist */
    await c.goto("/privacy.html", "document.body");
    await c.run("localStorage.clear();localStorage.setItem('nh:nudge:work','" + JSON.stringify(DEEP) + "');localStorage.setItem('nh:nudge:community','{\"n\":1,\"at\":1}')");
    await c.goto("/pdsa/et/", "document.querySelector('#nh-main h1')");
    await c.run("history.replaceState(null,'','/backer/');document.querySelector('h1').click()");
    await c.until("window.nhNudge"); await silent("the Backer Club's own page");
    assert.deepEqual(await stored("work"), DEEP);

    /* a backer between cards: the Backer Club is the last one shown, yet the cat holds the watch card */
    await at("#home", { ...due, "nh:studio:backer": "1", "nh:nudge:community": { n: 1, at: Date.now() - 9*HOUR }, "nh:nudge:watch": { n: 1, at: Date.now() - 8*HOUR }, "nh:nudge:backer": { n: 1, at: Date.now() - 7*HOUR } });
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
