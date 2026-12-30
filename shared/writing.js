/* Synchronous lightweight stub for NerdHub's annotation studio and Focus mode.
 * Zero <canvas>, zero toolbar DOM, zero drawing CSS are created until a student presses D or clicks the pencil.
 * The full vector DrawPen studio lives in shared/writing-studio.js and loads lazily on first activation.
 * Preserves window.NHWriting = { attach, focus, draw, pencil } and D/F precedence over A–H answer keys. */
(function () {
  "use strict";
  const root = document.documentElement;
  const SELF = (document.currentScript && document.currentScript.src) || "";
  const PEN = '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>';
  const FOCUS = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
  const drawn = (paths, words) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + "</svg>" + (words || "");
  let studioHost = document.body;
  let loading = null;
  let focusSince = 0, focusTick = 0, focusClock = null, focusBefore = null;

  function studioUrl() {
    if (window.NHEngine && window.NHEngine.bundle && window.NHEngine.bundle.engine) {
      return new URL("../../shared/writing-studio.js", window.NHEngine.bundle.engine).href;
    }
    const tag = document.querySelector('script[src*="writing.js"]');
    const src = (tag && tag.src) || SELF;
    if (src) {
      if (src.indexOf("/assets/app/") >= 0) return new URL("../../shared/writing-studio.js", src).href;
      return new URL("writing-studio.js", src).href;
    }
    return "shared/writing-studio.js";
  }

  function loadStudio() {
    if (window.NHWritingStudio) return Promise.resolve(window.NHWritingStudio);
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = studioUrl();
      s.async = true;
      s.onload = () => (window.NHWritingStudio ? resolve(window.NHWritingStudio) : reject(new Error("writing-studio missing")));
      s.onerror = () => { loading = null; s.remove(); reject(new Error("could not load writing-studio.js")); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function updateFocusClock() {
    const on = root.classList.contains("nw-focus") && !document.querySelector("[role=timer]");
    if (on && !focusClock) {
      focusClock = document.createElement("output");
      focusClock.id = "nw-focus-clock";
      focusClock.className = "nw-private ph-no-capture";
      focusClock.setAttribute("aria-label", "Time in focus");
      focusClock.style.cssText = "position:fixed;top:calc(8px + env(safe-area-inset-top));right:12px;z-index:2147483000;padding:4px 12px;border-radius:8px;background:var(--nh-card,var(--card));color:var(--nh-ink,var(--ink));box-shadow:var(--nh-shadow,none);font:600 14px/1.5 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums";
      (studioHost || document.body).appendChild(focusClock);
    }
    if (on && !focusSince) { focusSince = Date.now(); focusTick = setInterval(updateFocusClock, 1000); }
    if (!on) { clearInterval(focusTick); focusTick = 0; focusSince = 0; if (focusClock) { focusClock.remove(); focusClock = null; } return; }
    /* Solve keeps its pen button in that corner: sit under its header */
    focusClock.style.top = "calc(" + (focusClock.closest(".nh-solve") ? 72 : 8) + "px + env(safe-area-inset-top))";
    const s = Math.floor((Date.now() - focusSince) / 1000);
    focusClock.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function placeFocus(on) {
    if (!on) { if (focusBefore != null) window.scrollTo(0, focusBefore); focusBefore = null; return; }
    const card = [...document.querySelectorAll("main .nh-q")].find(q => q.getClientRects().length && q.getBoundingClientRect().bottom > 80);
    if (!card || document.querySelector("dialog[open]") || card.getBoundingClientRect().top < innerHeight / 2) return;
    focusBefore = window.scrollY;
    window.scrollTo({ top: focusBefore + card.getBoundingClientRect().top - 140, behavior: "instant" });
  }

  function focus() {
    if (root.dataset.focus === "on" && window.nhApp) window.nhApp.setReading({ focus: false });
    else root.classList.toggle("nw-focus");
    placeFocus(root.classList.contains("nw-focus"));
    updateFocusClock();
  }

  function draw() {
    if (window.NHWritingStudio) { window.NHWritingStudio.toggle(studioHost || document.body); return; }
    loadStudio().then(st => st.toggle(studioHost || document.body)).catch(() => { /* silent offline fallback */ });
  }

  function attach(host) {
    studioHost = host || document.body;
    if (window.NHWritingStudio) window.NHWritingStudio.attach(studioHost);
  }

  const shortcut = closing => e => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.isContentEditable || e.target.closest?.("input:not([type=radio],[type=checkbox]),textarea,select,[role=textbox],[contenteditable]")) return;
    const key = e.key.toLowerCase();
    const studioOpen = !!(window.NHWritingStudio && window.NHWritingStudio.isOpen());
    let name = key === "d" ? "draw" : key === "f" ? "focus" : null;
    if (key === "escape" && studioOpen) name = "draw";
    else if (key === "escape" && root.classList.contains("nw-focus")) name = "focus";
    if (!name) return;
    const open = name === "draw" ? studioOpen : root.classList.contains("nw-focus");
    if (open !== closing || document.querySelector("dialog[open]:not(.nh-solve),.nh-modal,.nh-palette.is-open,[data-drawer-open]")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) { if (name === "draw") draw(); else focus(); }
  };
  window.addEventListener("keydown", shortcut(true), true);
  window.addEventListener("keydown", shortcut(false));

  const tinyStyle = document.createElement("style");
  tinyStyle.textContent = `
    .nh-drawb { display:inline-grid; place-items:center; flex:none; width:44px; min-width:44px; height:44px; min-height:44px; margin:0; padding:0; border:0;
      border-radius:var(--nh-radius-sm,8px); background:none; color:var(--nh-ink-2,var(--ink)); cursor:pointer }
    .nh-drawb:hover { background:var(--nh-hover,var(--wash)); color:var(--nh-ink,var(--ink)) }
    .nh-drawb:focus-visible { outline:2px solid var(--nh-focus,currentColor) }
    .nh-drawb svg { width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round }
    html.nw-focus :is(main,.ns-page) :is(p,li,.nh-stem,.stem) { -webkit-text-stroke:.018em }
    @media print { .nh-drawb, #nw-focus-clock { display:none } }
  `;
  document.head.appendChild(tinyStyle);

  document.addEventListener("click", e => {
    const b = e.target.closest?.(".nh-drawb");
    if (b) { e.preventDefault(); draw(); }
  });

  function dock() {
    if (document.querySelector(".nh-app") || document.querySelector(".nh-pen")) return;
    const slots = [...document.querySelectorAll("#tb-theme, .topbar #b-theme, #top #btn-theme")].concat([...document.querySelectorAll(".mtop .mt-r")]);
    slots.forEach(slot => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "nh-pen"; b.title = "Draw on the page (D)"; b.setAttribute("aria-label", "Draw on the page"); b.innerHTML = drawn(PEN);
      b.addEventListener("click", draw);
      if (slot.matches(".mt-r")) slot.prepend(b); else slot.before(b);
    });
    const menu = [...document.querySelectorAll(".topbar .tmenu .tm-p, #top .hmore .hm-p")].pop();
    if (menu) {
      const a = document.createElement("a");
      a.href = "#"; a.className = "nh-pen-line" + (menu.matches(".hm-p") ? " hm-i" : ""); a.setAttribute("role", "menuitem");
      a.innerHTML = drawn(FOCUS, '<span class="lt"><b>Focus on the question</b><small>Hides everything around it</small></span>');
      a.addEventListener("click", e => { e.preventDefault(); focus(); });
      menu.prepend(a);
    }
    document.body.classList.toggle("nw-docked", slots.length > 0);
  }
  if (document.readyState === "complete") setTimeout(dock, 60);
  else window.addEventListener("load", () => setTimeout(dock, 60));

  function pencil() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "nh-drawb"; b.title = "Draw on the page (D)"; b.setAttribute("aria-label", "Draw on the page"); b.innerHTML = drawn(PEN);
    return b;
  }

  window.NHWriting = { attach, focus, draw, pencil };
})();
