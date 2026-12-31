/* The studio cat's tap on the shoulder: one small card, earned by studying, with one thing to ask.
 * pwa.js fetches this file after the first tap or key on a page, so it is never part of a page's first load. The cat is fetched only when
 * a card is about to show.
 *
 *   community   r/NerdHubTech, X and GitHub. The first milestone: one lesson, five past questions or two minutes of study.
 *   backer      the Backer Club, alone. Much deeper: three lessons, 25 questions or 30 minutes, on another day than the last card.
 *
 * It waits for a pause (a lesson just finished, a change of screen, or an answered question left alone) and never speaks during a timed
 * paper, a sprint, 24h Panic or on the day before and of the exam. The counts stay in this browser.
 *
 * A card that was closed or walked away from is not lost: the cat moves to the right edge of the page, and a tap there brings the same card
 * back. It leans out where the page is empty and ducks to two ears and a crown beside text, buttons and questions. A timed paper has no cat.
 * The rules come first; tools/tests/nudge.test.js runs them without a browser. */
(function () {
  "use strict";
  if (window.nhNudge) return;

  // Generated from portfolio tools/studio.json
  const config = {
    "social": {
      "Reddit": "https://www.reddit.com/r/NerdHubTech",
      "X": "https://x.com/KrishnBhagat01",
      "GitHub": "https://github.com/krishnbhagat"
    }
  };
  // End studio config

  const DAY = 86400000, APART = 20*3600000;
  const EARNED = { community: { lessons: 1, pyqs: 5, minutes: 2 }, backer: { lessons: 3, pyqs: 25, minutes: 30 } };
  const REST = { community: 10, backer: 30 }, TRIES = 3;   /* days of silence after a card, doubled each time, and then for good */

  /* which milestone was passed, most telling first */
  const reached = (work, need) => ["lessons", "pyqs", "minutes"].find(k => (work[k] || 0) >= need[k]) || "";
  const rested = (name, s, now) => !s.at || (s.n < TRIES && now - s.at >= REST[name]*DAY*2**(s.n - 1));
  /** the one card that may show now, or null. Community speaks first; the Backer Club waits until it has been heard or is not needed. */
  function due(work, state, now) {
    const { community = {}, backer = {} } = state;
    if (now - Math.max(community.at || 0, backer.at || 0) < APART) return null;
    const ready = (name, s) => { const why = !s.done && rested(name, s, now) && reached(work, EARNED[name]); return why ? { name, why } : null; };
    return (community.done || community.at ? ready("backer", backer) : null) || ready("community", community);
  }
  /** the card the cat on the edge is holding: the last one shown whose door was not taken */
  const held = state => ["community", "backer"].filter(name => state[name]?.at && !state[name].done).sort((a, b) => state[b].at - state[a].at)[0] || "";
  /** what may appear on a course address: "timed" never, "question" only once it is answered, "open" at any pause */
  function place(hash) {
    const [first, , view] = String(hash).replace(/^#/, "").split("?")[0].split("/");
    if (/^(?:mock|sprint|panic|paper|test|exam)/.test(first) || view === "test") return "timed";
    if (/^(?:practice|mistakes|tonight|pyqs?|today|cards|upsolve|refresh)(?:$|-)/.test(first) || (first === "topic" && view)) return "question";
    return "open";
  }
  window.nhNudge = { due, held, place, reached, EARNED, REST, TRIES };
  if (typeof document === "undefined" || !document.body) return;

  /* ---------- the page ---------- */
  const KEY = "nh:nudge:";
  const load = name => { try { return JSON.parse(localStorage.getItem(KEY + name)) || {}; } catch { return {}; } };
  const save = (name, value) => { try { localStorage.setItem(KEY + name, JSON.stringify(value)); } catch { /* private browsing: it may ask again */ } };
  const kept = name => { try { return !!localStorage.getItem("nh:studio:" + name); } catch { return false; } };
  const state = () => ({ community: { ...load("community"), ...((kept("answered") || kept("community")) && { done: 1 }) }, backer: { ...load("backer"), ...(kept("backer") && { done: 1 }) } });
  /* added to what is stored now, because another tab counts too */
  const add = (what, n) => { const work = load("work"); work[what] = Math.round(((work[what] || 0) + n)*100)/100; save("work", work); };

  let running = false, answered = false, finished = false, last = Date.now(), here = 0, card, waiting, perch, settling;
  /* every course app already reports a finished lesson, an answered question and a timed paper to window.nhTrack. This listens on the
   * way past and hands the call on unchanged to whatever analytics.js puts there, including nothing. */
  let real = window.nhTrack;
  function heard(name, props, options) {
    if (name === "mock_started" || name === "mock_resumed") running = true;
    if (name === "mock_completed" || name === "mock_left") running = false;
    if (/^mock_/.test(name)) settle();
    if (name === "lesson_completed" && !props?.already_read) { add("lessons", 1); finished = true; soon(); }
    if (name === "pyq_answered" && !running && props?.mode !== "mock") { add("pyqs", 1); answered = true; }
    return real?.(name, props, options);
  }
  Object.defineProperty(window, "nhTrack", { configurable: true, get: () => heard, set: value => { real = value; } });

  const notes = /\/study\//.test(location.pathname), where = () => notes ? "open" : place(location.hash);
  function pause() {
    const root = document.documentElement, typing = document.activeElement?.matches("input:not([type=radio]):not([type=checkbox]),textarea,select,[contenteditable]");
    if (card || running || typing || !navigator.onLine || document.hidden || document.fullscreenElement || root.dataset.focus === "on" || document.querySelector("dialog[open],.nh-modal,#nh-update,.life-toast,.kbcat-visit,[data-chrome=mock]")) return false;
    const day = window.nhLife ? window.nhLife.daysLeft(Date.now()) : 9;
    if (day === 0 || day === 1) return false;
    const at = where();
    return at === "open" || (at === "question" && (finished || answered));
  }
  const soon = () => { clearTimeout(waiting); waiting = setTimeout(check, 1500); };
  function check() {
    const next = pause() && due(load("work"), state(), Date.now());
    if (next) show(next);
  }

  const visible = 5000;
  setInterval(() => {
    if (document.hidden || Date.now() - last > 90000) return;
    if (location.pathname !== "/") { add("minutes", visible/60000); here += visible; }
    if (Date.now() - last >= 10000) check();   /* nobody has touched the page for ten seconds */
  }, visible);
  const touched = event => {
    last = Date.now();
    if (event.type !== "scroll" && !card?.contains(event.target)) answered = false;
    if (event.type === "scroll") perch?.classList.add("is-tucked");
    clearTimeout(settling); settling = setTimeout(settle, 350);
  };
  for (const type of ["click", "keydown", "scroll"]) window.addEventListener(type, touched, { capture: true, passive: true });
  /* the older course apps have no finished-lesson event: a topic read for ninety seconds and then left counts as one */
  let from = location.hash;
  window.addEventListener("hashchange", () => {
    if (/^#(?:t-|topic-)/.test(from) && here >= 90000) add("lessons", 1);
    from = location.hash; here = 0; answered = finished = false;
    card?.remove(); card = null;
    settle();
    clearTimeout(settling); settling = setTimeout(settle, 600);   /* once the new screen is drawn */
    soon();
  });
  document.addEventListener("visibilitychange", () => { soon(); settle(); });
  window.addEventListener("resize", () => settle());
  soon();

  /* ---------- the card ---------- */
  function cat() {
    if (window.nhCat) return Promise.resolve(window.nhCat);
    return new Promise(done => {
      const file = document.createElement("script");
      file.src = "/shared/cat.js";
      file.onload = file.onerror = () => done(window.nhCat);
      document.head.append(file);
    });
  }
  /* the cat and its styles, fetched once by whichever of the card and the perch comes first */
  let fetched;
  const ready = () => fetched ||= Promise.all([cat(), new Promise(done => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "/shared/nudge.css"; css.onload = css.onerror = done;
    document.head.append(css);
  })]).then(([nhCat]) => nhCat || (fetched = null));
  let asking = false;
  /* why is "back" when the student asked for the card again: that is not an ask, so it is not counted as one */
  async function show({ name, why }) {
    if (asking) return;
    asking = true;
    const nhCat = await ready(), again = why === "back";
    asking = false;
    if (!nhCat || card || !(again || pause())) return;
    const before = load(name);
    if (!again) save(name, { ...before, at: Date.now(), n: (before.n || 0) + 1 });
    const mark = (site, title, small) => '<span class="nudge-mark nudge-' + site + '">' + nhCat.MARKS[site] + '</span><span><b>' + title + '</b><small>' + small + '</small></span>';
    const out = (url, inside) => '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + inside + '</a>';
    card = document.createElement("aside");
    card.className = "nudge";
    card.dataset.nudge = name;
    card.setAttribute("aria-label", name === "backer" ? "Backer Club" : "Community and handles");
    card.innerHTML = '<div class="nudge-cat"></div><nav>' + (name === "backer"
      ? '<button type="button" data-studio>' + mark("backer", "Back the studio", "UPI or card, from ₹50") + '</button>'
      : out(config.social.Reddit, mark("reddit", "r/NerdHubTech", "Ask, argue, report a wrong key")) +
        '<span class="nudge-pair">' + out(config.social.X, mark("x", "X", "New drops")) + out(config.social.GitHub, mark("github", "GitHub", "The code")) + '</span>') +
      '</nav><button type="button" class="nudge-close" aria-label="Not now">×</button>';
    document.body.append(card);
    const face = nhCat.mount(card.querySelector(".nudge-cat"), { mood: name === "backer" ? "side" : "happy", crop: "bust", poke: false });
    const pool = nhCat.TALK.nudge[name];
    face.say(again ? nhCat.next("nudge-back", nhCat.TALK.nudge.back) : nhCat.next("nudge-" + name + "-" + why, pool[why])).react(name === "backer" ? "nod" : "hop");
    if (again) card.querySelector("nav :is(a,button)").focus({ preventScroll: true });
    card.addEventListener("click", event => {
      const link = event.target.closest("a"), close = event.target.closest(".nudge-close");
      if (link) { save(name, { ...load(name), done: 1 }); face.mood("smitten").say(nhCat.next("nudge-yes", pool.yes)).react("hop"); setTimeout(() => leave(), 5000); }
      if (close) { face.mood("flat").say(nhCat.next("nudge-" + name + "-no", pool.no)).react("shake"); card.classList.add("is-leaving"); setTimeout(() => mine.classList.add("is-gone"), 1900); setTimeout(() => leave(event.detail ? 1 : 2), 2200); }
      /* pwa.js opens the sliders once studio.js has arrived, and only for a button that is still on the page */
      if (event.target.closest("[data-studio]")) { mine.hidden = true; card = null; setTimeout(() => leave(), 15000); }
    });
    const mine = card;
    function leave(closed) {
      const had = mine.isConnected && closed;
      mine.remove();
      if (card === mine) card = null;
      settle(had);
    }
  }

  /* ---------- the cat on the edge ---------- */
  /* is there something to read or press where the cat would lean out? A paragraph's box is as wide as the page, so its lines are measured */
  function covered() {
    const box = perch.getBoundingClientRect(), range = document.createRange();
    for (let y = box.top + 4; y < box.bottom; y += 12) for (const x of [box.left + 3, (box.left + box.right)/2, box.right - 3]) {
      const under = document.elementsFromPoint(x, y).find(el => !perch.contains(el));
      if (!under || under === document.body || under === document.documentElement) continue;
      if (under.closest("a,button,input,label,summary,select,textarea,svg,img,canvas,video,table,pre,math")) return true;
      for (const node of under.childNodes) if (node.nodeType === 3 && node.data.trim()) {
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) if (line.right > box.left && line.top < box.bottom && line.bottom > box.top) return true;
      }
    }
    return false;
  }
  /* puts the cat where it belongs right now. closed: it was just sent there, so it says where it went; 2 is from the keyboard, which follows it */
  async function settle(closed) {
    const allowed = () => !running && where() !== "timed" && held(state());
    if (!allowed()) { perch?.remove(); perch = null; return; }
    if (!perch) {
      const nhCat = await ready();
      if (!nhCat || perch || !allowed()) return;
      perch = document.createElement("div");
      perch.className = "nudge-perch is-away";
      perch.innerHTML = '<p role="status"></p><button type="button" aria-label="Bring the studio cat’s card back"><span></span></button>';
      nhCat.mount(perch.querySelector("span"), { mood: "side", crop: "bust", speech: false, poke: false });
      perch.addEventListener("click", () => show({ name: held(state()), why: "back" }));
      document.body.append(perch);
      perch.getBoundingClientRect();   /* so that it slides in from off the page */
      perch.classList.remove("is-away");
    }
    if (closed === 2) perch.querySelector("button").focus({ preventScroll: true });
    const line = perch.querySelector("p");
    if (closed && !window.nhCat.calm()) {
      line.textContent = window.nhCat.next("nudge-perch", window.nhCat.TALK.nudge.perch);
      setTimeout(() => { line.textContent = ""; settle(); }, 5000);
    }
    perch.classList.toggle("is-tucked", !line.textContent && (where() === "question" || covered()));
  }
  settle();
})();
