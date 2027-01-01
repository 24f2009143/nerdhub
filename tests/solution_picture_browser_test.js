"use strict";
/* The picture in step with the working, and the question beside it, on a finished build with packs: node tests/solution_picture_browser_test.js
 *   --dist <folder>   the build (default dist/)          --shots <folder>   keep screenshots
 *   --part own|beside|sweep   one part only (each opens its own browser; run them one after another)
 *   --share 2/6   the second of six even shares of the questions in own or beside. What is asked once of a topic or the build is in the first
 * Ids and expected positions come from the build itself, so this file names no question. */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { open, sleep } = require("./chrome.js"), { FAST } = require("./pace.js");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(__dirname, "../dist"))), SHOTS = arg("shots"), PART = arg("part"), [SHARE, SHARES] = arg("share", "1/1").split("/").map(Number);
assert.ok(SHARE >= 1 && SHARE <= SHARES, "--share is one of so many: 2/6");
let turn = 0;
const mine = () => turn++ % SHARES === SHARE - 1;   /* whose question this is */

/* every topic of the build with pictures of its own, and every question with worked steps */
const topics = [], beside = [];
for (const dir of require("../tools/lib/catalog").exams.filter(e => !e.legacy).map(e => e.dir)) {
  const base = path.join(DIST, dir, "js/data/pyqs");
  for (const exam of fs.existsSync(base) ? fs.readdirSync(base) : []) for (const f of fs.readdirSync(path.join(base, exam)).filter(f => f.endsWith(".js"))) {
    let qs = []; const items = {};
    const APP = { registerPack: (e, t, p) => { qs = p.pyqs || []; }, addPyqs: (t, p) => { qs = p; } };
    try { vm.runInNewContext(fs.readFileSync(path.join(base, exam, f), "utf8"), { APP, window: { APP } }); } catch { continue; }
    const own = path.join(base, exam, "viz", f);
    if (fs.existsSync(own)) { vm.runInNewContext(fs.readFileSync(own, "utf8"), { NHEngine: { viz: { add: (e, t, l) => Object.assign(items, JSON.parse(JSON.stringify(l))) } } }); topics.push({ dir, exam, topic: f.slice(0, -3), items, qs }); }
    const good = qs.filter(q => q.uid && q.sol && (q.sol.steps || []).length > 1 && !q.sol.visual && !q.sol.figure && !q.viz);
    const lit = good.find(q => (q.sol.stepUses || []).some(u => u && u.length)), dark = good.find(q => !(q.sol.stepUses || []).some(u => u && u.length));
    beside.push(...[lit, dark].filter(Boolean).map(q => ({ dir, uid: q.uid, topic: f.slice(0, -3), lit: q === lit })));
  }
}
const OPEN = `(()=>{let g=0,b;while((b=document.querySelector('.nh-q [data-act=hint]'))&&g++<9)b.click();b=document.querySelector('.nh-q [data-act=show]');if(b)b.click();return !!b})()`;
const click = sel => `(b=>b?(b.click(),true):false)(document.querySelector(${JSON.stringify(sel)}))`;
const NOW = `(()=>{const s=[...document.querySelectorAll('.nh-sol .nh-step')];return{i:+document.querySelector('.nh-solx-own [data-i]').dataset.i,at:s.findIndex(x=>x.matches('.nh-at[aria-current=step]')),many:s.filter(x=>x.matches('.nh-at')).length,open:s.filter(x=>!x.hidden).length}})()`;
/* anything in a drawing that leaves it, is unreadable or sits on another label */
const DRAWN = `(()=>{const svg=document.querySelector('.nh-solx-own .nh-plot svg, .nh-solx-own svg.nh-plot');if(!svg)return['no drawing'];const f=svg.getBoundingClientRect(),bad=[],t=[...svg.querySelectorAll('text')].map(x=>({s:x.textContent,r:x.getBoundingClientRect(),px:parseFloat(getComputedStyle(x).fontSize)*f.width/360}));
 t.forEach((a,i)=>{if(a.r.left<f.left-1||a.r.right>f.right+1||a.r.top<f.top-1||a.r.bottom>f.bottom+1)bad.push('outside: '+a.s);if(a.px<8.5)bad.push('small '+a.px.toFixed(1)+': '+a.s);t.slice(i+1).forEach(b=>{const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(w>2&&h>4)bad.push('overlap: '+a.s+' / '+b.s)})});
 [...svg.querySelectorAll('[fill^="var("],[stroke^="var("]')].forEach(e=>['fill','stroke'].forEach(k=>{const m=/var\\((--[\\w-]+)\\)/.exec(e.getAttribute(k)||'');if(m&&!getComputedStyle(e).getPropertyValue(m[1]).trim())bad.push('no such colour '+m[1])}));return [...new Set(bad)]})()`;
const WIDE = "document.documentElement.scrollWidth-document.documentElement.clientWidth";

let shot = 0, checks = 0;
const bad = [], ok = (v, m) => { checks++; if (!v) bad.push(m); };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + ", expected " + JSON.stringify(b));
const keep = async (c, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await c.shot(path.join(SHOTS, name + ".png")); shot++; } };
const motion = (c, dark, less) => c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: less ? "reduce" : "no-preference" }] });
const view = async (c, w, dark, less = true) => { await c.size(w, w < 700 ? 740 : 860); await c.dark(dark); await motion(c, dark, less); };
const card = async (c, dir, uid) => {
  const page = "/" + dir + "/", hash = "#pyq/" + uid, here = await c.run("[location.pathname,decodeURIComponent(location.hash)]");
  if (here[0] !== page) await c.goto(page + hash);
  else {
    if (here[1] === hash) { await c.hash("#home"); await c.until("!document.querySelector('.nh-q')"); }   /* the same question again starts closed */
    await c.hash(hash);
  }
  await c.until(`document.querySelector('.nh-q')?.dataset.uid===${JSON.stringify(uid)}&&!document.querySelector('#nh-main[aria-busy]')`);
};
const LOOKS = [[1280, false], [360, true], [360, false], [1280, true]], TWO = n => [LOOKS[n % 2], LOOKS[2 + n % 2]];   /* TWO: both sizes, both themes, over two questions in every combination */

async function own(c) {
  for (const { dir, items, qs } of topics) {
    const all = qs.filter(q => items[q.id]), list = [...all.entries()].filter(mine);
    ok(all.length === Object.keys(items).length, dir + ": every picture has its question");
    if (!list.length) continue;
    /* one load for a topic. Every question is looked at first with its solution closed: none of them may fetch a picture */
    await c.goto("/" + dir + "/", "document.querySelector('#nh-main:not([aria-busy])')");
    for (const [n, q] of list) {
      await card(c, dir, q.uid);
      same(c.network().urls.filter(u => /viz/.test(u)), [], `${dir} question ${n + 1}: nothing is fetched before the solution opens`);
    }
    await c.idle(250);
    same(c.network().urls.filter(u => /viz/.test(u)), [], dir + ": nothing is fetched before a solution opens");
    for (const look of LOOKS) for (const [n, q] of list) if (TWO(n).includes(look)) {
      const [w, dark] = look, { at, n: states } = items[q.id], tag = `${dir} question ${n + 1} (${items[q.id].kind}) at ${w}${dark ? " dark" : ""}`;
      await card(c, dir, q.uid); await view(c, w, dark);
      ok(await c.run(OPEN), tag + ": the solution opens");
      if (!await c.until("document.querySelector('.nh-solx-own [data-i]')", 6000).catch(() => false)) { ok(false, tag + ": no picture"); continue; }
      await c.until("document.querySelector('.nh-step.nh-at')");
      for (let k = 0; k < at.length; k++) {
        if (k) ok(await c.run(click(".nh-q [data-act=step]")), tag + ": a button for step " + (k + 1));
        same(await c.run(NOW), { i: at[k], at: k, many: 1, open: k + 1 }, tag + " after step " + (k + 1));
        same(await c.run(DRAWN), [], tag + " state " + at[k]);
        ok(await c.run(WIDE) <= 0, tag + " state " + at[k] + ": sideways scroll");
      }
      ok(at[at.length - 1] === states - 1 && !await c.run("!!document.querySelector('.nh-q [data-act=step]')"), tag + ": the working ends where the picture ends");
      /* every state, moved from the picture: the working follows, back and forward */
      const seen = await c.run(`(()=>{const r=document.querySelector('.nh-solx-own [data-r=range]'),out=[];for(const v of [...Array(${states}).keys()].reverse()){r.value=v+1;r.dispatchEvent(new Event('input',{bubbles:true}));out.push([v,[...document.querySelectorAll('.nh-sol .nh-step')].findIndex(x=>x.matches('.nh-at')),(${DRAWN}).join('; ')])}return out})()`);
      for (const [i, k, wrong] of seen) {
        ok(i <= at[k] && (k === 0 || i > at[k - 1] || at[k] === at[k - 1]), `${tag}: state ${i} belongs to step ${k + 1}`);
        ok(!wrong, `${tag} state ${i}: ${wrong}`);
      }
      /* tapping a step's number takes the picture there */
      ok(await c.run(`(()=>{const b=document.querySelectorAll('.nh-step-go')[0],r=b.getBoundingClientRect();b.click();return r.width>=44&&r.height>=44})()`), tag + ": step numbers are big enough to tap");
      same((await c.run(NOW)).i, at[0], tag + ": a tap on step 1");
      ok(await c.run(WIDE) <= 0, tag + ": no sideways scroll");
      same(c.errors.splice(0), [], tag + ": console");
    }
  }
  if (SHARE > 1) return;
  /* the same card where most students meet it: in the topic's list, which fetches no video code */
  for (const t of topics) {
    await c.goto(`/${t.dir}/#topic/${t.topic}/pyqs`, "document.querySelector('.nh-q .nh-opt, .nh-q input')"); await c.idle(250);
    ok(!c.network().urls.some(u => /\/videos\./.test(u) || /viz/.test(u)), t.topic + ": the list loads neither videos nor pictures");
    same(c.errors.splice(0), [], t.topic + ": list console");
  }
  /* one question, with motion, the keyboard, the phone bar and no connection */
  const { dir, items, qs } = topics[0], q = qs.filter(x => items[x.id]).sort((a, b) => items[b.id].at.length - items[a.id].at.length)[0], at = items[q.id].at;
  for (const [w, dark] of LOOKS) {
    const tag = `${w}${dark ? "-dark" : "-light"}`;
    await c.goto(`/${dir}/#pyq/${q.uid}`, "document.querySelector('.nh-q')"); await view(c, w, dark, false);
    await c.run(OPEN); await c.until("document.querySelector('.nh-step.nh-at')");
    await c.run("document.querySelector('.nh-solx').scrollIntoView({block:'start',behavior:'instant'})");
    for (let k = 1; k <= 2; k++) { await c.run(click(".nh-q [data-act=step]")); await c.until(`(${NOW}).i===${at[k]}`, 9000); await sleep(500); }
    const reach = await c.run(`(()=>{const v=document.querySelector('.nh-solx-vis').getBoundingClientRect(),s=document.querySelector('.nh-step.nh-at').getBoundingClientRect(),b=document.querySelector('.nh-q [data-act=step]').getBoundingClientRect(),e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return{clear:v.left>s.left+40||s.top>=v.bottom-1,button:!!e&&!!e.closest('[data-act=step]')}})()`);
    same(reach, { clear: true, button: true }, tag + ": the step in hand and the next button are both in view");
    await keep(c, "own-" + tag);
    await c.run(click(".nh-q [data-act=allsteps]")); await sleep(200);
    same((await c.run(NOW)).i, at[at.length - 1], tag + ": show all steps ends the picture");
    await keep(c, "own-end-" + tag);
  }
  await view(c, 1280, false);
  await c.goto(`/${dir}/#pyq/${q.uid}`, "document.querySelector('.nh-q')"); await c.run(OPEN); await c.until("document.querySelector('.nh-step-go')");
  await c.run(click(".nh-q [data-act=allsteps]")); await c.run("document.querySelectorAll('.nh-step-go')[1].focus()"); await c.key("Enter"); await sleep(100);
  await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: " ", code: "Space", text: " ", windowsVirtualKeyCode: 32 }); await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: " ", code: "Space", windowsVirtualKeyCode: 32 }); await sleep(100);
  same((await c.run(NOW)).i, at[1], "keyboard: a step's button moves the picture");
  /* a question and its picture out of step with each other: the card goes on without the picture */
  await c.goto(`/${dir}/`, "document.querySelector('#nh-main:not([aria-busy])')"); await card(c, dir, q.uid);
  await c.run(`nhApp.findQuestion(${JSON.stringify(q.uid)}).viz='0000000000'`);
  await c.run(OPEN); await c.until("!document.querySelector('.nh-solx-own')");
  ok(await c.run("!document.querySelector('.nh-solx-own')&&document.querySelectorAll('.nh-sol .nh-step').length>0"), "an out-of-date picture is not shown, the working is");
  /* offline, never fetched: the working stays, nothing hangs. Fetched once: it is there offline */
  await c.goto(`/${dir}/#pyq/${q.uid}`, "document.querySelector('.nh-q')"); await c.run(OPEN); await c.until("document.querySelector('.nh-step.nh-at')");
  await c.until("navigator.serviceWorker.controller"); await c.goto(`/${dir}/#pyq/${q.uid}`, "document.querySelector('.nh-q')"); await c.run(OPEN); await c.until("document.querySelector('.nh-step.nh-at')"); await sleep(600);
  c.errors.length = 0;
  await c.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await c.send("Page.reload"); await sleep(400);
  await c.until("document.querySelector('.nh-q')"); await c.run(OPEN);
  ok(await c.until("document.querySelector('.nh-solx-own .nh-step.nh-at')", 8000).catch(() => false), "offline after one visit: the picture still plays");
  await keep(c, "own-offline");
  await c.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  c.errors.length = 0;
}

const SIDE = `(()=>{const x=document.querySelector('.nh-solx-ask'),p=document.querySelector('.nh-beside'),s=document.querySelector('.nh-step.nh-at');return{ask:!!x,marks:document.querySelectorAll('.nh-q-stem [data-use], .nh-q-parent [data-use]').length,exact:!!document.querySelector('.nh-solx [data-visual=exact]'),pane:!!p&&p.getClientRects().length>0,step:s?[...document.querySelectorAll('.nh-sol .nh-step')].indexOf(s):-1,lit:document.querySelectorAll('.nh-beside .nh-use.nh-on').length,wants:s&&s.querySelector('[data-act=uses]')?1:0,under:s?s.querySelectorAll('.nh-uses-from > *').length:0,more:!!document.querySelector('[data-act=smaller]'),wide:${WIDE}}})()`;
async function side(c, x, w, tag) {
  await c.run(OPEN); await c.until("document.querySelector('.nh-sol .nh-step')");
  for (let k = 0; ; k++) {
    const s = await c.run(SIDE);
    ok(s.wide <= 0, `${tag} step ${k + 1}: ${s.wide}px of sideways scroll`);
    /* a picture computed from the question itself comes before the question beside it */
    if (s.exact || !s.marks) ok(!s.ask, tag + ": one side, one thing");
    else if (x.lit) {
      ok(s.ask && s.step === k && s.pane === (w > 700), `${tag} step ${k + 1}: ${JSON.stringify(s)}`);
      if (s.wants) ok(w > 700 ? s.lit > 0 : s.under > 0, `${tag} step ${k + 1}: its words are not lit`);
    } else ok(!s.ask, tag + ": no pane without words to light");
    if (!await c.run(click(".nh-q [data-act=step]"))) break;
  }
  same(c.errors.splice(0), [], tag + ": console");
}
/* whether a step's words stand in the plain text of the question. The page marks none in code, maths or bold */
const inProse = q => {
  const text = [q.stem, q.parent && (q.parent.text || q.parent)].filter(t => typeof t === "string").join("\n").replace(/```[\s\S]*?```|`[^`\n]*`|\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\*\*[^*\n]*\*\*/g, "\u0000");
  return (q.sol.stepUses || []).flat().some(w => w && text.includes(w));
};
/* every solution without a picture, in the topics where others have one */
async function besideAll(c) {
  const list = topics.flatMap(t => t.qs.filter(q => q.sol && !q.viz && q.uid && (q.sol.steps || []).length).map(q => ({ dir: t.dir, topic: t.topic, uid: q.uid, lit: (q.sol.stepUses || []).some(u => u && u.length) && !q.sol.visual && !q.sol.figure, prose: inProse(q) })));
  const ours = [...list.entries()].filter(mine);
  for (const dir of new Set(ours.map(([, x]) => x.dir))) for (const look of LOOKS) for (const [n, x] of ours) if (x.dir === dir && (!FAST || TWO(n).includes(look))) {
    const [w, dark] = look, tag = `beside ${n + 1} at ${w}${dark ? " dark" : ""}`;
    await card(c, dir, x.uid); await view(c, w, dark);
    await c.run(OPEN);
    await c.run(click(".nh-q [data-act=step]")); await c.calm();
    if (await c.run("!!document.querySelector('.nh-solx')")) await c.run("document.querySelector('.nh-solx').scrollIntoView({block:'start',behavior:'instant'})");
    if (x.lit) {
      const s = await c.run(SIDE), one = s.exact || !s.marks;   /* a picture computed from the question has that side, and so has nothing when no word can be lit */
      ok((one ? !s.ask : s.ask && s.step === 1) && s.wide <= 0, tag + ": " + JSON.stringify(s));
      ok(s.marks > 0 || !x.prose, tag + ": words in plain text are not marked");
    }
    if (SHOTS) await sleep(150);
    /* a picture computed from the question: no state of it may push the page sideways */
    const pushed = await c.run(`(()=>{const r=document.querySelector('.nh-solx input[type=range]'),out=[];if(!r)return ${WIDE}>0?[["still",${WIDE}]]:[];const was=r.value;for(let v=+r.min;v<=+r.max;v++){r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));if(${WIDE}>0)out.push([v,${WIDE}])}r.value=was;r.dispatchEvent(new Event('input',{bubbles:true}));return out})()`);
    same(pushed, [], tag + " " + x.dir + "/" + x.topic + ": sideways scroll in state");
    await keep(c, `beside-${n + 1}-${w}${dark ? "-dark" : "-light"}`);
    if (await c.run(click("[data-act=smaller]"))) {
      await c.until("document.querySelector('.nh-smaller [data-visual=lent] > *')");
      ok(await c.run("document.querySelector('.nh-smaller').innerText.includes('a different example')&&document.querySelector('[data-act=smaller]').getAttribute('aria-expanded')==='true'"), tag + ": the smaller example says what it is");
      if (SHOTS) await sleep(200);
      await c.run("document.querySelector('.nh-smaller').scrollIntoView({block:'start',behavior:'instant'})"); await keep(c, `smaller-${n + 1}-${w}${dark ? "-dark" : "-light"}`);
    }
    same(c.errors.splice(0), [], tag + ": console");
  }
  await c.idle(250); same(c.errors.splice(0), [], "beside: console after the last question");
}
/* every subject, as it ships: one question with words to light and one without, of every topic */
async function sweep(c) {
  let n = 0;
  for (const w of [360, 1280]) for (const dir of [...new Set(beside.map(x => x.dir))]) {
    await c.goto("/" + dir + "/", "document.querySelector('#nh-main:not([aria-busy])')"); await view(c, w, w === 360);
    ok(await c.run("nhApp.files(['_qcard']).then(()=>NHEngine.qcard.rollout.beside===true)"), dir + ": the question-beside view is on");
    for (const x of beside.filter(b => b.dir === dir)) {
      await card(c, dir, x.uid);
      if (await c.run("!document.querySelector('.nh-q')")) continue;
      await side(c, x, w, `sweep ${x.uid.split(":")[0]} ${dir}/${x.topic} at ${w}${x.lit ? "" : ", no words"}`); n++;
    }
  }
  console.log(n + " solutions swept in " + new Set(beside.map(x => x.dir)).size + " subjects");
}

(async () => {
  assert.ok(topics.length, "no pictures in " + DIST + ": build with the packs first");
  for (const [name, run] of Object.entries({ own, beside: besideAll, sweep })) {
    if (PART && PART !== name) continue;
    const c = await open(DIST), t = Date.now();
    try { await run(c); } finally { await c.close(); }
    console.log(name + ": " + checks + " checks so far, " + bad.length + " problems, " + Math.round((Date.now() - t) / 1000) + " s");
  }
  if (bad.length) { console.error(bad.slice(0, 40).join("\n") + (bad.length > 40 ? "\n... and " + (bad.length - 40) + " more" : "")); process.exit(1); }
  console.log("ok: " + checks + " checks" + (shot ? ", " + shot + " screenshots" : ""));
})().catch(e => { console.error(e); process.exit(1); });
