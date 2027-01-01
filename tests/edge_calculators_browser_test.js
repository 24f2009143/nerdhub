"use strict";
/* The pages written at the edge and the calculators, on a finished build with packs: node tests/edge_calculators_browser_test.js
 *   --shots <folder>   keep screenshots
 * The server here answers as Cloudflare Pages does: an address in _routes.json goes to the function, every other one to a file.
 *  - one worked solution of every exam, the widest one, and one disputed key of every exam that has any, from the build's own records:
 *    drawn maths, no raw TeX, nothing sideways, one h1, and the way back into practice opens that question
 *  - every calculator: the example gives a result, a wrong mark says so, and its way into practice is there
 *  - an alias, a reserved question and a made-up one; the service worker keeps none of it; analytics is asked of its own function
 * 360 and 1280 px, light and dark. Ids come from the build, so this file names no question. */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { open } = require("./chrome.js"), seo = require("../tools/lib/seo-edge"), { calculatorPaths } = require("../tools/lib/sitemap"), { ready } = require("../tools/lib/catalog");
const DIST = path.join(__dirname, "../dist"), at = process.argv.indexOf("--shots"), SHOTS = at > 0 && process.argv[at + 1];
const LOOKS = [[360, false], [1280, true], [360, true], [1280, false]];
const read = f => fs.readFileSync(path.join(DIST, f), "utf8");

const rules = JSON.parse(read("_routes.json")), glob = r => new RegExp("^" + r.split("*").map(s => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
const include = rules.include.map(glob), exclude = rules.exclude.map(glob);
const toFunction = p => include.some(r => r.test(p)) && !exclude.some(r => r.test(p));
const ASSETS = { fetch: async url => { const f = path.join(DIST, new URL(url).pathname); return fs.existsSync(f) ? new Response(fs.readFileSync(f), { headers: { "content-type": "application/json" } }) : new Response("", { status: 404 }); } };
const edge = async request => {
  const p = new URL(request.url).pathname;
  if (!toFunction(p)) return null;
  if (/^\/(?:nb|e)\//.test(p)) return new Response(null, { status: 204 });
  return seo.onRequest({ request, env: { ASSETS }, waitUntil() {} });
};

const records = new Map(fs.readdirSync(path.join(DIST, "assets/seo")).flatMap(f => Object.entries(JSON.parse(read("assets/seo/" + f)))));
const WIDE = `(()=>{const w=document.documentElement.clientWidth,out=[];for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(!r.width||r.right<=w+.5)continue;let p=e.parentElement;while(p&&p!==document.body&&getComputedStyle(p).overflowX==='visible')p=p.parentElement;if(!p||p===document.body)out.push(e.tagName+' '+Math.round(r.right-w)+'px '+e.textContent.trim().slice(0,40))}return document.documentElement.scrollWidth>w?out.slice(0,3).concat('page '+(document.documentElement.scrollWidth-w)+'px'):[]})()`;
const PAPER = `(()=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=getComputedStyle(document.body).backgroundColor;x.fillRect(0,0,1,1);return Math.max(...x.getImageData(0,0,1,1).data.slice(0,3))})()`;
const bad = [], ok = (good, what) => { checks++; if (!good) bad.push(what); };
let checks = 0;

(async () => {
  assert.ok(records.size, "no edge records in dist: build with the packs first");
  /* the longest unbroken formula or code line decides what could stick out, so the page with the most of both stands for its exam */
  const weight = r => Math.max(0, ...[...(r.question + r.solution + r.notes).matchAll(/\$[^$]+\$|<pre>[\s\S]*?<\/pre>|<table/g)].map(m => m[0].length));
  const pages = [];
  for (const e of ready) {
    const mine = [...records].filter(([, r]) => r.home === "/" + e.dir + "/" && !r.to);
    for (const dispute of [false, true]) {
      const some = mine.filter(([u]) => u.startsWith("/key-ledger/") === dispute).sort((a, b) => weight(b[1]) - weight(a[1]));
      if (some.length) pages.push(some[0]);
      if (!dispute) { ok(some.length, e.dir + ": no worked solution at the edge"); const drawn = some.find(([, r]) => /<svg/.test(r.question + r.solution)); if (drawn && drawn !== some[0]) pages.push(drawn); }
    }
  }
  const c = await open(DIST, edge);
  const view = async (w, dark) => { await c.size(w, w < 700 ? 740 : 860); await c.dark(dark); };
  const shot = async name => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await c.shot(path.join(SHOTS, name + ".png")); } };
  const common = async tag => {
    const wide = await c.run(WIDE), paper = await c.run(PAPER), dark = tag.endsWith("dark");
    ok(!wide.length, tag + ": sticks out: " + wide.join(" | "));
    ok(dark ? paper < 80 : paper > 200, tag + ": the page colour is " + paper);
    ok(await c.run("document.querySelectorAll('h1').length") === 1, tag + ": one h1");
    const errors = c.errors.splice(0);
    ok(!errors.length, tag + ": " + errors.slice(0, 3).join(" | "));
  };
  try {
    for (const [n, [url, r]] of pages.entries()) {
      await view(...LOOKS[n % 4]);
      await c.goto(url);
      for (let k = 0; k < 4; k++) {
        if (k) await view(...LOOKS[(n + k) % 4]);
        const [W, D] = LOOKS[(n + k) % 4], tag = `${r.home}${url.startsWith("/key-ledger/") ? " dispute" : ""} page ${n + 1} at ${W} ${D ? "dark" : "light"}`;
        await common(tag);
        if (!k) {
          const look = await c.run(`({raw:[...document.querySelectorAll('.katex-error')].length,tex:(()=>{const x=document.querySelector('main').cloneNode(true);x.querySelectorAll('.katex,pre,code,script').forEach(e=>e.remove());return /\\$[^$]*\\\\[a-z]+/.test(x.textContent)})(),canon:document.querySelector('link[rel=canonical]').href,jump:!!document.querySelector('main a[href=${JSON.stringify(r.jump)}]')})`);
          ok(!look.raw && !look.tex, tag + ": raw TeX");
          ok(look.canon === "https://nerdhub.tech" + url && look.jump, tag + ": canonical or the way into practice");
        }
        if (n % 9 === 0 || SHOTS) await shot(`edge-${n + 1}-${W}-${D ? "dark" : "light"}`);
      }
    }
    /* the way into practice, for one exam of each kind of address */
    for (const dir of ["mlf/et", "pdsa", "mlt", "mlt/endterm"]) {
      const [url, r] = pages.find(([u, x]) => x.home === "/" + dir + "/" && !u.startsWith("/key-ledger/"));
      await c.goto(url); await c.run("document.querySelector('main a[href=" + JSON.stringify(r.jump).replace(/'/g, "\\'") + "]').click()");
      ok(await c.until(`location.pathname===${JSON.stringify(r.home)}&&document.body.innerHTML.includes(${JSON.stringify(r.id)})`).catch(() => false), dir + ": practice does not open the question");
      c.errors.length = 0;
    }
    /* what is not a page */
    const ask = (p, o) => c.run(`fetch(${JSON.stringify(p)},${JSON.stringify(o || {})}).then(async r=>({s:r.status,u:new URL(r.url).pathname,t:r.type,b:(await r.text()).length}))`);
    await c.goto("/key-ledger/");
    const [alias] = [...records].find(([, r]) => r.to), moved = await edge(new Request("http://x.test" + alias));
    ok(moved.status === 301 && moved.headers.get("location") === "https://nerdhub.tech" + records.get(alias).to, "an alias goes to the first sitting");
    for (const p of ["/mlf/et/questions/no-such/", "/key-ledger/mlf-et/no-such/"]) ok((await ask(p)).s === 404, p + " is not found");
    ok((await ask("/nb/n")).s === 204 && !toFunction("/assets/seo/1.json") && !toFunction("/here") && !toFunction("/key-ledger/"), "analytics goes to its function; files and the visit counter do not");
    c.errors.length = 0;

    for (const [n, p] of calculatorPaths.entries()) {
      await view(...LOOKS[n % 4]);
      await c.goto("/" + p, "document.querySelector('#result').textContent");
      for (let k = 0; k < 4; k++) {
        const [W, D] = LOOKS[(n + k) % 4], tag = `/${p} at ${W} ${D ? "dark" : "light"}`;
        if (k) await view(W, D);
        if (!k) {
          await c.run("document.querySelector('#demo').click()");
          const r = await c.run("({value:document.querySelector('#result .value')?.textContent,rows:document.querySelectorAll('#result .row').length})");
          ok(r.value && !/NaN|undefined|Infinity/.test(r.value) && (p === "tools/cgpa/" || r.rows > 3), tag + ": the example gives " + JSON.stringify(r));
          await c.run("(i=>{i.dataset.was=i.value;i.value='999';i.dispatchEvent(new Event('input',{bubbles:true}))})(document.querySelector('#fields input'))");
          ok(!await c.run("document.querySelector('#result .value')") && /\d/.test(await c.run("document.querySelector('#result').textContent")), tag + ": a mark of 999 is refused");
          await c.run("(i=>{i.value=i.dataset.was;i.dispatchEvent(new Event('input',{bubbles:true}))})(document.querySelector('#fields input'))");
          ok(await c.run("['/tools/end-term/','/tools/grade/','/tools/cgpa/','/tools/passing-marks/','/qualifier/'].every(h=>document.querySelector(`.calc nav a[href=\"${h}\"]`)?.getClientRects().length)"), tag + ": the five calculators are one tap away");
        }
        await common(tag);
        ok(W > 700 || await c.run("[...document.querySelectorAll('.calc form input:not([type=hidden]),.calc form select,.calc form button,.calc nav a')].every(e=>e.getBoundingClientRect().height>=40)"), tag + ": too small to tap");
        if (n < 5 || SHOTS) await shot(`calc-${p.replace(/\//g, "-")}${W}-${D ? "dark" : "light"}`);
      }
    }
    /* a student with the service worker in charge: nothing of the edge is kept or answered by it */
    await c.goto("/", "navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(()=>true)");
    await c.until("navigator.serviceWorker.controller");
    await c.goto(pages[0][0]); await c.goto("/key-ledger/"); await c.goto("/");
    const kept = await c.run("caches.keys().then(ks=>Promise.all(ks.map(k=>caches.open(k).then(x=>x.keys())))).then(l=>l.flat().map(r=>new URL(r.url).pathname))");
    ok(kept.length > 20 && !kept.some(p => /\/questions\/|^\/key-ledger\/|^\/assets\/seo\//.test(p)), "the saved files hold an edge page");
    ok(!c.errors.length, "service worker: " + c.errors.slice(0, 3).join(" | "));
  } finally { await c.close(); }
  console.log(`${pages.length} edge pages and ${calculatorPaths.length} calculators in 4 looks, ${checks} checks`);
  if (bad.length) { console.error(bad.length + " problems\n" + bad.slice(0, 40).join("\n")); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
