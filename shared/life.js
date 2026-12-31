/* The part of NerdHub that is alive: every joke, stamp line and Easter egg, and the "who else is here" connection.
 * Three rules. Nothing appears on a question being solved, a timed paper or 24h Panic. Nothing about a student is sent anywhere.
 * On exam day there are no jokes.
 * The copy and the pure functions come first; tools/tests/life.test.js runs them without a browser. */
(function () {
  "use strict";
  if (window.nhLife) return;

  // Generated from portfolio tools/studio.json
  const config = {
    "liveBarEndpoint": ""
  };
  // End studio config

  const EXAM_DAY = "2027-01-10", FLOOR = 5, IST = 19800000, DAY = 86400000;
  function ist(now) {
    const d = new Date(now + IST);
    return { day: d.toISOString().slice(0, 10), hour: d.getUTCHours(), time: d.toISOString().slice(11, 16) };
  }
  const calm = now => ist(now).day === EXAM_DAY;
  /* 12:00 to 4:30 AM in India */
  const late = now => { const t = ist(now).time; return t < "04:30"; };
  const daysLeft = now => Math.round((Date.parse(EXAM_DAY) - Date.parse(ist(now).day)) / DAY);
  const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
  const hash = text => Array.from(String(text)).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

  const margins = [
    "This margin is too narrow to contain your backlog.",
    "The proof is left as an exercise. So was the sleep.",
    "“I’ll start from Week 1.” Recorded on eleven separate occasions.",
    "At 2× speed the professor sounds exactly as concerned.",
    "Null hypothesis: you will remember this without writing it down. Rejected.",
    "MSQ: the options you did not pick are also looking at you.",
    "Gradient descent: small steps, mostly downhill, arrives eventually. You too.",
    "P(revising | tab is open) is lower than it looks.",
    "Every course is a graph. Yours has a cycle at Week 3.",
    "The base case is “go to bed”. It is rarely reached.",
    "95% confidence interval for your mood: [panic, denial].",
    "Drink water. It is not on the syllabus, which is why you forgot.",
    "Dynamic programming: never solve the same crisis twice. Write it down.",
    "Your notes are beautiful. When did you last answer a question?"
  ];
  const nights = [
    "The syllabus has not become shorter since midnight.",
    "Reading the same line four times counts once.",
    "Go to bed. The questions are not going anywhere. Literally, they are cached.",
    "Your 9 AM self has filed a complaint.",
    "One more topic is how sunrise happens."
  ];
  const roasts = [
    q => "No matches for “" + q + "”. Either it is off syllabus or you just invented it.",
    q => "Nothing called “" + q + "”. We checked every subject. Twice would be showing off.",
    q => "“" + q + "”: zero results. Bold topic. Try fewer words.",
    q => "No matches for “" + q + "”. If it is on the paper, we will both be surprised."
  ];
  const confessions = [
    "I chose the fonts before I chose a study plan.",
    "The “five minute fix” has its own birthday now.",
    "I test on an 8GB Mac so your old phone does not suffer alone.",
    "I have re-drawn the logo more often than I have revised Week 4.",
    "Half of this site exists because I was avoiding one chapter.",
    "I am nervous about the exam too. Go study. I will keep the lamps on."
  ];

  function presence(n, now) {
    if (!(n >= FLOOR)) return "";
    if (calm(now)) return n + " here with you today";
    return n + (late(now) ? " awake instead of sleeping" : " studying right now");
  }
  const nightLine = now => ist(now).time + ". " + pick(nights, hash(ist(now).day) + ist(now).hour);
  function comeback(days) {
    if (!(days >= 4)) return "";
    return days < 14 ? "Back after " + days + " days. The graph kept your place. It did not keep studying for you."
      : days + " days. We were going to file a missing person report, then remembered the exam date.";
  }
  const eggFor = query => ({ cat: "cat", ram: "ram", mac: "ram", cooked: "cooked", "give up": "cooked", sleep: "sleep" })[String(query).trim().toLowerCase()] || "";
  function noMatch(query, now = Date.now()) {   /* search.js passes only what was typed */
    const q = String(query).trim().slice(0, 40);
    if (!q || calm(now)) return "No matches. Try fewer words.";
    return eggFor(q) ? "No matches." : pick(roasts, hash(q))(q);
  }
  /* The receipt's stamp and its two lines, from counts alone. null keeps the plain receipt. */
  function verdict({ count, right, recovered, now }) {
    if (calm(now)) return { stamp: "GO WELL", lines: ["You showed up today.", "That was the hard part."] };
    const { hour, time } = ist(now), known = Number.isSafeInteger(right) && right >= 0 && right <= count;
    if (hour >= 1 && hour < 5) return { stamp: "NOCTURNAL", lines: count <= 3
      ? [count + (count === 1 ? " question" : " questions") + " at " + time + ".", "A bold use of the night."]
      : ["Filed at " + time + " IST.", "The sensible people are asleep."] };
    if (count <= 3) return { stamp: "WARM-UP", lines: ["Technically, a session.", "The record will say so. Technically."] };
    if (known && count >= 8 && right / count >= 0.95) return { stamp: "SUSPICIOUS", lines: [right + " of " + count + ". Hmm.", "The invigilator would like a word."] };
    if (recovered >= 2) return { stamp: "REVIVED", lines: [recovered + " wrong, then right.", "That is the whole syllabus."] };
    if (known && count >= 5 && right / count < 0.4) return { stamp: "FIELD DATA", lines: ["Mostly wrong. Useful.", "Now you know where the marks are."] };
    if (count >= 25) return { stamp: "LONG HAUL", lines: [count + " in one sitting.", "Your chair would like a word."] };
    return null;
  }
  function witness(others, now) {
    if (!(others >= FLOOR - 1)) return "";
    return "Witnessed by " + others + " others, " + (calm(now) ? "rooting for you." : late(now) ? "also awake." : "also not done.");
  }

  const life = window.nhLife = { EXAM_DAY, FLOOR, ist, calm, late, daysLeft, presence, nightLine, comeback, eggFor, noMatch, verdict, witness,
    confession: i => (calm(Date.now()) ? "" : (i % confessions.length + 1) + " / " + confessions.length + " · " + confessions[i % confessions.length]),
    count: null, others: () => Promise.resolve(0) };

  if (typeof document === "undefined" || !document.body) return;

  /* ---------- the page ---------- */
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/shared/life.css";
  document.head.appendChild(css);
  const hub = document.querySelector(".hub-find"), notes = /\/study\//.test(location.pathname);
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private browsing */ } };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  /* a course app is quiet everywhere but its front screen; the hub and the notes pages are never mid-question */
  const route = () => (hub || notes ? "" : location.hash.split("/")[0]);
  const busy = () => !["", "#", "#home", "#hub"].includes(route());
  if (calm(Date.now())) document.documentElement.classList.add("life-calm");

  /* how long this browser was away, noted on whichever page it came back to */
  const seen = Number(read("nh:life:seen")), gap = seen ? Math.floor((Date.now() - seen) / DAY) : 0;
  if (gap >= 4) try { sessionStorage.setItem("nh:life:gap", gap); } catch { /* no storage */ }
  write("nh:life:seen", Date.now());

  /* ---------- margin notes ---------- */
  let turn = Number(read("nh:life:margin")) || 0;
  write("nh:life:margin", turn + 1);
  const margin = el("button", "life-margin");
  margin.type = "button";
  const note = () => { margin.textContent = calm(Date.now()) ? "Go well." : pick(margins, turn); };
  margin.onclick = () => { turn++; note(); };
  note();
  /* an empty notebook gets its own line */
  const empties = { "#mistakes": "No mistakes on record. Either flawless or untested. Science will decide.", "#pinned": "Nothing pinned. Brave, trusting your memory like that." };
  function placeMargin() {
    if (hub) return;
    const own = !calm(Date.now()) && empties[route()];
    if (own && document.querySelector("#nh-main .nh-empty")) margin.textContent = own;
    else if (!busy()) note();
    else { margin.remove(); return; }
    const foot = document.querySelector(notes ? "footer" : ".share-foot");
    if (foot) foot.before(margin); else document.body.append(margin);
  }
  placeMargin();
  window.addEventListener("hashchange", () => { margin.remove(); setTimeout(placeMargin, 700); });

  /* ---------- the connection ---------- */
  function liveUrl(path) {
    try {
      const u = new URL(path, config.liveBarEndpoint.replace(/^wss:/, "https:"));
      return u.protocol === "https:" && !u.username ? u : null;
    } catch { return null; }
  }
  const here = liveUrl("presence"), tally = liveUrl("live");
  async function ask() {
    const res = await fetch(tally, { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", signal: AbortSignal.timeout(6000) });
    const n = res.ok ? (await res.json()).live : null;
    if (!Number.isSafeInteger(n) || n < 0) throw new Error("No count");
    return (life.count = n);
  }
  /* everyone counted includes this tab */
  life.others = () => (tally ? ask().then(n => Math.max(0, n - 1), () => 0) : Promise.resolve(0));
  /* One hibernating socket while the tab is on screen, none when it is not. The short wait keeps a flick between tabs from
   * opening a connection. */
  let socket, later, failures = 0;
  function leave() {
    clearTimeout(later);
    const open = socket;
    socket = null;
    open?.close(1000);
  }
  function join() {
    clearTimeout(later);
    if (!here || socket || document.hidden || !window.WebSocket) return;
    later = setTimeout(() => {
      if (document.hidden) return;
      let mine;
      try { mine = socket = new WebSocket(here.href.replace(/^https:/, "wss:")); } catch { return; }
      const opened = Date.now();
      mine.onclose = () => {
        if (socket !== mine) return;
        socket = null;
        failures = Date.now() - opened > 60000 ? 0 : failures + 1;
        later = setTimeout(join, Math.min(600000, 30000 * 2 ** failures));
      };
    }, 1500);
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? leave() : join()));
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", join);
  join();

  /* ---------- offline ---------- */
  let toast, toastTimer;
  function say(text) {
    if (busy()) return;
    toast?.remove();
    toast = el("p", "life-toast", text);
    toast.setAttribute("role", "status");
    document.body.append(toast);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.remove(), 5000);
  }
  window.addEventListener("offline", () => say(calm(Date.now()) ? "Offline. Pages you have opened still work." : "Offline. Everything you have opened still works, which is more than the Wi-Fi can say."));
  window.addEventListener("online", () => say(calm(Date.now()) ? "Back online." : "Back online. The Wi-Fi offers no explanation."));

  console.log("%cnerdhub%c  KB—001 · an independent study studio\n" + (calm(Date.now()) ? "Go well today." : "You opened the console during revision. I respect it, and I am telling nobody. Search the home page for “cat”.") +
    "\nKey errata and bugs: support@nerdhub.tech · Studio: founder@nerdhub.tech",
    "font:700 22px Georgia,serif", "font:italic 13px Georgia,serif");

  if (!hub) return;

  /* ---------- the home page ---------- */
  const cover = document.querySelector(".cover");
  const line = el("p", "life-line");
  const came = (() => { try { return Number(sessionStorage.getItem("nh:life:gap")); } catch { return 0; } })();
  line.textContent = calm(Date.now()) ? "Exam day. Read each question twice, leave what stalls you and come back. You know more than it feels like."
    : comeback(came) || (late(Date.now()) ? nightLine(Date.now()) : "");
  line.hidden = !line.textContent;
  cover.append(line);

  /* who is here: a count, the little changes to it, and on a tap the library with one lamp each */
  const count = el("button", "life-here"), words = el("span"), whisper = el("small"), library = el("figure", "life-library");
  count.type = "button";
  count.hidden = library.hidden = true;
  count.setAttribute("aria-expanded", "false");
  count.setAttribute("aria-controls", "life-library");
  library.id = "life-library";
  whisper.setAttribute("aria-live", "polite");
  count.append(el("i"), words, whisper);
  cover.append(count, library);
  const SEATS = 96, COLS = 8;
  /* a fixed shuffle, so a lamp that is on stays where it is when someone else arrives */
  const seats = Array.from({ length: SEATS }, (_, i) => i).sort((a, b) => hash("seat" + a) % 997 - hash("seat" + b) % 997);
  function drawLibrary(n) {
    const rows = Math.min(12, Math.max(3, Math.ceil(n * 1.3 / COLS))), size = rows * COLS, lit = seats.filter(s => s < size).slice(0, n);
    if (library.dataset.rows !== String(rows)) {
      library.dataset.rows = rows;
      const high = 46 + rows * 26;
      library.innerHTML = '<svg viewBox="0 0 280 ' + (high + 8) + '" role="img"><g class="ink"><path d="M10 34 140 4 270 34Z M16 34V' + high + ' M264 34V' + high + ' M4 ' + high + 'H276 M10 ' + (high + 5) + 'H270"/><circle cx="140" cy="23" r="8"/><path class="hands"/></g>' +
        Array.from({ length: size }, (_, i) => '<path class="pane" d="M' + (30 + i % COLS * 29) + " " + (64 + Math.floor(i / COLS) * 26) + 'v-12a9 9 0 0 1 18 0v12z"/>').join("") +
        '<circle class="mine" r="14"/></svg><figcaption></figcaption>';
    }
    library.querySelectorAll(".pane").forEach((p, i) => p.classList.toggle("lit", lit.includes(i)));
    const mine = library.querySelector(".mine"), seat = lit[0];
    mine.setAttribute("cx", 39 + seat % COLS * 29);
    mine.setAttribute("cy", 55 + Math.floor(seat / COLS) * 26);
    const time = ist(Date.now()).time, [h, m] = time.split(":").map(Number), tip = (turn, long) => (140 + Math.sin(turn * 2 * Math.PI) * long).toFixed(1) + " " + (23 - Math.cos(turn * 2 * Math.PI) * long).toFixed(1);
    library.querySelector(".hands").setAttribute("d", "M" + tip((h % 12 + m / 60) / 12, 4.5) + "L140 23L" + tip(m / 60, 6.5));
    const caption = "Fig. 03 — The library at " + time + ". " + n + " lamps on" + (n > SEATS ? ", " + SEATS + " windows to show them" : "") + ". Yours is circled.";
    library.querySelector("figcaption").textContent = caption;
    library.querySelector("svg").setAttribute("aria-label", caption);
  }
  let last = null, hush, poll;
  function show(n) {
    const text = presence(n, Date.now()), change = last === null ? 0 : n - last;
    last = n;
    count.hidden = !text;
    if (!text) { library.hidden = true; count.setAttribute("aria-expanded", "false"); return; }
    words.textContent = text;
    if (change && !calm(Date.now())) {
      whisper.textContent = change > 0 ? "+" + change + " just sat down" : -change + (late(Date.now()) ? " went to bed. Be like them." : " stepped away");
      clearTimeout(hush);
      hush = setTimeout(() => { whisper.textContent = ""; }, 6000);
    }
    if (!library.hidden) drawLibrary(n);
  }
  count.onclick = () => {
    library.hidden = !library.hidden;
    count.setAttribute("aria-expanded", String(!library.hidden));
    if (!library.hidden) drawLibrary(last);
  };
  function watch(delay) {
    clearTimeout(poll);
    if (!tally || document.hidden) return;
    poll = setTimeout(() => ask().then(show, () => { count.hidden = library.hidden = true; last = null; }).finally(() => watch(30000)), delay);
  }
  document.addEventListener("visibilitychange", () => watch(3000));
  watch(2500);

  /* ---------- the desk: a candle that burns down to the exam, and a margin note ---------- */
  const desk = el("div", "life-desk"), left = daysLeft(Date.now());
  if (left >= 0) {
    const candle = el("button", "life-candle"), tall = 12 + Math.min(left, 30) * 2, top = 82 - tall;
    candle.type = "button";
    const says = left === 0 ? ["Today. Go well.", "Go well."] : left === 1 ? ["Tomorrow. Sleep counts as revision.", "Blow it out. Go to bed."]
      : [left + " days to End Term. The candle is a metaphor, unfortunately.", left + " nights, of which you will sleep through " + Math.ceil(left / 2) + ". Allegedly."];
    let said = 0;
    candle.innerHTML = '<svg viewBox="0 0 60 96" aria-hidden="true"><path class="flame" d="M30 ' + (top - 22) + 'c7 9 7 15 0 18-7-3-7-9 0-18z"/><path class="ink" d="M30 ' + top + 'v-5 M22 ' + top + 'h16v' + tall + 'H22Z M22 ' + (top + 6) + 'q4 9 6 0 M12 82h36l-5 7H17Z M8 89h44"/></svg><span></span>';
    candle.querySelector("span").textContent = says[0];
    candle.onclick = () => { candle.querySelector("span").textContent = says[++said % says.length]; };
    desk.append(candle);
  }
  desk.append(margin);
  document.querySelector(".hub-links")?.before(desk);

  /* ---------- search eggs ---------- */
  const search = document.querySelector(".hub-search"), field = search?.querySelector("input"), results = search?.querySelector("ul");
  if (!field) return;
  const egg = el("div", "life-egg");
  egg.setAttribute("aria-live", "polite");
  results.before(egg);
  let shown = "", ticking;
  const cat = '<svg class="ink" viewBox="0 0 220 150" role="img" aria-label="An engraved cat in a wizard hat, ringed by stars">' +
    '<ellipse cx="110" cy="92" rx="100" ry="30" transform="rotate(-12 110 92)" stroke-dasharray="1 5"/>' +
    '<path d="M76 62 111 6q10-5 20 6-10-2-11 6l26 44 M70 66q40-14 82 0-41 10-82 0Z M84 55q27-7 53 0"/>' +
    '<path d="M80 67 74 96q-2 26 36 30 38-4 36-30l-6-29 M80 70 68 58l8 26 M140 70l12-12-8 26"/>' +
    '<path d="M88 91q9-9 18 0-9 8-18 0Z M114 91q9-9 18 0-9 8-18 0Z M97 87v8 M123 87v8"/><path d="m106 104 4 4 4-4Z M110 108q-4 8-11 4 M110 108q4 8 11 4"/>' +
    '<path d="M94 106 58 100 M94 110l-35 4 M94 114l-30 14 M126 106l36-6 M126 110l35 4 M126 114l30 14"/><path d="M84 112l6 8 M90 117l5 7 M136 112l-6 8 M130 117l-5 7 M103 62l2-6 M113 61v-7 M123 62l-2-6"/>' +
    '<path d="m36 34 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z M180 24l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z M188 112l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z M117 33l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z M52 120a9 9 0 1 0 8 14 12 12 0 0 1-8-14Z"/></svg>';
  function fill(key) {
    clearInterval(ticking);
    egg.innerHTML = "";
    if (!key || calm(Date.now())) return;
    /* `extra` is this file's own markup; every word that varies goes in as text */
    const card = (head, text, extra = "") => { egg.innerHTML = "<b></b><p></p>" + extra; egg.querySelector("b").textContent = head; egg.querySelector("p").textContent = text; };
    if (key === "cat") card("Fig. 09 — Felis arcana", "Consulting the syllabus. It will not share what it found.", cat);
    if (key === "sleep") card("Request approved", "The questions are static files. At 7 AM they will be word for word the same. You will not be, in a good way.");
    if (key === "cooked") {
      const last = document.querySelector("#db-resume")?.dataset.subject || "";
      card("Cooked is a temperature, not a verdict.", "One question. Just one. Then you may return to despair.",
        '<a href="/' + (/^[a-z0-9]+\/(et|q1|endterm)$/.test(last) ? last : "pdsa/et") + '/#practice">Give me one question →</a><small>If it is heavier than an exam: Tele-MANAS, 14416, free, any hour.</small>');
    }
    if (key === "ram") {
      card("Fig. 08 — 8GB, under observation", "", "<dl></dl>");
      let swap = 3.42, tabs = 41;
      const tick = () => {
        swap = Math.min(11.9, swap + 0.07);
        tabs += swap > 5 && tabs < 63 ? 1 : 0;
        const own = performance.memory?.usedJSHeapSize, rows = [["Swap used (dramatised)", swap.toFixed(2) + " GB"], ["Tabs “for reference”", tabs], ["Morale", "paged out"]];
        if (own) rows.push(["This tab, really", Math.ceil(own / 1048576) + " MB"]);
        if (navigator.deviceMemory) rows.push(["Your browser admits to", navigator.deviceMemory + " GB"]);
        egg.querySelector("dl").replaceChildren(...rows.flatMap(([k, v]) => [el("dt", "", k), el("dd", "", String(v))]));
        egg.querySelector("p").textContent = swap > 8 ? "The fan has started composing." : "Opening one more PDF. What could go wrong.";
      };
      tick();
      ticking = setInterval(tick, 900);
    }
  }
  field.addEventListener("input", () => { const key = eggFor(field.value); if (key !== shown) fill(shown = key); });
  search.addEventListener("close", () => { clearInterval(ticking); egg.innerHTML = ""; shown = ""; });
  search.addEventListener("toggle", () => { if (search.open && field.value) fill(shown = eggFor(field.value)); });
})();
