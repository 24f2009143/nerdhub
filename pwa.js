/* On every page: where Resume goes, what loads on first use, sharing, analytics, and the offline worker with its refresh notice. */
(function () {
  "use strict";

  var subject = (location.pathname.match(/* catalog:subjects */ /^\/(pdsa|mlt|mad1|mlf|java|math2|stats1|math1|stats2|ct|dbms|python|tds|sc|ba|bdm|english1|english2|mlp|mad2)\// /* end catalog:subjects */) || [])[1];
  /* These share their subject's sync document, but their hashes belong to a different entry page. */
  /* catalog:own-pages */ ["mlt/endterm"] /* end catalog:own-pages */.forEach(function (dir) { if (location.pathname.startsWith("/" + dir + "/")) subject = dir; });
  // A standalone exam must never overwrite the legacy Resume destination.
  if (document.querySelector("script[data-exam-entry]")) subject = location.pathname.split("/").slice(1, 3).join("/");
  function note() {
    var key = "nerdhub:visit:" + subject, h = location.hash;
    try {
      var id = subject === "mlt" && new URLSearchParams(location.search).get("pyq");
      if (id && /^[-a-zA-Z0-9_]+$/.test(id) && /^#t-[^/]+$/.test(h)) h += "/pyqs/" + id;
      /* home, settings and search are not a place to resume: keep the last screen that was */
      if (!h || /^#(home|hub|settings|search.*)?$/.test(h)) h = (JSON.parse(localStorage.getItem(key) || "{}") || {}).hash || "";
      localStorage.setItem(key, JSON.stringify({ hash: h.slice(0, 200), at: Date.now() }));
    } catch { /* storage blocked: nothing to resume later */ }
  }
  if (subject) { note(); window.addEventListener("hashchange", note); window.addEventListener("nh-place", note); }

  function load(name, done) {
    const file = document.createElement("script");
    file.src = "/shared/" + name + ".js"; file.defer = true;
    if (done) file.onload = done;
    return document.head.appendChild(file);
  }
  if (document.querySelector("[data-studio]")) load("studio"); else if (subject) {
    let loading = false;
    function activate(event) {
      const el = event.target.closest("[data-receipt],[data-studio]");
      if (!el || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (loading) return;
      loading = true;
      const script = load("studio", () => document.removeEventListener("click", activate));
      script.studioTrigger = el;
      script.onerror = () => {
        loading = false;
        if (el.isConnected && el.dataset.receipt) el.textContent = "Offline · try again";
      };
    }
    document.addEventListener("click", activate);
  }

  /* The studio cat (sign-in) and the study nudge load on first use, never with the page. */
  const cat = about => window.nhCat ? window.nhCat.desk(about) : load("cat", () => window.nhCat.desk(about));
  window.addEventListener("nh-cat", e => cat(e.detail));
  document.addEventListener("click", e => { if (/sign in/i.test(e.target.closest("#btn-sync")?.textContent)) cat("signin"); });
  const touches = ["click", "keydown", "pointerdown", "wheel"];   /* the last two: someone who only scrolls is studying too */
  function wake() {
    if (!navigator.onLine) return;
    for (const on of touches) removeEventListener(on, wake, true);
    load("nudge");
  }
  for (const on of touches) addEventListener(on, wake, true);

  load("life");

  load("page-share");

  /* calls made before analytics.js arrives wait in a short queue */
  if (!window.nhTrack) {
    window.nhq = window.nhq || [];   /* a study page may have queued something already */
    const queue = kind => function () { if (window.nhq?.length < 300) window.nhq.push([kind, arguments]); };
    window.nhTrack = queue("track");
    window.nhIdentify = queue("identify");
  }
  load("analytics");

  /* browsers offer a worker on https and on this computer only; a page opened as a file gets none */
  if (!navigator.serviceWorker || location.protocol === "file:") return;

  function toast() {
    if (document.getElementById("nh-update")) return;
    var box = document.createElement("div");
    box.id = "nh-update"; box.setAttribute("role", "status");
    box.style.cssText = "position:fixed;z-index:2147483000;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 10px 8px 16px;border-radius:12px;background:#060608;color:#eceef3;border:1px solid #1d1d21;box-shadow:0 20px 44px -18px rgba(0,0,0,.72);font:14px/1.4 system-ui,-apple-system,sans-serif;white-space:nowrap";
    const look = "min-height:32px;border:0;border-radius:8px;cursor:pointer;font:600 14px system-ui,sans-serif;";
    box.innerHTML = `<span>Update ready</span><button type="button" style="${look}padding:0 14px;background:#f4f6fa;color:#000000">Refresh</button>
      <button type="button" aria-label="Dismiss" style="${look}min-width:32px;background:transparent;color:#959dae">×</button>`;
    const [refresh, close] = box.querySelectorAll("button");
    refresh.onclick = () => location.reload();
    close.onclick = () => box.remove();
    document.body.appendChild(box);
  }
  /* the first worker taking control is not an update; any later change of controller is */
  var controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (controlled) toast();
    controlled = true;
  });

  function start() {
    var fresh = !navigator.serviceWorker.controller;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(function () {
      if (!fresh) return;
      /* files used before the worker took control are handed to it to save */
      return navigator.serviceWorker.ready.then(function (reg) {
        var urls = performance.getEntriesByType("resource").map(function (r) { return r.name; });
        urls.push(location.href.split("#")[0]);
        reg.active.postMessage({ type: "save", urls: urls });
      });
    }).catch(function (e) { console.warn("offline copy unavailable: " + e.message); });
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
