/* Lazy-loaded vector DrawPen annotation studio for NerdHub.
 * Loaded on demand by shared/writing.js on the first D keypress or pencil click.
 * Features: document-space scroll-anchored vector stack (zero bitmap blur on resize), pass-through cursor,
 * pen, highlighter, arrow, box, inline text, object eraser, 5 theme-safe semantic token swatches,
 * undo/redo, clear, collapse/drag handle, and mobile bottom dock. Never touches the course store or sync. */
(function () {
  "use strict";
  if (window.NHWritingStudio) return;

  const SWATCHES = [
    { id: "ink", label: "Ink", token: "--nh-ink" },
    { id: "formula", label: "Amber", token: "--nh-formula" },
    { id: "rule", label: "Cyan", token: "--nh-rule-c" },
    { id: "trap", label: "Orange", token: "--nh-trap" },
    { id: "bad", label: "Coral", token: "--nh-bad" }
  ];
  const ICONS = {
    drag: "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01",
    cursor: "M5 3l14 8-6 2-3 7z",
    pen: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
    highlight: "M9 11l7-7 4 4-7 7-5 1zM4 20h16",
    arrow: "M5 19L19 5M11 5h8v8",
    box: "M5 5h14v14H5z",
    text: "M5 6h14M12 6v13M9 19h6",
    erase: "M10 20H7l-5-5L14 3l7 7-10 10h11M7 10l7 7",
    undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
    redo: "M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
    clear: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    fold: "M6 9l6 6 6-6",
    close: "M6 6l12 12M18 6L6 18"
  };
  const POS_KEY = "nh-draw-pos";

  const svg = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';
  const btn = (act, label, icon, key) => '<button type="button" data-nw="' + act + '" aria-label="' + label + '" title="' + label + (key ? " (" + key + ")" : "") + '">' + svg(icon) + "</button>";
  const colorOf = id => {
    const sw = SWATCHES.find(s => s.id === id) || SWATCHES[1];
    return getComputedStyle(document.documentElement).getPropertyValue(sw.token).trim() || "#f6c343";
  };

  const layer = document.createElement("div");
  layer.id = "nw";
  layer.className = "nw-private ph-no-capture";
  layer.hidden = true;
  layer.innerHTML =
    '<canvas aria-label="Drawing canvas"></canvas>' +
    '<div class="nw-bar" role="toolbar" aria-label="Annotation tools">' +
      '<button type="button" class="nw-drag" data-nw="drag" aria-label="Drag toolbar" title="Drag toolbar">' + svg("drag") + "</button>" +
      '<div class="nw-group nw-tools">' +
        btn("cursor", "Pass-through cursor", "cursor", "V") +
        btn("pen", "Pen", "pen", "P") +
        btn("highlight", "Highlighter", "highlight", "H") +
        btn("arrow", "Arrow", "arrow", "A") +
        btn("box", "Box", "box", "R") +
        btn("text", "Text note", "text", "T") +
        btn("erase", "Object eraser", "erase", "E") +
      "</div>" +
      '<div class="nw-group nw-swatches" role="group" aria-label="Color">' +
        SWATCHES.map(s => '<button type="button" class="nw-sw" data-nw-color="' + s.id + '" aria-label="' + s.label + '" title="' + s.label + '" style="--sw:var(' + s.token + ')"></button>').join("") +
      "</div>" +
      '<div class="nw-group nw-acts">' +
        btn("undo", "Undo", "undo", "⌘Z") +
        btn("redo", "Redo", "redo", "⌘⇧Z") +
        btn("clear", "Clear drawing", "clear") +
        btn("fold", "Collapse toolbar", "fold") +
        btn("close", "Hide drawing tools", "close", "Esc") +
      "</div>" +
    "</div>";

  const style = document.createElement("style");
  style.textContent = `
    #nw { position:fixed; inset:0; z-index:2147483001; pointer-events:none; user-select:none }
    #nw[hidden] { display:none!important }
    #nw canvas { position:absolute; inset:0; width:100%; height:100%; max-width:none; max-height:none; pointer-events:none }
    #nw[data-nw-tool="pen"] canvas, #nw[data-nw-tool="highlight"] canvas, #nw[data-nw-tool="arrow"] canvas,
    #nw[data-nw-tool="box"] canvas, #nw[data-nw-tool="erase"] canvas { pointer-events:auto; touch-action:none; cursor:crosshair }
    #nw[data-nw-tool="text"] canvas { pointer-events:auto; cursor:text }
    #nw[data-nw-tool="erase"] canvas { cursor:cell }
    #nw .nw-bar { position:absolute; left:50%; bottom:calc(18px + env(safe-area-inset-bottom)); transform:translateX(-50%);
      display:flex; align-items:center; gap:6px; padding:6px 8px; border-radius:var(--nh-radius,14px);
      background:var(--nh-card,#0f1014); border:1px solid var(--nh-line,#292b35); box-shadow:var(--nh-lift,0 6px 24px #0006); pointer-events:auto }
    #nw .nw-bar[data-moved="1"] { transform:none }
    #nw .nw-bar[data-folded="1"] :is(.nw-tools,.nw-swatches,.nw-acts button:not([data-nw="fold"],[data-nw="close"])) { display:none }
    #nw .nw-group { display:flex; align-items:center; gap:2px; padding-inline:4px; border-left:1px solid var(--nh-line,#292b35) }
    #nw .nw-bar button { display:grid; place-items:center; border:0; padding:0; margin:0; border-radius:var(--nh-radius-sm,8px);
      width:36px; height:36px; min-width:36px; min-height:36px; background:none; color:var(--nh-ink-2,#c9cbd2); cursor:pointer }
    #nw .nw-bar button:hover { background:var(--nh-hover,#23252d); color:var(--nh-ink,#eceef2) }
    #nw .nw-bar button[aria-pressed="true"] { background:var(--nh-hover,#23252d); color:var(--nh-accent,#6f97ff); box-shadow:inset 0 0 0 1px var(--nh-accent,#6f97ff) }
    #nw .nw-bar button:disabled { opacity:.35; cursor:default }
    #nw .nw-bar button:focus-visible { outline:2px solid var(--nh-focus,currentColor) }
    #nw .nw-drag { width:26px!important; min-width:26px!important; cursor:grab!important }
    #nw .nw-drag:active { cursor:grabbing!important }
    #nw .nw-sw { position:relative; width:28px!important; min-width:28px!important; height:28px!important; min-height:28px!important }
    #nw .nw-sw::before { content:""; width:16px; height:16px; border-radius:999px; background:var(--sw); border:1px solid var(--nh-line-2,#474b59) }
    #nw .nw-sw[aria-pressed="true"]::before { box-shadow:0 0 0 2px var(--nh-card,#0f1014), 0 0 0 3.5px var(--nh-ink,#eceef2) }
    #nw svg { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round }
    #nw .nw-text-input { position:fixed; z-index:2147483002; min-width:140px; padding:4px 8px; border:1px dashed var(--nh-accent,#6f97ff);
      border-radius:6px; background:var(--nh-card,#0f1014); color:var(--nh-ink,#eceef2); font:600 15px/1.3 Inter,system-ui,sans-serif; outline:none; pointer-events:auto }
    body:has(.nh-modal,.nh-palette.is-open,[data-drawer-open]) #nw { display:none }
    @media screen and (max-width:720px) {
      #nw .nw-bar { left:0!important; right:0!important; top:auto!important; bottom:0!important; transform:none!important;
        border-radius:14px 14px 0 0; flex-wrap:wrap; justify-content:center; gap:4px; padding:6px 8px calc(8px + env(safe-area-inset-bottom)) }
      #nw .nw-bar .nw-drag { display:none }
      /* two rows, nothing to swipe: the tools and Close, then the colours and the rest */
      #nw .nw-group { padding-inline:0; border-left:0 }
      #nw .nw-acts { display:contents }
      #nw .nw-bar [data-nw="close"] { order:1 }
      #nw .nw-swatches, #nw .nw-acts button:not([data-nw="close"]) { order:3 }
      #nw .nw-bar:not([data-folded="1"])::after { content:""; order:2; flex-basis:100% }
    }
    @media print { #nw { display:none!important } }
  `;
  document.head.appendChild(style);

  const canvas = layer.firstChild;
  const bar = layer.querySelector(".nw-bar");
  const ctx = canvas.getContext("2d");
  let host = document.body;
  let tool = "pen";
  let swatch = "formula";
  let strokes = [];
  let redoStack = [];
  let active = null;
  let pointerId = null;
  let textInput = null;
  let folded = false;
  let raf = 0;

  const scrollOf = () => (host && host !== document.body && host.tagName === "DIALOG"
    ? { x: host.scrollLeft || 0, y: host.scrollTop || 0 }
    : { x: window.scrollX || 0, y: window.scrollY || 0 });

  function drawStroke(s) {
    const col = colorOf(s.color);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineCap = s.tool === "highlight" ? "butt" : "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = s.tool === "highlight" ? 0.34 : 1;
    ctx.lineWidth = s.width || (s.tool === "highlight" ? 18 : 2.8);
    if (s.tool === "pen" || s.tool === "highlight") {
      if (!s.pts.length) { ctx.restore(); return; }
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1]);
      else for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.stroke();
    } else if (s.tool === "box") {
      ctx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1);
    } else if (s.tool === "arrow") {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, ang = Math.atan2(dy, dx), head = 12;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s.x2, s.y2);
      ctx.lineTo(s.x2 - head * Math.cos(ang - 0.45), s.y2 - head * Math.sin(ang - 0.45));
      ctx.moveTo(s.x2, s.y2);
      ctx.lineTo(s.x2 - head * Math.cos(ang + 0.45), s.y2 - head * Math.sin(ang + 0.45));
      ctx.stroke();
    } else if (s.tool === "text") {
      ctx.font = "600 15px Inter, system-ui, sans-serif";
      ctx.fillText(s.text, s.x1, s.y1);
    }
    ctx.restore();
  }

  function render() {
    raf = 0;
    if (layer.hidden) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const sc = scrollOf();
    ctx.save();
    ctx.translate(-sc.x, -sc.y);
    for (const s of strokes) drawStroke(s);
    if (active) drawStroke(active);
    ctx.restore();
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    if (!l2) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function hitTest(s, x, y) {
    const tol = s.tool === "highlight" ? 16 : 12;
    if (s.tool === "pen" || s.tool === "highlight") {
      if (s.pts.length === 1) return Math.hypot(x - s.pts[0][0], y - s.pts[0][1]) <= tol;
      for (let i = 1; i < s.pts.length; i++) if (distToSegment(x, y, s.pts[i - 1][0], s.pts[i - 1][1], s.pts[i][0], s.pts[i][1]) <= tol) return true;
      return false;
    }
    if (s.tool === "arrow") return distToSegment(x, y, s.x1, s.y1, s.x2, s.y2) <= tol;
    if (s.tool === "box") {
      const minX = Math.min(s.x1, s.x2), maxX = Math.max(s.x1, s.x2), minY = Math.min(s.y1, s.y2), maxY = Math.max(s.y1, s.y2);
      return x >= minX - tol && x <= maxX + tol && y >= minY - tol && y <= maxY + tol &&
        (Math.abs(x - minX) <= tol || Math.abs(x - maxX) <= tol || Math.abs(y - minY) <= tol || Math.abs(y - maxY) <= tol);
    }
    if (s.tool === "text") return x >= s.x1 - 8 && x <= s.x1 + Math.max(60, s.text.length * 9) && y >= s.y1 - 20 && y <= s.y1 + 8;
    return false;
  }
  function eraseAt(x, y) {
    for (let i = strokes.length - 1; i >= 0; i--) {
      if (hitTest(strokes[i], x, y)) {
        const removed = strokes.splice(i, 1)[0];
        redoStack = [removed];
        updateUI();
        schedule();
        return;
      }
    }
  }

  function updateUI() {
    layer.dataset.nwTool = tool;   /* not data-tool: that is the engine's header buttons */
    ["cursor", "pen", "highlight", "arrow", "box", "text", "erase"].forEach(t => {
      const b = layer.querySelector('[data-nw="' + t + '"]');
      if (b) b.setAttribute("aria-pressed", String(tool === t));
    });
    layer.querySelectorAll("[data-nw-color]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.nwColor === swatch)));
    const u = layer.querySelector('[data-nw="undo"]'), r = layer.querySelector('[data-nw="redo"]');
    if (u) u.disabled = !strokes.length;
    if (r) r.disabled = !redoStack.length;
    bar.dataset.folded = folded ? "1" : "0";
  }

  function commitText() {
    if (!textInput) return;
    const inp = textInput; textInput = null;
    const val = inp.value.trim();
    const x1 = +inp.dataset.x, y1 = +inp.dataset.y;
    inp.remove();
    if (val) {
      strokes.push({ tool: "text", color: swatch, x1, y1, text: val });
      redoStack = [];
      updateUI();
      schedule();
    }
  }
  function openText(cx, cy, dx, dy) {
    commitText();
    const inp = document.createElement("input");
    inp.type = "text"; inp.className = "nw-text-input"; inp.placeholder = "Type note…";
    inp.style.left = Math.min(window.innerWidth - 180, Math.max(8, cx)) + "px";
    inp.style.top = Math.min(window.innerHeight - 44, Math.max(8, cy - 14)) + "px";
    inp.dataset.x = String(dx); inp.dataset.y = String(dy + 4);
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); commitText(); }
      else if (e.key === "Escape") { e.preventDefault(); inp.value = ""; commitText(); }
    });
    inp.addEventListener("blur", commitText);
    layer.appendChild(inp);
    textInput = inp;
    setTimeout(() => inp.focus(), 0);
  }

  canvas.addEventListener("pointerdown", e => {
    if (e.button !== 0 || pointerId != null || tool === "cursor") return;
    const sc = scrollOf(), dx = e.clientX + sc.x, dy = e.clientY + sc.y;
    if (tool === "text") { openText(e.clientX, e.clientY, dx, dy); return; }
    if (tool === "erase") { eraseAt(dx, dy); return; }
    pointerId = e.pointerId;
    canvas.setPointerCapture(pointerId);
    if (tool === "pen" || tool === "highlight") active = { tool, color: swatch, pts: [[dx, dy]] };
    else active = { tool, color: swatch, x1: dx, y1: dy, x2: dx, y2: dy };
    schedule();
  });
  canvas.addEventListener("pointermove", e => {
    if (tool === "erase" && e.buttons === 1) { const sc = scrollOf(); eraseAt(e.clientX + sc.x, e.clientY + sc.y); return; }
    if (pointerId !== e.pointerId || !active) return;
    const sc = scrollOf();
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const p of (list.length ? list : [e])) {
      const dx = p.clientX + sc.x, dy = p.clientY + sc.y;
      if (active.pts) active.pts.push([dx, dy]);
      else { active.x2 = dx; active.y2 = dy; }
    }
    schedule();
  });
  const finish = e => {
    if (pointerId !== e.pointerId) return;
    pointerId = null;
    if (active) {
      strokes.push(active);
      redoStack = [];
      active = null;
      updateUI();
      schedule();
    }
  };
  canvas.addEventListener("pointerup", finish);
  canvas.addEventListener("pointercancel", finish);

  /* Drag handle with viewport clamp + localStorage persistence */
  let drag = null;
  const dragBtn = bar.querySelector('[data-nw="drag"]');
  function restorePos() {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY) || "null");
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
      bar.dataset.moved = "1";
      bar.style.left = Math.max(8, Math.min(window.innerWidth - 120, p.x)) + "px";
      bar.style.top = Math.max(8, Math.min(window.innerHeight - 60, p.y)) + "px";
      bar.style.bottom = "auto";
    } catch { /* ignore */ }
  }
  dragBtn.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const r = bar.getBoundingClientRect();
    drag = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top };
    dragBtn.setPointerCapture(e.pointerId);
  });
  dragBtn.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = Math.max(8, Math.min(window.innerWidth - bar.offsetWidth - 8, e.clientX - drag.ox));
    const y = Math.max(8, Math.min(window.innerHeight - bar.offsetHeight - 8, e.clientY - drag.oy));
    bar.dataset.moved = "1";
    bar.style.left = x + "px";
    bar.style.top = y + "px";
    bar.style.bottom = "auto";
  });
  dragBtn.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    const r = bar.getBoundingClientRect();
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch { /* ignore */ }
  });

  bar.addEventListener("click", e => {
    const sw = e.target.closest("[data-nw-color]");
    if (sw) { swatch = sw.dataset.nwColor; if (tool === "cursor" || tool === "erase") tool = "pen"; updateUI(); return; }
    const b = e.target.closest("[data-nw]");
    if (!b) return;
    const act = b.dataset.nw;
    if (["cursor", "pen", "highlight", "arrow", "box", "text", "erase"].includes(act)) { commitText(); tool = act; }
    else if (act === "undo" && strokes.length) redoStack.push(strokes.pop());
    else if (act === "redo" && redoStack.length) strokes.push(redoStack.pop());
    else if (act === "clear") { commitText(); strokes = []; redoStack = []; }
    else if (act === "fold") folded = !folded;
    else if (act === "close") { commitText(); layer.hidden = true; return; }
    updateUI();
    schedule();
  });

  window.addEventListener("keydown", e => {
    if (layer.hidden || e.target.closest?.("input,textarea,select,[contenteditable]")) return;
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === "z") {
      e.preventDefault();
      if (e.shiftKey && redoStack.length) strokes.push(redoStack.pop());
      else if (!e.shiftKey && strokes.length) redoStack.push(strokes.pop());
      updateUI(); schedule(); return;
    }
    const map = { v: "cursor", p: "pen", h: "highlight", a: "arrow", r: "box", t: "text", e: "erase" };
    if (!e.metaKey && !e.ctrlKey && !e.altKey && map[k]) {
      e.preventDefault(); e.stopPropagation();
      tool = map[k]; updateUI();
    }
  });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  function attach(nextHost) {
    host = nextHost || document.body;
    host.appendChild(layer);
    if (host.tagName === "DIALOG") host.addEventListener("scroll", schedule, { passive: true });
    restorePos();
    updateUI();
    schedule();
  }
  function toggle(nextHost) {
    if (!layer.isConnected || (nextHost && layer.parentNode !== nextHost)) attach(nextHost);
    layer.hidden = !layer.hidden;
    if (!layer.hidden) { tool = "pen"; updateUI(); schedule(); }
    else commitText();
  }

  window.NHWritingStudio = {
    attach,
    toggle,
    isOpen: () => !layer.hidden,
    getStrokes: () => strokes.slice()
  };
})();
