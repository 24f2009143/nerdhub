/* NHEngine.start({manifest, theme, plugins, ...}): the one call a subject page makes (spec section 3). It builds the store, the lazy
 * question bank, the router and the plug-in registry from the core modules, draws the shell (header, bottom bar, menu), and then
 * opens the surface for the current hash, loading that surface's files on demand with up to 3 retries and never caching a failure.
 *
 *   <script src="engine/v1/core/adapt.js"> ... core/theme.js </script>     (or leave them out: boot loads any that are missing)
 *   <script> window.APP = NHEngine.data.shared </script>                  so plain-script data files can register themselves
 *   <script src="js/data/manifest.js"></script> glossary, refreshers, counts ...
 *   <script src="engine/v1/boot.js"></script>
 *   <script> NHEngine.start({manifest: APP.manifest, theme: {...}, plugins: []}) </script>
 *
 * Options
 *   manifest   M-2.3 manifest (required)                      root      the element to draw into (default #nh-root, else <body>)
 *   theme      {logo?: svg markup the subject trusts, copy?: {scopeEt?: string}, fonts?: [{family, src, weight?, style?}] bundled font files
 *              (relative .woff2/.woff paths only, see core/theme.js fontFaceCss; the stylesheet and the page stay offline)}
 *   plugins    plug-in objects, or ids to load from plugins/<id>/index.js   (the plug-in interface is core/plugins.js)
 *   siteBase   URL of the subject folder relative to the page ("" when the page is in it)   aliases  the subject's old hashes (core/router.js)
 *   engineBase URL of engine/v1/ (default: where this file was loaded from)                 window    a window to run in (tests)
 *   onAnswer   function(uid, result), called after each answer is saved (cards and mocks; not answers arriving by sync)
 *   reportSubject the subject name reports are filed and queued under (default manifest.slug); reportEmail an address a student who is
 *              not signed in can email a report to; adoptReports older queue slugs to fold into this one
 *   migrations {<dataVersion>: function(state): state}, how a store saved under an older dataVersion is brought up (core/store.js); without
 *              it a bumped dataVersion starts the student from nothing, whatever the manifest says
 *
 * Every colour is a --nh-* token (core/theme.js). A route nobody knows, a surface that fails to load and a data file that is gone
 * each show a quiet page with a way back: nothing here throws at a student. */
(function (root) {
  "use strict";
  const NH = root.NHEngine = root.NHEngine || {};
  const VERSION = "1.63.0";   /* bumped on every engine change (M-2.1 rule 4) */
  const SELF = typeof document !== "undefined" && document.currentScript ? document.currentScript.src : "";
  const CORE = ["adapt", "merge", "quiz", "router", "store", "bank", "render", "select", "data", "plugins", "theme", "exam", "momentum", "pacing", "session", "share", "reading", "report", "topicmap", "spine"];
  /* a route name -> the surface that draws it; the files each surface needs, in the order they must load */
  const OWNER = {
    home: "home", exam: "home",
    classroom: "topic", topic: "topic", "topic.sub": "topic", "topic.lesson": "topic", "topic.recall": "topic", "topic.flashcards": "topic", "topic.teacher": "topic", "topic.pyqs": "topic", "topic.test": "topic", "topic.recap": "topic", "topic.revise": "topic", pyq: "topic", week: "topic",
    practice: "practice", mock: "mock", mistakes: "mistakes", panic: "panic", proof: "proof", analysis: "analysis", pinned: "pinned", cheat: "cheat", glossary: "glossary", search: "search", settings: "settings",
    upsolve: "upsolve", "upsolve.topic": "topic",
    today: "today", share: "share", pack: "share", paper: "run", "paper.topic": "run", sprint: "run", tonight: "run"
  };
  /* pages that became part of another one: an old link or bookmark lands where the content is now */
  const MOVED = { cards: "practice", board: "cheat", sheet: "cheat", plan: "today", things: "cheat", traps: "panic", coverage: "analysis", examday: "panic" };
  const SURFACES = new Set([...Object.values(OWNER), "stub"]);
  const cardFiles = ["_qcard"];
  const FILES = {
    recipes: ["_recipes"],
    viz: ["_ink", "viz/viz"],   /* a question's own picture; its simulators are every file of viz/kernels/ */
    videos: ["_videos"],   /* the drawer of clips on a topic and its lessons */
    diagrams: ["_ink", "_matching", "_geometry", "_systems", "_arrays", "_graphs", "_ml"],
    diagramsMath: ["_linalg", "_stats"],
    diagramsData: ["_relational", "_business"],
    diagramsCode: ["_traces"],
    home: ["_ui", "_charts", "_nudge", "home"], topic: ["_ui", "_charts", ...cardFiles, "_overview", "topic"], practice: ["_ui", ...cardFiles, "practice"], run: ["_ui", ...cardFiles, "_nudge", "run"], mock: ["_ui", ...cardFiles, "mock"], mistakes: ["_ui", ...cardFiles, "mistakes"],
    panic: ["_ui", ...cardFiles, "panic"], proof: ["_ui", ...cardFiles, "_weeks", "proof"], analysis: ["_ui", "_charts", "_weeks", "analysis"], pinned: ["_ui", ...cardFiles, "_interactive", "_blocks", "cheat", "pinned"], cheat: ["_ui", ...cardFiles, "_interactive", "_blocks", "cheat"], glossary: ["_ui", "glossary"], guide: ["_ui", "guide"], search: ["_ui", "search"], settings: ["_ui", "settings"], stub: ["_ui", "stub"],
    upsolve: ["_ui", ...cardFiles, "upsolve"],
    today: ["_ui", ...cardFiles, "_nudge", "today"], palette: ["_ui", "_palette"], share: ["_ui", ...cardFiles, "share"],
    lesson: ["_interactive", "_motion", "_blocks", "cheat", "_teacher", "_lesson", "_recall"],   /* keep the sheet with its block renderer, even on a cold load */
    doubt: ["_ui", "ai/tutorPrompt", "ai/doubtDrawer"]   /* not a page: the AI follow-up, fetched when its button is pressed */
  };
  const NAV = [["home", "Learn"], ["practice", "Practice"], ["cheat", "Cheat sheet"], ["panic", "24h Panic"], ["today", "Today"]];
  const BOTTOM = [["home", "Learn", "map"], ["today", "Today", "day"], ["practice", "Practice", "check"], ["cheat", "Cheat sheet", "sheet"]];
  const MORE = [["panic", "24h Panic", "The night before: marks, traps, newest papers", "bolt"], ["analysis", "PYQ Analysis", "Where marks sit across topics and papers", "bars"], ["proof", "PYQ Proof", "How earlier papers matched the newest one", "proof"], ["pinned", "Pinned", "The questions and cards you starred", "pin"]];
  /* line icons, drawn with the text colour */
  const PATHS = {
    menu: "M4 7h16M4 12h16M4 17h16", search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4 4", more: "M5 12h.01M12 12h.01M19 12h.01",
    moon: "M20 14.5A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z", sun: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.500L5 19",
    map: "M12 3l3 5H9zM6 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM18 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM10.500 8l-3.500 7M13.500 8l3.500 7", day: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4",
    check: "M5 12.5l4.5 4.5L19 7.500", sheet: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", pin: "M7 4h10v16l-5-4-5 4z", bolt: "M13 3L5 13.500h6L10 21l8-10.500h-6z",
    bars: "M4 20h16M7 16v-5M12 16V6M17 16v-8", proof: "M4 12l5 5 11-11",
    pen: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", focus: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", gear: "M4 8h9M17 8h3M4 16h3M11 16h9M13 6v4h4V6zM7 14v4h4v-4z", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", read: "M3 18l5-12 5 12M5 14h6M15 18l3-7 3 7M16 16h4"
  };
  const icon = n => '<svg class="nh-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + PATHS[n] + '"/></svg>';
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------- loading scripts ---------- */
  function scriptLoader(win) {
    const doc = win.document, cache = new Map();
    /** one script, tried again with ?retry=n by the caller; resolves when it has run */
    const once = (url, n) => new Promise((ok, no) => {
      const s = doc.createElement("script");
      s.src = n ? url + (url.indexOf("?") < 0 ? "?" : "&") + "retry=" + n : url;
      s.onload = () => ok();
      s.onerror = () => { s.remove(); no(new Error("could not load " + url)); };
      doc.head.appendChild(s);
    });
    /** with 3 retries; a failure is dropped from the cache so the next call starts again */
    function load(url, n) {
      if (n != null) return once(url, n);
      if (cache.has(url)) return cache.get(url);
      const p = (async () => {
        let err;
        for (let k = 0; k <= 3; k++) {
          if (k) await new Promise(r => win.setTimeout(r, 500 * k));
          try { await once(url, k); return true; } catch (e) { err = e; }
        }
        throw err;
      })();
      cache.set(url, p);
      p.catch(() => { cache.delete(url); });
      return p;
    }
    return { once, load };
  }

  /**
   * @param {{manifest: object, theme?: object, plugins?: (object|string)[], root?: Element, siteBase?: string, engineBase?: string,
   *   aliases?: object[], window?: Window, storage?: object, now?: function(): number, migrations?: Object<number, function(object): object>}} o
   * @returns {Promise<object>} the app, once the first page is drawn
   */
  async function start(o) {
    o = o || {};
    const win = o.window || root, doc = win.document;
    if (!o.manifest || !o.manifest.slug) throw new Error("NHEngine.start: a manifest with a slug is required");
    const engineBase = o.engineBase != null ? o.engineBase : NH.bundle ? NH.bundle.engine : SELF.replace(/boot\.js(\?.*)?$/, "");
    const loader = scriptLoader(win), packed = NH.bundle ? NH.bundle.files : {}, gone = new Set();
    for (const n of CORE) if (!NH[n]) await loader.load(engineBase + "core/" + n + ".js");   /* a page may include them itself */

    const manifest = o.manifest, now = o.now || (() => Date.now()), theme = o.theme || {};
    const siteBase = o.siteBase || "";
    /* data: the shared instance plain-script data files already registered into (window.APP), configured now */
    const data = NH.data.shared.configure({ siteBase, load: (url, n) => loader.load(url, n) });
    data.manifest = manifest;
    const store = NH.store.createStore({ slug: manifest.slug, dataVersion: manifest.dataVersion || 1, legacyStorageKeys: manifest.legacyStorageKeys || [], engineVersion: VERSION, storage: o.storage, migrations: o.migrations, now });
    /* what the student has already shown on the course's other exam pages, before anything is drawn (core/spine.js) */
    if (manifest.spine) try { NH.spine.pull(store, manifest.spine, o.storage || win.localStorage, o.ownerKey || "nerdhub:" + manifest.slug + ":sync-uid"); } catch { /* blocked storage: this page keeps to itself */ }
    if (o.onAnswer) {   /* wrapped here, before any surface can answer; a watcher that throws never costs the student anything */
      const save = store.answer;
      store.answer = (uid, r) => { const out = save(uid, r); try { o.onAnswer(uid, r); } catch { /* already saved */ } return out; };
    }
    const router = NH.router.createRouter({ aliases: o.aliases || manifest.aliases || [], exams: Object.keys(manifest.exams || {}) });
    const hasQuestionPacks = (manifest.topics || []).some(t => t && t.packs && Object.values(t.packs).some(a => Array.isArray(a) && a.length > 0));
    const filterNav = items => items.filter(([name]) => hasQuestionPacks || (name !== "practice" && name !== "panic" && name !== "analysis" && name !== "proof"));
    const bank = NH.bank.createBank({ manifest, load: (file, n, info) => loader.load(data.packUrl(data.topicMeta(info.topic), info.exam, file), n) });
    data.registerPack = (exam, topicId, pack) => bank.registerPack(exam, topicId, pack);
    const plugins = NH.plugins.createPlugins({ reserved: { blocks: ["p", "table", "co", "ex", "fig", "code", "trace", "player", "yourMove", "handTrace", "compare", "flow", "whatIf", "contrast", "predict", "order", "tree"], canvases: ["svg"] } });
    NH.plugin = p => plugins.register(p);
    const S = NH.select, R = NH.render;

    const mount = o.root || doc.getElementById("nh-root") || doc.body;
    const app = { version: VERSION, manifest, data, bank, store, router, plugins, theme, win, engineBase, siteBase, ready: null };
    let glossKey = -1, gloss = null, routeNo = 0, unmount = null, current = null, inited = false;

    /* ---------- small services the surfaces use ---------- */
    app.now = now;
    app.href = (name, params) => router.format(name, params);
    app.go = hash => { win.location.hash = hash; };
    /* product events, to the page's own analytics where it has one (pwa.js): a failure never reaches the study page */
    app.track = (name, props) => {
      try {
        const all = Object.assign({ engine_version: VERSION }, props);
        if (win.nhTrack) win.nhTrack(name, all);
        else if ((win.nhq || (win.nhq = [])).length < 300) win.nhq.push(["track", [name, all]]);   /* pwa.js may still be on its way */
      } catch { /* the page goes on */ }
    };
    /* a formula may name one of five idea colours, \htmlClass{nh-i1}{...}, and nothing else of KaTeX's HTML extension is trusted */
    const trust = c => c.command === "\\htmlClass" && /^nh-i[1-5]$/.test(c.class), strict = code => (code === "htmlExtension" ? "ignore" : "warn");
    app.math = el => { try { if (win.renderMathInElement) win.renderMathInElement(el, { trust, strict, delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false, ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"] }); keepStops(el); } catch { /* maths stays as typed */ } };
    /* a full stop or a comma after a short piece of maths stays on its line: a browser may break there, and leaves it alone at the start of the next */
    function keepStops(el) {
      if (!el || !el.querySelectorAll) return;
      el.querySelectorAll(".katex").forEach(k => {
        const own = k.parentElement, at = own && own.tagName === "SPAN" && !own.className && own.childNodes.length === 1 ? own : k;   /* the maths renderer puts each piece in a plain span */
        const t = at.nextSibling, m = t && t.nodeType === 3 && /^[.,;:?!)\u2019]+/.exec(t.data);
        if (!m || k.closest(".katex-display") || (k.querySelector(".katex-html") || k).textContent.length > 12) return;
        const s = doc.createElement("span"); s.className = "nh-nb";
        at.before(s); s.append(at, m[0]); t.data = t.data.slice(m[0].length);
      });
    }
    app.print = () => win.print();
    app.seed = q => { const a = store.get().ans[q.uid]; return String(a ? a.n : 0); };
    const ANIME = engineBase + "../../shared/vendor/anime/anime.umd.min.js";
    /* a lesson underlines its own topic's words and the course's; the others keep their place in the list, so data-gl stays true */
    app.blockCtx = topic => {
      const key = topic + " " + data.glossary.length;
      if (glossKey !== key) { glossKey = key; gloss = R.glossary(data.glossary.map(g => (g.topic && g.topic !== topic ? {} : g))); gloss.list = data.glossary; }
      /* fetched when a picture first needs it; without it a step simply changes */
      return { seen: {}, gloss, plugins, anime: () => { loader.load(ANIME).catch(() => {}); }, registry: [], guess: { get: () => app.pref("guessNext", false), set: v => app.setPref("guessNext", v) }, onMove: (id, ok) => { store.update(s => { s.moves[id] = ok ? 1 : 0; }); }, observe: (name, props) => app.track(name, Object.assign({ topic: topic || null }, props)) };
    };
    const prefs = () => store.get().prefs;
    const setPref = (k, v) => { if (JSON.stringify(prefs()[k]) !== JSON.stringify(v)) store.update(s => { s.prefs[k] = v; }); };
    /* small local preferences a surface keeps (prefs is not study data: sync ignores it, M-2.8) */
    app.pref = (k, fallback) => (prefs()[k] === undefined ? fallback : prefs()[k]);
    app.setPref = setPref;
    /* pinned cheat-sheet rows and cards live in the store's pins map: {on: 1|0, t}, so an unpin is not undone by a merge */
    app.pins = () => { const p = store.get().pins || {}, out = {}; Object.keys(p).forEach(k => { if (p[k] && p[k].on) out[k] = 1; }); return out; };
    app.togglePin = key => { store.update(s => { const on = !(s.pins[key] && s.pins[key].on); s.pins[key] = { on: on ? 1 : 0, t: now() }; }); return !!app.pins()[key]; };

    /* the exam shown, and whether a re-testing exam shows only its own past questions or the whole course's */
    app.exam = () => {
      const p = prefs().exam, ex = manifest.exams || {};
      if (p === "all" || (p && ex[p] && (ex[p].status === "ready" || ex[p].status === "in-progress"))) return p;
      const d = manifest.defaultExam;
      if (d && ex[d]) return d;
      return Object.keys(ex).find(k => ex[k].status === "ready" || ex[k].status === "in-progress") || Object.keys(ex)[0] || "all";
    };
    app.setExam = e => { const info = (manifest.exams || {})[e]; if (e === "all" || (info && (info.status === "ready" || info.status === "in-progress"))) setPref("exam", e); };
    app.scope = () => (prefs().scope === "all" ? "all" : "exam");
    app.setScope = v => setPref("scope", v === "all" ? "all" : "exam");
    const examsFor = exam => (exam === "all" || app.scope() === "all" ? S.examList(manifest).filter(e => e.open).map(e => e.key) : [exam]);

    /* ---------- the exam date, the clock, and the site around a mock ---------- */
    app.root = mount;
    app.tz = () => { try { return -new win.Date().getTimezoneOffset(); } catch { return 0; } };
    /* the date of an exam: the one the student typed (prefs.examDates, device only), else the manifest's own; "all" is the nearest upcoming one */
    const validDay = d => !!NH.exam.parseDay(d);
    app.examDate = exam => {
      const typed = (prefs().examDates || {})[exam], ex = manifest.exams || {};
      if (validDay(typed)) return typed;
      if (exam === "all") {
        const days = Object.keys(ex).filter(k => ex[k].status === "ready" || ex[k].status === "in-progress").map(k => app.examDate(k)).filter(d => d && NH.exam.clock(d, now(), app.tz()).days >= 0).sort();
        return days[0] || (validDay(manifest.examDate) ? manifest.examDate : "");
      }
      if (ex[exam] && validDay(ex[exam].examDate)) return ex[exam].examDate;
      return !ex[exam] && validDay(manifest.examDate) ? manifest.examDate : "";
    };
    app.setExamDate = (exam, iso) => store.update(s => { const m = Object.assign({}, s.prefs.examDates); if (validDay(iso)) m[exam] = iso; else delete m[exam]; s.prefs.examDates = m; });
    app.examClock = exam => NH.exam.clock(app.examDate(exam == null ? app.exam() : exam), now(), app.tz());
    app.online = () => !(win.navigator && win.navigator.onLine === false);
    app.shareUrl = token => win.location.origin + win.location.pathname + "#share/" + token;   /* never the sender's ?inv= or ?utm_* */
    /* "mock": the top bar, rail, bottom bar and footer step aside so a test looks like a test; the surface that asks resets it when it leaves */
    app.chrome = mode => { if (mode) mount.setAttribute("data-chrome", mode); else mount.removeAttribute("data-chrome"); };
    app.say = text => { const live = mount.querySelector("#nh-live"); if (live) live.textContent = text; };

    /* ---------- data on demand ---------- */
    app.ensureTopic = id => data.ensureTopic(id);
    app.ensurePyqs = (id, exam) => Promise.all(examsFor(exam).map(e => bank.ensure(id, e)));
    /* every topic of the exam settles before a failure is reported, so a retry only fetches what is missing */
    app.ensureExam = exam => Promise.all(S.examTopics(manifest, exam).filter(S.isReady).map(m => app.ensureTopic(m.id).then(() => app.ensurePyqs(m.id, exam)).then(() => null, e => e)))
      .then(r => { const bad = r.filter(Boolean)[0]; if (bad) throw bad; });
    app.pyqsFor = (topicId, exam) => {
      const mine = topicId ? null : new Set(S.examTopics(manifest, exam).map(m => m.id));
      return bank.pyqs({ exam: app.scope() === "all" ? "all" : exam, topic: topicId || undefined }).filter(q => !mine || mine.has(q.topic));
    };
    // Use the complete paper index even when just one topic has been loaded.
    // Mocks, grading, explicit question links and bank totals retain the full pool.
    if (o.protectLatest) {
      // The full counts still drive progress and mocks. Older packs only have those counts.
      app.studyTopics = exam => {
        const index = data.counts.exams?.[exam] || {};
        return index.studyTopics || index.topics || {};
      };
      const reservations = new Map();
      /* the papers kept unseen: every sitting of the newest exam day, since two sittings of one day share their ideas */
      app.reservedPapers = exam => {
        if (reservations.has(exam)) return reservations.get(exam);
        const index = data.counts.exams?.[exam] || {};
        if (index.reservedPapers) return index.reservedPapers;
        if (index.reservedPaper) return [index.reservedPaper];
        const papers = index.papers || [];
        if (papers.length < 2) return [];
        const sorted = S.papersOf(papers.map(paper => ({ paper })));
        const kept = sorted.filter(p => p === sorted[0] || p.time === sorted[0].time).map(p => p.paper);
        reservations.set(exam, kept);
        return kept;
      };
      app.protectedPapers = exam => (prefs().latestOpen || {})[exam] ? [] : app.reservedPapers(exam);
      // Reveal only affects personal paper access. Teaching and sharing always use public material.
      app.isReserved = q => !!q.paper && app.reservedPapers(q.exam).includes(q.paper);
      app.searchable = (topic, exam) => app.pyqsFor(topic, exam).filter(q => !app.isReserved(q));
      // Called after the relevant packs load. Never change the saved attempts or mock receipt.
      app.studyState = state => {
        const ans = { ...state.ans };
        for (const q of bank.pyqs({ exam: "all" })) if (app.isReserved(q) || NH.quiz.isUnscored(q)) delete ans[q.uid];   /* a wrong key is no mistake of the student's, also in answers from before it was found */
        return { ...state, ans };
      };
      app.discover = (topic, exam) => {
        const kept = app.protectedPapers(exam);
        return app.pyqsFor(topic, exam).filter(q => !kept.includes(q.paper));
      };
    }
    app.loadData = rel => (data.__tried || (data.__tried = {}))[rel] || (data.__tried[rel] = loader.load(siteBase + rel).then(() => true, () => { delete data.__tried[rel]; return false; }));
    /** a question by uid ("et:123"), by bank id, or by a check's uid ("chk:<topic>:<id>"); null when it is not loaded */
    app.findQuestion = key => {
      const p = S.parseUid(key);
      if (p) {
        const t = data.topics[p.topic];
        if (!t) return null;
        const lists = [t.practice || [], t.test || []].concat((t.sections || []).map(s => (s.quiz || []).concat(s.diagnostic ? [s.diagnostic] : [])));
        for (const l of lists) { const q = l.concat(l.map(x => x.again).filter(x => x && typeof x === "object")).find(x => String(x.id) === p.id); if (q) return S.prep(q, p.topic, p.prefix); }
        return null;
      }
      return bank.pyqs({ exam: "all" }).find(q => q.uid === key || String(q.id) === String(key)) || null;
    };

    /* ---------- what a student does that is worth saving ---------- */
    app.markRead = (topic, section) => { const k = S.readKey(topic, section); if (!store.get().read[k]) store.update(s => { s.read[k] = now(); }); };
    app.saveTest = (topic, pct) => store.update(s => { const k = S.testKey(topic), cur = s.steps[k] || {}; s.steps[k] = { best: Math.max(cur.best || 0, pct), last: pct, t: now() }; });
    app.openLatest = exam => store.update(s => { s.prefs.latestOpen = Object.assign({}, s.prefs.latestOpen, { [exam]: 1 }); });
    /* where Continue goes: prefs.last is not study data, so sync ignores it (M-2.8) */
    app.rememberPlace = (hash, title) => { const l = prefs().last; if (!l || l.hash !== hash) store.update(s => { s.prefs.last = { hash, title, t: now() }; }); };

    /* ---------- an account, when the subject page has one ---------- */
    /* A page that can sync progress hands the shell an adapter after start: {signedIn(), label(), short(), detail(), problem(),
     * signIn(), signOut()}. The shell only shows it (a header button and a Settings section); where progress goes is the page's
     * business. The adapter calls app.accountChanged() whenever one of those answers changes. */
    app.account = null;
    function paintAccount() {
      const b = mount.querySelector('[data-tool="account"]');
      if (!b) return;
      b.hidden = !app.account;
      if (!app.account) return;
      b.innerHTML = '<span class="nh-wide-only">' + esc(app.account.label()) + '</span><span class="nh-narrow-only">' + esc(app.account.short()) + "</span>";
      b.setAttribute("aria-label", app.account.label());
    }
    app.setAccount = a => { app.account = a; app.accountChanged(); };
    app.accountChanged = () => { paintAccount(); if (current && current.name === "settings") app.refresh(); };

    /* ---------- colours and text size ---------- */
    app.themeMode = () => NH.theme.attrFor(prefs().theme || win.nhTheme?.fallback);   /* shared/theme-boot.js */
    app.largeText = () => !!prefs().large || ["lg", "xl"].indexOf(NH.reading.normalise(prefs()).size) >= 0;
    app.reading = () => NH.reading.normalise(prefs());
    app.setReading = patch => { const c = NH.reading.change(prefs(), patch); store.update(s => { s.prefs.reading = c.reading; s.prefs.large = c.large; }); applyLook(); paintReading(); };
    app.quick = () => !!prefs().quick;
    function applyLook() {
      const el = doc.documentElement, a = app.themeMode();
      el.setAttribute("data-theme", a);
      if (app.largeText()) el.setAttribute("data-large", "on"); else el.removeAttribute("data-large");
      if (app.quick()) el.setAttribute("data-quick", "on"); else el.removeAttribute("data-quick");
      const ra = NH.reading.attrs(prefs());
      Object.keys(ra).forEach(k => { if (k === "data-large") { if (ra[k] || app.largeText()) el.setAttribute(k, "on"); else el.removeAttribute(k); } else if (ra[k]) el.setAttribute(k, ra[k]); else el.removeAttribute(k); });
      const dark = a === "dark" || (a === "system" && win.matchMedia && win.matchMedia("(prefers-color-scheme: dark)").matches);
      el.style.colorScheme = dark ? "dark" : "light";
      paintTools();
    }
    app.setTheme = m => { setPref("theme", NH.theme.attrFor(m)); win.nhTheme?.choose(NH.theme.attrFor(m)); applyLook(); };
    win.addEventListener?.("nh:theme", applyLook);
    app.setLarge = b => { app.setReading({ size: b ? "lg" : "md" }); };
    app.setQuick = b => { setPref("quick", !!b); applyLook(); };
    /* bundled fonts: @font-face rules from the subject's own files, never a remote font */
    app.fontErrors = [];
    if (theme.fonts && theme.fonts.length) {
      const f = NH.theme.fontFaceCss(theme.fonts, theme.fontBase || "");
      app.fontErrors = f.errors;
      if (f.css) { const st = doc.createElement("style"); st.setAttribute("data-nh-fonts", "1"); st.textContent = f.css; doc.head.appendChild(st); }
    }
    /* copy text (a code box, a question id); the status line is read out by screen readers */
    app.copy = async text => {
      let ok = false;
      try { await win.navigator.clipboard.writeText(text); ok = true; } catch {
        try { const t = doc.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; doc.body.appendChild(t); t.select(); ok = doc.execCommand("copy"); t.remove(); } catch { ok = false; }
      }
      const live = mount.querySelector("#nh-live");
      if (live) live.textContent = ok ? "Copied" : "Could not copy: select the text and copy it yourself";
      if (/^https?:\/\/\S+$/.test(text)) {   /* an address copied is something shared; a code box is not */
        const kind = text.includes("#share/") ? "study_link" : text.includes("#pyq/") ? "question" : "link";
        app.track("share_clicked", { method: "copy", kind, url: text });
        app.track("share_result", { method: "copy", kind, outcome: ok ? "copied" : "failed" });
      }
      return ok;
    };
    /* reports from a question card: sent through window.NH_REPORT_SEND while a student is signed in (the page's sync sets it), else kept on this device */
    const reportStore = () => { try { return o.storage || win.localStorage; } catch { return null; } };
    app.report = NH.report.createReporter({
      slug: o.reportSubject || manifest.slug, email: o.reportEmail, adopt: o.adoptReports, engineVersion: VERSION, storage: reportStore(), send: () => win.NH_REPORT_SEND, online: () => app.online(), now,
      rand: () => win.Math.random(), after: (ms, fn) => { const t = win.setTimeout(fn, ms); return () => win.clearTimeout(t); }, route: () => win.location.hash
    });
    app.downloadExport = () => {
      const url = win.URL.createObjectURL(new win.Blob([store.export()], { type: "application/json" })), a = doc.createElement("a");
      a.href = url; a.download = manifest.slug + "-progress.json"; doc.body.appendChild(a); a.click(); a.remove();
      win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
    };

    /* ---------- the shell ---------- */
    const short = manifest.short || manifest.subject || manifest.slug;
    /* the number of mistakes waiting stands on Practice, which is where they are redone */
    const count = n => (n[0] === "practice" ? ' <span class="nh-count" data-r="mis" hidden></span>' : "");
    const navLink = (n, extra) => '<a href="' + esc(app.href(n[0])) + '" data-nav="' + n[0] + '">' + (extra || "") + esc(n[1]) + count(n) + "</a>";
    /* a line in a menu: an icon, the name, and one line that says what is behind it */
    const line = (tag, attrs, ic, name, say, cls) => "<" + tag + " " + attrs + (cls ? ' class="' + cls + '"' : "") + ">" + icon(ic) + '<span class="nh-line"><b>' + esc(name) + "</b><small>" + esc(say) + "</small></span></" + tag + ">";
    const navLine = (n, cls) => line("a", 'href="' + esc(app.href(n[0])) + '" data-nav="' + n[0] + '"', n[3], n[1], n[2], cls);
    mount.classList.add("nh-app");
    mount.innerHTML = '<a class="nh-skip" href="#nh-main">Skip to content</a>'
      + '<header class="nh-top" id="nh-top"><button type="button" class="nh-keep nh-iconbtn nh-burger" data-drawer aria-expanded="false" aria-controls="nh-rail" aria-label="Topics and exams">' + icon("menu") + "</button>"
      + '<a class="nh-brand nh-keep" href="' + esc(app.href("home")) + '">' + (theme.logo || '<span class="nh-logo" aria-hidden="true">N</span>') + '<span class="nh-brand-name">' + esc(short) + "</span></a>"
      + '<nav class="nh-nav" aria-label="Main">' + filterNav(NAV).map(n => navLink(n)).join("") + "</nav>"
      + '<a class="nh-keep nh-search" href="' + esc(app.href("search")) + '" data-nav="search" aria-label="Search notes, past questions and terms">' + icon("search") + '<span>Search notes, PYQs, terms</span><kbd aria-hidden="true">\u2318K</kbd></a>'
      + '<div class="nh-tools"><button type="button" class="nh-keep nh-account" data-tool="account" hidden></button>'
      + '<button type="button" class="nh-keep nh-iconbtn nh-guidebtn" data-tool="guide" aria-haspopup="dialog" aria-label="Guide: how to use this course">?<span class="nh-wide-only">\u00a0Guide</span></button>'
      + '<button type="button" class="nh-keep nh-iconbtn nh-roomy" data-tool="reading" aria-expanded="false" aria-controls="nh-reading" aria-label="Reading and focus options">Aa</button>'
      + (win.NHWriting ? '<button type="button" class="nh-keep nh-iconbtn nh-roomy nh-penbtn" data-write="draw" aria-label="Draw on the page" title="Draw on the page">' + icon("pen") + "</button>" : "")
      + '<button type="button" class="nh-keep nh-iconbtn nh-roomy" data-tool="theme"></button>'
      + '<button type="button" class="nh-keep nh-iconbtn nh-morebtn" data-menu aria-expanded="false" aria-controls="nh-menu" aria-label="More">' + icon("more") + "</button></div>"
      + '<a class="nh-keep nh-cta" data-r="cta" href="' + esc(app.href("home")) + '">Start learning</a>'
      + '<div class="nh-pace" id="nh-pace" hidden><span class="nh-pace-bar nh-meter" role="progressbar" aria-label="Past-paper marks solved" aria-valuemin="0" aria-valuemax="100"><i></i></span><span class="nh-pace-text"></span><span class="nh-pace-plus" role="status" hidden></span></div></header>'
      + '<div class="nh-reading" id="nh-reading" role="group" aria-label="Reading and focus" hidden>'
      + '<div class="nh-chips" role="group" aria-label="Text size">' + NH.reading.SIZES.map(z => '<button type="button" class="nh-chip" data-read="size:' + z + '" aria-pressed="false">' + NH.reading.LABELS[z] + "</button>").join("") + '<button type="button" class="nh-chip" data-tool="large" aria-pressed="false">Larger text</button></div>'
      + '<div class="nh-chips" role="group" aria-label="Page tone"><button type="button" class="nh-chip" data-read="tone:none" aria-pressed="false">Plain page</button><button type="button" class="nh-chip" data-read="tone:paper" aria-pressed="false">Soft paper</button></div>'
      + '<div class="nh-chips" role="group" aria-label="Font"><button type="button" class="nh-chip" data-read="font:default" aria-pressed="false">Standard font</button><button type="button" class="nh-chip" data-read="font:legible" aria-pressed="false">Hyperlegible font</button></div>'
      + '<div class="nh-row"><button type="button" class="nh-btn nh-btn-sm" data-read="focus:toggle" aria-pressed="false">Focus mode</button><span class="nh-small nh-muted">Hides the menus and leaves the reading column. Press Escape to bring them back.</span></div></div>'
      + '<div class="nh-bar" id="nh-bar" hidden></div><p class="nh-offline" id="nh-offline" role="status" hidden>You are offline. Pages you have already opened still work, and your progress is saved on this device.</p>'
      + '<button type="button" class="nh-focus-exit" data-tool="focus-off">Exit focus</button>'
      + '<div class="nh-menu" id="nh-menu" hidden><div class="nh-menu-nav">' + filterNav(BOTTOM).map(n => navLink(n)).join("") + "</div>" + filterNav(MORE).map(n => navLine(n, n[0] === "panic" ? "nh-phone" : "")).join("")
      + (win.NHWriting ? line("button", 'type="button" data-write="draw"', "pen", "Draw on the page", "A pen and an eraser, on this page", "nh-phone") + line("button", 'type="button" data-write="focus"', "focus", "Focus on the question", "Hides everything around it") : "")
      + line("button", 'type="button" data-open="reading"', "read", "Reading options", "Text size, soft paper, another font", "nh-phone") + line("button", 'type="button" data-open="theme"', "moon", "Light or dark", "Changes the whole site", "nh-phone")
      + line("a", 'href="' + esc(app.href("settings")) + '" data-nav="settings"', "gear", "Settings", "Exam date, sync, offline, your data")
      + line("a", 'href="' + esc(manifest.hubUrl || "../") + '"', "grid", "All subjects", "Back to the front page") + "</div>"
      + '<div class="nh-scrim" data-drawer-close hidden></div>'
      + '<div class="nh-shell"><aside class="nh-rail" id="nh-rail" aria-label="Exams, topics and lessons" tabindex="-1"><div class="nh-rail-body"></div><div class="nh-rail-end"><a class="nh-back" href="' + esc(manifest.hubUrl || "../") + '">All subjects</a><div data-dock="rail"></div></div></aside><main id="nh-main" class="nh-main" tabindex="-1" aria-live="off"></main></div><div class="nh-sr" id="nh-live" role="status"></div>'
      + '<footer class="nh-foot"><div data-dock="foot"></div>' + (hasQuestionPacks && !(manifest.coming || []).includes("proof") ? '<a href="' + esc(app.href("proof")) + '">PYQ Proof</a> · ' : "") + '<a href="/privacy.html">Privacy</a> · Unofficial study site</footer>'
      + '<p class="nh-toast" id="nh-toast" role="status" hidden></p>'
      + '<nav class="nh-bottom" aria-label="Quick">' + filterNav(BOTTOM).map(n => navLink(n, icon(n[2]))).join("") + '<button type="button" data-menu aria-expanded="false" aria-controls="nh-menu">' + icon("more") + "More</button></nav>"
      /* on a phone a page of questions swaps the bar above for this one: the only thing that stays on screen */
      + '<div class="nh-qnav" role="group" aria-label="This question"><button type="button" data-qnav-to="prev">Previous</button><button type="button" data-qnav-to="submit">Submit</button><button type="button" data-qnav-to="next">Next</button><button type="button" data-menu aria-expanded="false" aria-controls="nh-menu" aria-label="More">' + icon("more") + "</button></div>";
    const main = mount.querySelector("#nh-main"), menu = mount.querySelector("#nh-menu");

    /* the question bar of the open page: { prev, next, submit, state() -> { prev, next, submit: label or "", words? } } or null.
       A lesson in steps gives its own `words` for the two ends; there the middle button is only shown while a question waits for an answer */
    let qnav = null;
    app.questionBar = api => { qnav = api || null; if (qnav) mount.setAttribute("data-qnav", "on"); else mount.removeAttribute("data-qnav"); app.paintQuestionBar(); };
    app.paintQuestionBar = () => {
      if (!qnav) return;
      const s = qnav.state(), at = k => mount.querySelector('[data-qnav-to="' + k + '"]');
      if (s.words) mount.setAttribute("data-qsteps", s.submit ? "ask" : "read"); else mount.removeAttribute("data-qsteps");
      at("prev").textContent = (s.words && s.words.prev) || "Previous"; at("next").textContent = (s.words && s.words.next) || "Next";
      at("prev").disabled = !s.prev; at("next").disabled = !s.next;
      at("submit").disabled = !s.submit; at("submit").textContent = s.submit || "Answered";
    };

    function paintTools() {
      const large = mount.querySelector('[data-tool="large"]'), th = mount.querySelector('[data-tool="theme"]');
      if (large) large.setAttribute("aria-pressed", String(app.largeText()));
      mount.querySelectorAll('[data-tool="quick"]').forEach(q => q.setAttribute("aria-pressed", String(app.quick())));
      if (th) { const dark = doc.documentElement.style.colorScheme === "dark"; th.innerHTML = icon(dark ? "sun" : "moon"); th.setAttribute("aria-label", dark ? "Switch to light colours" : "Switch to dark colours"); }
    }
    /* the one dark button: back to where the student was, or into the first topic */
    function paintCta() {
      const a = mount.querySelector('[data-r="cta"]');
      if (!a) return;
      const last = prefs().last;
      const back = !!(last && typeof last.hash === "string" && /^#[\w:/%.-]+$/.test(last.hash) && router.parse(last.hash).known && last.hash !== "#home");
      const first = S.startOrder(S.examTopics(manifest, app.exam()).filter(S.isReady), data.counts, app.exam(), app.examClock(app.exam()).days)[0];
      const going = back || S.stats(store.get(), app.exam()).answered > 0;
      const href = back ? last.hash : going || !first || !NH.ui ? app.href("practice") : NH.ui.topicHref(app, first.id);
      const text = going ? "Continue" : "Start learning";
      a.setAttribute("href", href);
      a.setAttribute("aria-label", back && last.title ? "Continue: " + last.title : text);
      const h = '<span class="nh-wide-only">' + text + '</span><span class="nh-narrow-only">' + (going ? "Continue" : "Start") + '</span> <span aria-hidden="true">\u2192</span>';
      if (a.dataset.h !== h) { a.innerHTML = h; a.dataset.h = h; }
    }
    function paintCount() {
      const n = S.mistakeCount(store.get());
      mount.querySelectorAll('[data-r="mis"],[data-r="mis2"],[data-r="mis3"]').forEach(b => { b.hidden = !n; b.textContent = String(n); b.setAttribute("title", n + " to review"); });
    }
    /* under the header: past-paper marks demonstrated, and the past questions got right today (core/momentum.js pace). Nothing is stored. */
    function paintPace() {
      const el = mount.querySelector("#nh-pace");
      if (!el) return;
      const exam = app.exam(), C = (data.counts && data.counts.exams) || {};
      let marks = 0, pyqs = 0;
      (exam === "all" ? Object.keys(C) : [exam]).forEach(k => { marks += +(C[k] || {}).marks || 0; pyqs += +(C[k] || {}).pyqs || 0; });
      el.hidden = !(marks > 0 && pyqs > 0);
      if (el.hidden) { mount.removeAttribute("data-pace"); return; }
      mount.setAttribute("data-pace", "on");
      const p = NH.momentum.pace(store.get(), { exam, marks, now: now(), tz: app.tz() });
      const bar = el.querySelector(".nh-pace-bar"), text = el.querySelector(".nh-pace-text");
      bar.setAttribute("aria-valuenow", String(p.pct));
      bar.setAttribute("aria-valuetext", "Solved " + R.fmt(p.covered) + " of " + R.fmt(p.total) + " past-paper marks");
      bar.firstChild.style.width = (p.covered > 0 ? Math.max(1, p.covered / p.total * 100) : 0) + "%";
      const h = '<span>Solved <b>' + R.fmt(p.covered) + "</b> of " + R.fmt(p.total) + ' <span class="nh-pace-word">past-paper </span>marks</span>' + (p.done ? ' <span class="nh-pace-day"><b>' + p.done + "</b> " + (p.done === 1 ? "PYQ" : "PYQs") + " today</span>" : "");
      if (text.dataset.h !== h) { text.innerHTML = h; text.dataset.h = h; }
    }
    /* quiet feedback for an answer: marks newly won pulse beside the bar, a mistake put right gets one pill and the badge ticks down */
    let pulseT = null, toastT = null;
    function pulse(text) {
      const el = mount.querySelector(".nh-pace-plus");
      if (!el) return;
      win.clearTimeout(pulseT);
      el.hidden = true; void el.offsetWidth; el.textContent = text; el.hidden = false;
      pulseT = win.setTimeout(() => { el.hidden = true; }, 2200);
    }
    function toast(text) {
      const el = mount.querySelector("#nh-toast");
      if (!el) return;
      win.clearTimeout(toastT);
      el.textContent = text; el.hidden = false;
      toastT = win.setTimeout(() => { el.hidden = true; }, 2800);
    }
    app.answered = a => {
      if (a.ok && !a.wasRight && a.marks > 0) pulse("+" + R.plural(a.marks, "mark"));
      if (a.ok && a.wasWrong) {
        const n = S.mistakeCount(store.get());
        toast("Trap cleared" + (n ? " · " + n + " to review" : ""));
        mount.querySelectorAll(".nh-count").forEach(b => { b.classList.remove("nh-tick"); void b.offsetWidth; b.classList.add("nh-tick"); });
      }
    };
    /* the course rail (a drawer on a narrow screen): the exam switcher, every built topic with its progress ring, and under it the
     * lessons of the open topic */
    function paintRail(r) {
      const rail = mount.querySelector(".nh-rail-body"), U = NH.ui;
      if (!rail || !r || !U) return;
      const st = store.get(), exam = app.exam(), isTopic = r.name.indexOf("topic") === 0 || r.name === "upsolve.topic", open = isTopic ? r.params.id : null;
      const topics = S.examTopics(manifest, exam).filter(S.isReady), info = (manifest.exams || {})[exam];
      let h = U.examSeg(app, exam) + '<h2 class="nh-micro">' + esc(info ? info.label + " topics" : "All topics") + '</h2><ul class="nh-toprows">' + topics.map((m, i) => {
        const p = S.topicProgress(st, m.id, { toc: data.toc, counts: data.counts, exam }), cur = m.id === open ? (r.name === "topic" || !data.sectionsOf(m.id).length ? ' aria-current="page"' : ' aria-current="true"') : "";
        return '<li class="' + U.hueClass(manifest, m.id) + '"><a href="' + esc(U.topicHref(app, m.id)) + '"' + cur + ">" + U.ring(p.pct) + '<span class="nh-rt">' + (i + 1) + ". " + esc(m.short || m.name) + " " + U.weekChip(m) + '</span><span class="nh-pc">' + p.pct + "%" + NH.topicmap.battery(p.pct) + "</span></a></li>";
      }).join("") + "</ul>";
      /* a lesson page carries its own lesson list (surfaces/_lesson.js), so the rail does not repeat it */
      const secs = open && r.name !== "topic.lesson" && r.name !== "topic.recall" ? data.sectionsOf(open) : [];
      if (secs.length) {
        h += '<h2 class="nh-micro">Lessons</h2><ul>' + secs.map((s, i) => {
          const read = Object.prototype.hasOwnProperty.call(st.read || {}, S.readKey(open, s.id)), cur = r.name === "topic.lesson" && r.params.section === s.id ? ' aria-current="page"' : "";
          return '<li><a href="' + esc(app.href("topic.lesson", { id: open, section: s.id })) + '"' + cur + '><span class="nh-rt">' + (i + 1) + ". " + esc(R.plain(s.title)) + '</span><span class="nh-pc">' + (read ? '<span aria-hidden="true">\u2713</span><span class="nh-sr">read</span>' : "") + "</span></a></li>";
        }).join("") + "</ul>";
      }
      if (rail.dataset.h !== h) { rail.innerHTML = h; rail.dataset.h = h; }
    }
    function paintNav(r) {
      const key = r.name === "exam" || r.name === "week" || r.name.indexOf("topic") === 0 || r.name === "pyq" || r.name === "upsolve.topic" ? "home" : r.name === "upsolve" || r.name === "mistakes" || r.name === "mock" ? "practice" : r.name === "glossary" || r.name === "proof" || r.name === "analysis" ? "cheat" : r.name;
      mount.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    }
    function paintReading() {
      const r = app.reading(), on = { size: r.size, tone: r.tone, font: r.font };
      mount.querySelectorAll("[data-read]").forEach(b => { const kv = b.dataset.read.split(":"); b.setAttribute("aria-pressed", String(kv[0] === "focus" ? r.focus : on[kv[0]] === kv[1])); });
    }
    /* inside 48 hours of a dated exam a quiet bar leads to the 24-hours-to-go plan; it is dismissed for the rest of that day */
    function paintBar(r) {
      const bar = mount.querySelector("#nh-bar");
      if (!bar) return;
      const exam = app.exam(), c = app.examClock(exam), key = exam + ":" + c.days;
      const hide = !c.panic || !r || ["panic", "mock", "today"].indexOf(r.name) >= 0 || prefs().panicBar === key;
      bar.hidden = hide;
      if (hide) return;
      bar.innerHTML = '<span>' + (c.days === 0 ? "Exam day. No new content: the checklist is ready." : "Under " + (c.hoursLeft <= 24 ? 24 : 48) + " hours to the exam. The 24-hours-to-go plan is ready.") + '</span> <a href="' + esc(app.href("panic")) + '">Open it</a> <button type="button" class="nh-btn nh-btn-quiet nh-btn-sm" data-bar-dismiss="' + esc(key) + '">Not now</button>';
    }
    const paintOnline = () => { const el = mount.querySelector("#nh-offline"); if (el) el.hidden = app.online(); };
    const closeMenu = () => { menu.hidden = true; mount.querySelectorAll("[data-menu]").forEach(b => b.setAttribute("aria-expanded", "false")); };
    /* below the wide layout the rail is a drawer over the page: Tab stays inside it, Escape or a tap outside closes it */
    let untrap = null;
    const roomy = () => win.matchMedia && win.matchMedia("(min-width: 1100px)").matches;
    /* on a wide screen the same button folds the topic list away, and the choice is kept */
    function foldRail(on) {
      if (on) mount.setAttribute("data-rail", "off"); else mount.removeAttribute("data-rail");
      mount.querySelector("[data-drawer]").setAttribute("aria-expanded", String(!on));
    }
    if (roomy()) foldRail(!!app.pref("railOff", false));
    function setDrawer(on) {
      const rail = mount.querySelector("#nh-rail"), scrim = mount.querySelector(".nh-scrim"), burger = mount.querySelector("[data-drawer]");
      if (!rail || on === mount.hasAttribute("data-drawer-open")) return;
      if (on) mount.setAttribute("data-drawer-open", ""); else mount.removeAttribute("data-drawer-open");
      scrim.hidden = !on;
      burger.setAttribute("aria-expanded", String(on));
      if (untrap) { untrap(); untrap = null; }
      if (on) { if (NH.ui) untrap = NH.ui.trap(rail, () => { setDrawer(false); burger.focus(); }); rail.focus(); }
    }
    /* a floating add-on the page loads for itself (an element with data-nh-dock) is moved into the rail, or the footer on
     * a narrow screen, so it never sits on top of a question or a card */
    const wide = win.matchMedia ? win.matchMedia("(min-width: 1100px)") : null;
    let docked = null;
    function dock() {
      docked = docked || (doc.querySelector ? doc.querySelector("body > [data-nh-dock]") : null);
      const host = docked && mount.querySelector('[data-dock="' + (wide && wide.matches ? "rail" : "foot") + '"]');
      if (!host || docked.parentNode === host) return;
      docked.classList.remove("share-foot"); docked.classList.add("nh-docked");
      host.appendChild(docked);
    }
    if (win.MutationObserver && doc.body) new win.MutationObserver(dock).observe(doc.body, { childList: true });
    if (wide && wide.addEventListener) wide.addEventListener("change", () => {
      setDrawer(false); dock();
      if (roomy()) foldRail(!!app.pref("railOff", false)); else mount.querySelector("[data-drawer]").setAttribute("aria-expanded", "false");
    });
    /* search opens over the page (surfaces/_palette.js), so the student never loses their place; #search is still a page of its own */
    let opening = null;
    function openSearch() {
      if (mount.getAttribute("data-chrome") === "mock" || mount.querySelector(".nh-modal:not(.nh-cmdk)")) return;
      closeMenu(); closePop();
      if (!opening) opening = loadFiles(FILES.palette).then(() => { opening = null; NH.palette.open(app); }, () => { opening = null; app.go(app.href("search")); });
    }
    function openGuide() {
      closeMenu(); closePop();
      loadFiles(FILES.guide).then(() => NH.guide.open(app), () => toast("Could not load the guide"));
    }
    mount.addEventListener("click", e => {
      const t = e.target, b = t.closest && t.closest("[data-menu]"), tool = t.closest && t.closest("[data-tool]");
      if (t.closest && t.closest('a[data-nav="search"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); openSearch(); return; }
      const step = t.closest && t.closest("[data-qnav-to]"), write = t.closest && t.closest("[data-write]");
      if (step) { closeMenu(); if (qnav) { qnav[step.dataset.qnavTo](); app.paintQuestionBar(); } return; }
      if (write) { closeMenu(); win.NHWriting[write.dataset.write](); return; }
      mount.querySelectorAll(".nh-q-more[open]").forEach(m => { if (!m.contains(t)) m.open = false; });
      const cp = t.closest && t.closest("[data-copy]");
      if (cp) {
        const box = cp.closest(".nh-codebox"), pre = box && box.querySelector("pre"), lines = pre ? pre.querySelectorAll(".nh-l") : [];
        const text = cp.dataset.copyText != null ? cp.dataset.copyText : lines.length ? Array.from(lines).map(l => l.textContent).join("\n") : pre ? pre.textContent : "";
        const label = cp.textContent;
        app.copy(text).then(ok => { cp.textContent = ok ? "Copied" : "Not copied"; win.setTimeout(() => { cp.textContent = label; }, 1600); });
        return;
      }
      if (t.closest && t.closest("[data-drawer]") && roomy()) { const off = !mount.hasAttribute("data-rail"); foldRail(off); setPref("railOff", off); return; }
      if (t.closest && t.closest("[data-drawer]")) { setDrawer(!mount.hasAttribute("data-drawer-open")); return; }
      if (t.closest && (t.closest("[data-drawer-close]") || t.closest("#nh-rail a"))) setDrawer(false);
      const op = t.closest && t.closest("[data-open]");
      if (op) { closeMenu(); const target = mount.querySelector('[data-tool="' + op.dataset.open + '"]'); if (target) target.click(); return; }
      if (b) { menu.hidden = !menu.hidden; mount.querySelectorAll("[data-menu]").forEach(x => x.setAttribute("aria-expanded", String(!menu.hidden))); return; }
      const rd = t.closest && t.closest("[data-read]"), dis = t.closest && t.closest("[data-bar-dismiss]");
      if (dis) { setPref("panicBar", dis.dataset.barDismiss); paintBar(current); return; }
      if (rd) {
        const kv = rd.dataset.read.split(":");
        if (kv[0] === "focus" && win.NHWriting) {
          mount.querySelector("#nh-reading").hidden = true;
          mount.querySelector('[data-tool="reading"]').setAttribute("aria-expanded", "false");
          win.NHWriting.focus();
          main.focus({ preventScroll: true });
          return;
        }
        app.setReading(kv[0] === "focus" ? { focus: !app.reading().focus } : { [kv[0]]: kv[1] });
        if (kv[0] === "focus" && app.reading().focus) {   /* the control that was pressed is now hidden: put focus on Exit focus, so Escape and the keyboard still reach the page */
          const panel = mount.querySelector("#nh-reading"), exit = mount.querySelector(".nh-focus-exit");
          if (panel) panel.hidden = true;
          mount.querySelector('[data-tool="reading"]').setAttribute("aria-expanded", "false");
          if (exit) exit.focus();
        }
        return;
      }
      if (tool) {
        if (tool.dataset.tool === "reading") { const panel = mount.querySelector("#nh-reading"); panel.hidden = !panel.hidden; tool.setAttribute("aria-expanded", String(!panel.hidden)); return; }
        if (tool.dataset.tool === "focus-off") { app.setReading({ focus: false }); mount.querySelector('[data-tool="reading"]').focus(); return; }
        if (tool.dataset.tool === "account") { if (!app.account) return; if (app.account.signedIn()) app.go(app.href("settings")); else app.account.signIn(); return; }
        if (tool.dataset.tool === "guide") { openGuide(); return; }
        if (tool.dataset.tool === "large") app.setLarge(!app.largeText());
        else if (tool.dataset.tool === "quick") app.setQuick(!app.quick());
        else app.setTheme(doc.documentElement.style.colorScheme === "dark" ? "light" : "dark");
        return;
      }
      if (!menu.hidden && !(t.closest && t.closest("#nh-menu"))) closeMenu();
      const gl = t.closest && t.closest(".nh-gl");
      if (gl) { glossaryPop(gl); return; }
      closePop();
    });
    mount.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      const panel = mount.querySelector("#nh-reading"), typing = /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || "");
      closeMenu(); closePop();
      if (panel && !panel.hidden) { panel.hidden = true; mount.querySelector('[data-tool="reading"]').setAttribute("aria-expanded", "false"); }
      else if (app.reading().focus && !typing && !mount.querySelector("[role=dialog]")) { app.setReading({ focus: false }); mount.querySelector('[data-tool="reading"]').focus(); }
    });

    /* a glossary term opens a small note; Escape or a tap elsewhere closes it */
    let pop = null, popFor = null;
    function closePop() { if (pop) { pop.remove(); pop = null; } if (popFor) { popFor.setAttribute("aria-expanded", "false"); popFor = null; } }
    function glossaryPop(btn) {
      const was = popFor === btn;
      closePop();
      if (was) return;
      const g = data.glossary[+btn.dataset.gl];
      if (!g) return;
      pop = doc.createElement("div");
      pop.className = "nh-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", g.term);
      pop.innerHTML = "<h5>" + esc(g.term) + "</h5><div>" + R.inline(g.def || "") + "</div>" + (g.ex ? "<p>Example: " + R.inline(g.ex) + "</p>" : "");
      mount.appendChild(pop); popFor = btn; btn.setAttribute("aria-expanded", "true"); app.math(pop);
    }
    /* / and Ctrl or Cmd + K open search (M-2.6) */
    doc.addEventListener("keydown", e => {
      const typing = /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
    });
    store.onChange(() => { paintCount(); paintPace(); paintRail(current); paintCta(); });
    win.addEventListener("online", paintOnline); win.addEventListener("offline", paintOnline);

    /* ---------- routing ---------- */
    async function loadFiles(files) {
      /* a bare name is a file in surfaces/; one with a folder is relative to the engine */
      /* A dependency like cheat or upsolve registers as a surface even when
       * requested by another page. Never overwrite its hashed copy with a loose script. */
      const have = f => SURFACES.has(f)
        ? NH.surfaces && NH.surfaces[f] : NH[f.slice(f.indexOf("/") + 1).replace(/^_/, "")];
      for (const f of files || []) {
        if (have(f)) continue;
        /* the published site keeps several files in one (tools/bundle.mjs); a page that was open during a deploy may ask for one that is gone */
        if (packed[f] && !gone.has(packed[f])) { await loader.load(packed[f]).catch(() => { gone.add(packed[f]); }); if (have(f)) continue; }
        await loader.load(engineBase + (f.indexOf("/") < 0 ? "surfaces/" : "") + f + ".js");
      }
    }
    app.files = files => loadFiles(typeof files === "string" ? FILES[files] : files);   /* a list, or the name of one in FILES */
    /* the site's drawings: only the pages that show a cover or topic cards wait for them, and without them those pages still open */
    const artUrls = mount.dataset && mount.dataset.art ? ["topic-art", "art/" + mount.dataset.art].map(f => engineBase + "../../shared/" + f + ".js") : [];
    let art = null, graphsP = null;
    /* the drawings are filed under the subject's folder ("math2"), which its short name ("Maths 2") does not always spell */
    app.artName = () => (mount.dataset && mount.dataset.art) || String(manifest.short || "").toLowerCase();
    app.art = () => art || (art = Promise.all(artUrls.map(u => loader.load(u))).catch(() => { art = null; }));
    /* nothing for a manifest whose own map already fits a screen; else the shared places, and the shared arrows if it names none */
    app.graphs = () => {
      const cm = manifest.conceptMap || {}, need = cm.wide && cm.wide.h <= 520 ? [] : cm.edges?.length ? ["topic-grids"] : ["topic-graphs", "topic-grids"];
      return graphsP || (graphsP = Promise.all(need.map(f => loader.load(engineBase + "../../shared/" + f + ".js"))).catch(() => { graphsP = null; }));
    };
    /* the AI follow-up on one question (ai/doubtDrawer.js): asked for by its button on a card, never opened by the page */
    app.askDoubt = (q, at) => loadFiles(FILES.doubt).then(() => NH.doubtDrawer.open(app, q, at), () => toast("Could not load the AI helper"));
    async function loadSurface(name) {
      await loadFiles(FILES[name]);
      const s = NH.surfaces && NH.surfaces[name];
      if (!s) throw new Error("surface " + name + " did not register");
      return s;
    }
    const retryView = (msg, why) => '<div class="nh-page"><h1>' + esc(msg) + '</h1><p class="nh-notice" role="alert">' + esc(why) + '</p><p><button type="button" class="nh-btn nh-btn-primary" data-retry>Try again</button> <a class="nh-btn" href="' + esc(app.href("home")) + '">Back to the course</a></p></div>';
    async function route(r, keepScroll) {
      const no = ++routeNo;
      const moved = Object.prototype.hasOwnProperty.call(MOVED, r.name) && MOVED[r.name];
      const oldSheet = r.name === "topic.teacher" || r.name === "topic.flashcards";
      if (moved || oldSheet) {
        r = app.router.parse(app.href(oldSheet ? "topic.revise" : moved, r.params));
        try { win.history.replaceState(win.history.state, "", r.hash); } catch { /* the page is right even if the address stays old */ }
      }
      current = r;
      if (unmount) { try { unmount(); } catch { /* a page's cleanup must not block the next page */ } unmount = null; }
      closeMenu(); setDrawer(false); closePop(); app.chrome(""); app.questionBar(null);
      if (r.name === "exam") app.setExam(r.params.exam);
      const name = OWNER[r.name] || "stub";
      main.setAttribute("aria-busy", "true");
      if (!keepScroll) main.innerHTML = '<div class="nh-page"><p class="nh-empty" role="status">Loading…</p></div>';
      try {
        const surface = await loadSurface(name), ctx = { app, route: r, exam: app.exam(), state: store.get(), now: now() };
        if (surface.need) await surface.need(ctx);
        if (no !== routeNo) return;
        ctx.state = store.get(); ctx.now = now();
        const out = surface.render(ctx), y = win.scrollY;
        /* a page about one topic is drawn in that topic's colour (tokens.css, .nh-in-topic) */
        const about = (r.name.indexOf("topic") === 0 || r.name === "upsolve.topic") && NH.ui && data.topicMeta(r.params.id);
        main.innerHTML = '<div class="nh-page' + (about ? " nh-in-topic " + NH.ui.hueClass(manifest, about.id) : "") + '">' + out.html + "</div>";
        doc.title = out.title + " · " + (manifest.short || manifest.subject || manifest.slug);
        const page = main.firstChild;
        if (out.mount) unmount = out.mount(page) || null;
        app.math(page); paintNav(r); paintCount(); paintPace(); paintRail(r); paintTools(); paintBar(r); paintCta(); dock();
        if (keepScroll) win.scrollTo(0, y); else { win.scrollTo(0, 0); if (inited) main.focus({ preventScroll: true }); }
      } catch (e) {
        if (no !== routeNo) return;
        app.track("app_load_failed", { route: r.name, error: String((e && e.message) || e).slice(0, 200) });
        main.innerHTML = retryView("This page did not load", "Something it needs could not be fetched" + (e && e.message ? " (" + e.message + ")" : "") + ". Check your connection and try again.");
      } finally { if (no === routeNo) main.removeAttribute("aria-busy"); }
    }
    main.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-retry]")) route(current, false); });
    app.refresh = () => route(current, true);
    app.route = () => current;

    /* ---------- another tab, and no signal ---------- */
    /* a save from another tab of this site is taken at once (core/store.js watch); the pages where nothing is half-done are redrawn */
    const REDRAW = ["home", "exam", "mistakes", "today", "panic"];
    const unwatch = store.watch(win, () => { if (current && REDRAW.indexOf(current.name) >= 0) app.refresh(); });
    /* every file this course needs, as the service worker should keep them: what the page has loaded, every surface, every topic and past paper */
    function offlineUrls() {
      const seen = new Set(), add = u => { try { const a = new win.URL(u, win.location.href); a.hash = ""; seen.add(a.href); } catch { /* not a link */ } };
      try { win.performance.getEntriesByType("resource").forEach(r => add(r.name)); } catch { /* no timing list: the files below still go */ }
      add(win.location.href);
      const board = typeof manifest.teacher === "string" ? manifest.teacher : manifest.teacher?.file;
      if (board) add(siteBase + board);
      if (manifest.upsolve?.file) add(siteBase + manifest.upsolve.file);
      add(engineBase + "../../shared/topic-graphs.js");
      add(engineBase + "../../shared/topic-grids.js");
      add(ANIME);
      artUrls.forEach(add);
      if (NH.bundle) { add(NH.bundle.own); Object.keys(packed).forEach(f => add(packed[f])); }
      else {
        add(engineBase + "boot.js"); add(engineBase + "theme/surfaces.css");
        CORE.forEach(n => add(engineBase + "core/" + n + ".js"));
        Object.keys(FILES).forEach(k => FILES[k].forEach(f => add(engineBase + (f.indexOf("/") < 0 ? "surfaces/" : "") + f + ".js")));
      }
      (manifest.topics || []).forEach(m => {
        data.topicFiles(m).forEach(add);
        Object.keys(m.packs || {}).forEach(e => (m.packs[e] || []).forEach(f => add(data.packUrl(m, e, f))));
      });
      return Array.from(seen);
    }
    app.offlineUrls = offlineUrls;
    /** can this page ask a service worker to keep files? (not in a private tab, an old browser, or a page outside /) */
    app.canSaveOffline = () => !!(win.navigator && win.navigator.serviceWorker && win.MessageChannel);
    /* sw.js takes 300 addresses a message and works through each message in order: long lists go as several, a few at a time */
    const SAVE_PART = 250, SAVE_LANES = 4, SAVE_QUIET = 60000;
    /**
     * "Save for offline": the service worker fetches and keeps the files, and says how far it is. Also asks the browser not to clear them
     * when space runs low (navigator.storage.persist), which it may refuse.
     * @param {function({done: number, total: number, failed: number}): void} [onProgress]
     * @param {string[]} [urls] what to keep; the whole course when left out
     * @returns {Promise<{ok: boolean, reason?: string, done?: number, total?: number, failed?: number, persisted?: boolean|null}>}
     */
    app.saveOffline = async (onProgress, urls) => {
      if (!app.canSaveOffline()) return { ok: false, reason: "unsupported" };
      const reg = await Promise.race([win.navigator.serviceWorker.ready, new Promise(r => win.setTimeout(() => r(null), 4000))]).catch(() => null);
      if (!reg || !reg.active) return { ok: false, reason: "no-worker" };
      let persisted = null;
      try { if (win.navigator.storage && win.navigator.storage.persist) persisted = await win.navigator.storage.persist(); } catch { persisted = null; }
      const list = urls || offlineUrls(), parts = [];
      for (let i = 0; i < list.length; i += SAVE_PART) parts.push({ urls: list.slice(i, i + SAVE_PART), done: 0, failed: 0, total: Math.min(SAVE_PART, list.length - i) });
      const sum = k => parts.reduce((a, p) => a + p[k], 0);
      const keep = part => new Promise((resolve, reject) => {
        const ch = new win.MessageChannel();
        let quit = null;
        const wait = () => { win.clearTimeout(quit); quit = win.setTimeout(reject, SAVE_QUIET); };   /* no word for a minute, however long the whole save takes */
        wait();
        ch.port1.onmessage = ev => {
          const m = ev.data || {};
          wait();
          part.done = m.done || 0; part.failed = m.failed || 0; part.total = m.total || 0;
          if (onProgress) { try { onProgress({ done: sum("done"), total: sum("total"), failed: sum("failed") }); } catch { /* a watcher must not stop the save */ } }
          if (m.type === "done") { win.clearTimeout(quit); resolve(); }
        };
        reg.active.postMessage({ type: "save", urls: part.urls }, [ch.port2]);
      });
      const queue = parts.slice();
      const lane = async () => { while (queue.length) await keep(queue.shift()); };
      try { await Promise.all(Array.from({ length: SAVE_LANES }, lane)); } catch { return { ok: false, reason: "timeout", persisted }; }
      const failed = sum("failed");
      return { ok: failed === 0, reason: failed ? "some-failed" : undefined, done: sum("done"), total: sum("total"), failed, persisted };
    };
    /* a new release has new bundle names: a course that was saved for offline is topped up the first time it is opened with signal */
    app.offlineBuild = () => (NH.bundle ? NH.bundle.own : "files");
    async function topUpOffline() {
      const was = store.get().prefs.offline;
      if (!was || was.own === app.offlineBuild() || !app.canSaveOffline() || win.navigator.onLine === false) return;
      const r = await app.saveOffline();
      if (r.ok) app.setPref("offline", { ...was, own: app.offlineBuild() });
    }

    /* ---------- plug-ins ---------- */
    for (const p of o.plugins || []) {
      try { if (typeof p === "string") await loader.load(engineBase + "plugins/" + p + "/index.js"); else plugins.register(p); } catch { /* a plug-in that fails to load leaves its blocks as quiet notices */ }
    }

    applyLook();
    paintCount(); paintPace(); paintReading(); paintOnline();
    let first;
    app.ready = new Promise(res => { first = res; });
    const handle = router.attach(win, r => { route(r, false).then(() => { if (!inited) { inited = true; first(app); } }); });
    app.stop = () => { handle.stop(); unwatch(); win.removeEventListener("online", paintOnline); win.removeEventListener("offline", paintOnline); };
    await app.ready;
    app.track("app_ready", { load_ms: win.performance ? Math.round(win.performance.now()) : null });
    win.setTimeout(() => { topUpOffline().catch(() => {}); }, 8000);   /* after the page has what it needs itself */
    /* ?guide=1 opens the guide, then leaves the address, so a link shared from here does not force it on the next person */
    if (/[?&]guide=1(?![0-9])/.test((win.location && win.location.search) || "")) {
      try { const u = new win.URL(win.location.href); u.searchParams.delete("guide"); win.history.replaceState(win.history.state, "", u); } catch { /* the address stays */ }
      openGuide();
    }
    return app;
  }

  NH.version = VERSION;
  NH.start = start;
  NH.OWNER = OWNER;
  NH.MOVED = MOVED;
  NH.FILES = FILES;
  NH.CORE = CORE;
}(typeof self !== "undefined" ? self : this));
