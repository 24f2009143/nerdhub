/* The studio cat's tap on the shoulder: one small card, earned by studying, with one thing to ask.
 * pwa.js fetches this file after the first tap or key on a page, so it is never part of a page's first load. The cat is fetched only when
 * a card is about to show.
 *
 *   community   r/NerdHubTech, X, GitHub and LinkedIn. The first milestone: one lesson, two past questions or a minute of study.
 *   watch       YouTube, Instagram and Twitch. Two lessons, five questions or five minutes.
 *   backer      the Backer Club, alone. Three lessons, ten questions or ten minutes, and only after the other two have spoken.
 *
 * They take turns: the card not seen for longest goes next, never two within four minutes. Someone who backed the studio is never shown the
 * Backer Club again and keeps the other two. A door that was taken closes its own card only.
 *
 * It waits for a pause (a lesson just finished, a change of screen, or an answered question left alone) and never speaks while a
 * clock runs: a timed paper, a sprint, a mistakes drill or a timer on the 24h Panic checklist. Before the clock starts and once it is over or
 * left, those screens are like any other. /backer/ has no nudge at all. The counts stay in this browser.
 *
 * A card that was closed or walked away from is not lost: the cat moves to the right edge of the page, and a tap there brings the same card
 * back. It leans out where the page is empty and ducks to two ears and a crown beside text, buttons and questions. It is gone while a clock runs.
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

  /* The handles, icons and lines the generated block and cat.js do not carry. tools/tests/nudge.test.js holds the links to studio.js. */
  const LINKS = {
    ...config.social,
    LinkedIn: "https://www.linkedin.com/in/krishnbhagat01/",
    YouTube: "https://www.youtube.com/@krishnbhagat01",
    Instagram: "https://www.instagram.com/krishnbhagat/",
    Twitch: "https://www.twitch.tv/krishnbhagat"
  };
  const icon = path => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + path + '"/></svg>';
  const ICONS = {
    linkedin: icon("M5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46z"),
    youtube: icon("M23.5 6.2a3 3 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3 3 0 0 0 .5 6.2C0 8.07 0 12 0 12s0 3.93.5 5.8a3 3 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3 3 0 0 0 2.12-2.13C24 15.93 24 12 24 12s0-3.93-.5-5.8zM9.55 15.57V8.43L15.82 12z"),
    twitch: icon("M11.57 4.71h1.72v5.15h-1.72zm4.72 0H18v5.15h-1.71zM6 0 1.71 4.29v15.42h5.15V24l4.28-4.29h3.43L22.29 12V0zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71z")
  };
  const WATCH = {
    lessons: ["Lessons, plural. You may now look at something that moves.",
      "You’ve read enough for one sitting. He also comes in video.",
      "Another lesson down. Your eyes have earned a different rectangle.",
      "You finish things. He’d like an audience like that."],
    pyqs: ["All those questions. Here’s something with no marks attached.",
      "You’ve been marked enough for now. None of these three will grade you.",
      "You’ve picked from four options all day. This time it’s three, and they’re all correct.",
      "No negative marking on this card. I checked."],
    minutes: ["Honest work. The next ten minutes can have a play button.",
      "Your break is approaching. I’ve taken the liberty of arranging it.",
      "Proper studying. Save one of these for when you stop.",
      "Still going? Good. This is for afterwards. I’m strict about afterwards."],
    yes: ["Good choice. Come back, though. I’m counting.", "Enjoy. I’ll keep your page warm.", "Off you go. I get no royalties. I’ve asked.", "He’ll see the number go up by one and pretend he didn’t."],
    no: ["Later, then. It’s not going anywhere. Neither am I.", "Fair. The book was here first.", "Strong. I’d have clicked.", "Back to it. The internet will keep."]
  };

  const DAY = 86400000, APART = 4*60000;   /* between any two cards */
  const CARDS = ["community", "watch", "backer"];
  const EARNED = { community: { lessons: 1, pyqs: 2, minutes: 1 }, watch: { lessons: 2, pyqs: 5, minutes: 5 }, backer: { lessons: 3, pyqs: 10, minutes: 10 } };
  const REST = { community: 0.5, watch: 1, backer: 1 }, TRIES = 5;   /* days of silence after a card, doubled each time, and then for good */

  /* which milestone was passed, most telling first */
  const reached = (work, need) => ["lessons", "pyqs", "minutes"].find(k => (work[k] || 0) >= need[k]) || "";
  const rested = (name, s, now) => !s.at || (s.n < TRIES && now - s.at >= REST[name]*DAY*2**(s.n - 1));
  /** the one card that may show now, or null. They take turns, and the Backer Club waits until both others have been heard or are not needed. */
  function due(work, state, now) {
    const of = name => state[name] || {}, heard = name => of(name).done || of(name).at;
    if (now - Math.max(...CARDS.map(name => of(name).at || 0)) < APART) return null;
    const ready = CARDS.filter(name => !of(name).done && rested(name, of(name), now) && reached(work, EARNED[name]) &&
      (name !== "backer" || (heard("community") && heard("watch"))));
    const name = ready.sort((a, b) => (of(a).at || 0) - (of(b).at || 0))[0];
    return name ? { name, why: reached(work, EARNED[name]) } : null;
  }
  /** what each card knows: its own history, and what the studio's dialogs have settled. Backing settles the Backer Club and nothing else. */
  const settled = (stored, kept) => ({
    community: { ...stored("community"), ...((kept("answered") || kept("community")) && { done: 1 }) },
    watch: { ...stored("watch") },
    backer: { ...stored("backer"), ...(kept("backer") && { done: 1 }) }
  });
  /** the card the cat on the edge is holding: the last one shown whose door was not taken */
  const held = state => CARDS.filter(name => state[name]?.at && !state[name].done).sort((a, b) => state[b].at - state[a].at)[0] || "";
  /** when a card may appear on a course address: "question" only once it is answered, "open" at any pause. A running clock is not an address: see ticking() */
  function place(hash) {
    const [first, , view] = String(hash).replace(/^#/, "").split("?")[0].split("/");
    if (/^(?:sprint|paper|practice|mistakes|tonight|pyqs?|today|cards|upsolve|refresh)(?:$|-)/.test(first) || (first === "topic" && view)) return "question";
    return "open";
  }
  /** the Backer Club's own page is never interrupted: no card, no cat on the edge, nothing counted */
  const off = path => /^\/backer(?:\/|$)/.test(path);
  window.nhNudge = { due, held, settled, place, off, reached, CARDS, EARNED, REST, TRIES, LINKS, WATCH };
  if (typeof document === "undefined" || !document.body || off(location.pathname)) return;

  /* ---------- the page ---------- */
  const KEY = "nh:nudge:";
  const load = name => { try { return JSON.parse(localStorage.getItem(KEY + name)) || {}; } catch { return {}; } };
  const save = (name, value) => { try { localStorage.setItem(KEY + name, JSON.stringify(value)); } catch { /* private browsing: it may ask again */ } };
  const kept = name => { try { return !!localStorage.getItem("nh:studio:" + name); } catch { return false; } };
  const state = () => settled(load, kept);
  /* added to what is stored now, because another tab counts too */
  const add = (what, n) => { const work = load("work"); work[what] = Math.round(((work[what] || 0) + n)*100)/100; save("work", work); };

  let answered = false, finished = false, last = Date.now(), here = 0, card, waiting, perch, settling;
  /* Is a clock running? The screen itself is asked, not the mock_* events: the tap that starts a paper is often the one that fetches this file,
   * too late to hear mock_started, and a paper left by a link or the back button reports nothing in the older courses.
   * paper: the v1 paper, the older courses' and MLT's. Then the v1 sprint and mistakes drill until their score is shown, and a 24h Panic timer */
  const paper = () => !!document.querySelector("[data-chrome=mock],.timer,.mockbar");
  const ticking = () => paper() || !!document.querySelector(".nh-drill-bar ~ [data-r=sum]:empty") ||
    [...document.querySelectorAll("[data-a=timer]")].some(button => button.textContent === "Stop");
  /* every course app already reports a finished lesson, an answered question and a timed paper to window.nhTrack. This listens on the
   * way past and hands the call on unchanged to whatever analytics.js puts there, including nothing. */
  let real = window.nhTrack;
  function heard(name, props, options) {
    if (/^mock_/.test(name)) setTimeout(settle);   /* reported while the clock is still being drawn or taken away */
    if (name === "lesson_completed" && !props?.already_read) { add("lessons", 1); finished = true; soon(); }
    if (name === "pyq_answered" && !paper() && props?.mode !== "mock") { add("pyqs", 1); answered = true; }
    return real?.(name, props, options);
  }
  Object.defineProperty(window, "nhTrack", { configurable: true, get: () => heard, set: value => { real = value; } });

  const notes = /\/study\//.test(location.pathname), where = () => notes ? "open" : place(location.hash);
  function pause() {
    const root = document.documentElement, typing = document.activeElement?.matches("input:not([type=radio]):not([type=checkbox]),textarea,select,[contenteditable]");
    if (card || ticking() || typing || !navigator.onLine || document.hidden || document.fullscreenElement || root.dataset.focus === "on" || document.querySelector("dialog[open],.nh-modal,#nh-update,.life-toast,.kbcat-visit")) return false;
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
    if (!perch || ticking()) settle();   /* a clock can start or run out without a tap */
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
    if (!nhCat || card || ticking() || !(again || pause())) return;
    const before = load(name);
    if (!again) save(name, { ...before, at: Date.now(), n: (before.n || 0) + 1 });
    const mark = (site, title, small) => '<span class="nudge-mark nudge-' + site + '">' + (ICONS[site] || nhCat.MARKS[site]) + '</span><span><b>' + title + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</span>';
    const out = (site, title, small) => '<a href="' + LINKS[site] + '" target="_blank" rel="noopener noreferrer">' + mark(site.toLowerCase(), title, small) + '</a>';
    card = document.createElement("aside");
    card.className = "nudge";
    card.dataset.nudge = name;
    card.setAttribute("aria-label", { community: "Community and handles", watch: "Watch and follow", backer: "Backer Club" }[name]);
    card.innerHTML = '<div class="nudge-cat"></div><nav>' + {
      community: () => out("Reddit", "r/NerdHubTech", "Ask, argue, report a wrong key") + '<span class="nudge-three">' + out("X", "X") + out("GitHub", "GitHub") + out("LinkedIn", "LinkedIn") + '</span>',
      watch: () => out("YouTube", "YouTube", "@krishnbhagat01") + '<span class="nudge-pair">' + out("Instagram", "Instagram", "@krishnbhagat") + out("Twitch", "Twitch", "krishnbhagat") + '</span>',
      backer: () => '<button type="button" data-studio>' + mark("backer", "Back the studio", "UPI or card, from ₹50") + '</button>'
    }[name]() +
      '</nav><button type="button" class="nudge-close" aria-label="Not now">×</button>';
    document.body.append(card);
    const face = nhCat.mount(card.querySelector(".nudge-cat"), { mood: { community: "happy", watch: "curious", backer: "side" }[name], crop: "bust", poke: false });
    const pool = name === "watch" ? WATCH : nhCat.TALK.nudge[name];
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
    if (ticking()) { card?.remove(); card = null; }   /* it was open when the clock started */
    const allowed = () => !ticking() && held(state());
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
