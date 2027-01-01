/* A small headless Chrome driver with no dependencies: a static server for one folder, one isolated Chrome profile, one tab.
 *
 *   const c = await open(rootFolder);        c.origin, c.errors (console errors and failed requests of this site, cleared by the caller)
 *   await c.size(360, 740); await c.dark(true); await c.goto("/mlf/et/"); await c.run("document.title"); await c.until("expr"); await c.shot(file)
 *   await c.hash("#home")                    another address inside the app, which costs a tenth of a goto()
 *   await c.idle(250)                        no request open, and none started for so long. goto() waits for 60 ms of it; a check that
 *                                            something is NOT fetched, or that weighs a page, asks for 250 itself
 *   await c.calm()                           after a click: if it made the page fetch something, that has arrived
 *   c.network()                              {requests, decoded} of the page since goto()
 *   await c.close()                          always call it: it ends Chrome, removes the profile and stops the server
 */
"use strict";
const http = require("node:http"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { spawn } = require("node:child_process");
const { tmpDir } = require("./tmp.js");
/* The browser: $CHROME, else slotchrome (the machine's shared broker, which queues and cleans up: see README.md), else Chrome. */
const BROKER = path.join(os.homedir(), ".local/bin/slotchrome");
const CHROME = process.env.CHROME || [BROKER, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const COMMON = ["--headless=new", "--remote-debugging-port=0", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking"];
/* seconds one DevTools command may go unanswered; a suite whose single evaluation walks a whole page for longer sets it higher */
const COMMAND_LIMIT = () => Number(process.env.NH_CDP_TIMEOUT) || 900;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* edge(request): a Response for an address that a Pages Function answers, or null for a file */
function serve(root, edge) {
  const srv = http.createServer(async (req, res) => {
    const made = edge && await edge(new Request("http://" + req.headers.host + req.url, { method: req.method }));
    if (made) { res.writeHead(made.status, Object.fromEntries(made.headers)); return res.end(Buffer.from(await made.arrayBuffer())); }
    let u = decodeURIComponent(req.url.split("?")[0]);
    if (u.endsWith("/")) u += "index.html";
    const f = path.join(root, u);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { "Content-Type": "text/html" }); return res.end("not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

let ending = false;
/** a browser that died, hung or lost its renderer fails the suite at once, instead of leaving it waiting for its time limit */
function fail(why) {
  if (ending) return;
  ending = true;
  console.error("FAIL browser: " + why);
  process.exit(2);
}

/** every DevTools socket of this process gets a time limit on each command and notices a crash, however the suite talks to it */
let guarded = false;
const browsers = new Map();   /* DevTools port → its process: a socket that closes after the suite ended that browser is no crash */
function guard() {
  if (guarded) return;
  guarded = true;
  const send = WebSocket.prototype.send, close = WebSocket.prototype.close, sockets = new WeakMap(), shut = new WeakSet();
  WebSocket.prototype.close = function (...args) { shut.add(this); return close.apply(this, args); };
  WebSocket.prototype.send = function (data) {
    if (!this.url.includes("/devtools/")) return send.call(this, data);
    let waiting = sockets.get(this);
    if (!waiting) {
      sockets.set(this, waiting = new Map());
      this.addEventListener("message", e => {
        if (e.data.startsWith('{"method":"Inspector.targetCrashed"')) fail("the page's renderer crashed");
        const id = /^\{"id":(\d+)/.exec(e.data);
        if (id) { clearTimeout(waiting.get(+id[1])); waiting.delete(+id[1]); }
      });
      this.addEventListener("close", () => { if (waiting.size && !shut.has(this) && !browsers.get(new URL(this.url).port)?.killed) setTimeout(() => fail("the connection to the browser closed with " + waiting.size + " command(s) unanswered"), 500).unref(); });
    }
    const m = JSON.parse(data), limit = COMMAND_LIMIT();
    if (m.method === "Browser.close") ending = true;
    waiting.set(m.id, setTimeout(() => fail(m.method + " had no answer in " + limit + " s: " + JSON.stringify(m.params || {}).slice(0, 200)), limit * 1000).unref());
    return send.call(this, data);
  };
}

/** a headless browser with its own empty profile. Resolves to {proc, ws, dir} once it listens; the caller ends it with proc.kill() */
function launchChrome(prefix, flags = []) {
  if (!CHROME) return Promise.reject(new Error("No Chrome found: set CHROME=/path/to/chrome"));
  guard();
  const dir = tmpDir(prefix);
  const proc = spawn(CHROME, [...COMMON, "--user-data-dir=" + dir, ...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  return new Promise((ok, no) => {
    let text = "", timer, listening = false;
    const within = s => { clearTimeout(timer); timer = setTimeout(() => { proc.kill("SIGKILL"); no(new Error("Chrome did not start: " + text)); }, s * 1000); };
    within(30);
    proc.stderr.on("data", d => {
      if (listening) return;
      text += d;
      /* queued behind other browsers is not a failure to start */
      if (/slotchrome: waiting/.test(d)) { within(960); console.log("queued for a browser slot"); }
      const slot = /slotchrome: slot .* after (\d+)s/.exec(d);
      if (slot) { within(30); console.log("got a browser slot after " + slot[1] + "s"); }
      const m = /DevTools listening on (ws:\S+)/.exec(text);
      if (m) { listening = true; browsers.set(new URL(m[1]).port, proc); clearTimeout(timer); ok({ proc, ws: m[1], dir }); }
    });
    proc.on("error", no);
    proc.once("exit", (code, signal) => {
      clearTimeout(timer);
      if (!listening) return no(new Error("Chrome ended (" + code + "): " + text));
      /* ended by the suite (proc.kill, Browser.close) or by the runner: not a crash */
      if (!proc.killed) setTimeout(() => fail("Chrome ended on its own (" + (signal || code) + ")"), 1000).unref();
    });
  });
}

async function open(root, edge) {
  root = path.resolve(root);
  const srv = await serve(root, edge), origin = "http://127.0.0.1:" + srv.address().port;
  const { proc, ws: url, dir } = await launchChrome("nerdhub-chrome-", ["--hide-scrollbars", "--mute-audio"]).catch(e => { srv.close(); throw e; });
  const stop = async () => {
    const gone = proc.exitCode !== null || proc.signalCode !== null ? Promise.resolve() : new Promise(r => proc.once("exit", r));
    proc.kill("SIGTERM");
    await Promise.race([gone, sleep(4000).then(() => proc.kill("SIGKILL"))]);
    srv.closeAllConnections(); srv.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  try {
    const ws = new WebSocket(url), wait = new Map();
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0, S, requests = new Map(), moved = 0, known = 0;
    const loading = new Set();
    const raw = (method, params, sessionId) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
    const c = { origin, errors: [], close: stop };
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { const w = wait.get(m.id); wait.delete(m.id); return m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
      const p = m.params || {};
      if (m.method === "Fetch.requestPaused") {   /* nothing outside this site is ever fetched */
        const mine = /^(data|blob|about):/.test(p.request.url) || p.request.url.startsWith(origin);
        return void raw(mine ? "Fetch.continueRequest" : "Fetch.failRequest", mine ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "BlockedByClient" }, S).catch(() => {});
      }
      if (m.method === "Runtime.exceptionThrown") c.errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (m.method === "Runtime.consoleAPICalled" && p.type === "error") c.errors.push(p.args.map(a => a.value ?? a.description).join(" "));
      if (m.method === "Network.requestWillBeSent" && p.request.url.startsWith(origin)) { requests.set(p.requestId, { url: p.request.url.slice(origin.length), bytes: 0 }); loading.add(p.requestId); }
      if (m.method === "Network.loadingFinished" || m.method === "Network.loadingFailed") loading.delete(p.requestId);
      if (m.method === "Network.dataReceived" && requests.has(p.requestId)) requests.get(p.requestId).bytes += p.dataLength;
      if (m.method === "Network.responseReceived" && p.response.url.startsWith(origin) && p.response.status >= 400) c.errors.push(p.response.status + " " + p.response.url.slice(origin.length));
    };
    const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
    S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
    const send = (m, p) => raw(m, p, S);
    c.send = send;
    await Promise.all([send("Page.enable"), send("Runtime.enable"), send("Network.enable"), send("Fetch.enable", { patterns: [{ urlPattern: "*" }] })]);
    c.size = (width, height, mobile = width < 700) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    // OS preference alone exercises first visits. Layout sweeps also choose
    // a palette explicitly, including on static pages without a toggle.
    let palette;
    const paint = () => c.run(`document.documentElement.dataset.theme = "${palette}"`);
    c.dark = async on => {
      palette = on ? "dark" : "light";
      await c.osDark(on);
      await paint();
    };
    c.osDark = on => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: on ? "dark" : "light" }] });
    c.run = async expression => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    c.until = async (expression, ms = 10000) => {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(10)) if (await c.run("!!(" + expression + ")").catch(() => false)) return true;
      throw new Error("never true: " + expression);
    };
    /** a full load, even when only the hash differs */
    c.goto = async (to, ready = "document.readyState === 'complete'") => {
      await send("Page.navigate", { url: "about:blank" });
      await c.until("location.href === 'about:blank'");
      requests = new Map(); loading.clear();
      await send("Page.navigate", { url: origin + to });
      await c.until("location.href !== 'about:blank' && document.readyState === 'complete'");
      await c.until(ready);
      await c.idle(); known = requests.size;
      if (palette) await paint();
    };
    c.idle = async (quiet = 60) => {
      /* what the page put off until it has nothing to do starts first */
      await c.run("new Promise(done => requestIdleCallback(() => done(true), { timeout: 400 }))");
      const sum = () => [...requests.values()].reduce((a, r) => a + r.bytes + 1, 0);
      for (let n = -1, since = Date.now(), end = since + 10000; Date.now() < end; await sleep(10)) {
        const now = sum();
        if (now !== n || loading.size) { n = now; since = Date.now(); } else if (Date.now() - since >= quiet) return;
      }
    };
    /* after a click: where it made the page fetch something, that is in and drawn. Costs nothing where it did not */
    c.calm = async () => {
      await c.run("new Promise(done => requestAnimationFrame(() => setTimeout(() => done(true))))");
      if (loading.size || requests.size !== known) await c.idle();
      known = requests.size;
    };
    /* Chrome ignores changes of address past 200 in 10 seconds */
    c.hash = async hash => {
      await sleep(Math.max(0, moved + 52 - Date.now())); moved = Date.now();
      await c.run(`(location.hash=${JSON.stringify(hash)},true)`);
    };
    c.network = () => { const all = [...requests.values()]; return { requests: all.length, decoded: all.reduce((a, r) => a + r.bytes, 0), urls: all.map(r => r.url) }; };
    c.key = async key => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, text: type === "keyDown" && key.length === 1 ? key : undefined }); };
    c.shot = async file => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
    return c;
  } catch (e) { await stop(); throw e; }
}
module.exports = { open, sleep, launchChrome, CHROME };
