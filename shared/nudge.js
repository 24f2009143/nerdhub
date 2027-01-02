/* The studio cat on every page: it sits on the right edge from the moment the page has settled, and a tap on it always opens the same three
 * doors (YouTube, X, the Backer Club). Everything else it does is earned by studying, in this order of size:
 *
 *   a word      one line from the edge after something went right: a right answer, a run of them, a lesson, a sprint, a paper. Takes no taps.
 *   a card      one small card with one thing to ask. Three of them take turns, never two within four minutes, each once a sitting:
 *                 community   Reddit, X, GitHub and LinkedIn: one lesson, two past questions or a minute of study
 *                 watch       YouTube, Instagram and Twitch: two lessons, five questions or five minutes
 *                 backer      the Backer Club, alone: three lessons, ten questions or ten minutes, and only after the other two have spoken
 *               A run of right answers or a finished sprint is a good moment for whichever is next.
 *   a pause     the milestone dialog (studio.js, gate()): a paper handed in, or twelve to fifteen past questions. Once a sitting for each.
 *
 * A sitting ends after half an hour away, or at four in the morning in India, and the next one starts from nothing. A door that was taken
 * closes its own card for good. Backing closes everything about money and nothing else.
 *
 * It is silent and out of sight while a clock runs: a timed paper, a sprint, a mistakes drill, an OPPE mock or a timer on the 24h Panic
 * checklist. /backer/ has no cat. On exam day there are no jokes and no milestone. The counts stay in this browser.
 *
 * theme-boot.js fetches this file after the page's own load. The rules come first; tools/tests/nudge.test.js runs them without a browser. */
(function () {
  "use strict";
  if (window.nhNudge) return;

  const MINUTE = 60000, DAY = 86400000, APART = 4*MINUTE;   /* between any two asks */
  const CARDS = ["community", "watch", "backer"];
  const EARNED = { community: { lessons: 1, pyqs: 2, minutes: 1 }, watch: { lessons: 2, pyqs: 5, minutes: 5 }, backer: { lessons: 3, pyqs: 10, minutes: 10 } };
  /* the milestone: from `from` questions at the next pause, from `by` right after the answer */
  const GATE = { from: 12, by: 15, apart: 30*MINUTE }, AWAY = 30*MINUTE;

  const today = now => Math.floor((now + 5400000)/DAY);   /* days that turn at 4 AM in India: a night of study is one day */
  /** the sitting this moment belongs to: the stored one, or a new one with nothing in it */
  const sitting = (kept, now) => kept?.start && now - kept.seen < AWAY && now >= kept.start && today(now) === today(kept.start) ? kept :
    { start: now, seen: now, lessons: 0, pyqs: 0, right: 0, run: 0, best: 0, papers: 0, minutes: 0 };
  /** one answered question */
  function answer(work, ok) {
    const run = ok ? work.run + 1 : 0;
    return { ...work, pyqs: work.pyqs + 1, right: work.right + (ok ? 1 : 0), run, best: Math.max(work.best, run) };
  }
  /** is a run this long worth a word? 3, 5, 10, 15 and so on */
  const streak = run => run === 3 || (run > 0 && run % 5 === 0);

  /* which milestone was passed, most telling first */
  const reached = (work, need) => ["lessons", "pyqs", "minutes"].find(k => (work[k] || 0) >= need[k]) || "";
  /** the one card that may show now, or null. peak is what has just gone well ("streak" or "result"): it stands in for the count. */
  function due(work, state, now, peak = "") {
    const of = name => state[name] || {}, spoken = name => of(name).at >= work.start, heard = name => of(name).done || spoken(name);
    if (now - Math.max(work.gateAt || 0, ...CARDS.map(name => of(name).at || 0)) < APART) return null;
    const why = name => peak || reached(work, EARNED[name]);
    const ready = CARDS.filter(name => !of(name).done && !spoken(name) && why(name) &&
      (name !== "backer" || (!work.gateAt && heard("community") && heard("watch"))));
    const name = ready.sort((a, b) => (of(a).at || 0) - (of(b).at || 0))[0];
    return name ? { name, why: why(name) } : null;
  }
  /** the milestone to stop at now: "paper", "pyqs" or "". Each once a sitting, half an hour apart. */
  function milestone(work, now, paper) {
    if (now - (work.gateAt || 0) < GATE.apart) return "";
    if (paper && !work.gated?.paper) return "paper";
    return work.pyqs >= GATE.from && !work.gated?.pyqs ? "pyqs" : "";
  }
  /** what the student did, as the milestone shows it: three true things and the bill. A poor score is left to the results page. */
  function facts(work, paper) {
    const minutes = n => Math.max(1, Math.round(n)) + " min";
    const rows = paper ? [paper.score >= 40 && ["Score", paper.score + "%"], paper.questions > 0 && ["Questions", paper.questions], paper.seconds > 0 && ["On the clock", minutes(paper.seconds/60)],
      work.pyqs > 0 && ["Past questions", work.pyqs]] :
      [["Past questions", work.pyqs], ["Right", work.right], work.best >= 3 && ["Best run", work.best], work.minutes >= 1 && ["Studying", minutes(work.minutes)]];
    return [...rows.filter(Boolean).slice(0, 3), ["Charged", "₹0"]];
  }
  /** what each card knows: its own history, and what the studio's dialogs have settled. Backing settles the Backer Club and nothing else. */
  const settled = (stored, kept) => ({
    community: { ...stored("community"), ...((kept("answered") || kept("community")) && { done: 1 }) },
    watch: { ...stored("watch") },
    backer: { ...stored("backer"), ...(kept("backer") && { done: 1 }) }
  });
  /** when a card may appear on a course address: "question" only once it is answered, "open" at any pause. A running clock is not an address: see ticking() */
  function place(hash) {
    const [first, , view] = String(hash).replace(/^#/, "").split("?")[0].split("/");
    if (/^(?:sprint|paper|practice|mistakes|tonight|pyqs?|today|cards|upsolve|refresh|solve)(?:$|-)/.test(first) || (first === "topic" && view)) return "question";
    return "open";
  }
  /** the Backer Club's own page is never interrupted: no cat, no card, nothing counted */
  const off = path => /^\/backer(?:\/|$)/.test(path);
  window.nhNudge = { sitting, answer, streak, due, milestone, facts, settled, place, off, CARDS, EARNED, GATE, APART, AWAY };
  if (typeof document === "undefined" || !document.body || off(location.pathname)) return;

  /* ---------- what is remembered ---------- */
  const KEY = "nh:nudge:";
  const load = name => { try { return JSON.parse(localStorage.getItem(KEY + name)) || {}; } catch { return {}; } };
  const save = (name, value) => { try { localStorage.setItem(KEY + name, JSON.stringify(value)); } catch { /* private browsing: it may ask again */ } };
  const kept = name => { try { return !!localStorage.getItem("nh:studio:" + name); } catch { return false; } };
  const state = () => settled(load, kept);
  /* read again each time, because another tab is part of the same sitting */
  const work = () => sitting(load("sitting"), Date.now());
  const put = change => save("sitting", { ...work(), ...change, seen: Date.now() });
  const studying = !/^\/(?:$|index\.html$|iitm-bs\/|qualifier\/|tools\/)/.test(location.pathname);

  /* ---------- the files it needs, each fetched once ---------- */
  const files = {};
  const need = (name, global) => window[global] ? Promise.resolve(window[global]) : files[name] ||= new Promise(done => {
    const file = document.createElement("script");
    file.src = "/shared/" + name + ".js";
    file.onload = () => done(window[global]);
    file.onerror = () => { files[name] = null; file.remove(); done(null); };
    document.head.append(file);
  });
  const styles = new Promise(done => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "/shared/nudge.css"; css.onload = css.onerror = done;
    document.head.append(css);
  });
  const ready = () => Promise.all([need("cat", "nhCat"), need("support", "nhSupport"), styles]).then(([cat, support]) => cat && support && cat);
  const studio = () => need("support", "nhSupport").then(support => support && need("studio", "nhStudio"));

  /* ---------- what is going on ---------- */
  let answered = false, finished = false, last = Date.now(), here = 0, peak = "", handedIn, clock = null, card, waiting, perch, face, settling, hushing, spoke = 0, asking = false;
  /* Is a clock running? The screen itself is asked, not the mock_* events: a paper left by a link or the back button reports nothing in the
   * older courses. paper: the v1 paper, the older courses', MLT's and the OPPE mock. Then the v1 sprint and mistakes drill until their score
   * is shown, and a 24h Panic timer. nudge.css hides the cat by the same marks, so it is gone before this is next asked. */
  const paper = () => !!document.querySelector("[data-chrome=mock],.timer,.mockbar,.toolbar > #time");
  const ticking = () => paper() || !!document.querySelector(".nh-drill-bar ~ [data-r=sum]:empty") ||
    [...document.querySelectorAll("[data-a=timer]")].some(button => button.textContent === "Stop");
  /* every course app already reports a finished lesson, an answered question and a timed paper to window.nhTrack. This listens on the
   * way past and hands the call on unchanged to whatever analytics.js puts there, including nothing. */
  let real = window.nhTrack;
  function heard(name, props, options) {
    if (/^mock_/.test(name)) setTimeout(settle);   /* reported while the clock is still being drawn or taken away */
    if (name === "lesson_completed" && !props?.already_read) { put({ lessons: work().lessons + 1 }); finished = true; won("lesson"); }
    if (name === "pyq_answered" && !paper() && props?.mode !== "mock") {
      const ok = props?.is_correct === true, now = answer(work(), ok);
      put(now); answered = true;
      if (ok) won(streak(now.run) ? "streak" : "right", now.run);
      if (now.pyqs >= GATE.by) soon(4000);   /* long enough to see whether it was right */
    }
    if (name === "mock_completed" && props?.answered_count !== 0) {
      put({ papers: work().papers + 1 });
      handedIn = { score: props?.score_pct, questions: props?.answered_count ?? props?.question_count, seconds: props?.duration_sec };
      won("paper");
    }
    return real?.(name, props, options);
  }
  Object.defineProperty(window, "nhTrack", { configurable: true, get: () => heard, set: value => { real = value; } });

  const calm = () => !!window.nhCat?.calm();
  const where = () => /\/study\//.test(location.pathname) ? "open" : place(location.hash);
  function pause() {
    const root = document.documentElement, typing = document.activeElement?.matches("input:not([type=radio]):not([type=checkbox]),textarea,select,[contenteditable]");
    if (ticking() || typing || !navigator.onLine || document.hidden || document.fullscreenElement || root.dataset.focus === "on" || document.querySelector("dialog[open],.nh-modal,#nh-update,.life-toast,.kbcat-visit")) return false;
    const at = where();
    return at === "open" || (at === "question" && (finished || answered));
  }
  /* the next ask, whether or not this is the moment for it */
  function next() {
    const now = Date.now(), done = work(), cards = state(), stop = !calm() && CARDS.some(name => !cards[name].done) && milestone(done, now, handedIn);
    return stop ? { stop } : card ? null : due(done, cards, now, peak);
  }
  const soon = (ms = 1500) => { clearTimeout(waiting); waiting = setTimeout(check, ms); };
  function check() {
    const ask = pause() && next();
    if (ask) ask.stop ? gate(ask.stop) : show(ask);
  }
  /* something went well. If that earns an ask, the ask is the word; otherwise one line from the edge */
  function won(what, value) {
    if (what === "streak") peak = "streak";
    if (what === "sprint" || what === "paper") peak = "result";
    setTimeout(() => {
      if (ticking()) return;
      const ask = next();
      if (!ask) say(what, value); else if (what !== "right") soon(ask.stop ? 4100 : 2100);
    }, 400);   /* the page shows its own answer first */
  }

  const visible = 5000;
  setInterval(() => {
    if (document.hidden) return;
    const now = Date.now(), busy = ticking();
    if (now - last <= 90000) {
      put(studying ? { minutes: Math.round((work().minutes + visible/MINUTE)*100)/100 } : {});
      here += visible;
      if (now - last >= 10000) check();   /* nobody has touched the page for ten seconds */
    } else if (busy) put({});   /* thinking about one question of a paper is not being away */
    if (!perch || busy || clock !== null) settle();   /* a clock can start or run out without a tap */
  }, visible);
  const touched = event => {
    last = Date.now();
    if (event.type !== "scroll" && !card?.contains(event.target) && !perch?.contains(event.target)) answered = false;
    if (event.type === "scroll") perch?.classList.add("is-tucked");
    clearTimeout(settling); settling = setTimeout(settle, 350);
  };
  for (const type of ["click", "keydown", "scroll"]) window.addEventListener(type, touched, { capture: true, passive: true });
  /* the older course apps have no finished-lesson event: a topic read for ninety seconds and then left counts as one */
  let from = location.hash;
  window.addEventListener("hashchange", () => {
    if (/^#(?:t-|topic-)/.test(from) && here >= 90000) { put({ lessons: work().lessons + 1 }); won("lesson"); }
    from = location.hash; here = 0; answered = finished = false;
    card?.remove(); card = null;
    settle();
    clearTimeout(settling); settling = setTimeout(settle, 600);   /* once the new screen is drawn */
    soon();
  });
  document.addEventListener("visibilitychange", () => { soon(); settle(); });
  window.addEventListener("resize", () => settle());
  soon();

  /* ---------- the milestone ---------- */
  async function gate(stop) {
    if (asking) return;
    asking = true;
    const open = await studio();
    asking = false;
    if (!open || !pause()) return;
    const done = work(), cards = state();
    card?.remove(); card = null;
    put({ gateAt: Date.now(), gated: { ...done.gated, [stop]: 1 } });
    open.gate({
      stop, facts: facts(done, stop === "paper" && handedIn), count: stop === "paper" ? 0 : done.pyqs,
      follow: [!cards.watch.done && "YouTube", !cards.community.done && "X"].filter(Boolean),
      followed: taken
    });
    handedIn = null; peak = "";
  }
  /* a door that was taken closes the card it stands on */
  const taken = site => { const name = { X: "community", YouTube: "watch" }[site]; save(name, { ...load(name), done: 1 }); };

  /* ---------- the card ---------- */
  /* name is one of the three, or "doors" when the student tapped the cat. That is not an ask, so it is not counted as one */
  async function show({ name, why }) {
    if (asking) return;
    asking = true;
    const nhCat = await ready(), called = name === "doors";
    asking = false;
    if (!nhCat || card || ticking() || !(called || pause())) return;
    if (!called) { save(name, { ...load(name), at: Date.now() }); peak = ""; }
    const { social, ASK } = window.nhSupport;
    const mark = (site, title, small) => '<span class="nudge-mark nudge-' + site + '">' + nhCat.MARKS[site] + '</span><span><b>' + title + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</span>';
    const out = (site, title, small) => '<a href="' + social[site] + '" data-site="' + site + '" target="_blank" rel="noopener noreferrer">' + mark(site.toLowerCase(), title, small) + '</a>';
    const back = () => '<button type="button" data-club>' + mark("backer", "Back the studio", ASK.rupees + " by UPI or card. " + ASK.floor + " works too") + '</button>';
    card = document.createElement("aside");
    card.className = "nudge";
    card.dataset.nudge = name;
    card.setAttribute("aria-label", { community: "Community and handles", watch: "Watch and follow", backer: "Backer Club", doors: "The studio cat’s doors" }[name]);
    card.innerHTML = '<div class="nudge-cat"></div><nav>' + {
      community: () => out("Reddit", "r/NerdHubTech", "Ask, argue, report a wrong key") + '<span class="nudge-three">' + out("X", "X") + out("GitHub", "GitHub") + out("LinkedIn", "LinkedIn") + '</span>',
      watch: () => out("YouTube", "YouTube", "@krishnbhagat01") + '<span class="nudge-pair">' + out("Instagram", "Instagram", "@krishnbhagat") + out("Twitch", "Twitch", "krishnbhagat") + '</span>',
      backer: back,
      doors: () => '<span class="nudge-pair">' + out("YouTube", "YouTube", "Long videos") + out("X", "X", "Short posts") + '</span>' + (kept("backer") ? "" : back())
    }[name]() +
      '</nav><button type="button" class="nudge-close" aria-label="Not now">×</button>';
    document.body.append(card);
    const talk = nhCat.TALK.nudge, pool = talk[name];
    const cat = nhCat.mount(card.querySelector(".nudge-cat"), { mood: { community: "happy", watch: "curious" }[name] || "side", crop: "bust", poke: false });
    cat.say(called ? nhCat.next("nudge-back", talk.back) : nhCat.next("nudge-" + name + "-" + why, pool[why])).react(name === "backer" ? "nod" : "hop");
    if (called) card.querySelector("nav :is(a,button)").focus({ preventScroll: true });
    const mine = card;
    card.addEventListener("click", async event => {
      const link = event.target.closest("a"), club = event.target.closest("[data-club]");
      if (link) {
        if (called) taken(link.dataset.site); else save(name, { ...load(name), done: 1 });
        cat.mood("smitten").say(nhCat.next("nudge-yes", pool.yes)).react("hop"); setTimeout(() => leave(), 5000);
      }
      if (event.target.closest(".nudge-close")) { cat.mood("flat").say(nhCat.next("nudge-" + name + "-no", pool.no)).react("shake"); mine.classList.add("is-leaving"); setTimeout(() => mine.classList.add("is-gone"), 1900); setTimeout(() => leave(event.detail ? 1 : 2), 2200); }
      if (club) {
        const open = await studio();
        if (open) { leave(); open.club(); } else club.querySelector("small").textContent = "Offline · try again";
      }
    });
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
  /* one line beside the cat, which clears itself and takes no taps. A plain right answer gets one at most every 45 seconds */
  function say(what, value) {
    if (!perch || card || calm() || document.hidden || (what === "right" && Date.now() - spoke < 45000)) return;
    spoke = Date.now();
    const line = perch.querySelector("p");
    line.textContent = window.nhCat.next("nudge-" + what, window.nhCat.TALK.nudge[what], value);
    face.mood(what === "perch" ? "side" : "happy").react(what === "right" ? "nod" : "hop");
    clearTimeout(hushing);
    hushing = setTimeout(() => { line.textContent = ""; face.mood("side"); settle(); }, 4500);
    settle();
  }
  /* puts the cat where it belongs right now. closed: a card was just sent there, so it says where it went; 2 is from the keyboard, which follows it */
  async function settle(closed) {
    const busy = ticking();
    if (busy) {
      clock ??= work().pyqs;
      card?.remove(); card = null;   /* it was open when the clock started */
      perch?.remove(); perch = null;
      return;
    }
    if (clock !== null) {   /* the clock has stopped. A score on the page, and something answered: that was a sprint or a drill */
      const more = work().pyqs > clock;
      clock = null;
      if (more && document.querySelector(".nh-drill-bar ~ [data-r=sum]:not(:empty)")) { finished = true; won("sprint"); }   /* its address is a question's, but nothing on it is open any more */
    }
    if (!perch) {
      const nhCat = await ready();
      if (!nhCat || perch || ticking()) return;
      perch = document.createElement("div");
      perch.className = "nudge-perch is-away";
      perch.innerHTML = '<p role="status"></p><button type="button" aria-label="The studio cat: YouTube, X' + (kept("backer") ? "" : " and the Backer Club") + '"><span></span></button>';
      face = nhCat.mount(perch.querySelector("span"), { mood: "side", crop: "bust", speech: false, poke: false });
      perch.addEventListener("click", () => show({ name: "doors" }));
      document.body.append(perch);
      perch.getBoundingClientRect();   /* so that it slides in from off the page */
      perch.classList.remove("is-away");
    }
    if (closed === 2) perch.querySelector("button").focus({ preventScroll: true });
    if (closed) say("perch");
    perch.classList.toggle("is-tucked", where() === "question" || (!perch.querySelector("p").textContent && covered()));
  }
  settle();
})();
