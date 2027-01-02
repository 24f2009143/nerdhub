/* Day is the default for everyone. This runs in <head>, before the first paint, and never reads the system colour scheme.
 *  - A theme chosen in any reader on this site wins, and Dark Reader is locked out.
 *  - With no choice the page stays in day mode. If Dark Reader shows up, NerdHub's own dark takes over and Dark Reader is locked
 *    out. Nothing is saved, so switching the extension off brings day back. */
(function () {
  "use strict";
  var KEY = "nh:theme", root = document.documentElement, watch = null;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function valid(v) { return v === "dark" || v === "light" || v === "system" ? v : null; }
  /* the last choice made anywhere: ours, then the keys the readers kept before this one existed */
  function saved() {
    var v = valid(get(KEY)) || valid(get("pdsa.theme")) || valid(get("mltq.theme")), i, k, raw, p;
    if (v) return v;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (!/^nerdhub:[a-z0-9\/-]+:v\d+$/.test(k)) continue;
        raw = get(k);
        if (!raw || !/"(theme|dark)":/.test(raw)) continue;
        p = JSON.parse(raw).prefs || {};
        v = valid(p.theme) || (typeof p.dark === "boolean" ? (p.dark ? "dark" : "light") : null);
        if (v) return v;
      }
    } catch (e) { /* storage blocked or an old shape: no choice */ }
    return null;
  }
  function meta(name, content) {
    var m = document.querySelector('meta[name="' + name + '"]');
    if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
    if (content !== undefined) m.content = content;
    return m;
  }
  function lock() { meta("darkreader-lock"); }
  /* <meta name="color-scheme"> follows whatever the page's own scripts put on <html> */
  function sync() {
    var t = root.getAttribute("data-theme");
    meta("color-scheme", t === "system" ? "light dark" : t === "dark" ? "dark" : "light");
  }
  var api = window.nhTheme = {
    /* what a page with no choice of its own should show; null means day */
    fallback: null,
    choose: function (mode) {
      if (!valid(mode)) return;
      try { localStorage.setItem(KEY, mode); } catch (e) { /* private browsing */ }
      api.fallback = mode === "system" ? null : mode;
      lock();
      if (watch) watch.disconnect();
    }
  };
  /* Only the dynamic engine honours the lock: its filter modes would turn our dark back to light. "dimmed" is its light mode. */
  function darkReader() {
    var mode = root.getAttribute("data-darkreader-mode"), scheme = root.getAttribute("data-darkreader-scheme");
    if ((mode && mode !== "dynamic") || scheme === "dimmed") return false;
    return !!scheme || !!document.querySelector('meta[name="darkreader"],style.darkreader');
  }
  function handOff() {
    if (!darkReader()) return false;
    api.fallback = "dark";
    root.setAttribute("data-theme", "dark");
    lock();
    window.dispatchEvent(new Event("nh:theme"));
    return true;
  }
  var choice = saved();
  if (choice) {
    api.fallback = choice === "system" ? null : choice;
    if (api.fallback) root.setAttribute("data-theme", api.fallback);
    lock();
  } else if (!handOff()) {
    watch = new MutationObserver(function () { if (handOff()) watch.disconnect(); });
    watch.observe(root, { attributes: true, attributeFilter: ["data-darkreader-scheme", "data-darkreader-mode"], childList: true });
    watch.observe(document.head, { childList: true });
  }
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  /* This is the one script every page has, so the studio cat starts here: once the page has loaded and settled, never as part of its first load.
   * shared/nudge.js says where it keeps quiet. The legal pages and the Backer Club's own page have no cat at all. */
  function perch() {
    if (!navigator.onLine) { window.addEventListener("online", perch, { once: true }); return; }
    var file = document.createElement("script");
    file.src = "/shared/nudge.js";
    document.head.appendChild(file);
  }
  if (/^https?:$/.test(location.protocol) && window.top === window && !/^\/(?:backer|privacy|terms|refunds|contact)(?:[\/.]|$)/.test(location.pathname))
    window.addEventListener("load", function () { setTimeout(perch, 1200); });
  /* the older readers' own toggles: remember what they switched to (the engine calls choose itself) */
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("#b-theme,#btn-theme")) setTimeout(function () { api.choose(root.getAttribute("data-theme")); }, 0);
  }, true);
})();
