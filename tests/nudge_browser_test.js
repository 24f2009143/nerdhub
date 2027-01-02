"use strict";
/* The studio cat (shared/nudge.js) on a built site: it arrives after the page's own load and is always there to tap, says one line when
 * something goes right, asks for one thing at a time, stops once at a milestone, and is out of sight while a clock runs and on /backer/.
 * Usage: node tests/nudge_browser_test.js [--shots dir] [--only looks|places|clocks], all three without --only */
const assert = require("node:assert/strict"), path = require("node:path"), fs = require("node:fs");
const { open } = require("./chrome"), { sweep } = require("./pace");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const MINUTE = 60000, only = process.argv.includes("--only") && process.argv[process.argv.indexOf("--only") + 1], part = name => !only || only === name;
/* a sitting that began twenty minutes ago. DEEP has earned every card and already had its milestone */
const sitting = done => ({ start: Date.now() - 20*MINUTE, seen: Date.now(), lessons: 0, pyqs: 0, right: 0, run: 0, best: 0, papers: 0, minutes: 0, ...done });
const DEEP = { lessons: 9, pyqs: 90, minutes: 300, gated: { pyqs: 1 } };

(async () => {
  const c = await open(path.join(__dirname, "../dist"));
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const stored = name => c.run("JSON.parse(localStorage.getItem('nh:nudge:" + name + "'))");
  const card = "document.querySelector('.nudge .kbcat-says')?.textContent", kind = () => c.run("document.querySelector('.nudge').dataset.nudge");
  const gate = "document.querySelector('.studio-gate[open] .kbcat-says')?.textContent", word = "document.querySelector('.nudge-perch p')?.textContent";
  const any = "!!document.querySelector('.nudge,.studio-gate[open]')";
  const perched = "(p=>!!p&&!p.matches('.is-away')&&getComputedStyle(p).visibility==='visible')(document.querySelector('.nudge-perch'))";
  async function seed(keys) {
    await c.goto("/privacy.html", "document.body");
    await c.run("(()=>{localStorage.clear();const k=" + JSON.stringify(keys) + ";for(const n in k)localStorage.setItem(n,typeof k[n]==='string'?k[n]:JSON.stringify(k[n]))})()");
  }
  /* a clean browser with this much study behind it, on a page nobody has touched yet */
  async function at(hash, done, keys = {}) {
    await seed({ ...(done && { "nh:nudge:sitting": sitting(done) }), ...keys });
    await c.goto("/pdsa/et/" + hash, "document.querySelector('#nh-main h1,#nh-main h2')");
    await c.until("window.nhNudge");
  }
  const said = (name, props = {}) => c.run("nhTrack(" + JSON.stringify(name) + "," + JSON.stringify(props) + ")");
  const click = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").click()");
  const tap = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1,clientX:5,clientY:5}))");
  const hosts = selector => c.run("[...document.querySelectorAll('" + selector + "')].map(a=>new URL(a.href).hostname)");
  const quiet = async why => { await wait(2700); assert.equal(await c.run(any), false, why); };
  /* eleven seconds go by on the page's own clock, and then one of its five-second looks */
  const still = async () => { await c.run("(()=>{const real=Date.now.bind(Date);Date.now=()=>real()+11000})()"); await wait(5400); };
  const silent = async why => { await still(); assert.equal(await c.run("!!document.querySelector('.nudge,.nudge-perch,.studio-gate[open]')"), false, why); };
  /* what the cat on the edge covers once it has stopped moving: it hugs the right edge, clears the phone's bar and touches no line of text */
  const perch = () => c.run(`(async()=>{
    const p=document.querySelector('.nudge-perch'),b=p.querySelector('button'),wide=document.documentElement.clientWidth;
    await Promise.allSettled(p.getAnimations({subtree:true}).map(a=>a.finished));
    const r=b.getBoundingClientRect(),tucked=p.classList.contains('is-tucked'),art=b.querySelector('svg').getBoundingClientRect(),bar=document.querySelector('.nh-bottom,.nh-qnav')?.getBoundingClientRect();
    const left=tucked?wide-parseFloat(getComputedStyle(p).getPropertyValue('--ears')):r.left,range=document.createRange(),over=[];
    const walk=document.createTreeWalker(document.querySelector('#nh-main'),NodeFilter.SHOW_TEXT);
    for(let n;n=walk.nextNode();)if(n.data.trim()&&n.parentElement.checkVisibility()){range.selectNodeContents(n);for(const l of range.getClientRects())if(l.width>1&&l.right>left&&l.left<r.right&&l.top<r.bottom&&l.bottom>r.top)over.push(n.data.trim().slice(0,30))}
    return {tucked,edge:Math.round(r.right)===wide,shows:art.left<wide-8,reach:b.contains(document.elementFromPoint(wide-10,r.top+r.height/2)),clearOfBar:!bar||!bar.height||r.bottom<=bar.top,onScreen:r.top>=0&&r.bottom<=innerHeight,overflow:document.documentElement.scrollWidth-wide,over}})()`);
  const snap = async name => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await wait(400); await c.shot(path.join(shots, name + ".png")); } };
  try {
    await c.send("Network.setBypassServiceWorker", { bypass: true });
    const looks = sweep([360, 1280], [false, true]), wide = looks.find(([width]) => width === 1280);
    if (part("looks")) for (const look of looks) {
      const [width, dark] = look, label = width + "-" + (dark ? "dark" : "light"), full = look === wide;
      const whole = async name => {
        const box = await c.run("(()=>{const r=document.querySelector('.nudge').getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,document.documentElement.scrollWidth<=document.documentElement.clientWidth,[...document.querySelectorAll('.nudge nav :is(a,button),.nudge-close')].every(e=>{const b=e.getBoundingClientRect();return b.height>=44&&e.scrollWidth<=e.clientWidth&&b.left>=r.left&&b.right<=r.right})]})()");
        assert.deepEqual(box, [true, true, true, true, true, true], name + " " + label);
        await snap(name + "-" + label);
      };
      await c.size(width, width === 360 ? 740 : 800);
      await c.dark(dark);

      /* ---------- always there ---------- */
      await at("#home");
      await c.until(perched);
      assert.ok(await c.run("performance.getEntriesByType('resource').filter(r=>/\\/shared\\/(?:nudge|cat|support|studio)\\./.test(r.name)).every(r=>r.startTime>performance.getEntriesByType('navigation')[0].loadEventEnd)"), "nothing of it is part of the page load");
      for (const y of [0, 300, 700, 1e6]) {
        await c.run("scrollTo(0," + y + ")"); await wait(600);
        const { tucked, over, ...rest } = await perch();
        assert.deepEqual([rest, over], [{ edge: true, shows: true, reach: true, clearOfBar: true, onScreen: true, overflow: 0 }, []], "at " + y + " " + label);
        await snap((tucked ? "ears-" : "lean-") + y + "-" + label);
      }
      assert.equal(await c.run(any), false, "nothing is earned yet");
      /* a tap opens the same three doors, and that is not counted as asking */
      await tap(".nudge-perch button");
      await c.until(card);
      assert.deepEqual(await hosts(".nudge nav a"), ["www.youtube.com", "x.com"]);
      assert.equal(await c.run("document.querySelector('.nudge [data-club]').textContent.includes('₹100')&&nhCat.TALK.nudge.back.includes(" + card + ")&&!(" + perched + ")"), true);
      await whole("doors");
      await tap(".nudge-close");
      await c.until("!document.querySelector('.nudge')&&" + perched + "&&nhCat.TALK.nudge.perch.includes(" + word + ")");
      assert.equal(await stored("backer"), null);

      /* ---------- a card after a lesson: community, and not a word about money ---------- */
      await said("lesson_completed", { already_read: false });
      await c.until(card);
      assert.deepEqual(await hosts(".nudge nav a"), ["www.reddit.com", "x.com", "github.com", "www.linkedin.com"]);
      assert.equal(await c.run("document.querySelectorAll('.nudge').length+'/'+!!document.querySelector('.nudge [data-club]')+'/'+document.querySelectorAll('.nudge-mark svg').length+'/'+nhCat.TALK.nudge.community.lessons.includes(" + card + ")"), "1/false/4/true");
      await whole("community");
      await tap(".nudge-close");
      await c.until("!document.querySelector('.nudge')");
      assert.ok(Date.now() - (await stored("community")).at < 20000);
      await c.run("location.hash='#cheat'"); await quiet("dismissed means dismissed");

      /* four minutes on: watch and follow. A backer gets it too. Four more: the Backer Club, alone */
      await at("#home", DEEP, { "nh:nudge:community": { at: Date.now() - 4*MINUTE }, ...(dark && { "nh:studio:backer": "1" }) });
      await c.until(card);
      assert.deepEqual(await hosts(".nudge nav a"), ["www.youtube.com", "www.instagram.com", "www.twitch.tv"]);
      await whole("watch");
      await at("#home", DEEP, { "nh:nudge:community": { at: Date.now() - 8*MINUTE }, "nh:nudge:watch": { at: Date.now() - 4*MINUTE } });
      await c.until(card);
      assert.equal(await c.run("document.querySelectorAll('.nudge nav > *').length+'/'+document.querySelectorAll('.nudge a').length+'/'+!!document.querySelector('.nudge nav [data-club]')"), "1/0/true");
      await whole("backer");
      await click(".nudge [data-club]");
      await c.until("document.querySelector('.studio-buckets')&&!document.querySelector('.nudge')");
      assert.equal(await c.run(perched), false, "not behind an open dialog");
      await c.run("document.querySelector('.studio-sheet').close()");
      await c.until(perched);

      /* ---------- the milestone ---------- */
      await at("#home", { pyqs: 13, right: 9, best: 5, minutes: 24 });
      await c.until(gate);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-facts > div')].map(d=>d.firstChild.textContent+' '+d.lastChild.textContent)"), ["Past questions 13", "Right 9", "Best run 5", "Charged ₹0"]);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-gate [data-back]')].map(a=>a.href)"), ["https://rzp.io/rzp/nerdhub-backer", "https://github.com/sponsors/krishnbhagat"], "no door for a payment page that is not open yet");
      assert.deepEqual(await hosts(".studio-instead a"), ["www.youtube.com", "x.com"]);
      assert.match(await c.run("document.querySelector('.studio-gate').innerText"), /₹100 is the suggestion, ₹50 the least/);
      assert.ok(await c.run(`(d=>{const r=d.getBoundingClientRect(),back=d.querySelector('footer [data-step=close]').getBoundingClientRect(),near=(a,b)=>Math.abs(a-b)<2;
        return near(r.left+r.right,innerWidth)&&near(r.top+r.bottom,innerHeight)&&r.top>=0&&back.bottom<=r.bottom&&back.height>=44&&d.scrollWidth<=d.clientWidth&&[...d.querySelectorAll('nav a')].every(a=>a.getBoundingClientRect().height>=44&&a.scrollWidth<=a.clientWidth)})(document.querySelector('.studio-gate'))`), "centred, whole, and the way back is in sight " + label);
      await snap("milestone-" + label);
      /* every way out is a way out: the button, Escape, a tap outside */
      if (width === 360) await click(".studio-gate footer [data-step=close]");
      else if (dark) await tap(".studio-gate");
      else for (const type of ["keyDown", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await c.until("!document.querySelector('dialog[open]')&&nhCat.TALK.gateno.includes(document.querySelector('.kbcat-visit .kbcat-says')?.textContent)");
      assert.equal((await stored("sitting")).gated.pyqs, 1);
      assert.equal(await c.run("localStorage.getItem('nh:studio:backer')"), null);
      await c.goto("/pdsa/et/#home", "document.querySelector('#nh-main h1')"); await c.until(perched); await quiet("once a sitting, on any page");
      if (!full) continue;

      /* a follow in place of money closes that card; the payment slot for other countries needs one line; backing closes the money */
      await at("#home", { pyqs: 12, right: 12 });
      await c.until("window.nhSupport"); await c.run("nhSupport.config.internationalUrl='https://checkout.example/nerdhub'");
      await c.until(gate);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-gate [data-back]')].map(a=>a.dataset.back)"), ["india", "abroad", "sponsors"]);
      await c.run("document.querySelectorAll('.studio-gate a').forEach(a=>a.addEventListener('click',e=>e.preventDefault()))");
      await click(".studio-gate [data-follow=X]");
      await c.until("nhCat.TALK.gatefollow.includes(" + gate + ")");
      assert.equal((await stored("community")).done, 1);
      await click(".studio-gate [data-back=sponsors]");
      assert.match(await c.run("document.querySelector('.studio-gate > [role=status]').textContent"), /already backed/);
      await click(".studio-gate [data-step=paid]");
      await c.until("nhCat.TALK.thanks.includes(document.querySelector('.studio-sheet .kbcat-says')?.textContent)");
      assert.equal(await c.run("localStorage.getItem('nh:studio:backer')"), "1");
      await at("#home", { pyqs: 12, right: 12 }, { "nh:studio:backer": "1" });
      await c.until(gate);
      assert.ok(await c.run("nhCat.TALK.gatebacked.includes(" + gate + ")&&!document.querySelector('.studio-gate [data-back],.studio-gate [data-step=paid]')&&!/₹(?!0)|back with/i.test(document.querySelector('.studio-gate').innerText)"), "not a word about money");
      await click(".studio-gate footer [data-step=close]");
      await c.until(perched); await tap(".nudge-perch button"); await c.until(card);
      assert.equal(await c.run("document.querySelectorAll('.nudge nav a').length+'/'+!!document.querySelector('.nudge [data-club]')"), "2/false");
      await at("#home", { pyqs: 40 }, { "nh:studio:backer": "1", "nh:studio:community": "1", "nh:nudge:watch": { done: 1 } });
      await c.until(perched); await quiet("nothing left to ask, and the cat is still there");

      /* ---------- a word when something went right ---------- */
      const done = { "nh:nudge:community": { done: 1 }, "nh:nudge:watch": { done: 1 }, "nh:studio:backer": "1" };
      await at("#practice", {}, done);
      await c.until(perched);
      await said("pyq_answered", { is_correct: false }); await wait(900);
      assert.equal(await c.run(word), "", "a wrong answer gets silence");
      await said("pyq_answered", { is_correct: true });
      await c.until("nhCat.TALK.nudge.right.includes(" + word + ")");
      assert.deepEqual(await c.run("(p=>[p.matches('.is-tucked'),getComputedStyle(p.querySelector('p')).pointerEvents,(r=>r.left>=0&&r.right<=innerWidth)(p.querySelector('p').getBoundingClientRect())])(document.querySelector('.nudge-perch'))"), [true, "none", true], "beside a question it stays ducked and takes no taps");
      await snap("word-" + label);
      await c.until("!" + word);
      await said("pyq_answered", { is_correct: true }); await wait(900);
      assert.equal(await c.run(word), "", "not after every answer");
      await said("pyq_answered", { is_correct: true });
      await c.until("nhCat.TALK.nudge.streak.some(line=>line(3)===" + word + ")");
      const count = await stored("sitting");
      assert.deepEqual([count.pyqs, count.right, count.run, count.best], [4, 3, 3, 3]);

      /* the fifteenth question does not wait for a pause, but it does wait for a tap to be over */
      await at("#practice", { pyqs: 14, right: 9 });
      await c.until(perched); await quiet("not on a question that is still open");
      await said("pyq_answered", { is_correct: false });
      await c.until(gate);

      /* the next sitting starts from nothing: the card closed in the last one may come back, once something is earned */
      const before = Date.now() - 45*MINUTE;
      await at("#home", { ...DEEP, start: before - 20*MINUTE, seen: before }, { "nh:nudge:community": { at: before }, "nh:nudge:watch": { at: before - 1 }, "nh:nudge:backer": { at: before - 2 } });
      await c.until(perched); await quiet("yesterday's study earns nothing today");
      await said("lesson_completed"); await c.until(card);
      assert.equal(await kind(), "community");
      assert.equal((await stored("sitting")).lessons, 1);

      /* a tap on a door is remembered for good. By keyboard, closing leaves the focus on the cat and opening moves it into the card */
      await at("#home", { pyqs: 2 });
      await c.until(card);
      await c.run("(()=>{const a=document.querySelector('.nudge nav a');a.addEventListener('click',e=>e.preventDefault());a.click()})()");
      assert.equal((await stored("community")).done, 1);
      await c.until("!document.querySelector('.nudge')&&" + perched);
      await c.run("document.querySelector('.nudge-perch button').click()");
      await c.until("document.activeElement.matches('.nudge nav a')");
      await click(".nudge-close");
      await c.until("document.activeElement.matches('.nudge-perch button')&&!document.querySelector('.nudge')");

      /* one minute of study, and not before */
      await at("#home", { minutes: 0.88 });
      await wait(2000); assert.equal(await c.run(any), false, "not at 0:53");
      await c.until(card, 30000);
      const { minutes } = await stored("sitting");
      assert.ok(minutes >= 1 && minutes < 1.4, "it came at " + minutes);
    }

    await c.size(360, 740); await c.dark(false);
    if (part("places")) {
    /* ---------- every kind of page has the cat, and the legal pages do not ---------- */
    await seed({});
    for (const page of ["/", "/mad1/", "/mlt/", "/mlf/et/study/", "/cheatsheets/", "/mlf/formula-sheet/", "/tools/", "/iitm-bs/", "/oppe/python/"]) {
      await c.goto(page); await c.until(perched);
      assert.equal(await c.run("document.documentElement.scrollWidth<=document.documentElement.clientWidth"), true, page);
      await snap("page" + page.replaceAll("/", "-") + "360-light");
    }
    for (const page of ["/privacy.html", "/terms.html", "/refunds.html", "/contact.html"]) { await c.goto(page); await wait(1500); assert.equal(await c.run("!!window.nhNudge"), false, page); }

    }

    if (part("clocks")) {
    /* ---------- where it never speaks ---------- */
    await at("#practice", DEEP); await c.until(perched); await quiet("a question not answered yet");
    await c.run("document.documentElement.dataset.focus='on'"); assert.equal(await c.run(perched), false, "focus mode");

    /* a real v1 paper. Its setup page may speak; starting takes an open card away. Its questions do not count and open no pause */
    await at("#mock", { pyqs: 2 });
    await c.until(card);
    await click("[data-a=start]");
    await c.until("document.querySelector('[data-chrome=mock]')&&!document.querySelector('.nudge,.nudge-perch')");
    await said("pyq_answered", { is_correct: true }); await said("pyq_answered", { is_correct: true });
    await silent("a paper is running");
    assert.equal((await stored("sitting")).pyqs, 2);
    /* left without handing in: the cat is back, and nothing was finished */
    await c.run("location.hash='#home'"); await c.until(perched);
    /* handed in empty is no achievement; handed in with an answer, the milestone shows it */
    for (const answers of [0, 1]) {
      await at("#mock", DEEP, { "nh:nudge:community": { at: Date.now() - MINUTE } });
      await c.until("document.querySelector('[data-a=start]')"); await click("[data-a=start]");
      await c.until("document.querySelector('[data-chrome=mock]')");
      if (answers) await c.run("(q=>{const t=q.querySelector('input[type=text],input[type=number],.nh-input');if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}))}else q.querySelector('input').click()})(document.querySelector('.nh-mq:not([hidden])'))");
      await click("[data-r=finish2]"); await c.until("document.querySelector('.nh-modal-actions .nh-btn-primary')");
      await click(".nh-modal-actions .nh-btn-primary");
      await c.until("document.querySelector('[data-phase=review]')&&" + perched);
      if (!answers) { await wait(5200); assert.equal(await c.run(any), false, "an empty paper"); continue; }
      await c.until(gate);
      assert.match(await c.run("document.querySelector('.studio-gate').innerText"), /That’s a paper\./);
      assert.equal((await stored("sitting")).papers, 1);
    }

    /* a sprint and a mistakes drill are silent until their score is shown, and their questions count. The score is a good moment */
    const seen = async () => { await c.until("document.querySelector('.nh-drill-bar')"); await c.run("dispatchEvent(new Event('scroll'))"); await wait(600); };   /* it looks at the page again */
    await at("#sprint", DEEP); await seen();
    await said("pyq_answered", { is_correct: true }); await silent("the sprint's clock runs");
    assert.equal((await stored("sitting")).pyqs, DEEP.pyqs + 1);
    await click("[data-a=end]");
    await c.until("nhCat.TALK.nudge.community.result.includes(" + card + ")", 20000);
    await at("#sprint", DEEP, { "nh:nudge:community": { at: Date.now() - MINUTE } });
    await seen(); await said("pyq_answered", { is_correct: true }); await wait(700); await click("[data-a=end]");
    await c.until("nhCat.TALK.nudge.sprint.includes(" + word + ")", 20000);
    await at("#practice", DEEP); await c.until("document.querySelector('.nh-q[data-uid]')");
    await c.run("(()=>{const q=nhApp.findQuestion(document.querySelector('.nh-q[data-uid]').dataset.uid);nhApp.store.answer(q.uid,{ok:false,conf:'sure',resp:[0],topic:q.topic,concept:q.concept,marks:q.marks,exam:q.exam,pyq:true});location.hash='#mistakes'})()");
    await c.until("document.querySelector('[data-drill]')"); await click("[data-drill]");
    await seen();
    await said("pyq_answered", { is_correct: true }); await silent("the drill's clock runs");
    /* a drill ended early shows no score: the cat is back, and a card waits for the next pause */
    await click("[data-a=end]"); await c.until(perched); await quiet("no score, nothing to remark on");
    await c.run("location.hash='#home'"); await c.until(card, 20000);

    /* 24h Panic is a page to read. Only a timer on its checklist silences it, and for as long as it runs */
    await at("#panic", DEEP);
    await c.until(card);
    await click("[data-a=timer]"); await c.until("!document.querySelector('.nudge,.nudge-perch')");
    await silent("a checklist timer runs");
    await click("[data-a=timer]"); await c.until(perched);

    /* the older courses. A paper left by a link reports nothing, and the silence ends with it. One handed in is a milestone */
    for (const [page, start, clock] of [["/mad1/", "#mgo", ".timer"], ["/pdsa/", "#mgo", ".timer"], ["/mlt/", "#mk-go", ".mockbar"]]) {
      await seed({ "nh:nudge:sitting": sitting(DEEP), "nh:nudge:community": { at: Date.now() - MINUTE } });
      await c.goto(page + "#mock", "document.querySelector('" + start + "')"); await c.until(perched);
      await click(start);
      await c.until("document.querySelector('" + clock + "')");
      assert.equal(await c.run(perched), false, "hidden at once");
      await silent(page + " a paper is running");
      await c.run("location.hash=''"); await c.until(perched);
      await c.run("location.hash='#mock'"); await c.until("document.querySelector('" + start + "')"); await click(start); await c.until("document.querySelector('" + clock + "')");
      await c.run("window.confirm=()=>true;[...document.querySelectorAll('button')].find(b=>/^Submit the (?:paper|test)$|^Submit test$/.test(b.textContent)).click()");
      await c.until("!document.querySelector('" + clock + "')");
      await c.until(gate, 20000);
    }

    /* an OPPE mock */
    await seed({ "nh:nudge:sitting": sitting(DEEP) });
    await c.goto("/oppe/python/"); await c.until("window.nhNudge");
    await c.run("document.body.insertAdjacentHTML('beforeend','<div class=\"toolbar\"><strong id=\"time\"></strong></div>')");
    await silent("an OPPE mock is running");

    }
    if (part("places")) {
    /* the eve of the exam is a day like any other. On the day the cat is there, has no joke and stops nobody */
    for (const [day, left] of [["2027-01-09", 1], ["2027-01-10", 0]]) {
      const shift = Date.parse(day + "T12:00:00+05:30") - Date.now();
      const { identifier } = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `{const Real=Date,shift=${shift};window.Date=class extends Real{constructor(...a){if(a.length)super(...a);else super(Real.now()+shift)}static now(){return Real.now()+shift}}}` });
      const today = { start: Date.now() + shift - MINUTE, seen: Date.now() + shift };
      await at("#home", { ...DEEP, ...today });
      await c.until(card);
      assert.deepEqual([await c.run("nhLife.daysLeft(Date.now())"), await c.run("nhCat.calm()")], [left, left === 0]);
      await at("#home", { pyqs: 13, ...today }, { "nh:nudge:community": { done: 1 }, "nh:nudge:watch": { at: Date.now() + shift } });
      if (left) await c.until(gate); else { await c.until(perched); await quiet("no milestone on the day"); }
      await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
    }

    /* /backer/ is never interrupted: no card, no cat on the edge, nothing counted. The address is borrowed, so the page need not exist */
    const { identifier } = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: "if(location.pathname==='/pdsa/et/')addEventListener('load',()=>history.replaceState(null,'','/backer/'))" });
    await at("", DEEP);
    const left = await stored("sitting");
    await said("pyq_answered", { is_correct: true }); await silent("the Backer Club's own page");
    assert.deepEqual(await stored("sitting"), left);
    await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
    }
    assert.deepEqual(c.errors, []);
    console.log("Studio cat browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
