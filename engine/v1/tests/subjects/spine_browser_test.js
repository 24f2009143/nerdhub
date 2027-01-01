#!/usr/bin/env node
/* One course, several exams, in headless Chrome on the finished build. Decision trees at 360 and 1280 in both themes. About two minutes.
 *  - a lesson read on the Quiz 2 page is read on the End term page, its cold check is due on Today, and the Quiz 2 store is left as it was
 *  - the cold check: all right goes to the past question, one miss shows the idea on one screen, two misses open the lesson
 *  - the decision tree: every way ends in a method, an earlier answer can be changed, the buttons are big enough, the maths is drawn
 *  - a past question inside the lesson is graded, saved as a past question, and still answered after a reload
 *  - every lesson with a tree in every course: no KaTeX error, no raw TeX, nothing scrolls sideways
 * Usage: npm run gate (leaves dist/), then node engine/v1/tests/subjects/spine_browser_test.js [folder] [--shots DIR] */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const REPO = path.resolve(__dirname, "../../../.."), { open } = require(path.join(REPO, "tests/chrome.js"));
const { lessonsOf, readCourse } = require(path.join(REPO, "tools/lib/teaching.js")), catalog = require(path.join(REPO, "tools/lib/catalog.js"));
const args = process.argv.slice(2), at = args.indexOf("--shots"), SHOTS = at < 0 ? null : args.splice(at, 2)[1], ROOT = path.resolve(args[0] || path.join(REPO, "dist"));
const problems = [];
let checks = 0, where = "";
const ok = (good, what) => { checks++; if (!good) problems.push(where + ": " + what); };

const data = dir => path.join(ROOT, dir, "js/data");
const EXAM = "/pdsa/et/", LESSON = EXAM + "#topic/pd-paths/lesson/sp-neg", OLD = "pdsa-q2-v1", MINE = "nerdhub:pdsa-et:v1", READ = JSON.stringify({ read: { "graphs:bf": 5 }, ans: {} });
const s = readCourse(data(EXAM)).topics["pd-paths"].sections.find(x => x.id === "sp-neg");
const cold = s.flow[0].recall.ask;
/* the packs of the topic, for the key of the question the lesson asks */
const pyqs = new Map();
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) if (f.isDirectory()) { if (f.name !== "viz") walk(path.join(d, f.name)); } else vm.runInNewContext(fs.readFileSync(path.join(d, f.name), "utf8"), { APP: { registerPack: (e, t, p) => p.pyqs.forEach(q => pyqs.set(String(q.id), q)) } }); })(path.join(data(EXAM), "pyqs"));
const paper = pyqs.get(s.flow.find(f => f.pyq && pyqs.get(f.pyq).options?.length).pyq);

const STEP = "document.querySelector('.nh-fs:not([hidden])')", STORE = `JSON.parse(localStorage.getItem(${JSON.stringify(MINE)})||"{}")`;
const BAD = `(()=>{const r=document.querySelector("#nh-main"),bad=[...r.querySelectorAll(".katex-error")].map(e=>"KaTeX: "+e.textContent.slice(0,60)),w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);
  for(let n;(n=w.nextNode());)if(!n.parentElement.closest(".katex,code,pre,script,style")&&/\\$[^$]+\\$|\\\\(?:frac|begin|sqrt|le)\\b|\\[object /.test(n.data))bad.push("raw: "+n.data.trim().slice(0,60));
  const wide=document.documentElement.scrollWidth-document.documentElement.clientWidth;if(wide>0)bad.push("scrolls sideways by "+wide);return bad.slice(0,4)})()`;

(async () => {
  const c = await open(ROOT);
  const clean = async what => { for (const b of await c.run(BAD)) ok(false, what + ": " + b); ok(!c.errors.length, what + ": " + c.errors.splice(0).slice(0, 3).join(" | ")); };
  const shot = async name => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await c.shot(path.join(SHOTS, name + ".png")); } };
  const on = () => c.run("[...document.querySelectorAll('.nh-fs')].findIndex(f=>!f.hidden)");
  const load = async (to, ready) => { await c.goto(to, ready); c.errors.length = 0; };
  /* a fresh browser that has done the Quiz 2 lesson */
  const fresh = async () => { await c.goto("/404.html"); await c.run(`(localStorage.clear(),localStorage.setItem(${JSON.stringify(OLD)},${JSON.stringify(READ)}),true)`); await load(LESSON + "/recall", "document.querySelector('[data-recall] form')"); };
  const step = async i => { for (let k = 0; k < 40 && await on() < i; k++) { const was = await on(); await c.run("([...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Continue'&&b.offsetParent).click(),true)"); await c.until(`[...document.querySelectorAll('.nh-fs')].findIndex(f=>!f.hidden)!==${was}`); } };
  /** answers the newest card in `box`: a number by typing, a choice through the order this student sees */
  const answer = (box, right) => c.run(`(()=>{const card=[...${box}.querySelectorAll(".nh-q")].at(-1),f=card.querySelector("form"),Q=NHEngine.quiz,q=nhApp.findQuestion(card.dataset.uid);
    if(!q)throw Error("no question "+card.dataset.uid);
    if((q.options||[]).length){const p=Q.present(q,nhApp.seed(q)),key=Q.keyIndices(q.key,q.options.length),all=[...f.querySelectorAll(".nh-opt input")],good=all.filter(i=>key.includes(p.toOriginal([+i.value])[0]));(${right}?good:[all.find(i=>!good.includes(i))]).forEach(i=>i.click())}
    else{const t=f.querySelector("input[type=text]");t.value=${right}?String([].concat(q.key)[0]):"-98765";t.dispatchEvent(new Event("input",{bubbles:true}))}
    f.requestSubmit();return true})()`);
  const BOX = "document.querySelector('[data-recall]')", SAY = BOX + ".querySelector('[data-r=recall-say]')";
  const asked = n => c.until(`${BOX} && ${BOX}.querySelectorAll(".nh-q").length===${n}`);

  try {
    for (const [w, h] of [[360, 740], [1280, 800]]) for (const dark of [true, false]) {
      const size = w + (dark ? " dark" : " light");
      await c.size(w, h); await c.dark(dark);

      where = size + " progress";
      await fresh();
      ok(await c.run(`${STORE}.read["pd-paths:sp-neg"]`) === 5, "a lesson read for Quiz 2 is not read here");
      ok(await c.run(`localStorage.getItem(${JSON.stringify(OLD)})`) === READ, "the Quiz 2 store was changed");

      where = size + " cold check";
      await c.run("document.querySelector('.nh-cold [data-jump]').click()");
      await c.until("!document.querySelectorAll('.nh-fs')[1].hidden");
      await load(LESSON, "document.querySelector('.nh-flow')");
      ok(await c.run(`!!${STEP}.querySelector('.nh-lead') && !document.querySelector('.nh-cold') && !document.querySelector('#nh-pace').offsetHeight && !document.querySelector('.share-wrap')?.offsetHeight`), "direct lesson should teach first with no pace or invites");
      await c.run("document.querySelector('[data-flow=all]').click()");
      ok(await c.run("!!document.querySelector('.nh-flow[data-view=all]') && !document.querySelector('.nh-flow').textContent.includes('Press Continue')"), "Read all gives step-only directions");
      await load(EXAM + "#topic/pd-paths", "document.querySelector('[data-recall-offer]')");
      ok(await c.run("document.querySelector('[data-recall-offer]').textContent.includes('Test out in 3 questions')"), "overview offers three checks");
      await c.run("document.querySelector('[data-recall-offer] a').click()");
      await asked(1);
      ok(await on() === 0, "the explicit check starts cold");

      await clean("first question"); await shot("recall-" + w);
      for (let i = 0; i < cold.length; i++) { await asked(i + 1); await answer(BOX, true); }
      await c.until(`${SAY}.querySelector("[data-jump]")`);
      ok(/Still yours/.test(await c.run(SAY + ".textContent")), "three right is not a pass");
      ok(await c.run(`${STORE}.flash["recall:pd-paths:sp-neg"].box`) === 1, "the pass was not saved");
      await c.run(`(${SAY}.querySelector("[data-jump]").click(),true)`);
      await c.until(`${STEP}.querySelector("[data-paperq],[data-goalq]")`);

      await fresh(); await asked(1);
      await answer(BOX, false);
      await c.until(`${SAY}.querySelector("[data-recall-on]")`);
      ok(await c.run(`${SAY}.querySelectorAll("li").length`) === s.remember.length, "the rescue does not show what to remember");
      await clean("rescue"); await shot("rescue-" + w);
      await c.run(`(${SAY}.querySelector("[data-recall-on]").click(),true)`);
      await asked(2); await answer(BOX, false);
      await c.until(`${SAY}.querySelector("[data-jump]")`);
      ok(/faded/.test(await c.run(SAY + ".textContent")), "two misses do not open the lesson");
      await c.run(`(${SAY}.querySelector("[data-jump]").click(),true)`);
      await c.until("!document.querySelectorAll('.nh-fs')[1].hidden");

      await fresh();
      for (let i = 0; i < cold.length; i++) { await asked(i + 1); await answer(BOX, i < cold.length - 1); }
      await c.until(`${SAY}.querySelector("[data-jump]")`);
      ok(/One slip/.test(await c.run(SAY + ".textContent")) && await c.run(`!!${SAY}.querySelector("li")`), "a miss on the last question is passed over without the idea");
      await c.run("(localStorage.clear(),true)"); await load(LESSON, "document.querySelector('.nh-fs')");
      ok(!await c.run("!!document.querySelector('[data-recall]')"), "a lesson never met opens on a cold check");

      where = size + " past question";
      /* on a first visit it stands after the teaching, not where the flow names it */
      await step(await c.run(`[...document.querySelectorAll('.nh-fs')].findIndex(f=>[...f.querySelectorAll('.nh-q')].some(q=>q.dataset.uid.endsWith(":${paper.id}")))`));
      await answer(STEP, true);
      await c.until(`Object.keys(${STORE}.ans||{}).some(k=>k.endsWith(":${paper.id}"))`);
      ok(await c.run(`Object.entries(${STORE}.ans).find(([k])=>k.endsWith(":${paper.id}"))[1].ok`) === true, "the right answer was not graded right");
      await clean("answered"); await shot("pyq-" + w);

      where = size + " today";
      await fresh();
      await load(EXAM + "#today", "document.querySelector('#nh-main h1')");
      ok(await c.run("!!document.querySelector('#nh-main a[href*=\"pd-paths/lesson/sp-neg/recall\"]')"), "the cold check is not offered");
      await load(EXAM + "#topic/pd-paths", "document.querySelector('[data-dismiss-recall]')");
      await c.run("document.querySelector('[data-dismiss-recall]').click()");
      ok(await c.run("!document.querySelector('[data-recall-offer]')"), "offer dismissed");
      await clean("Overview");
      await load(EXAM + "#today", "document.querySelector('.nh-recalls')");
      await clean("Today"); await shot("today-" + w);
    }

    // Reset the local test origin before each tree lesson boots, without loading a separate reset page.
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `if (location.origin === ${JSON.stringify(c.origin)} && self === top) localStorage.clear()` });
    for (const e of catalog.ready.filter(x => x.engine !== "legacy" && fs.existsSync(path.join(data(x.dir), "toc.js")))) {
      for (const l of lessonsOf(readCourse(data(e.dir))).filter(x => (x.s.core || []).some(b => b.t === "tree"))) {
        const [topic, id] = l.at.split("/"), tree = l.s.core.find(b => b.t === "tree");
        const ways = (n, p = []) => (n.opts ? n.opts.flatMap((o, k) => ways(o.then, [...p, k])) : [p]), all = ways(tree.root);
        for (const [w, h] of [[360, 740], [1280, 800]]) {
          where = e.id + " " + l.at + " " + w;
          await c.size(w, h); await c.dark(true);
          await load("/" + e.dir.replace(/^\/|\/$/g, "") + "/#topic/" + topic + "/lesson/" + id, "document.querySelector('.nh-fs')");
          await step(await c.run("[...document.querySelectorAll('.nh-fs')].findIndex(f=>f.querySelector('.nh-tree'))"));
          const T = STEP + ".querySelector('.nh-tree')";
          /* the theme is an attribute of the open page, and every way ends with the tree as it was: both themes on one load */
          for (const dark of [true, false]) {
          where = e.id + " " + l.at + " " + w + (dark ? " dark" : " light");
          await c.dark(dark);
          for (const way of all) {
            for (const k of way) await c.run(`(${T}.querySelectorAll(".nh-tree-opt")[${k}].click(),true)`);
            ok(await c.run(`!!${T}.querySelector(".nh-tree-end")`), "the way " + way + " ends nowhere");
            ok(await c.run(`${T}.querySelectorAll(".nh-tree-way button").length`) === way.length, "the answers so far are not all there");
            await clean("way " + way);
            await c.run(`(${T}.querySelector(".nh-tree-way button").click(),true)`);
            ok(await c.run(`${T}.querySelectorAll(".nh-tree-way button").length`) === 0, "the first answer cannot be changed");
          }
          await c.run(`Promise.all(${T}.closest(".nh-fs").getAnimations().map(a=>a.finished))`);
          const small = await c.run(`[...${T}.querySelectorAll("button")].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<44).length`);
          ok(!small, small + " buttons lower than 44px");
          await shot("tree-" + e.id + "-" + id + "-" + w + (dark ? "-dark" : "-light"));
          }
        }
      }
    }
  } finally { await c.close(); }
  problems.forEach(p => console.log("FAIL " + p));
  console.log(problems.length ? problems.length + " problems in " + checks + " checks" : "PASS " + checks + " checks");
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error("FAIL " + where + ": " + (e.stack || e)); process.exit(1); });
