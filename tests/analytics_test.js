#!/usr/bin/env node
/* Product analytics: the /nb/ proxy, the daily human counter, the wrapper, the service worker bypass and the public build in Node, then every
 * wired event (hub, older sites, study pages and the engine's lessons, cards, recall, trees and search) in headless Chrome with the pages served AS https://nerdhub.tech from this folder. Nothing leaves the
 * machine: Chrome cannot resolve any name, the PostHog SDK and Firebase are small stand-ins written below.
 * Usage: node tests/analytics_test.js     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
const { calculatorPaths } = require("../tools/lib/sitemap");
let SERVED = HUB;   /* the browser gets the built site: with the packs beside this repository it holds the past questions the older mocks draw from */
const { launchChrome, CHROME } = require("./chrome.js");
const SITE = "https://nerdhub.tech", KEY = "phc_testkey123";
const { pacer } = require("./pace.js");
const { tmpDir } = require("./tmp.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], FOUND = {};
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");

async function proxy() {
  where = "proxy";
  const src = read("functions/nb/[[path]].js");
  ok(read("functions/e/[[path]].js").includes('export { onRequest } from "../nb/[[path]].js";'), "the old address still reaches the proxy");
  const m = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
  const r = m.REGION;
  ok(read("shared/analytics.js").includes(`var REGION = "${r}";`), "REGION differs between the proxy and the wrapper");
  /* the wrapper's short names, run as written: each is turned back by the proxy, and none has a shape content blockers know */
  const wrapper = read("shared/analytics.js");
  const shorten = vm.runInNewContext(wrapper.match(/var SHORT = [^\n]+\n\s*function shorten\(url\) \{[\s\S]*?\n  \}/)[0] + ";shorten", {});
  for (const [canon, host] of [["/e/", ""], ["/i/v0/e/", ""], ["/s/", ""], ["/flags/", ""], ["/array/phc_x/config.js", "-assets"], ["/static/web-vitals.js", "-assets"]]) {
    const asked = shorten(new URL(SITE + "/nb" + canon)), back = m.route(asked.href);
    ok(back.target.pathname === canon && back.host === `${r}${host}.i.posthog.com`, "round trip " + canon + " -> " + asked.pathname + " -> " + back.target);
    ok(!/\/i\/v0\/e\/|\/$/.test(asked.pathname + (host ? ".js" : "")), "a blockable path is asked for: " + asked.pathname);
  }
  ok(m.route(SITE + "/nb/a.js").target.href === `https://${r}-assets.i.posthog.com/static/array.js`, "the SDK under its short name");
  const cases = [["/nb/n?compression=gzip-js", `${r}.i.posthog.com`, "/e/?compression=gzip-js"], ["/nb/e/", `${r}.i.posthog.com`, "/e/"], ["/nb/constructor", `${r}.i.posthog.com`, "/constructor"], ["/e/static/array.js", `${r}-assets.i.posthog.com`, "/static/array.js"], ["/e/array/phc_x/config.js", `${r}-assets.i.posthog.com`, "/array/phc_x/config.js"],
    ["/e/e/?ip=1&_=2", `${r}.i.posthog.com`, "/e/?ip=1&_=2"], ["/e/i/v0/e/", `${r}.i.posthog.com`, "/i/v0/e/"], ["/e/s/", `${r}.i.posthog.com`, "/s/"], ["/e/flags/?v=2", `${r}.i.posthog.com`, "/flags/?v=2"], ["/e", `${r}.i.posthog.com`, "/"]];
  for (const [from, host, to] of cases) {
    const x = m.route(SITE + from);
    ok(x.host === host && x.target.host === host && x.target.pathname + x.target.search === to, `route ${from} -> ${x.target}`);
  }
  for (const bad of ["/e//evil.example/x", "/e/https://evil.example/", "/e/\\\\evil.example/x", "/e/@evil.example/", "/e/%2F%2Fevil.example", "/e/static/..%2F..%2Fx", "/e/?url=https://evil.example", "/nb//evil.example/x", "/nb/__proto__"]) {
    const t = m.route(SITE + bad).target;
    ok(t.protocol === "https:" && /^(eu|us)(-assets)?\.i\.posthog\.com$/.test(t.host) && !t.username, "proxy must stay on PostHog: " + bad + " -> " + t);
  }
  const sent = [], real = global.fetch;
  global.fetch = async (url, init) => { sent.push({ url, init }); return new Response("ok", { headers: { "set-cookie": "a=1", "content-type": "text/plain" } }); };
  try {
    const req = new Request(SITE + "/e/e/?compression=gzip-js", { method: "POST", body: "payload", headers: { "content-type": "text/plain", cookie: "secret=1", authorization: "Basic abc", referer: SITE + "/?inv=ABCDEFGH", "cf-connecting-ip": "203.0.113.7", "cf-ray": "x", "x-forwarded-for": "10.0.0.1" } });
    const res = await m.onRequest({ request: req, waitUntil() {} });
    const h = sent[0].init.headers;
    ok(sent[0].url === `https://${r}.i.posthog.com/e/?compression=gzip-js` && sent[0].init.method === "POST", "POST target " + sent[0].url);
    ok(h.get("host") === `${r}.i.posthog.com` && h.get("content-type") === "text/plain" && Buffer.from(sent[0].init.body).toString() === "payload", "Host, Content-Type and body kept");
    ok(!h.get("cookie") && !h.get("authorization") && !h.get("referer") && !h.get("cf-ray") && !h.get("cf-connecting-ip") && h.get("x-forwarded-for") === "203.0.113.7", "sensitive headers stripped, visitor address passed on");
    ok(!res.headers.get("set-cookie") && res.status === 200, "no upstream cookie on our domain");
    const store = new Map();
    global.caches = { default: { match: async k => store.has(k) ? store.get(k).clone() : undefined, put: async (k, v) => { store.set(k, v); } } };
    const get = () => m.onRequest({ request: new Request(SITE + "/e/static/array.js"), waitUntil() {} });
    sent.length = 0; await get(); await sleep(10); await get();
    ok(sent.length === 1 && sent[0].init.headers.get("host") === `${r}-assets.i.posthog.com`, "static file fetched once, then from the edge cache: " + sent.length);
    ok((await m.onRequest({ request: new Request(SITE + "/e/e/", { method: "DELETE" }), waitUntil() {} })).status === 405, "other methods refused");
    global.fetch = async () => { throw new Error("down"); };
    ok((await m.onRequest({ request: new Request(SITE + "/e/decide"), waitUntil() {} })).status === 502, "upstream down is a quiet 502");
  } finally { global.fetch = real; delete global.caches; }
}

async function counter() {
  where = "human counter";
  const src = read("tools/counter/worker.mjs");
  const m = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
  const rows = [], env = { DAILY_SALT_SECRET: "salt-one", HUMANS: { writeDataPoint: row => rows.push(row) } };
  const phone = "Mozilla/5.0 (Linux; Android 14; CUBOT X70) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36", ip = "203.0.113.7";
  const hit = async (body, head = {}, e = env, method = "POST") => {
    const h = { origin: SITE, "user-agent": phone, "cf-connecting-ip": ip, "content-length": String(Buffer.byteLength(body)), ...head };
    for (const k in h) if (h[k] === null) delete h[k];
    const req = new Request(SITE + "/here", { method, headers: h, body: method === "POST" ? body : undefined });
    Object.defineProperty(req, "cf", { value: { country: "IN" } });
    return (await m.default.fetch(req, e)).status;
  };
  const real = Date.now;
  try {
    Date.now = () => Date.UTC(2027, 0, 9, 18, 0);   /* 23:30 on the 9th in India */
    ok(await hit("/mlt/endterm/") === 204 && rows.length === 1, "one row for one visit");
    const [code] = rows[0].indexes;
    ok(/^[0-9a-f]{64}$/.test(code) && JSON.stringify(rows[0].blobs) === JSON.stringify(["2027-01-09", "/mlt/endterm/", "IN", "mobile", "mlt"]) && rows[0].indexes.length === 1, "row " + JSON.stringify(rows[0]));
    ok(!JSON.stringify(rows).includes(ip) && !JSON.stringify(rows).includes("CUBOT") && !JSON.stringify(rows).includes("salt-one"), "no address, browser name or secret is stored");
    await hit("/"); ok(rows[1].indexes[0] === code && rows[1].blobs[4] === "home", "the same browser is one person all day");
    await hit("/", { "cf-connecting-ip": "203.0.113.8" }); ok(rows[2].indexes[0] !== code, "another address is another person");
    await hit("/", {}, { ...env, DAILY_SALT_SECRET: "salt-two" }); ok(rows[3].indexes[0] !== code, "the secret changes the code");
    Date.now = () => Date.UTC(2027, 0, 9, 19, 0);   /* 00:30 on the 10th in India */
    await hit("/"); ok(rows[4].indexes[0] !== code && rows[4].blobs[0] === "2027-01-10", "a new Indian day, a new code");
    await hit("/?email=me@example.com"); ok(rows[5].blobs[1] === "/other", "only a plain path is kept: " + rows[5].blobs[1]);
    ok(m.device("Mozilla/5.0 (Windows NT 10.0)") === "desktop" && m.device("Mozilla/5.0 (iPad; CPU OS 17)") === "tablet", "device classes");
    rows.length = 0;
    for (const ua of ["Googlebot/2.1", "Mozilla/5.0 (compatible; Slackbot 1.0)", "WhatsApp/2.23.20.0", "facebookexternalhit/1.1", "Mozilla/5.0 HeadlessChrome/131.0", "curl/8.4.0", "python-requests/2.31", "Twitterbot/1.0"]) await hit("/", { "user-agent": ua });
    await hit("/", { origin: "https://elsewhere.example" }); await hit("/", { origin: null }); await hit("/", { "user-agent": null }); await hit("/", { "cf-connecting-ip": null });
    await hit("/" + "a".repeat(300)); await hit("/", {}, env, "GET");
    ok(rows.length === 0, "bots, outside posts and oversized bodies are not counted: " + JSON.stringify(rows.map(x => x.blobs)));
    ok(await hit("/", {}, { HUMANS: env.HUMANS }) === 503 && rows.length === 0, "no secret, no row");
  } finally { Date.now = real; }
  const conf = read("tools/counter/wrangler.toml");
  ok(/pattern = "nerdhub\.tech\/here"/.test(conf) && /binding = "HUMANS"/.test(conf) && /enabled = false/.test(conf) && !/DAILY_SALT_SECRET\s*=/.test(conf), "route, dataset, logs off and no secret in the file");
}

function worker() {
  where = "service worker";
  const on = {}, ctx = vm.createContext({ self: { addEventListener: (k, f) => { on[k] = f; }, location: { origin: SITE } }, URL, caches: {}, fetch() {}, Response, Request, Promise });
  vm.runInContext(read("sw.js"), ctx);
  for (const u of ["/nb/a.js", "/nb/array/k/config.js", "/e/static/array.js", "/here"]) {
    let touched = false;
    on.fetch({ request: { method: "GET", url: SITE + u, mode: "cors", headers: new Headers() }, respondWith() { touched = true; }, waitUntil() {} });
    ok(!touched, "worker left alone: " + u);
  }
}

function statics() {
  where = "build";
  const out = tmpDir("nerdhub-an-build-");
  execFileSync("node", [path.join(ROOT, "tools/build-public.js")], { cwd: ROOT, env: { ...process.env, BUILD_PUBLIC_OUT: out } });
  for (const d of ["functions", "docs", "tests"]) ok(!fs.existsSync(path.join(out, d)), "the build holds " + d);
  const shipped = fs.readdirSync(path.join(out, "tools"), { recursive: true }).filter(f => fs.statSync(path.join(out, "tools", f)).isFile()).map(f => "tools/" + f.slice(0, -"index.html".length));
  ok(shipped.length && shipped.every(f => f === "tools/" || calculatorPaths.includes(f)), "the build holds more of tools/ than the calculators: " + shipped);
  SERVED = tmpDir("nerdhub-an-site-");
  execFileSync("node", [path.join(ROOT, "tools/assemble-build.mjs")], { cwd: ROOT, stdio: "pipe", env: { ...process.env, NERDHUB_BUILD_OUT: SERVED, NERDHUB_SKIP_DEPLOY_GATE: "1" } });
  const wrapper = read("shared/analytics.js");
  ok(/<script[^>]* src="\/?pwa\.js"/.test(read("index.html")) && read("pwa.js").includes('load("analytics")'), "homepage loads the wrapper");
  const study = execFileSync("git", ["ls-files", "*/study/*.html"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  ok(study.length > 50 && study.every(p => fs.readFileSync(path.join(out, p), "utf8").includes('src="/shared/analytics.js"')), "every study page loads the wrapper");
  for (const s of ["pdsa", "mlt", "mlf", "mad1", "java"]) ok(read(`${s}/js/sync.js`).includes("nhIdentify(u ? u.uid : null"), s + " identifies on sign-in");
  for (const p of ["guide/index.html", "key-ledger/index.html", "oppe/index.html", "404.html"]) ok(read(p).includes('src="/shared/analytics.js"'), p + " loads the wrapper");
  const scrubbed = new Function(wrapper.match(/\/\* scrub:start[\s\S]*?\/\* scrub:end \*\//)[0] + "\nreturn scrub;")();
  const jwt = "eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjM0NSJ9.c2lnbmF0dXJlLXZhbHVl", share = "https://nerdhub.tech/mlt/endterm/?utm_source=share&inv=ABCDEFGH&sub=mlt&pyq=7#share/v1.eyJrIjoiZGF5In0";
  ok(scrubbed(share, 0) === share.replace("ABCDEFGH", "[redacted]"), "campaign and study-link addresses are kept: " + scrubbed(share, 0));
  const out2 = scrubbed({ token: KEY, a: "https://x.test/?oobCode=abc123&apiKey=zzz&utm_source=mail#access_token=ya.secret&state=1", b: "Bearer abcdefghijklmnopqrstuvwx " + jwt, c: ["sk-ant-api03-abcdefghijklmnopqrstuvwxyz"], password: "hunter2", d: "me%40example.com" }, 0);
  ok(out2.token === KEY, "the project token is what PostHog files events under");
  ok(out2.a === "https://x.test/?oobCode=[redacted]&apiKey=[redacted]&utm_source=mail#access_token=[redacted]&state=1", "sign-in tokens leave the address: " + out2.a);
  ok(!/abcdefghij|eyJ|hunter2|example\.com/.test(JSON.stringify(out2)), "no token, key, password or address: " + JSON.stringify(out2));
  const region = (wrapper.match(/var REGION = "(eu|us)";/) || [])[1];
  ok(read("privacy.html").includes(`its ${String(region).toUpperCase()} region`), "privacy page names the PostHog region in use");
  ok(/var KEY = "(<YOUR_PHC_KEY>|phc_[A-Za-z0-9]+)";/.test(wrapper), "only a public project key may be committed");
}

/* ---------- stand-ins served to the browser ---------- */
const FAKE_SDK = `(function(){var i=window.posthog._i[0],c=i[1],log=function(k,v){var a=JSON.parse(sessionStorage.getItem('__ph')||'[]');a.push([k,v]);sessionStorage.setItem('__ph',JSON.stringify(a))};
  window.__cfg=c;
  function capture(n,p){var e=c.before_send({event:n,properties:Object.assign({$current_url:location.href},p||{})});log('capture',e)}
  var ph={capture:capture,identify:function(id,t){log('identify',{id:id,t:t})},reset:function(){log('reset',{})}};
  window.posthog=ph;c.loaded(ph);if(c.capture_pageview)capture('$pageview')})();`;
const FIREBASE = {
  "firebase-app.js": "export const initializeApp=()=>({}),getApps=()=>[],getApp=()=>({});",
  "firebase-auth.js": "export const setPersistence=async()=>{},browserSessionPersistence={},browserLocalPersistence={},inMemoryPersistence={},getAuth=()=>({currentUser:null}),signOut=async()=>window.__auth(null),onAuthStateChanged=(a,cb)=>{window.__auth=cb;cb(window.__user||null)},signInWithPopup=async()=>{},GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};",
  "firebase-firestore.js": "const no=async()=>{throw Object.assign(new Error('offline'),{code:'unavailable'})};export const getFirestore=()=>({}),doc=()=>({}),collection=()=>({}),getDoc=no,setDoc=no,deleteDoc=no,runTransaction=no,serverTimestamp=()=>0,increment=()=>0;"
};
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

/* The engine's own events, on the two exams whose lessons and trees are public files, then the hub's search and the 404 page. */
async function engine({ go, ev, until, events, clear, hash, settle, click }) {
  const has = name => until(`JSON.parse(sessionStorage.getItem('__ph')||'[]').some(function(x){return x[0]==='capture'&&x[1].event===${JSON.stringify(name)}})`, name);
  const first = async name => (await events(name))[0] || {};
  /* answer a card: pick its first option (or type a number), then submit; a second submit confirms a single pick on a multiple-select */
  const answer = sel => ev(`(function(){var c=document.querySelector(${JSON.stringify(sel)});if(!c)return false;var o=c.querySelector('.nh-opt input'),t=c.querySelector('.nh-input');if(o)o.click();else if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}))}for(var i=0;i<2;i++){var f=c.querySelector('form');if(f)f.requestSubmit()}return true})()`);

  where = "campaign landing";
  await ev("localStorage.clear(),sessionStorage.clear(),true");
  await go(`${SITE}/mlt/endterm/?utm_source=whatsapp&utm_campaign=iitm_bs_et_20270110`); await until("!!window.__cfg&&!!window.nhApp", "engine app");
  await has("app_ready");
  const land = await first("landing");
  ok(land.channel === "campaign" && land.utm_source === "whatsapp" && land.first_utm_campaign === "iitm_bs_et_20270110" && land.first_visit === true && land.exam === "et" && land.subject === "mlt" && land.landing_path === "/mlt/endterm/", "landing " + JSON.stringify(land));
  ok((await first("app_ready")).engine_version && (await first("app_ready")).entry_utm_source === "whatsapp", "attribution rides on later events");

  where = "lesson";
  const topic = "et-estimation";
  const section = await ev(`nhApp.ensureTopic('${topic}').then(function(){return nhApp.data.topics['${topic}'].sections.find(function(s){return (s.flow||[]).some(function(f){return f.recall})}).id})`);
  await ev(`(nhApp.markRead('${topic}','${section}'),true)`);
  // A read lesson still teaches by default. Cold recall requires opting into the recall route.
  await clear(); await hash(`#topic/${topic}/lesson/${section}/recall`); await has("lesson_started");
  const began = await first("lesson_started");
  ok(began.topic === topic && began.section === section && began.topic_id === topic && began.route_kind === "lesson" && began.already_read === true && began.has_cold_check === true && began.steps_total > 1 && began.lesson_no > 0, "lesson_started " + JSON.stringify(began));
  ok((await first("lesson_step_viewed")).step === 1, "the first step is told");
  ok(await answer("[data-recall] .nh-q"), "a cold recall question");
  await has("cold_recall_answered");
  const cold = await first("cold_recall_answered"), tried = await first("question_attempted");
  ok(cold.topic === topic && cold.question_no === 1 && typeof cold.is_correct === "boolean" && ["ask", "rescue", "pass", "learn"].includes(cold.state), "cold_recall_answered " + JSON.stringify(cold));
  ok(tried.topic === topic && tried.qid && typeof tried.is_correct === "boolean" && tried.attempt_no === 1 && tried.response !== undefined && tried.seconds_since_shown >= 0, "question_attempted " + JSON.stringify(tried));
  for (let i = 1; i < began.steps_total; i++) await click('.nh-flow [data-flow="on"]');
  await has("lesson_completed");
  const read = await events("lesson_completed");
  ok(read.length === 1 && read[0].section === section && read[0].duration_sec >= 0, "lesson_completed once " + JSON.stringify(read));
  ok((await events("lesson_step_viewed")).length >= began.steps_total - 1, "each step is told");

  where = "leaving a screen";
  await sleep(1100); await clear(); await hash("#search"); await has("screen_left");
  const left = await first("screen_left");
  ok(left.route_kind === "lesson" && left.section_id === section && left.duration_sec >= 1 && left.max_scroll_pct >= 0 && left.reason === "navigate", "screen_left " + JSON.stringify(left));

  where = "exam search";
  await until("!!document.querySelector('[data-f=\"q\"]')", "the search box");
  await ev(`(function(){var i=document.querySelector('[data-f="q"]');i.value='likelihood';i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await has("search_performed");
  const asked = await first("search_performed");
  ok(asked.where === "exam_search" && asked.query === "likelihood" && asked.results_count > 0, "search_performed " + JSON.stringify(asked));
  await ev("nhApp.copy(nhApp.shareUrl('v1.abc')).then(function(){return true})");
  const copied = await first("share_clicked"), outcome = await first("share_result");
  ok(copied.method === "copy" && copied.kind === "study_link" && copied.url.endsWith("#share/v1.abc") && ["copied", "failed"].includes(outcome.outcome), "a copied study link " + JSON.stringify([copied, outcome]));
  await click("#nh-results a"); await settle(300);
  const picked = await first("search_result_clicked");
  ok(picked.rank === 1 && picked.query === "likelihood" && picked.result_kind, "search_result_clicked " + JSON.stringify(picked));

  where = "decision tree";
  await go(`${SITE}/dbms/et/#topic/db-normal/lesson/nf-form`); await until("!!window.nhApp&&!!document.querySelector('[data-r=\"tree\"] [data-a=\"pick\"]')", "a tree");
  await clear();
  for (let i = 0; i < 6 && await click('[data-r="tree"] [data-a="pick"]'); i++) await settle(100);
  await has("decision_tree_completed");
  const way = await first("decision_tree_completed");
  ok(way.tree && way.method && way.depth === way.path.length && way.path.every(s => s.includes(" → ")) && way.subject === "dbms", "decision_tree_completed " + JSON.stringify(way));
  ok((await events("decision_tree_step")).length === way.depth, "each turn is told");

  where = "404";
  await clear(); await go(`${SITE}/no-such-page/`); await has("page_not_found");
  ok((await first("page_not_found")).missing_path === "/no-such-page/", "page_not_found");

  where = "hub search";
  await clear(); await go(`${SITE}/`); await until("!!window.__cfg&&!!document.querySelector('.page-share')", "hub ready");
  await click(".hub-find");
  await ev(`(function(){var i=document.querySelector('.hub-search input');i.value='estimation';i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await until("!!document.querySelector('.hub-search ul a')", "hub results");
  await has("search_performed");
  ok((await first("search_performed")).where === "hub" && (await first("search_performed")).query === "estimation", "hub search_performed " + JSON.stringify(await first("search_performed")));
  await click(".hub-search ul a"); await has("search_result_clicked");
  const chosen = await first("search_result_clicked"), went = await first("course_selected");
  ok(chosen.where === "hub" && chosen.result_url && went.placement === "search" && went.to_subject, "a hub result " + JSON.stringify([chosen, went]));
  await clear(); await go(`${SITE}/`); await until("!!window.__cfg", "hub again");
  await click('.card__go[href="/mlt/endterm/"]'); await has("course_selected");
  const course = await first("course_selected");
  ok(course.placement === "open" && course.to_subject === "mlt" && course.to_exam === "et" && course.to_surface === "app" && course.surface === "hub", "course_selected " + JSON.stringify(course));
  await settle(500);
}

async function browser() {
  const { proc, ws: wsUrl, dir } = await launchChrome("nerdhub-an-", ["--host-resolver-rules=MAP * ~NOTFOUND"]);
  const ws = new WebSocket(wsUrl), wait = {}; let id = 0, S = null, handler = () => {};
  await new Promise(r => { ws.onopen = r; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { const w = wait[m.id]; delete wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result); } else handler(m); };
  const raw = (method, params, sessionId) => new Promise((r, j) => { wait[++id] = { r, j }; ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  const send = (m, p) => raw(m, p, S);
  let requests = [], key = KEY;
  handler = m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = new URL(p.request.url);
      requests.push(p.request.url);
      const reply = (body, type, code) => send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: code || 200, responseHeaders: [{ name: "Content-Type", value: type }, { name: "Access-Control-Allow-Origin", value: "*" }], body: Buffer.from(body).toString("base64") }).catch(() => {});
      if (u.host === "www.gstatic.com") return reply(FIREBASE[u.pathname.split("/").pop()] || "", "text/javascript");
      if (u.hostname !== "nerdhub.tech" && u.hostname !== "127.0.0.1") return send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      if (u.pathname === "/nb/a.js") return reply(FAKE_SDK, "text/javascript");
      let f = path.join(SERVED, decodeURIComponent(u.pathname));
      if (u.pathname.endsWith("/")) f = path.join(f, "index.html");
      if (!f.startsWith(SERVED + path.sep) || !fs.existsSync(f)) return u.pathname.endsWith("/") ? reply(read("404.html"), "text/html", 404) : reply("not found", "text/plain", 404);
      let body = fs.readFileSync(f);
      if (u.pathname === "/shared/analytics.js") body = body.toString().replace(/var KEY ?= ?"[^"]*";/, `var KEY="${key}";`);   /* the build strips the spaces */
      return reply(body, TYPES[path.extname(f)] || "application/octet-stream");
    }
    if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  };
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
  /* the visitor beacon is noted instead of sent. This headless browser says it is automated, which the wrapper skips, so it is
   * told not to unless a check asks for a bot; a check can also put the page out of view. */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `(function(){var flag=function(k){try{return sessionStorage.getItem(k)}catch(e){return null}};
    Object.defineProperty(Navigator.prototype,'webdriver',{configurable:true,get:function(){return !!flag('__bot')}});
    Object.defineProperty(Document.prototype,'visibilityState',{configurable:true,get:function(){return flag('__hidden')?'hidden':'visible'}});
    navigator.sendBeacon=function(u,b){if(u==='/here'){var a=JSON.parse(flag('__here')||'[]');a.push(b);sessionStorage.setItem('__here',JSON.stringify(a))}return true}})()` });
  /* no service worker: its own requests would not pass through this harness */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "delete Navigator.prototype.serviceWorker;" });
  /* sync.js loads Firebase only where a sign-in is stored, so these pages get one for the stand-in SDK */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "if(/^\\/(java|mad1|mlf|mlt|pdsa)\\/$/.test(location.pathname))localStorage.setItem('firebase:authUser:test','{}')" });
  const ev = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + "\n in " + x.slice(0, 160)); return r.result.value; };
  const until = async (x, what) => { for (let i = 0; i < 100; i++) { try { if (await ev(x)) return true; } catch (e) {} await sleep(100); } ok(false, "timed out: " + what); return false; };
  const settle = pacer(ev);
  let n = 0;
  const go = async (url) => { const [p, h] = url.split("#"); const tag = "n=" + (++n); await send("Page.navigate", { url: p + (p.includes("?") ? "&" : "?") + tag + (h != null ? "#" + h : "") }); await until(`location.search.includes('${tag}')&&document.readyState==='complete'`, "load " + url); await settle(300); };
  const log = async () => JSON.parse(await ev("sessionStorage.getItem('__ph')||'[]'"));
  const clear = () => ev("sessionStorage.removeItem('__ph'),true");
  const events = async name => (await log()).filter(x => x[0] === "capture" && x[1].event === name).map(x => x[1].properties);
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const hash = async h => { await ev(`(location.hash=${JSON.stringify(h)},true)`); await settle(500); };

  /* answers the first question of a running mock and picks a confidence where the site asks */
  const answer = () => ev(`(function(){var c=document.querySelector('#main .qcard, #main article.mq, #main .qc');if(!c)c=document.querySelector('#main [role=radio],#main [role=checkbox],#main .opt').closest('article,div[class]');
    var o=c.querySelector('.opt input')||c.querySelector('[role=radio],[role=checkbox]')||c.querySelector('.opt');var t=c.querySelector('input[type=text],input[inputmode]');
    if(o)o.click();else if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}))}return !!(o||t)})()`);

  const SUBJECTS = { mlf: ["#mgo", "Submit the paper"], mad1: ["#mgo", "Submit the paper"], java: ["#mgo", "Submit the paper"], pdsa: ["#mgo", "Submit the test"], mlt: ["#mk-go", "Submit test"] };
  for (const [s, [start, submit]] of Object.entries(SUBJECTS)) {
    where = s;
    await go(`${SITE}/${s}/`); await until("!!window.__cfg", "SDK configured");
    ok(await ev("__cfg.rewriteRequestPath(new URL(location.origin+'/nb/i/v0/e/?ip=1')).href===location.origin+'/nb/m?ip=1'"), "event paths are asked for by their short names");
    ok(await ev('__cfg.session_recording.blockSelector === ".nw-private"'), "private writing tools excluded from replay");
    ok(await ev("__cfg.session_recording.sampleRate === 0 && __cfg.disable_session_recording"), "replay is disabled");
    const cfg = await ev("({h:__cfg.api_host,u:__cfg.ui_host,p:__cfg.person_profiles,m:__cfg.session_recording.maskAllInputs,s:__cfg.persistence,a:__cfg.autocapture,l:__cfg.capture_pageleave,c:__cfg.enable_recording_console_log,f:__cfg.capture_performance})");
    ok(cfg.h === "/nb" && /^https:\/\/(eu|us)\.posthog\.com$/.test(cfg.u) && cfg.p === "identified_only" && cfg.m === true && cfg.s === "localStorage+cookie" && cfg.a && cfg.l && cfg.c === false && cfg.f.web_vitals === true && cfg.f.network_timing === false, "config " + JSON.stringify(cfg));
    await until("JSON.parse(sessionStorage.getItem('__ph')||'[]').some(function(x){return x[1].event==='subject_opened'})", "subject_opened");
    ok((await events("subject_opened"))[0]?.subject === s, "subject_opened names the subject");
    await clear(); await hash("#mock");
    await until(`!!document.querySelector('${start}')`, "mock setup");
    ok((await events("$pageview")).some(p => p.$current_url.endsWith("#mock")), "a hash change is a pageview");
    await click(start); await settle(700);
    ok(await answer(), "a mock question to answer");
    await settle(200);
    ok(await ev(`(function(){var b=[].find.call(document.querySelectorAll('button'),function(x){return x.textContent.trim()===${JSON.stringify(submit)}});if(!b)return false;b.click();return true})()`), "submit button");
    await settle(800);
    const st = await events("mock_started"), done = await events("mock_completed"), pyq = await events("pyq_answered");
    ok(st.length === 1 && st[0].question_count > 0 && st[0].subject === s, "mock_started " + JSON.stringify(st));
    ok(done.length === 1 && done[0].question_count === st[0].question_count && done[0].score_pct >= 0 && done[0].score_pct <= 100 && done[0].duration_sec >= 0 && done[0].subject === s, "mock_completed " + JSON.stringify(done));
    ok(pyq.length === 1 && pyq[0].mode === "mock" && pyq[0].subject === s && pyq[0].qid && pyq[0].topic && typeof pyq[0].is_correct === "boolean", "only the answered question counts: " + pyq.length + " " + JSON.stringify(pyq[0]));

    await clear(); await hash("#panic"); await settle(800);
    ok((await events("feature_used")).some(p => p.feature === "panic_mode" && p.subject === s), "panic_mode");
    ok(await click(s === "mlt" ? "#btn-theme" : "#b-theme"), "theme button");
    ok((await events("feature_used")).some(p => p.feature === "theme_toggle"), "theme_toggle");

    const rep = ".nh-report,.mk-report,.rptbtn";
    await hash("#panic"); if (!(await ev(`!!document.querySelector('${rep}')`))) { await hash("#mock"); await click(start); await settle(700); }
    if (await until(`!!document.querySelector('${rep}')`, "a Report button")) {
      await clear(); await click(rep); await settle(200);
      await click('.nh-modal input[type=radio],dialog input[type=radio]'); await settle(100);
      await ev(`(function(){var b=[].find.call(document.querySelectorAll('button'),function(x){return x.textContent.trim()==='Send report'});if(b){b.disabled=false;b.click()}return !!b})()`);
      await settle(300);
      const r = await events("report_submitted");
      ok(r.length === 1 && r[0].subject === s && r[0].qid && !("note" in r[0]) && !("reason" in r[0]), "report_submitted " + JSON.stringify(r));
    }

    /* study tools, on the real pages: walk topic screens until each control has been found and clicked */
    const WANT = { video: ".vid-acts button,button.vplay,.nhv-screen button", visualizer: ".vz button,.stepper button,.stg button,.vs button,.explore button", one_shot: ".bd button", glossary: ".gl" };
    await hash("#home"); await settle(500);
    const queue = ["#videos"].concat(await ev("[].map.call(document.querySelectorAll('a[href^=\"#topic\"],a[href^=\"#t-\"]'),function(a){return a.getAttribute('href')}).filter(function(h,i,a){return a.indexOf(h)===i})"));
    const left = new Set(Object.keys(WANT)), done2 = new Set();
    for (let i = 0; i < queue.length && i < 45 && left.size; i++) {
      await hash(queue[i]); await settle(700);
      /* closed boxes and tabs hold some of them */
      await ev("[].forEach.call(document.querySelectorAll('#main details'),function(d){d.open=true}),true"); await settle(300);
      for (const f of [...left]) {
        await clear();
        /* a disabled "Previous" button never fires a click */
        if (!(await ev(`(function(){var e=[].find.call(document.querySelectorAll(${JSON.stringify(WANT[f])}),function(x){return !x.disabled});if(!e)return false;e.click();return true})()`))) continue;
        await settle(150);
        left.delete(f);
        if ((await events("feature_used")).some(p => p.feature === f && p.subject === s)) done2.add(f); else ok(false, "clicked but not counted: " + f + " on " + queue[i]);
      }
      const more = await ev("[].map.call(document.querySelectorAll('#main a[href^=\"#t\"]'),function(a){return a.getAttribute('href')})");
      more.forEach(h => { if (!queue.includes(h)) queue.push(h); });
    }
    FOUND[s] = [...done2].sort().join(",");

    /* sign-in through the site's own sync.js */
    await clear();
    if (await until("typeof window.__auth==='function'", "sync.js is listening")) {
      await ev("__auth({uid:'uid-1',email:'24f2000001@ds.study.iitm.ac.in',emailVerified:true}),true"); await settle(400);
      let l = await log();
      const idn = l.find(x => x[0] === "identify");
      ok(idn && idn[1].id === "uid-1" && idn[1].t.is_iitm === true && idn[1].t.entry_term === "24f2", "identify " + JSON.stringify(idn));
      ok((await events("auth_signed_in")).length === 1, "auth_signed_in once");
      ok(!/24f2000001|@ds\.study/.test(JSON.stringify(l)), "no email address sent");
      await ev("__auth({uid:'uid-1',email:'24f2000001@ds.study.iitm.ac.in',emailVerified:true}),true"); await settle(200);
      ok((await events("auth_signed_in")).length === 1, "not again for the same account");
      ok(await ev("(function(){var c=document.querySelector('#sync-chip,#btn-sync');return !!c&&c.classList.contains('ph-no-capture')})()"), "the chip that shows the email is not recorded");
      await ev("__auth(null),true"); await settle(200);
      await ev("__auth(null),true"); await settle(200);
      ok((await log()).filter(x => x[0] === "reset").length === 1, "reset on sign-out, once");
    }
    await ev("localStorage.clear(),sessionStorage.clear(),true");
  }

  where = "visitor beacon";
  const beacons = async () => JSON.parse(await ev("sessionStorage.getItem('__here')||'[]'"));
  const press = async () => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Shift", code: "ShiftLeft", windowsVirtualKeyCode: 16 }); };
  /* go() settles first; a fresh page is opened here so that the two seconds are still to come */
  const fresh = async (flags = "") => {
    await ev(`(sessionStorage.clear(),${JSON.stringify(flags)}&&sessionStorage.setItem(${JSON.stringify(flags)},'1'),true)`);
    const tag = "b=" + (++n);
    await send("Page.navigate", { url: `${SITE}/mlf/?${tag}` });
    await until(`location.search.includes('${tag}')&&document.readyState==='complete'&&!!window.__cfg`, "beacon page");
  };
  await fresh(); await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'x',bubbles:true})),dispatchEvent(new Event('pointerdown')),true");
  ok((await beacons()).length === 0, "nothing at once, and a scripted event counts for nothing: " + JSON.stringify(await beacons()));
  await until("!!sessionStorage.getItem('__here')", "a beacon after two seconds in view");
  await press(); await sleep(100);
  ok(JSON.stringify(await beacons()) === '["/mlf/"]', "once per page load, the path only " + JSON.stringify(await beacons()));
  await fresh(); await press(); await sleep(100);
  ok((await beacons()).length === 1, "a key counts at once");
  await fresh("__hidden"); await press(); await sleep(2400);
  ok((await beacons()).length === 0, "a page out of view is not counted");
  await ev("sessionStorage.removeItem('__hidden'),document.dispatchEvent(new Event('visibilitychange')),true");
  await until("!!sessionStorage.getItem('__here')", "counted once it is looked at");
  await fresh("__bot"); await press(); await sleep(2400);
  ok((await beacons()).length === 0, "an automated browser is not counted");
  await ev("sessionStorage.clear(),true");

  where = "hub";
  await go(`${SITE}/?inv=ABCDEFGH`); await until("!!window.__cfg&&!!document.querySelector('.page-share')", "hub ready");
  await ev("navigator.share=undefined,document.querySelector('.page-share').click(),true"); await settle(300);
  ok((await events("share_clicked"))[0]?.method === "copy_page", "share_clicked");
  const arrived = (await events("landing"))[0] || {};
  ok(!arrived.invite_code && arrived.first_channel !== "invite" && !JSON.stringify(arrived).includes("ABCDEFGH"), "legacy code ignored");
  await clear();
  await ev("nhTrack('x',{a:'mail me@example.com',u:'https://nerdhub.tech/?sub=mlt&inv=ABCDEFGH#h',q:'Why?'}),true");
  const x = (await events("x"))[0] || {};
  ok(x.a === "mail [email]" && x.u === "https://nerdhub.tech/?sub=mlt&inv=[redacted]#h", "addresses kept, email removed " + JSON.stringify(x));
  ok(x.q === "Why?" && x.surface === "hub", "ordinary text untouched");
  const masked = await ev("(function(){var f=__cfg.session_recording.maskTextFn,p=document.createElement('p');p.className='ph-no-capture';return [f('mail me@example.com',document.body),f('a b',p)]})()");
  ok(masked[0] === "mail [email]" && masked[1] === "* *", "a replay loses addresses everywhere and everything in a private box " + JSON.stringify(masked));
  await ev("nhIdentify('uid-2',{email:'a@gmail.com',name:'A'}),true");
  const g = (await log()).find(v => v[0] === "identify");
  ok(g && JSON.stringify(g[1].t) === JSON.stringify({ is_iitm: false }), "only the allowed traits " + JSON.stringify(g));

  await engine({ go, ev, until, events, clear, hash, settle, click });

  where = "notes"; await clear(); await go(`${SITE}/mlt/study/`); await until("!!window.__cfg", "study page configured");
  ok((await events("$pageview"))[0]?.surface === "notes", "study pageview");
  where = "home"; await clear(); await go(`${SITE}/`); await until("!!window.__cfg", "homepage configured");

  const quiet = async (url, label, setKey) => {
    where = label; requests = []; key = setKey || KEY;
    await ev("sessionStorage.removeItem('__here'),true");
    await go(url); await press(); await sleep(800);
    ok(!requests.some(u => /^\/(e|nb|here)(\/|$)/.test(new URL(u).pathname)), "request to the proxy or counter");
    ok((await beacons()).length === 0, "a visitor beacon where analytics is off: " + JSON.stringify(await beacons()));
    ok(!(await ev("!!window.__cfg||!!window.posthog")), "SDK set up");
    ok(await ev("!window.nhTrack||(nhTrack('y'),nhIdentify('u'),true)"), "calls are harmless");
  };
  await quiet("http://127.0.0.1/mlf/", "local dev");
  await quiet(`${SITE}/admin/`, "admin");
  await quiet(`${SITE}/mlf/`, "no key yet", "<YOUR_PHC_KEY>");
  await quiet(`${SITE}/mlf/?analytics=off`, "opted out");
  await quiet(`${SITE}/mlf/`, "stays opted out");
  where = "opted back in"; await go(`${SITE}/mlf/?analytics=on`); await until("!!window.__cfg", "on again");
  proc.kill();
}

(async () => {
  await proxy();
  await counter();
  worker();
  statics();
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  await browser();
  console.log("study tools counted: " + Object.entries(FOUND).map(([k, v]) => k + " [" + v + "]").join("; "));
  console.log("analytics_test: " + checks + " checks, " + problems.length + " problems");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2); });
