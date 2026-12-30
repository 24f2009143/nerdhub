/* Public screen links carry only the destination and a generic share tag. */
(function () {
  "use strict";
  if (window.NHShare) return;
  var toastTimer;
  function track(e, p) { if (window.nhTrack) window.nhTrack(e, p); }
  function shareUrl(rel) {
    var from = rel ? new URL(rel, location.origin + location.pathname) : new URL(location.href);
    var u = new URL(from.origin + from.pathname), q = from.searchParams.get("pyq");
    if (q && /^[\w.-]+$/.test(q)) u.searchParams.set("pyq", q);
    u.hash = from.hash;
    u.searchParams.set("utm_source", "share");   /* marks the link as shared; no account data */
    return u.toString();
  }

  function share(rel, text) {   /* text: words of the caller's own, for one question */
    var u = shareUrl(rel), kind = rel ? "question" : "page";
    var what = { method: navigator.share ? (rel ? "native_question" : "native") : "copy_" + kind, kind: kind, url: u };
    function said(outcome) { track("share_result", Object.assign({ outcome: outcome }, what)); }
    track("share_clicked", what);
    if (navigator.share) {
      var data = { title: "NerdHub", url: u };
      if (text) data.text = text;
      navigator.share(data).then(function () { said("handoff"); }, function (e) { said(e && e.name === "AbortError" ? "cancel" : "failed"); });
    } else copy(text ? text + "\n" + u : u, function (ok) { said(ok ? "copied" : "failed"); toast(ok ? (text ? "Copied. Paste it in your group." : "Link copied") : rel ? "Copy did not work here" : "Press and hold the address bar to copy"); });
  }
  /* each past-question card has its own Share (NHPyq.shareHTML); capture phase, so a card header never also opens or closes */
  function questionShare(e) {
    /* only that button: the study planner and Mistakes have their own data-share buttons, which answer for themselves */
    var b = e.target.closest && e.target.closest("button.nh-qshare[data-share]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    share(b.getAttribute("data-share"));
  }

  function inApp() {
    var ua = navigator.userAgent || "";
    if (/FBAN|FBAV|FB_IAB|Instagram|Telegram|LinkedInApp|WhatsApp|Line\/|Snapchat|MicroMessenger|; wv\)/i.test(ua)) return true;
    if (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua) && !navigator.standalone) return true;   /* a WKWebView has no "Safari/" token */
    return false;
  }
  function toast(t) {
    var el = document.getElementById("share-toast");
    if (!el) { el = document.createElement("div"); el.id = "share-toast"; el.className = "share-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }
  function copy(text, done) {
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select(); var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }

  window.NHShare = { share, shareUrl, inApp };
  document.addEventListener("click", questionShare, true);
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/shared/page-share.css";
  document.head.appendChild(css);
  const host = document.querySelector(".hub-header .nh-wrap");
  const wrap = document.createElement("span");
  wrap.className = "share-wrap " + (host ? "share-in-header" : "share-foot");
  if (!host) wrap.dataset.nhDock = "";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "page-share";
  button.textContent = "Share";
  button.setAttribute("aria-label", "Share this page");
  button.addEventListener("click", () => share());
  wrap.append(button);
  (host || document.body).append(wrap);
})();
