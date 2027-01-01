"use strict";
/* The living parts of the built site (dist/): day by default, the Dark Reader handoff, the live count on study pages and the home
 * page, search eggs, margin notes, receipt stamps and exam-day silence. `--shots <dir>` saves review screenshots.
 * The clock is pinned, so the run is the same at 2 AM as at noon. */
const assert = require("node:assert/strict");
const path = require("node:path"), fs = require("node:fs"), os = require("node:os");
const { open, sleep } = require("./chrome");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];
const DIST = path.join(__dirname, "../dist");

/* dist/ as it is, with a live endpoint written into the one file that holds it */
function withEndpoint() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-life-"));
  for (const name of fs.readdirSync(DIST)) if (name !== "shared") fs.symlinkSync(path.join(DIST, name), path.join(out, name));
  fs.mkdirSync(path.join(out, "shared"));
  for (const name of fs.readdirSync(path.join(DIST, "shared"))) if (name !== "life.js") fs.symlinkSync(path.join(DIST, "shared", name), path.join(out, "shared", name));
  const source = fs.readFileSync(path.join(DIST, "shared/life.js"), "utf8"), live = source.replace(/(["']?liveBarEndpoint["']?\s*:\s*)"[^"]*"/, '$1"https://example.invalid/bar"');
  assert.notEqual(live, source, "life.js has no endpoint to replace");
  fs.writeFileSync(path.join(out, "shared/life.js"), live);
  return out;
}

(async () => {
  const root = withEndpoint(), c = await open(root);
  const click = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").click()");
  const has = selector => c.run("!!document.querySelector(" + JSON.stringify(selector) + ")");
  const text = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ")?.textContent ?? ''");
  const scripts = [];
  const before = async source => scripts.push((await c.send("Page.addScriptToEvaluateOnNewDocument", { source })).identifier);
  const reset = async () => {
    while (scripts.length) await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scripts.pop() });
    await c.send("Storage.clearDataForOrigin", { origin: c.origin, storageTypes: "local_storage" });
    await c.run("sessionStorage.clear()").catch(() => {});
  };
  /* a fixed time of day, a socket and a count that are only recorded */
  const world = (at, live = 23) => `(() => {
    const Real = Date, offset = Real.parse(${JSON.stringify(at + "+05:30")}) - Real.now();
    Date = class extends Real { constructor(...a) { super(...(a.length ? a : [Real.now() + offset])); } static now() { return Real.now() + offset; } };
    window.__live = ${live}; window.__sockets = [];
    window.WebSocket = class { constructor(url) { this.url = url; window.__sockets.push(this); } close(code) { this.closed = code || true; } };
    const real = window.fetch.bind(window);
    window.fetch = (url, o) => String(url).startsWith("https://example.invalid/") ? Promise.resolve(Response.json({ live: window.__live })) : real(url, o);
  })()`;
  const DAY = "2027-01-02T14:05:00", NIGHT = "2027-01-02T02:14:00", EXAM = "2027-01-10T07:30:00";
  const state = () => c.run(`({ theme: document.documentElement.getAttribute("data-theme"), lock: !!document.querySelector('meta[name="darkreader-lock"]'),
    scheme: document.querySelector('meta[name="color-scheme"]').content, saved: localStorage.getItem("nh:theme"),
    paper: getComputedStyle(document.body).backgroundColor })`);
  const DARK_READER = `document.documentElement.setAttribute("data-darkreader-mode", "dynamic"); document.documentElement.setAttribute("data-darkreader-scheme", "dark");`;
  const hidden = on => c.run(`Object.defineProperty(document, "hidden", { configurable: true, get: () => ${on} }); document.dispatchEvent(new Event("visibilitychange"));true`);
  const hubReady = "document.querySelector('.life-candle') && document.querySelector('link[href*=\"life.css\"]').sheet";
  const snap = async name => {
    await c.run("document.fonts.ready.then(()=>true)");
    await sleep(350);
    assert.deepEqual(c.errors, [], name);
    assert.ok(await c.run("document.documentElement.scrollWidth <= document.documentElement.clientWidth && ![...document.querySelectorAll('dialog[open]')].some(d=>d.scrollWidth>d.clientWidth)"), "overflow: " + name);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await c.shot(path.join(shots, name + ".png")); }
  };
  try {
    await c.send("Network.setBypassServiceWorker", { bypass: true });
    await c.size(1280, 800);

    /* ---------- day is the default, whatever the system says ---------- */
    await c.osDark(true);
    for (const to of ["/", "/pdsa/et/", "/mad1/", "/pdsa/et/study/"]) {
      await reset();
      await c.goto(to, "document.querySelector('meta[name=\"color-scheme\"]')");
      const s = await state();
      assert.notEqual(s.theme, "dark", to);
      assert.deepEqual([s.lock, s.scheme, s.saved], [false, "light", null], to);
      assert.notEqual(s.paper, "rgb(0, 0, 0)", to);
    }

    /* ---------- Dark Reader, already there or arriving late, hands over to our own dark ---------- */
    for (const to of ["/", "/pdsa/et/#practice", "/mlt/endterm/", "/mad1/", "/pdsa/", "/mlt/", "/pdsa/et/study/"]) {
      await reset();
      /* as the extension does: on <html> before the page's first script runs */
      await before(`(() => { const set = () => { if (!document.documentElement) return false; ${DARK_READER} return true; };
        if (!set()) new MutationObserver((_, o) => { if (set()) o.disconnect(); }).observe(document, { childList: true }); })()`);
      await c.goto(to, "document.querySelector('meta[name=\"darkreader-lock\"]')");
      await sleep(600);   /* the reader's own scripts have painted by now */
      const s = await state();
      assert.deepEqual([s.theme, s.lock, s.scheme, s.saved], ["dark", true, "dark", null], to);
    }
    await reset();
    await c.goto("/", hubReady);
    assert.equal((await state()).lock, false);
    await c.run("const m = document.createElement('style'); m.className = 'darkreader'; document.head.appendChild(m); true");
    await c.until("document.documentElement.dataset.theme === 'dark' && document.querySelector('meta[name=\"darkreader-lock\"]')");
    /* its own light mode, and a filter mode that ignores the lock, are left alone */
    for (const attrs of [["data-darkreader-scheme", "dimmed"], ["data-darkreader-mode", "filter"]]) {
      await c.goto("/", hubReady);
      await c.run(`document.documentElement.setAttribute(${JSON.stringify(attrs[0])}, ${JSON.stringify(attrs[1])});
        const s = document.createElement('style'); s.className = 'darkreader'; document.head.appendChild(s); true`);
      await sleep(200);
      assert.deepEqual([(await state()).theme, (await state()).lock], [null, false], attrs.join("="));
    }

    /* ---------- a saved choice wins, from any reader ---------- */
    for (const [key, value, want] of [["nh:theme", "light", "light"], ["pdsa.theme", "light", "light"], ["nerdhub:pdsa-et:v1", JSON.stringify({ prefs: { theme: "dark" } }), "dark"]]) {
      await reset();
      await c.goto("/privacy.html");
      await c.run(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(value)})`);
      await c.goto("/", "document.querySelector('meta[name=\"darkreader-lock\"]')");
      await c.run(DARK_READER);
      await sleep(200);
      const s = await state();
      assert.deepEqual([s.theme, s.lock, s.scheme], [want, true, want], key);
    }
    /* the toggles record the choice for the whole site */
    for (const [to, button] of [["/pdsa/et/", '[data-tool="theme"]'], ["/mad1/", "#b-theme"]]) {
      await reset();
      await c.goto(to, "document.querySelector(" + JSON.stringify(button) + ")");
      await click(button);
      await c.until("localStorage.getItem('nh:theme') === 'dark' && document.documentElement.dataset.theme === 'dark'");
      await click(button);
      await c.until("localStorage.getItem('nh:theme') === 'light' && document.documentElement.dataset.theme === 'light'");
    }

    /* ---------- live presence on study pages: one socket while on screen, none while not ---------- */
    for (const to of ["/pdsa/et/#practice", "/pdsa/et/study/", "/mad1/"]) {
      await reset();
      await before(world(DAY));
      await c.goto(to, "window.nhLife");
      await c.until("window.__sockets.length === 1");
      assert.equal(await c.run("window.__sockets[0].url"), "wss://example.invalid/presence", to);
      await hidden(true);
      assert.equal(await c.run("window.__sockets[0].closed"), 1000, to);
      await sleep(2000);
      assert.equal(await c.run("window.__sockets.length"), 1, "no connection while hidden");
      await hidden(false);
      await c.until("window.__sockets.length === 2");
      await c.run("dispatchEvent(new Event('pagehide'))");
      assert.equal(await c.run("window.__sockets[1].closed"), 1000, to);
    }

    /* ---------- the home page: floor, copy, library, arrivals ---------- */
    await reset();
    await before(world(DAY, 4));
    await c.goto("/", hubReady);
    await c.until("window.nhLife.count === 4", 8000);
    assert.equal(await c.run("document.querySelector('.life-here').hidden"), true, "below the floor nothing is said");
    assert.equal(await c.run("document.querySelector('.life-line').hidden"), true, "no line in the daytime");

    for (const [width, height] of [[360, 740], [1280, 800]]) for (const dark of [false, true]) {
      const label = width + "-" + (dark ? "dark" : "light");
      await reset();
      await c.size(width, height);
      await c.dark(dark);
      await before(world(NIGHT));
      await c.goto("/", hubReady);
      await c.until("!document.querySelector('.life-here').hidden", 8000);
      assert.match(await text(".life-here span"), /^23 awake instead of sleeping$/);
      assert.match(await text(".life-line"), /^02:14\. /);
      await snap("night-" + label);
      await click(".life-here");
      assert.equal(await c.run("document.querySelectorAll('.life-library .pane.lit').length"), 23);
      assert.match(await text(".life-library figcaption"), /23 lamps on\. Yours is circled\./);
      await c.run("document.querySelector('.life-library').scrollIntoView({block:'center'})");
      await snap("library-" + label);
      await c.run("document.querySelector('.life-desk').scrollIntoView({block:'center'})");
      assert.match(await text(".life-candle span"), /8 days to End Term/);
      await snap("desk-" + label);
      await c.run("scrollTo(0,0)");
      await click(".hub-find");
      const type = q => c.run(`(() => { const f = document.querySelector('.hub-search input'); f.value = ${JSON.stringify(q)}; f.dispatchEvent(new Event('input', {bubbles:true})); return true; })()`);
      for (const [q, ready] of [["cat", ".life-egg svg"], ["ram", ".life-egg dd"], ["cooked", ".life-egg a"], ["sleep", ".life-egg b"]]) {
        await type(q);
        await c.until("document.querySelector(" + JSON.stringify(ready) + ")");
        await snap("egg-" + q + "-" + label);
      }
      assert.equal(await c.run("document.querySelector('.life-egg a')"), null);
      await type("zzqxv");
      await c.until("/zzqxv/.test(document.querySelector('.hub-search [role=status]').textContent)", 15000);
      assert.equal(await text(".life-egg"), "");
      await snap("noresult-" + label);
      await c.run("document.querySelector('.hub-search').close()");
      await click("[data-maker]");
      await c.until("document.querySelector('.studio-mark')");
      await click(".studio-mark");
      await click(".studio-mark");
      assert.match(await text(".studio-confess"), /^2 \/ 6 · /);
      await snap("confess-" + label);
      await c.run("document.querySelector('.studio-sheet').close()");

      /* margin note on a course's front screen, never over a question */
      await c.goto("/pdsa/et/", "document.querySelector('.life-margin')");
      await c.run("document.querySelector('.life-margin').scrollIntoView({block:'center'})");
      const first = await text(".life-margin");
      await click(".life-margin");
      assert.notEqual(await text(".life-margin"), first);
      await snap("margin-" + label);
      for (const hash of ["#sprint", "#practice", "#mock", "#panic"]) {
        await c.run("location.hash = " + JSON.stringify(hash));
        await sleep(900);
        assert.equal(await has(".life-margin"), false, "a margin note on " + hash);
      }

      /* the receipt's stamp follows the session; the share-safe copy does not change with it */
      await c.goto("/pdsa/et/#sprint", "document.querySelector('[data-a=end]') && document.querySelector('.nh-q form')");
      await c.run(`const q = document.querySelector('#nh-main .nh-q'), input = q.querySelector('.nh-input');
        if (input) { input.value = '100'; input.dispatchEvent(new Event('input', {bubbles:true})) } else q.querySelector('.nh-opt input')?.click();
        q.querySelector('input[name$="-c"]')?.click();
        for (let i = 0; i < 2; i++) q.querySelector('form')?.requestSubmit(); true`);
      await c.until("document.querySelector('[data-r=prog]').textContent.startsWith('1 of')");
      await click("[data-a=end]");
      assert.ok(await has("[data-receipt=Sprint][data-answered='1'][data-right]"));
      await click("[data-receipt]");
      await c.until("document.querySelector('.studio-paper') && /Witnessed by 22 others, also awake/.test(document.querySelector('.studio-paper').ariaLabel)");
      const receipt = () => c.run("document.querySelector('.studio-paper').ariaLabel");
      assert.match(await receipt(), /1 question at 02:14\..*A bold use of the night\..*NOCTURNAL/);
      await snap("receipt-" + label);
      await click(".studio-sheet input");
      assert.doesNotMatch(await receipt(), /NOCTURNAL|02:14|Witnessed|answered|night/);
      await snap("receipt-private-" + label);
    }

    /* ---------- exam day: warmth, no jokes ---------- */
    await reset();
    await c.size(360, 740);
    await c.dark(false);
    await before(world(EXAM, 40));
    await c.goto("/", hubReady);
    await c.until("!document.querySelector('.life-here').hidden", 8000);
    assert.match(await text(".life-line"), /^Exam day\./);
    assert.equal(await text(".life-here span"), "40 here with you today");
    assert.equal(await c.run("getComputedStyle(document.querySelector('.studio-strip')).display"), "none");
    assert.equal(await text(".life-margin"), "Go well.");
    await click(".hub-find");
    await c.run(`(() => { const f = document.querySelector('.hub-search input'); f.value = 'cat'; f.dispatchEvent(new Event('input', {bubbles:true})); return true; })()`);
    assert.equal(await text(".life-egg"), "");
    await c.run("document.querySelector('.hub-search').close()");
    await snap("examday-360-light");

    /* ---------- back after a gap ---------- */
    await reset();
    await before(world(DAY));
    await c.goto("/privacy.html");
    await c.run("localStorage.setItem('nh:life:seen', String(Date.now() - 9 * 86400000 - 3600000))");
    await c.goto("/", hubReady);
    assert.match(await text(".life-line"), /^Back after 9 days\./);
    await snap("comeback-360-light");
    assert.deepEqual(c.errors, []);
    console.log("Life browser checks passed");
  } finally {
    await c.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
