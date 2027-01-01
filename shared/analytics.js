/* Product analytics (PostHog), reached only through our own /nb/ proxy (functions/nb/[[path]].js).
 *
 *  window.nhTrack(event, props)   window.nhIdentify(uid, traits)   (uid null = signed out)
 *
 *  - Runs only on nerdhub.tech, never under /admin/. Anywhere else both calls do nothing, with no request.
 *  - Every event carries where it happened (subject, exam, route) and how this browser arrived (first_* and entry_*).
 *  - Sign-in tokens, API keys and passwords are removed from everything sent; so are email addresses. Addresses, campaign
 *    tags are kept. Traits of a signed-in account are an allow-list.
 *  - Nothing here may break a study feature: every entry point swallows its own errors.
 *  - ?analytics=off turns it off in this browser (?analytics=on turns it back on).
 *  - Also sends one count per page load to /here (tools/counter/worker.mjs), under the same conditions.
 *  - Disclosed in /privacy.html: change both together. */
(function () {
  "use strict";

  /* ---------- config: the only two lines to edit (REGION also in functions/nb/[[path]].js) ---------- */
  var KEY = "phc_BN4so5twehKdfVxGS7acZmouUnbt99stmdeQZRojtvba";   /* PostHog project token: public and write-only; nothing loads without one */
  var REGION = "eu";            /* "eu" or "us" */

  var REPLAY = 0;               /* Keep replay off even if the project default changes. */
  var SCHEMA = 3;               /* bump when an event or property changes meaning */
  var IDLE = 30 * 60 * 1000;    /* a visit ends after this long with nothing happening */

  var OFF = "nh:analytics:off", UID = "nh:analytics:uid", TOUCH = "nh:analytics:touch";
  var IITM = /^[^@]+@(ds\.|es\.)?study\.iitm\.ac\.in$/;
  /* never to be recorded in a replay: they can show an email address, a key or a student's own writing */
  var PRIVATE = "#sync-chip,#btn-sync,.ph-no-capture";
  var early = (window.nhq || []).slice();   /* calls made before this file arrived (see pwa.js) */
  var script = document.currentScript;
  window.nhq = null;

  function noop() {}
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  var asked = null;
  try {
    asked = (location.search.match(/[?&]analytics=(on|off)\b/) || [])[1] || null;
    if (asked) store(OFF, asked === "off" ? "1" : null);
    if (asked === "off") store(TOUCH, null);
  } catch (e) {}

  /* `asked` as well as the saved choice: where storage is blocked the address still has to be obeyed */
  if (location.hostname !== "nerdhub.tech" || /^\/admin(\/|$)/.test(location.pathname)
      || !/^phc_[A-Za-z0-9]+$/.test(KEY) || asked === "off" || store(OFF)) { window.nhTrack = window.nhIdentify = noop; return; }

  /* scrub:start (tests/study_share_browser_test.js and tests/analytics_test.js run this block on its own) */
  var EMAIL = /[A-Za-z0-9._+-]+(?:@|%40)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/gi;
  var SECRET_PARAM = /([?&#](?:inv|access_token|id_token|refresh_token|auth_token|session_token|token|oobCode|apiKey|api_key|key|code|password|client_secret|secret|jwt|signature|sig)=)[^&#"'\s]+/gi;
  var SECRET_SHAPE = /\bsk-[A-Za-z0-9_-]{20,}|\bgsk_[A-Za-z0-9]{20,}|\bAIza[A-Za-z0-9_-]{30,}|\bya29\.[A-Za-z0-9_-]{20,}|\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}|\bBearer\s+[A-Za-z0-9._~+\/-]{16,}/g;
  var SECRET_KEY = /^(password|access_token|id_token|refresh_token|api_?key|secret|authorization)$/i;   /* not "token": that is the PostHog project's */
  function scrubText(s) {
    return s.replace(SECRET_PARAM, "$1[redacted]").replace(SECRET_SHAPE, "[redacted]").replace(EMAIL, "[email]");
  }
  function scrub(v, depth) {
    if (typeof v === "string") return scrubText(v);
    if (!v || typeof v !== "object" || depth > 8) return v;
    if (Array.isArray(v)) return v.map(function (x) { return scrub(x, depth + 1); });
    if (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null) return v;
    var out = {};
    Object.keys(v).forEach(function (k) { out[k] = SECRET_KEY.test(k) && typeof v[k] === "string" ? "[redacted]" : scrub(v[k], depth + 1); });
    return out;
  }
  /* scrub:end */

  /* ---------- one count per page load, only for a page someone is looking at: after two seconds in view, or a touch or key ---------- */
  var counted = false, dwell = 0;
  function count(e) {
    if (counted || document.visibilityState !== "visible" || navigator.webdriver || store(OFF) || (e && e.isTrusted === false)) return;
    counted = true;
    clearTimeout(dwell);
    try { navigator.sendBeacon("/here", location.pathname); } catch (err) {}
  }
  function linger() { clearTimeout(dwell); if (document.visibilityState === "visible") dwell = setTimeout(count, 2000); }
  window.addEventListener("pointerdown", count, true);
  window.addEventListener("keydown", count, true);
  document.addEventListener("visibilitychange", linger);
  linger();

  /* ---------- where this is ---------- */
  /* catalog:routes */ var ROUTES = [["pdsa/q1/","pdsa","q1","v1"],["pdsa/","pdsa","q2","legacy"],["pdsa/et/","pdsa","et","v1"],["mlt/q1/","mlt","q1","v1"],["mlt/","mlt","q2","legacy"],["mlt/endterm/","mlt","et","v1"],["mad1/q1/","mad1","q1","v1"],["mad1/","mad1","q2","legacy"],["mad1/et/","mad1","et","v1"],["mlf/q1/","mlf","q1","v1"],["mlf/","mlf","q2","legacy"],["mlf/et/","mlf","et","v1"],["java/q1/","java","q1","v1"],["java/","java","q2","legacy"],["java/et/","java","et","v1"],["math2/et/","math2","et","v1"],["stats1/et/","stats1","et","v1"],["math1/et/","math1","et","v1"],["stats2/et/","stats2","et","v1"],["ct/et/","ct","et","v1"],["dbms/et/","dbms","et","v1"],["python/et/","python","et","v1"],["tds/et/","tds","et","v1"],["sc/et/","sc","et","v1"],["ba/q1/","ba","q1","v1"],["ba/q2/","ba","q2","v1"],["ba/et/","ba","et","v1"],["bdm/q1/","bdm","q1","v1"],["bdm/q2/","bdm","q2","v1"],["bdm/et/","bdm","et","v1"],["english1/q1/","english1","q1","v1"],["english1/q2/","english1","q2","v1"],["english1/et/","english1","et","v1"],["english2/q1/","english2","q1","v1"],["english2/q2/","english2","q2","v1"],["english2/et/","english2","et","v1"],["mlp/et/","mlp","et","v1"],["mad2/et/","mad2","et","v1"]]; /* end catalog:routes */
  var path = location.pathname;
  var subject = (path.match(/* catalog:subjects */ /^\/(?:q\/)?(pdsa|mlt|mad1|mlf|java|math2|stats1|math1|stats2|ct|dbms|python|tds|sc|ba|bdm|english1|english2|mlp|mad2)\// /* end catalog:subjects */) || [])[1] || null;
  var notes = /^\/[^/]+\/(?:[^/]+\/)?study\//.test(path);
  var surface = script && script.hasAttribute("data-not-found") ? "404" : notes ? "notes" : subject ? "app"
    : /^\/oppe(\/|$)/.test(path) ? "oppe" : path === "/" || path === "/index.html" || /^\/(guide|key-ledger|iitm-bs)(\/|$)/.test(path) ? "hub" : "home";

  /** the exam a same-site path belongs to: [folder, subject, exam, engine]; the longest folder wins over an older site at the root */
  function examOf(p) {
    var best = null, i, rest;
    for (i = 0; i < ROUTES.length; i++) {
      if (p.indexOf("/" + ROUTES[i][0]) !== 0 || (best && best[0].length >= ROUTES[i][0].length)) continue;
      rest = p.slice(ROUTES[i][0].length + 1);
      if (rest === "" || rest === "index.html" || rest.indexOf("study/") === 0) best = ROUTES[i];
    }
    return best;
  }
  var TOPIC_KINDS = { lesson: "lesson", pyqs: "pyqs", sub: "pyqs", test: "test", revise: "revise", teacher: "teacher" };
  /** {route_kind, topic_id?, section_id?} of a #hash; an older site's "#t-rank" is a topic too */
  function routeOf(hash) {
    var h = String(hash || "").replace(/^#/, ""), s = h.split("/"), old = /^t-([\w-]+)/.exec(h);
    if (old) return { route_kind: "topic", topic_id: old[1] };
    if (s[0] === "topic" && s[1]) {
      var o = { route_kind: TOPIC_KINDS[s[2]] || "topic", topic_id: s[1] };
      if (s[2] === "lesson" && s[3]) o.section_id = s[3];
      return o;
    }
    return { route_kind: s[0].split("?")[0] || "home" };
  }
  function where() {
    var o = { schema_v: SCHEMA, surface: surface }, e = examOf(path), k;
    if (subject) o.subject = subject;
    if (e) { o.exam = e[2]; o.engine = notes ? "static" : e[3]; }
    if (notes) {
      var m = /\/study\/([^/]+)\/(?:([^/]+)\/)?/.exec(path);
      o.route_kind = m ? "notes_topic" : "notes_index";
      if (m) o.topic_id = m[2] || m[1].replace(/-(notes|pyq)$/, "");
    } else {
      var r = routeOf(location.hash);
      for (k in r) o[k] = r[k];
    }
    return o;
  }
  function add(into, from) {
    for (var k in from) if (into[k] === undefined && from[k] !== undefined && from[k] !== null && from[k] !== "") into[k] = from[k];
    return into;
  }

  /* ---------- how this browser arrived ---------- */
  var SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|brave|ecosia|yandex|startpage)\./;
  var TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function arrival() {
    var q = new URLSearchParams(location.search), ref = document.referrer || "", host = "", t = { landing_path: path, landing_url: location.href };
    try { host = ref ? new URL(ref).hostname : ""; } catch (e) {}
    TAGS.forEach(function (k) { var v = q.get(k); if (v) t[k] = v.slice(0, 100); });
    if (host === location.hostname) host = ref = "";   /* a step inside the site is not an arrival */
    t.referrer = ref || "$direct";
    t.referring_domain = host || "$direct";
    t.channel = t.utm_source === "share" || t.utm_medium === "peer" ? "share" : t.utm_source ? "campaign"
      : SEARCH.test(host) ? "search" : host ? "referral" : "direct";
    return t;
  }
  var sign = function (t) { return [t.channel, t.utm_source, t.utm_medium, t.utm_campaign, t.utm_content, t.referring_domain].join("|"); };
  var touch = null, fresh = false;
  try {
    var kept = JSON.parse(store(TOUCH) || "null"), now = Date.now(), here = arrival();
    // Retire old referral attribution without losing a visitor’s other campaign tags.
    for (const visit of [here, kept && kept.first, kept && kept.entry]) {
      if (!visit) continue;
      delete visit.invite_code;
      if (visit.channel === "invite") visit.channel = "direct";
      if (visit.landing_url) visit.landing_url = scrubText(visit.landing_url);
    }
    here.at = new Date(now).toISOString();
    /* a new visit: the first one, after a quiet half hour, or through another outside link than the one this visit began with */
    fresh = !kept || !kept.entry || now - kept.seen > IDLE || (here.channel !== "direct" && sign(here) !== sign(kept.entry));
    touch = fresh ? { first: (kept && kept.first) || here, entry: here, seen: now } : kept;
    touch.seen = now;
    store(TOUCH, JSON.stringify(touch));
  } catch (e) {}
  function prefixed(prefix, t) {
    var o = {}, k;
    for (k in t || {}) if (k !== "landing_url") o[prefix + (k === "at" ? "seen_at" : k)] = t[k];
    return o;
  }
  var attribution = touch ? add(prefixed("first_", touch.first), prefixed("entry_", touch.entry)) : {};
  var seenAt = 0;
  function alive() {
    var now = Date.now(), kept;
    if (!touch || now - seenAt < 15000) return;
    seenAt = now;
    /* only the time is moved on, in what is stored now: another tab may have written a newer arrival, or the data been cleared */
    try { kept = JSON.parse(store(TOUCH) || "null"); if (kept) { kept.seen = now; store(TOUCH, JSON.stringify(kept)); } } catch (e) {}
  }

  /* ---------- sending ---------- */
  var ph = null, waiting = [];
  function beforeSend(e) {
    try {
      if (!e || e.event === "$snapshot") return e;   /* replay data is compressed; it is masked on the page instead */
      var p = e.properties || (e.properties = {});
      add(add(p, where()), attribution);
      e.properties = scrub(p, 0);
      if (e.$set) e.$set = scrub(e.$set, 0);
      if (e.$set_once) e.$set_once = scrub(e.$set_once, 0);
    } catch (err) {}
    return e;
  }
  function run(fn) { try { if (ph) fn(ph); else if (waiting.length < 500) waiting.push(fn); } catch (e) {} }

  function track(event, props, options) {
    try {
      /* where and when are read now: the call may wait for the SDK, and the student moves on meanwhile */
      var o = {}, here = where(), when = new Date(), k;
      for (k in props || {}) if (props[k] !== undefined && props[k] !== null) o[k] = props[k];
      add(o, here);
      if ((event === "pyq_answered" || event === "feature_used") && !o.mode) o.mode = here.route_kind;
      alive();
      run(function (p) { var opt = { timestamp: when }, x; for (x in options || {}) opt[x] = options[x]; p.capture(event, o, opt); });
    } catch (e) {}
  }

  /* only these three leave the browser; an email may be passed in so the first two can be worked out here */
  function traitsOf(t) {
    var out = {}, email = String((t && t.email) || "").toLowerCase(), roll;
    if (email) {
      out.is_iitm = IITM.test(email);
      roll = out.is_iitm && email.match(/^(\d{2}f[123])\d+@/);
      if (roll) out.entry_term = roll[1];
    } else if (t) {
      if (typeof t.is_iitm === "boolean") out.is_iitm = t.is_iitm;
      if (/^\d{2}f[123]$/.test(t.entry_term)) out.entry_term = t.entry_term;
    }
    return out;
  }
  function identify(uid, traits) {
    run(function (p) {
      var prev = store(UID);
      if (!uid) {   /* reset only after a real sign-out: every signed-out page load also lands here */
        if (prev) { p.reset(); store(UID, null); }
        return;
      }
      uid = String(uid);
      if (uid.indexOf("@") >= 0) return;
      if (prev && prev !== uid) p.reset();
      var t = traitsOf(traits);
      p.identify(uid, t, scrub(prefixed("first_", touch && touch.first), 0));
      if (prev !== uid) { store(UID, uid); p.capture("auth_signed_in", t); }
    });
  }

  window.nhTrack = track;
  window.nhIdentify = identify;
  if (fresh) {
    var entry = prefixed("", touch.entry);
    delete entry.seen_at;
    track("landing", add(entry, { landing_url: touch.entry.landing_url, first_visit: touch.first === touch.entry }));
  }
  if (surface === "404") track("page_not_found", { missing_path: path, referrer: document.referrer || "$direct" });
  early.forEach(function (c) { (c[0] === "identify" ? identify : track).apply(null, c[1]); });

  /* ---------- how long a screen held, and how far down it was read ---------- */
  var screenAt = { hash: location.hash, props: where(), since: document.hidden ? 0 : Date.now(), depth: 0 };
  function depth() {
    try {
      var d = document.documentElement, over = d.scrollHeight - window.innerHeight;
      screenAt.depth = Math.max(screenAt.depth, over > 0 ? Math.min(100, Math.round(100 * (window.scrollY + 1) / over)) : 100);
    } catch (e) {}
  }
  function leave(reason) {
    var s = screenAt, secs = s.since ? Math.round((Date.now() - s.since) / 1000) : 0, o = {};
    s.since = 0;
    if (secs < 1) return;
    add(add(o, { duration_sec: secs, max_scroll_pct: s.depth, reason: reason }), s.props);
    /* a page on its way out may never send its queue */
    track("screen_left", o, reason === "navigate" ? null : { send_instantly: true, transport: "sendBeacon" });
  }
  var settle = 0;
  function measure() { clearTimeout(settle); settle = setTimeout(depth, 1500); }   /* a page that was never scrolled still showed this much */
  measure();
  window.addEventListener("scroll", depth, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") leave("hidden");
    else if (!screenAt.since) screenAt.since = Date.now();
  });
  window.addEventListener("pagehide", function () { leave("unload"); });

  /* ---------- features, seen from the outside so the study code stays untouched ---------- */
  var FEATURES = [   /* [name, selector, once per screen] */
    ["theme_toggle", "#b-theme,#btn-theme,#s-theme", false],
    ["video", ".vid-acts button,button.vplay,.nhv-screen button", false],
    ["glossary", ".gl", true],
    ["one_shot", ".bd button", true],
    ["visualizer", ".vz button,.vz input,.stepper button,.stg button,.vs button,.explore button,.explore input", true]
  ];
  var seen = {};
  function feature(name, once) {
    var k = name + " " + location.hash;
    if (once && seen[k]) return;
    seen[k] = 1;
    track("feature_used", { feature: name });
  }
  function used(e) {
    try {
      var t = e.target;
      if (!t || !t.closest || t.closest(".nw-private")) return;
      for (var i = 0; i < FEATURES.length; i++) if (t.closest(FEATURES[i][1])) return feature(FEATURES[i][0], FEATURES[i][2]);
    } catch (err) {}
  }

  /* which way a student went: a course or its notes chosen, or a link out of the site */
  var PLACES = [["plate", ".card__plate"], ["chip", ".card__exam"], ["open", ".card__go"], ["key", ".pad__key"], ["resume", ".db-resume"], ["search", ".hub-search"], ["title", ".card__head h2"]];
  function placeOf(a, u) {
    for (var i = 0; i < PLACES.length; i++) if (a.closest(PLACES[i][1])) return PLACES[i][0];
    if (a.closest(".card__actions")) return u.hash === "#panic" ? "panic" : u.hash === "#proof" ? "proof" : "notes";
    return notes ? "notes_cta" : /^\/guide\//.test(path) ? "guide" : "other";
  }
  function followed(ev) {
    try {
      var a = ev.target && ev.target.closest && ev.target.closest("a[href]");
      if (!a || a.hasAttribute("download") || a.closest(".nw-private")) return;
      var u = new URL(a.href, location.href);
      if (!/^https?:$/.test(u.protocol)) return;
      if (u.origin !== location.origin) { track("outbound_clicked", { to_url: u.href, to_domain: u.hostname }); return; }
      var to = u.pathname !== path && examOf(u.pathname);
      if (!to) return;
      var study = u.pathname.indexOf("/study/") >= 0;
      track("course_selected", { placement: placeOf(a, u), to_subject: to[1], to_exam: to[2], to_surface: study ? "notes" : "app", to_path: u.pathname,
        to_route_kind: study ? (/\/study\/[^/]+\//.test(u.pathname) ? "notes_topic" : "notes_index") : routeOf(u.hash).route_kind });
    } catch (err) {}
  }
  function special() {
    var m = location.hash.match(/^#(panic|glossary)\b/);
    if (m) track("feature_used", { feature: m[1] === "panic" ? "panic_mode" : "glossary" });
  }
  document.addEventListener("click", used, true);   /* capture phase: several buttons stop the click from bubbling */
  document.addEventListener("click", followed, true);
  document.addEventListener("change", function (e) { if (e.target && e.target.type === "range") used(e); }, true);
  if (surface === "app") { track("subject_opened"); special(); }
  window.addEventListener("hashchange", function () {
    if (screenAt.hash === location.hash) return;
    leave("navigate");
    screenAt = { hash: location.hash, props: where(), since: document.hidden ? 0 : Date.now(), depth: 0 };
    measure();
    run(function (p) { p.capture("$pageview"); });   /* "#topic-rank" is its own screen in paths and funnels */
    special();
  });

  /* ---------- load the SDK (the queue format posthog-js's own snippet uses) ---------- */
  var SHORT = { e: "n", "i/v0/e": "m", s: "r", flags: "f" };   /* the proxy's CANON, the other way round */
  function shorten(url) {
    url.pathname = url.pathname.replace(/^\/nb\/(e|i\/v0\/e|s|flags)\/$/, function (all, name) { return "/nb/" + SHORT[name]; });
    return url;
  }
  try {
    var stub = window.posthog = window.posthog || [];
    stub.__SV = 1;
    stub._i = [[KEY, {
      api_host: "/nb",
      rewriteRequestPath: shorten,
      ui_host: "https://" + REGION + ".posthog.com",
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      capture_heatmaps: true,
      capture_dead_clicks: true,
      capture_exceptions: true,
      capture_performance: { web_vitals: true, network_timing: false },
      custom_campaign_params: ["pyq"],
      persistence: "localStorage+cookie",
      disable_surveys: true,
      disable_session_recording: REPLAY === 0,
      enable_recording_console_log: false,   /* a console line can hold anything at all */
      session_recording: {
        sampleRate: REPLAY, blockSelector: ".nw-private", maskAllInputs: true,
        /* every piece of text goes through maskTextFn: a private box becomes stars, an address anywhere else is taken out */
        maskTextSelector: "*",
        maskTextFn: function (text, el) { return el && el.closest && el.closest(PRIVATE) ? text.replace(/\S/g, "*") : scrubText(text); }
      },
      before_send: beforeSend,
      loaded: function (p) {
        ph = p;
        waiting.splice(0).forEach(run);
      }
    }, "posthog"]];
    var s = document.createElement("script");
    s.src = "/nb/a.js"; s.async = true;
    s.onerror = function () { window.nhTrack = window.nhIdentify = noop; waiting = []; };   /* blocked or offline */
    document.head.appendChild(s);
  } catch (e) {}
})();
