/* The / Continue bar, the subject console and card progress: reads the progress each study site already keeps in this browser.
 * It only reads that. What it keeps of its own, in this browser only: the courses pinned to My term, and which courses are showing.
 *
 *   nerdhub:hub:v1        {term: ["pdsa", ...], show: "term" | "all" | a level}
 *
 *   PDSA          pdsa-q2-v1            {ans{id:{ok,t}}, pins{}, prefs.last}   a past question has an all-digit id
 *   MLT           mltq2.v1              {topics{t:{read,q,pyq{id:{status,when}}}}, pins{}, events[], mocks[]}
 *                 mltq.last             {topic, sec, tt, at}
 *   MLF, MAD 1,   nerdhub:<slug>:v<n>   {ans{uid:{ok,t,pyq,unscored}}, pins{}, prefs.last, savedAt}
 *   Java
 *   MLT End term  nerdhub:mlt:v1        {ans{"et:<id>":{ok,t}}, prefs.last:{hash,title,t}}
 *   Other v1 exams nerdhub:<subject>-<exam>:v<n>
 *   all entries      nerdhub:visit:<slug>  {hash, at}   written by pwa.js
 */
(function () {
  "use strict";

  /* from catalog.json (node tools/entries.js write). total = past questions on each site; tests/hub_pwa_test.js checks these against the data files */
  var SUBJECTS = [/* catalog:subjects */
    { slug: "pdsa", name: "PDSA", total: 159 },
    { slug: "pdsa/q1", store: "pdsa-q1", exam: "q1", label: "Quiz 1", name: "PDSA Quiz 1", total: 83 },
    { slug: "pdsa/et", store: "pdsa-et", exam: "et", label: "End term", name: "PDSA End term", total: 654 },
    { slug: "mlt", name: "MLT", total: 161 },
    { slug: "mlt/q1", store: "mlt-q1", exam: "q1", label: "Quiz 1", name: "MLT Quiz 1", total: 138 },
    { slug: "mlt/endterm", store: "mlt", exam: "et", label: "End term", name: "MLT End term", total: 189 },
    { slug: "mad1", name: "MAD 1", total: 160 },
    { slug: "mad1/q1", store: "mad1-q1", exam: "q1", label: "Quiz 1", name: "MAD 1 Quiz 1", total: 80 },
    { slug: "mad1/et", store: "mad1-et", exam: "et", label: "End term", name: "MAD 1 End term", total: 654 },
    { slug: "mlf", name: "MLF", total: 140 },
    { slug: "mlf/q1", store: "mlf-q1", exam: "q1", label: "Quiz 1", name: "MLF Quiz 1", total: 153 },
    { slug: "mlf/et", store: "mlf-et", exam: "et", label: "End term", name: "MLF End term", total: 321 },
    { slug: "java", name: "Java", total: 120 },
    { slug: "java/q1", store: "java-q1", exam: "q1", label: "Quiz 1", name: "Java Quiz 1", total: 75 },
    { slug: "java/et", store: "java-et", exam: "et", label: "End term", name: "Java End term", total: 595 },
    { slug: "math2/et", store: "math2-et", exam: "et", label: "End term", name: "Maths 2 End term", total: 562 },
    { slug: "stats1/et", store: "stats1-et", exam: "et", label: "End term", name: "Stats 1 End term", total: 326 },
    { slug: "math1/et", store: "math1-et", exam: "et", label: "End term", name: "Maths 1 End term", total: 324 },
    { slug: "stats2/et", store: "stats2-et", exam: "et", label: "End term", name: "Stats 2 End term", total: 341 },
    { slug: "ct/et", store: "ct-et", exam: "et", label: "End term", name: "CT End term", total: 384 },
    { slug: "dbms/et", store: "dbms-et", exam: "et", label: "End term", name: "DBMS End term", total: 483 },
    { slug: "python/et", store: "python-et", exam: "et", label: "End term", name: "Python End term", total: 423 },
    { slug: "tds/et", store: "tds-et", exam: "et", label: "End term", name: "TDS End term", total: 672 },
    { slug: "sc/et", store: "sc-et", exam: "et", label: "End term", name: "SC End term", total: 421 },
    { slug: "ba/q1", store: "ba-q1", exam: "q1", label: "Quiz 1", name: "BA Quiz 1", total: 165 },
    { slug: "ba/q2", store: "ba-q2", exam: "q2", label: "Quiz 2", name: "BA Quiz 2", total: 143 },
    { slug: "ba/et", store: "ba-et", exam: "et", label: "End term", name: "BA End term", total: 616 },
    { slug: "bdm/q1", store: "bdm-q1", exam: "q1", label: "Quiz 1", name: "BDM Quiz 1", total: 79 },
    { slug: "bdm/q2", store: "bdm-q2", exam: "q2", label: "Quiz 2", name: "BDM Quiz 2", total: 115 },
    { slug: "bdm/et", store: "bdm-et", exam: "et", label: "End term", name: "BDM End term", total: 516 },
    { slug: "english1/q1", store: "english1-q1", exam: "q1", label: "Quiz 1", name: "English I Quiz 1", total: 396 },
    { slug: "english1/q2", store: "english1-q2", exam: "q2", label: "Quiz 2", name: "English I Quiz 2", total: 343 },
    { slug: "english1/et", store: "english1-et", exam: "et", label: "End term", name: "English I End term", total: 1406 },
    { slug: "english2/q1", store: "english2-q1", exam: "q1", label: "Quiz 1", name: "English II Quiz 1", total: 400 },
    { slug: "english2/q2", store: "english2-q2", exam: "q2", label: "Quiz 2", name: "English II Quiz 2", total: 375 },
    { slug: "english2/et", store: "english2-et", exam: "et", label: "End term", name: "English II End term", total: 1104 },
    { slug: "mlp/et", store: "mlp-et", exam: "et", label: "End term", name: "MLP End term", total: 792 },
    { slug: "mad2/et", store: "mad2-et", exam: "et", label: "End term", name: "MAD 2 End term", total: 619 }
  /* end catalog:subjects */];

  function obj(v) { return v && typeof v === "object" ? v : {}; }
  function num(v) { return typeof v === "number" && isFinite(v) && v > 0 ? v : 0; }
  function read(key) {
    try { var r = localStorage.getItem(key); var o = r ? JSON.parse(r) : null; return o && typeof o === "object" ? o : null; }
    catch { return null; }
  }
  /* the newest data version of an engine site's store */
  function engineStore(slug) {
    for (var v = 9; v >= 1; v--) { var o = read("nerdhub:" + slug + ":v" + v); if (o) return o; }
    return null;
  }
  /* only a plain in-site route may end up in a link */
  function route(h) {
    if (typeof h !== "string" || !h) return "";
    if (h.charAt(0) !== "#") h = "#" + h;
    return /^#[A-Za-z0-9_\-/.:%]{1,200}$/.test(h) && !/^#(home|hub|settings|search.*)?$/.test(h) ? h : "";
  }

  function stats(sub) {
    var s = { slug: sub.slug, name: sub.name, label: sub.label || "Quiz 2", total: sub.total, attempted: 0, solved: 0, at: 0, route: "", title: "" };
    var answerAt = 0, saved = null, savedRoute = "", savedAt = 0;
    function answer(ok, unscored, t) {
      s.attempted++;
      if (!unscored && ok) s.solved++;
      answerAt = Math.max(answerAt, num(t));
    }

    if (sub.slug === "mlt") {
      saved = read("mltq2.v1");
      var last = read("mltq.last");
      if (saved) {
        var topics = obj(saved.topics);
        Object.keys(topics).forEach(function (t) {
          var pyq = obj(obj(topics[t]).pyq);
          Object.keys(pyq).forEach(function (id) {
            var a = obj(pyq[id]);
            /* "revealed" (solution viewed without answering) is not an attempt */
            if (a.status === "correct" || a.status === "wrong") answer(a.status === "correct", false, a.when);
          });
        });
        (Array.isArray(saved.events) ? saved.events : []).forEach(function (e) { savedAt = Math.max(savedAt, num(obj(e).t)); });
        (Array.isArray(saved.mocks) ? saved.mocks : []).forEach(function (m) { savedAt = Math.max(savedAt, num(obj(m).when)); });
      }
      if (last && last.topic) {
        savedRoute = route("#t-" + last.topic);
        savedAt = Math.max(savedAt, num(last.at));
        s.title = typeof last.tt === "string" ? last.tt : "";
        saved = saved || last;
      }
    } else {
      saved = sub.slug === "pdsa" ? read("pdsa-q2-v1") : engineStore(sub.store || sub.slug);
      if (saved) {
        var ans = obj(saved.ans);
        Object.keys(ans).forEach(function (k) {
          var a = ans[k];
          if (!a || typeof a !== "object") return;
          if (!k.startsWith((sub.exam || "q2") + ":") && (sub.exam || /^(q1|q2|et):/.test(k))) return;   /* exams of one subject share a store */
          var isPyq = sub.slug === "pdsa" ? /^\d{9,}$/.test(k) : a.pyq === true || (a.pyq == null && /^(q1|q2|et):/.test(k));
          if (isPyq) answer(!!a.ok, !!a.unscored, a.t); else answerAt = Math.max(answerAt, num(a.t));
        });
        var place = obj(saved.prefs).last;
        savedRoute = route(typeof place === "string" ? place : obj(place).hash);
        savedAt = Math.max(num(saved.savedAt), num(obj(place).t));
      }
    }

    var visit = read("nerdhub:visit:" + sub.slug);
    var visitAt = visit ? num(visit.at) : 0, visitRoute = visit ? route(visit.hash) : "";
    /* Older workers recorded End term topic visits under Quiz 2. Never send one to the legacy router. */
    if (sub.slug === "mlt" && visitRoute.startsWith("#topic/et-")) { visitRoute = ""; visitAt = 0; }
    savedAt = Math.max(savedAt, answerAt);
    s.at = Math.max(visitAt, savedAt);
    /* progress saved a minute or more after the last visit here came from somewhere newer (sync, an older tab) */
    s.route = savedRoute && (!visitRoute || savedAt > visitAt + 60000) ? savedRoute : visitRoute;
    s.attempted = Math.min(s.attempted, s.total);
    s.solved = Math.min(s.solved, s.total);
    return s;
  }

  /* ---------- drawing ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(cls, href, text) { var a = el("a", cls, text); a.href = href; return a; }
  function pct(a, b) { return b ? 100 * a / b : 0; }

  function words(slug) { var t = slug.replace(/[-_]+/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); }
  function routeLabel(s) {
    var h = s.route;
    if (!h) return "Course home";
    var fixed = { "#panic": "24h Panic", "#proof": "PYQ Proof", "#mock": "Timed paper", "#practice": "Practice", "#mistakes": "My mistakes", "#pinned": "Pinned", "#cards": "Recall cards", "#plan": "Study plan", "#glossary": "Glossary" };
    var head = h.split("/")[0];
    if (head === "#pyq") return "Past question " + h.slice(5);
    if (head === "#paper" && h.split("/")[1]) { try { return decodeURIComponent(h.split("/")[1]) + " paper"; } catch { return "a past paper"; } }
    if (head.indexOf("#teach-") === 0) return words(head.slice(7)) + " · slide " + (h.split("/")[1] || "1");
    if (fixed[head]) return fixed[head];
    var m = h.match(/^#(?:topic\/|topic-|t-)([^/]+)(?:\/([^/]+))?/);
    if (m) {
      var part = { lessons: "lessons", lesson: "lesson", pyqs: "past questions", revise: "revision", test: "topic test" }[m[2]] || m[2];
      if (h.split("/")[2]) part += " · " + words(h.split("/")[2]);
      return (s.slug === "mlt" && s.title && h === "#t-" + m[1] ? s.title : words(s.slug === "mlt/endterm" ? m[1].replace(/^et-/, "") : m[1])) + (part ? " · " + part : "");
    }
    return words(head.slice(1));
  }
  function when(t) {
    if (!t) return "";
    var mins = Math.floor((Date.now() - t) / 60000);
    if (mins < 2) return "just now";
    if (mins < 60) return mins + " minutes ago";
    var h = Math.floor(mins / 60);
    if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    var d = Math.floor(h / 24);
    return d + (d === 1 ? " day ago" : " days ago");
  }

  /* hidden on a first visit; then it points at the latest subject with an answered past question or a screen to go back to */
  function drawResume(box, all) {
    var recent = all.filter(function (s) { return s.attempted || s.route; }).sort(function (a, b) { return b.at - a.at; })[0];
    box.textContent = "";
    box.hidden = !recent;
    if (!recent) { delete box.dataset.subject; return; }
    box.dataset.subject = recent.slug;
    var text = el("p", "db-resume__text");
    text.appendChild(el("strong", "", "Continue " + recent.name + ": " + routeLabel(recent)));
    if (recent.at) text.appendChild(el("span", "", " · " + when(recent.at)));
    text.title = text.textContent;
    var a = link("nh-btn nh-btn--primary", "/" + recent.slug + "/" + recent.route, "Resume →");
    a.id = "db-resume-go"; a.setAttribute("aria-label", "Resume " + recent.name);
    box.appendChild(text); box.appendChild(a);
  }

  /* a card says nothing about progress until there is some */
  function drawCard(s) {
    var slot = document.querySelector('[data-progress="' + s.slug + '"]');
    if (!slot) return;
    var done = slot.querySelector(".card__done"), bar = slot.querySelector(".card__meter");
    slot.hidden = !s.attempted;
    if (done) {
      done.hidden = !s.attempted;
      done.textContent = s.attempted ? s.label + " · " + s.solved + "/" + s.total + " solved" : "";
      done.title = s.attempted ? s.attempted + " attempted. Solved means your latest answer was right." : "";
    }
    if (!bar) return;
    bar.hidden = !s.attempted;
    bar.setAttribute("aria-valuemax", s.total); bar.setAttribute("aria-valuenow", s.solved);
    bar.setAttribute("aria-valuetext", s.solved + " solved, " + s.attempted + " attempted of " + s.total);
    var tried = bar.querySelector(".card__tried"), solved = bar.querySelector(".card__solved");
    if (tried) tried.style.width = pct(s.attempted, s.total) + "%";
    if (solved) solved.style.width = pct(s.solved, s.total) + "%";
  }

  /* a console key carries a line for the share of its End term solved */
  function drawKey(s) {
    var key = document.querySelector('.pad__key[data-home="/' + s.slug + '/"]');
    if (!key) return;
    var line = key.querySelector("i");
    if (!s.solved) { if (line) line.remove(); return; }
    if (!line) key.appendChild(line = el("i"));
    line.style.width = pct(s.solved, s.total) + "%";
    key.title = s.solved + " of " + s.total + " solved";
  }

  function render() {
    var resume = document.getElementById("db-resume");
    if (!resume) return;
    var all = SUBJECTS.map(stats);
    drawResume(resume, all);
    all.forEach(drawCard);
    all.forEach(drawKey);
  }

  var home = document.querySelector(".hub-sections .hub-mark");
  var oppe = document.querySelector(".hub-oppe");
  if (home && oppe) {
    var main = document.getElementById("main");
    var subjects = main.firstElementChild;
    var catalog, title = document.title;
    function showSection() {
      var active = location.hash === "#oppe";
      if (active && !catalog) {
        catalog = document.getElementById("oppe-template").content.firstElementChild.cloneNode(true);
        main.append(catalog);
      }
      subjects.hidden = active;
      if (catalog) catalog.hidden = !active;
      document.title = active ? "OPPE · nerdhub" : title;
      home.setAttribute("aria-current", active ? "false" : "page");
      oppe.setAttribute("aria-current", active ? "page" : "false");
    }
    showSection();
    window.addEventListener("hashchange", showSection);
    document.querySelector(".nh-skip").addEventListener("click", function (event) {
      if (!subjects.hidden) return;
      event.preventDefault();
      main.tabIndex = -1;
      main.focus();
    });
  }

  /* ---------- install ---------- */
  var prompt = null;
  var button = document.getElementById("db-install");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); prompt = e;
    if (button) button.hidden = false;
  });
  window.addEventListener("appinstalled", function () { prompt = null; if (button) button.hidden = true; });
  if (button) button.addEventListener("click", function () {
    if (!prompt) return;
    var p = prompt; prompt = null; button.hidden = true; /* a prompt can be used once */
    p.prompt();
  });

  /* ---------- which courses show: my term, all, or one level ---------- */
  var MOST = 4, HUB = "nerdhub:hub:v1";
  var levels = document.querySelector(".hub-levels"), cards = [].slice.call(document.querySelectorAll("#subjects .card[data-subject]"));
  function choices() {
    var v = obj(read(HUB)), here = cards.map(function (c) { return c.dataset.subject; });
    return { term: (Array.isArray(v.term) ? v.term : []).filter(function (s, i, all) { return here.indexOf(s) >= 0 && all.indexOf(s) === i; }).slice(0, MOST), show: typeof v.show === "string" ? v.show : "" };
  }
  function keep(v) { try { localStorage.setItem(HUB, JSON.stringify(v)); } catch { /* the choice lasts until the page is left */ } drawLevels(v); }
  function drawLevels(v, note) {
    var tabs = [].slice.call(levels.children), tab = tabs.filter(function (b) { return b.dataset.show === v.show; })[0], show = tab ? v.show : "";
    if (!show || (show === "term" && !v.term.length)) show = v.term.length ? "term" : "all";
    tabs.forEach(function (b) {
      if (b.dataset.show === "term") b.hidden = !v.term.length;
      b.setAttribute("aria-pressed", String(b.dataset.show === show));
    });
    [].forEach.call(document.querySelectorAll(".pad__key"), function (k) { k.toggleAttribute("data-pinned", v.term.indexOf(k.dataset.subject) >= 0); });
    var shown = 0;
    cards.forEach(function (c) {
      var pinned = v.term.indexOf(c.dataset.subject) >= 0, pin = c.querySelector(".card__pin");
      c.hidden = !(show === "all" || (show === "term" ? pinned : c.dataset.level === show));
      if (!c.hidden) shown++;
      pin.setAttribute("aria-pressed", String(pinned));
      pin.textContent = pinned ? "In my term" : "Add to my term";
    });
    [].forEach.call(document.querySelectorAll("#subjects .card:not([data-subject])"), function (c) { c.hidden = show !== "all"; });
    levels.nextElementSibling.textContent = note || (shown ? "" : "No " + tabs.filter(function (b) { return b.dataset.show === show; })[0].textContent + " courses here yet.");
  }
  if (levels) {
    cards.forEach(function (c) {
      var pin = el("button", "card__pin"), name = c.querySelector("h2").textContent;
      pin.type = "button"; pin.setAttribute("aria-label", name + " in my term");
      c.querySelector(".card__head h2").after(pin);
      pin.addEventListener("click", function () {
        var v = choices(), at = v.term.indexOf(c.dataset.subject);
        if (at < 0 && v.term.length >= MOST) return drawLevels(v, "My term holds " + MOST + " courses. Take one out first.");
        if (at < 0) v.term.push(c.dataset.subject); else v.term.splice(at, 1);
        if (!v.show) v.show = "all";   /* pinning does not make the other courses vanish under the finger */
        keep(v);
      });
    });
    levels.addEventListener("click", function (e) {
      var b = e.target.closest("[data-show]");
      if (b) { var v = choices(); v.show = b.dataset.show; keep(v); }
    });
    var first = choices();
    if (/^#w-/.test(location.hash)) first.show = "all";   /* a link to one course's card */
    drawLevels(first);
  }

  /* ---------- the console: the function keys choose what a subject key opens; the screen says what is under the pointer ---------- */
  var desk = document.getElementById("console");
  if (desk) {
    var screen = { code: desk.querySelector("[data-screen-code]"), fn: desk.querySelector("[data-screen-fn]"), name: desk.querySelector("[data-screen-name]") };
    var rest = { code: screen.code.textContent, name: screen.name.textContent };
    var fnKeys = [].slice.call(desk.querySelectorAll("[data-fn]")), keys = [].slice.call(desk.querySelectorAll(".pad__key"));
    var choose = function (fn) {
      var chosen = fnKeys.filter(function (b) { return b.dataset.fn === fn; })[0];
      if (!chosen) return;
      fnKeys.forEach(function (b) { b.setAttribute("aria-pressed", String(b === chosen)); });
      keys.forEach(function (k) { k.setAttribute("href", k.dataset.home + fn); });
      screen.fn.textContent = "Opens: " + chosen.dataset.say;
      screen.code.textContent = rest.code;
      screen.name.textContent = fn ? "Now press a subject for its " + chosen.dataset.say + "." : rest.name;
    };
    var look = function (e) {
      var k = e.target.closest && e.target.closest(".pad__key");
      if (!k) return;
      screen.code.textContent = k.querySelector("b").textContent + " · " + k.dataset.facts;
      screen.name.textContent = k.dataset.name;
    };
    desk.addEventListener("pointerover", look);
    desk.addEventListener("focusin", look);
    desk.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fn]");
      if (b) choose(b.dataset.fn);
    });
    var go = document.querySelector("[data-fn-go]");
    if (go) go.addEventListener("click", function (e) {
      e.preventDefault();
      choose(go.dataset.fnGo);
      desk.scrollIntoView({ block: "start" });
      keys[0].focus({ preventScroll: true });
    });
  }

  render();
  /* coming back from a study site, or progress changed in another tab */
  window.addEventListener("pageshow", function (e) { if (e.persisted) render(); });
  window.addEventListener("storage", function () { render(); if (levels) drawLevels(choices()); });
})();
