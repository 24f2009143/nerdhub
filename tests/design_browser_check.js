/* What a student meets first, on the finished build, in headless Chrome (about 20 seconds):
 *  - dark mode: no console error and no failed file on the hub, an exam page, two older subjects, a study page and one of each kind of static page
 *  - 360x740: the first question of a topic shows its stem and its first option without scrolling, fixed bars take 64px at most,
 *    and nothing scrolls sideways
 *  - 700 to 1440 wide: an exam's top bar stays inside the window, with a scrollbar and the longest labels, at the default and largest text
 *  - an exam page and a question page stay within their number of requests and decoded size, and every other exam home within that size
 * Usage: npm run gate (leaves dist/), then node tests/design_browser_check.js [folder] */
"use strict";
const path = require("node:path"), { open } = require("./chrome.js"), catalog = require("../tools/lib/catalog.js");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, "../dist"));
const PAGES = ["/", "/mlf/et/", "/pdsa/", "/java/", "/mlf/et/study/"], QUESTIONS = "/mlf/et/#topic/et-eigen/pyqs",
  STATIC = ["/tools/", "/cheatsheets/", "/mlf/formula-sheet/", "/important-topics/", "/mlf/important-topics/", "/oppe/python/", "/oppe/java/", "/iitm-bs/", "/iitm-bs/fees/"];
const LIMITS = { "/mlf/et/": [20, 1000], [QUESTIONS]: [40, 1300] };   /* requests, KB decoded */
const problems = [];
let checks = 0;
const ok = (good, what) => { checks++; if (!good) problems.push(what); };
/* the height of the screen covered by bars that stay put, each row counted once; a layer that lets taps through covers nothing */
const FIXED = `(()=>{const rows=new Set();for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e),b=e.getBoundingClientRect();
  if(!/fixed|sticky/.test(s.position)||s.pointerEvents==='none'||s.visibility==='hidden'||s.opacity==='0'||b.width<innerWidth/2||b.height<8||b.bottom<=0||b.top>=innerHeight)continue;
  if(s.position==='sticky'&&b.top>parseFloat(s.top||0)+1&&b.bottom<innerHeight-1)continue;
  for(let y=Math.max(0,Math.round(b.top));y<Math.min(innerHeight,Math.round(b.bottom));y++)rows.add(y)}return rows.size})()`;
/* the top bar is the engine's, so one exam shows it: the one with the longest course name. Each width where the bar changes, and some between */
const NAMED = catalog.exams.filter(e => e.engine === "v1" && e.status === "ready").reduce((a, b) => (b.short.length > a.short.length ? b : a));
const BAR_WIDTHS = [700, 721, 768, 820, 900, 901, 940, 980, 1024, 1060, 1061, 1100, 1160, 1200, 1279, 1280, 1440];
/* the longest a student's bar gets: sync in trouble and two figures of mistakes waiting. The margin stands for a classic scrollbar,
 * which narrows the page while the media queries still see the whole window */
const CROWD = `(()=>{const a=document.querySelector('[data-tool="account"]');a.hidden=false;a.innerHTML='<span class="nh-wide-only">Sync problem</span><span class="nh-narrow-only">Not synced</span>';
  const n=document.querySelector('.nh-nav [data-r="mis"]');n.textContent='99';n.hidden=false;document.documentElement.style.marginRight='15px'})()`;
const PAST = `(()=>{const t=document.querySelector('.nh-top');return Math.round(Math.max(...[...t.children].map(e=>e.getBoundingClientRect().right))-t.getBoundingClientRect().right)})()`;

(async () => {
  const c = await open(ROOT);
  try {
    await c.dark(true);
    for (const [width, height] of [[1280, 800], [360, 740]]) {
      await c.size(width, height);
      for (const page of PAGES.concat(STATIC, QUESTIONS)) {
        const at = page + " at " + width;
        c.errors.length = 0;
        await c.goto(page, page.startsWith(QUESTIONS) ? "document.querySelector('.nh-opt')" : undefined);
        await c.idle(300);
        const net = c.network(), kb = net.decoded / 1024, look = await c.run(`({ wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, paper: (() => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = getComputedStyle(document.body).backgroundColor; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; })() })`);
        ok(!c.errors.length, at + ": " + c.errors.slice(0, 3).join(" | "));
        ok(look.wide <= 0, at + ": scrolls sideways by " + look.wide);
        ok(look.paper[3] === 255 && Math.max(...look.paper.slice(0, 3)) < 80, at + ": not dark, " + look.paper);
        if (LIMITS[page]) ok(net.requests <= LIMITS[page][0] && kb < LIMITS[page][1], at + ": " + net.requests + " requests, " + kb.toFixed(1) + " KB");
        let line = net.requests + " requests, " + kb.toFixed(1) + " KB";
        if (page === QUESTIONS && width === 360) {
          const m = await c.run(`(()=>{const at=s=>{const b=document.querySelector(s).getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};return {stem:at('.nh-q-stem'),option:at('.nh-opt')}})()`);
          const fixed = await c.run(FIXED);
          ok(m.stem[0] >= 0 && m.stem[1] < height - fixed, at + ": the first stem ends at " + m.stem[1]);
          ok(m.option[0] >= m.stem[1] && m.option[1] < height - fixed, at + ": the first option ends at " + m.option[1]);
          ok(fixed > 0 && fixed <= 64, at + ": fixed bars take " + fixed + "px");
          line += "; stem " + m.stem.join("-") + ", first option " + m.option.join("-") + ", fixed bars " + fixed + "px";
        }
        console.log(at + ": " + line);
      }
    }
    let heaviest = [0, ""];
    for (const width of [360, 1280]) {   /* a wide screen shows more, and may need one font more */
      await c.size(width, 800);
      for (const e of catalog.exams.filter(e => e.engine === "v1" && e.status === "ready")) {
        await c.goto("/" + e.dir + "/");
        await c.idle(300);
        const kb = c.network().decoded / 1024;
        ok(kb < LIMITS["/mlf/et/"][1], "/" + e.dir + "/ at " + width + ": " + kb.toFixed(1) + " KB");
        if (kb > heaviest[0]) heaviest = [kb, e.dir];
      }
    }
    console.log("heaviest exam home: /" + heaviest[1] + "/ " + heaviest[0].toFixed(1) + " KB");
    await c.size(1280, 800);
    await c.goto("/" + NAMED.dir + "/", "document.querySelector('.nh-top [data-r=cta]')");
    await c.run(CROWD);
    for (const size of ["md", "xl"]) {
      await c.run(`document.documentElement.dataset.size = '${size}'`);
      for (const width of BAR_WIDTHS) {
        await c.size(width, 800, false);
        const past = await c.run(PAST);
        ok(past <= 0, "/" + NAMED.dir + "/ at " + width + ", " + size + " text: the top bar runs " + past + "px past the window");
      }
    }
    console.log("/" + NAMED.dir + "/: top bar at " + BAR_WIDTHS.length + " widths, two text sizes");
  } finally { await c.close(); }
  for (const p of problems) console.log("FAIL " + p);
  console.log("design_browser_check: " + checks + " checks, " + problems.length + " problems");
  process.exitCode = problems.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
