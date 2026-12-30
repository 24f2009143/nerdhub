#!/usr/bin/env node
/* The /study/ notes pages in headless Chrome, served from the repo root as in production, at 1280x800 and 360x800.
 * Checks: every study page loads page-share.js alone (no pwa.js, no service worker), Share stands at the foot of the
 * page and Share sends utm_source=share, never the inv/sub you arrived with.
 * Usage: node tests/study_share_browser_test.js     (needs Google Chrome or CHROME=/path; no npm packages)
 * Run it on its own: it drives one Chrome and does not mix with the other browser suites. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
const { launchChrome, CHROME } = require("./chrome.js");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const SITES = ["java", "mlf", "mlt", "mad1", "pdsa"];
const CODE = "TESTCADE";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start", strict = true;   /* study pages: no outside request at all; the apps may try their optional sign-in */
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

/* ---------- every generated page, in Node ---------- */
const dirs = s => fs.readdirSync(path.join(HUB, s, "study"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
let pages = 0;
for (const s of SITES) for (const slug of [""].concat(dirs(s))) {
  where = s + "/study/" + slug;
  const html = fs.readFileSync(path.join(HUB, s, "study", slug, "index.html"), "utf8");
  pages++;
  ok(html.split('<script defer src="/shared/page-share.js"></script>').length === 2, "loads page-share.js once");
  ok(!/pwa\.js|serviceWorker|firebase/i.test(html.replace(/<main>[\s\S]*<\/main>/, "")), "no pwa.js, service worker or Firebase outside the lesson text");
}
const SAMPLES = SITES.flatMap(s => [s + "/study/"].concat(["-notes", "-pyq"].map(k => s + "/study/" + dirs(s).find(d => d.endsWith(k)) + "/")))
  .concat("java/study/cloning-notes/", "java/study/week-1/").map(p => "/" + p);

function serve() {
  return new Promise(res => {
    const sockets = new Set();
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.on("connection", s => { sockets.add(s); s.on("close", () => sockets.delete(s)); });
    srv.stop = () => new Promise(r => { srv.close(r); sockets.forEach(s => s.destroy()); });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() { return launchChrome("nerdhub-study-", ["--hide-scrollbars"]); }
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else {
        if (strict || !SYNC.test(u)) fail("external request " + u);
        send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) { const t = p.args.map(a => a.value || a.description).join(" "); if (strict || !SYNC.test(t)) fail("console." + p.type + " " + t); }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(!strict && SYNC.test(p.entry.url || ""))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 100; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(100); } fail("timed out: " + what); return false; }
  const ready = "document.readyState==='complete' && !!window.NHShare && !!document.querySelector('.share-foot') && getComputedStyle(document.querySelector('.share-foot')).position==='static'";
  async function nav(url) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + url });
    await until("location.href!=='about:blank' && " + ready, "share on " + url);
  }
  const wipe = () => send("Storage.clearDataForOrigin", { origin: ORIGIN, storageTypes: "all" });
  const shared = () => ev(`(()=>{ let u=null; const t=[]; Object.defineProperty(navigator,'share',{configurable:true,value:d=>{u=d.url;return Promise.resolve()}}); window.nhTrack=(e,p)=>t.push([e,p]); document.querySelector('.page-share').click(); return Promise.resolve().then(()=>({u,t:JSON.stringify(t)})) })()`);

  for (const [width, height, mobile] of [[1280, 800, false], [360, 800, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await wipe();
    for (const p of SAMPLES) {
      where = p + " @" + width;
      await nav(p);
      await until('document.fonts.status==="loaded"', 'fonts ready');
      /* The Share control stays in flow at the end of the page. */
      const r = await ev(`(()=>{ const d=document.documentElement, a=[...document.querySelectorAll('a[href]')]; scrollTo({top:d.scrollHeight,behavior:'instant'});
        const there=['.page-share'].filter(s=>{ const e=document.querySelector(s), b=e.getBoundingClientRect(), h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
          return b.width>0 && b.left>=0 && b.right<=${width} && b.top>=0 && b.bottom<=${height} && h===e }); scrollTo({top:0,behavior:'instant'});
        return { over: Math.max(d.scrollWidth, document.body.scrollWidth) - ${width}, there: there.join(), inv: a.filter(x=>/[?&]inv=/.test(x.getAttribute('href'))).length, sw: navigator.serviceWorker.controller ? 1 : 0 } })()`);
      ok(r.over <= 0, "horizontal overflow " + r.over);
      ok(r.there === ".page-share", "Share is in reach at the foot of the page: only " + (r.there || "neither"));
      ok(r.inv === 0, "no code added to links without ?inv=");
      ok(r.sw === 0 && (await ev("navigator.serviceWorker.getRegistrations().then(l=>l.length)")) === 0, "no service worker");
      const clear = await ev(`(()=>{ const top=document.querySelector('.share-foot').getBoundingClientRect().top;
        return [...document.querySelectorAll('main,footer p')].every(e=>e.getBoundingClientRect().bottom<=top+0.5) })()`);
      ok(clear, "Share stands below the page and its footer, and covers neither");
    }

    where = "attribution @" + width;
    const page = "/java/study/cloning-notes/";
    await wipe();
    await nav(page + "?inv=" + CODE.toLowerCase() + "&sub=java");
    const links = await ev(`[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))`);
    const internal = links.filter(h => !/^(#|mailto:)|privacy/.test(h))
      .map(h => new URL(h, ORIGIN + page)).filter(url => url.origin === ORIGIN)
      .map(url => url.pathname + url.search + url.hash);
    ok(internal.includes("/") && internal.includes("/java/#topic/cloning") && internal.includes("/java/study/cloning-pyq/"), "hub, question list and topic destinations preserved");
    ok(internal.length >= 5 && internal.every(h => !h.includes("inv=")), "legacy codes never propagate");
    ok(links.filter(h => /^(#|mailto:)|privacy/.test(h)).every(h => !h.includes("inv=")), "jumps within the page, mail and privacy untouched");
    /* what analytics.js does to such a link before it leaves the browser */
    const scrubSrc = fs.readFileSync(path.join(HUB, "shared/analytics.js"), "utf8").match(/\/\* scrub:start[\s\S]*?\/\* scrub:end \*\//)[0];
    const scrubText = new Function(scrubSrc + "\nreturn scrubText;")();
    ok(internal.every(h => scrubText(h) === h), "analytics keeps these links whole: screen destinations remain intact");

    const s = await shared(), u = new URL(s.u);
    ok(u.searchParams.get("utm_source") === "share" && !u.searchParams.has("inv") && !u.searchParams.has("sub") && u.pathname === page, "signed-out Share: " + s.u);
    const what = { method: "native", kind: "page", url: s.u };
    ok(s.t === JSON.stringify([["share_clicked", what], ["share_result", Object.assign({ outcome: "handoff" }, what)]]), "Share is tracked with its outcome: " + s.t);

    await ev("localStorage.clear()");
    await ev(`document.querySelector('a[href*="cloning-pyq"]').click()`);
    await until(`location.pathname.endsWith('cloning-pyq/') && ${ready}`, "study page to study page");
    await ev("localStorage.clear()");
    strict = false;
    await ev(`document.querySelector('a[href*="#topic/cloning"]').click()`);
    await until("location.pathname==='/java/' && !!window.NHShare", "study page to app");
    ok(await ev(`!location.search.includes("inv=") && location.hash.startsWith("#topic/cloning")`), "app retains only the topic");
    await sleep(900);
    strict = true;
  }

  await send("Page.navigate", { url: "about:blank" });
  const gone = new Promise(r => ch.proc.once("exit", r)); ch.proc.kill(); await gone; await srv.stop();
  try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  console.log(`study pages ${pages}, samples ${SAMPLES.length}, checks ${checks}, problems ${problems.length}`);
  if (problems.length) { console.log(problems.slice(0, 40).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where + ": " + e.stack); process.exit(1); });
