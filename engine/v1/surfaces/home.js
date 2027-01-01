/* Home (#home, #exam/<key>): any quiet prompts for today, what the exam holds and how long is left, three ways in (24h Panic, Today,
 * a 15-minute sprint), the compact 2-tile Exam Intelligence row (PYQ Proof + PYQ Analysis, zero pack fetches), the prerequisite map,
 * earlier-week recap chips, and a card per topic. Heavy charts and the Topics × paper matrix live on #analysis so #home stays fast and
 * calm. The scoreboard renders when topic packs are already loaded in memory (no eager full-exam fetch on #home). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.home = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), T = core("topicmap");
  const U = surf("ui"), C = surf("charts"), N = surf("nudge");
  const { esc } = R;

  /* the study toolkit: [route, name, what it is for, its role (the colour of its edge and icon)]. A tool the manifest lists in `coming` says so. */
  function countdown(app, exam) {
    const info = (app.manifest.exams || {})[exam], c = app.examClock(exam), d = info && (c.state === "before" || c.state === "today") ? c.days : null;
    if (d == null) return "";
    return "<b>" + (d === 0 ? "Today" : R.plural(d, "day") + " left") + "</b> until " + esc(info.label) + ".";
  }
  /** the one thing to do next: the first lesson not read yet, in core/select.js startOrder; then the first topic whose past questions are not done */
  function nextUp(app, st, exam, built) {
    const read = (m, s) => Object.prototype.hasOwnProperty.call(st.read || {}, S.readKey(m.id, s.id)), no = m => S.examTopics(app.manifest, exam).indexOf(m) + 1 + ". " + R.plain(m.short || m.name), started = Object.keys(st.read || {}).length > 0 || S.answers(st, { exam }).length > 0;
    for (const m of built) {
      const secs = app.data.sectionsOf(m.id), i = secs.findIndex(s => !read(m, s));
      if (i >= 0) return { href: app.href("topic.lesson", { id: m.id, section: secs[i].id }), started, what: no(m) + ", lesson " + (i + 1), more: R.plain(secs[i].title) + (secs[i].mins ? " · " + secs[i].mins + " min" : "") };
      if (S.topicProgress(st, m.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct < 80) return { href: app.href("topic.pyqs", { id: m.id }), started, what: no(m) + ": past questions", more: secs.length ? "The lessons are read. Now the real papers." : "Real questions from past papers." };
    }
    return built.length ? { href: app.href("mock"), started, what: "Sit a timed paper", more: "Every topic is done. See how it holds together." } : null;
  }
  function proofTile(app, exam, asked) {
    const coming = (app.manifest.coming || []).includes("proof");
    if (!asked || coming) return "";
    const b = app.data.backtest;
    const ok = b && Array.isArray(b.items) && b.items.length > 0 && (!b.exam || b.exam === exam);
    let bar = "", sub = "How earlier papers matched the newest one.";
    if (ok) {
      const items = b.items, total = items.reduce((a, i) => a + (+i.marks || 0), 0) || 1, by = {};
      items.forEach(i => { const k = ["direct", "twist", "multi", "new"].includes(i.cat) ? i.cat : "new"; by[k] = (by[k] || 0) + (+i.marks || 0); });
      const matched = total - (by.new || 0);
      bar = '<span class="nh-proofbar nh-proofbar-sm" aria-hidden="true">' + ["direct", "twist", "multi", "new"].filter(k => by[k] > 0).map(k => '<i data-cat="' + k + '" style="flex-grow:' + by[k] + '"></i>').join("") + "</span>";
      sub = S.pct(matched, total) + "% of newest paper matched earlier ones.";
    }
    return '<a class="nh-intel-card" href="' + esc(app.href("proof")) + '"><span class="nh-intel-top">' + U.icon("proof") + '<b>PYQ Proof</b></span>' + bar + '<span class="nh-intel-sub">' + esc(sub) + "</span></a>";
  }
  function analysisTile(app, exam, rows, asked) {
    if (!asked) return "";
    const E = (app.data.counts.exams || {})[exam] || {}, papers = (E.papers || []).length;
    const P = S.panicRanking(rows, 0.8);
    const sub = P.cut + " of " + rows.length + " topics carry 80% of marks" + (papers ? " · " + papers + " papers" : "") + ".";
    return '<a class="nh-intel-card" href="' + esc(app.href("analysis")) + '"><span class="nh-intel-top">' + U.icon("sheet") + '<b>PYQ Analysis</b></span><span class="nh-intel-sub">' + esc(sub) + "</span></a>";
  }
  const action = (href, cls, name, text, icon) => '<a class="nh-act ' + cls + '" href="' + esc(href) + '">' + U.icon(icon) + '<b>' + esc(name) + "</b><span>" + esc(text) + "</span></a>";

  const PAPERS_SHOWN = 6;
  /* every paper by date, newest first, from the counts alone (no question is loaded here). The reserved ones are the student's mock:
   * named, so they can be found when wanted, and behind the paper page's own "keep it unseen" question. */
  function papersHtml(app, exam) {
    const index = (((app.data.counts || {}).exams || {})[exam]) || {}, marks = index.paperMarks || {};
    const papers = S.papersOf((index.papers || []).map(paper => ({ paper })));
    if (!papers.length) return "";
    const kept = app.protectedPapers ? app.protectedPapers(exam) : [];
    const item = p => {
      const mock = kept.includes(p.paper);
      return '<li><a class="nh-chip"' + (mock ? " data-mock" : "") + ' href="' + esc(app.href("paper.topic", { paper: p.paper, id: "all" })) + '"><b>' + esc(p.paper) + "</b> <span>"
        + (mock ? "your mock" : marks[p.paper] ? R.fmt(marks[p.paper]) + " marks" : "") + "</span></a></li>";
    };
    const list = some => '<ul class="nh-paperlist">' + some.map(item).join("") + "</ul>";
    return '<section class="nh-papers"><h2>Past papers</h2><p class="nh-sub">Newest first, each in question order.' + (kept.length ? " Sit your mock before you read its questions anywhere." : "") + "</p>" + list(papers.slice(0, PAPERS_SHOWN))
      + (papers.length > PAPERS_SHOWN ? '<details class="nh-fold"><summary>Older papers <span class="nh-small nh-muted">' + (papers.length - PAPERS_SHOWN) + "</span></summary>" + list(papers.slice(PAPERS_SHOWN)) + "</details>" : "") + "</section>";
  }

  return {
    routes: ["home", "exam"],
    need: ctx => Promise.all([
      ctx.app.art ? ctx.app.art() : null,
      ctx.app.graphs ? ctx.app.graphs() : null,
      ctx.app.loadData && !(ctx.app.manifest.coming || []).includes("proof") ? ctx.app.loadData("js/data/backtest.js").catch(() => null) : null
    ]),
    /** @returns {{title: string, html: string, mount: function(Element): function(): void}} */
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, st = ctx.state, man = app.manifest, info = (man.exams || {})[exam];
      const topics = S.examTopics(man, exam), built = topics.filter(S.isReady), later = topics.length - built.length;
      const rows = C.weights(man, app.data.counts, exam), stats = S.stats(st, exam);
      const asked = rows.reduce((a, r) => a + r.pyqs, 0), marks = rows.reduce((a, r) => a + r.marks, 0);
      const name = man.short || man.subject || "Course", label = info ? info.label : exam === "all" ? "full course" : "";

      let h = '<div data-r="prompts"></div><section class="nh-hero">', top = "";
      /* the hub counts every question; say where the rest are, so the two numbers agree */
      const held = app.reservedPapers?.(exam).length ? Math.max(0, (+(((app.data.counts || {}).exams || {})[exam] || {}).pyqs || 0) - asked) : 0;
      const holds = built.length ? R.plural(built.length, "topic") + (asked ? ", " + R.plural(asked, "past question") + (held ? " to study" : "") + " (" + R.fmt(marks) + " marks)" + (held ? ", plus " + R.fmt(held) + " from the newest " + (app.reservedPapers(exam).length > 1 ? "papers" : "paper") + " kept for a mock" : "") : "") + (info && info.status !== "ready" ? ", still being written" : "") + "." : "";
      const order = S.startOrder(built, app.data.counts, exam, app.examClock(exam).days), up = nextUp(app, st, exam, order);
      /* in the last two weeks a first visit starts where the marks are, and is told why */
      const big = order !== built && up && !up.started && rows[0] && rows[0].marks ? "Start with " + R.plain(rows[0].short) + ": " + R.fmt(rows[0].marks) + " marks, the biggest topic." : "";
      top += '<p class="nh-sub nh-meta">' + [esc(holds), countdown(app, exam), esc(big)].filter(Boolean).join(" ") + "</p>";
      top += U.scopePill(app, exam);
      if (man.upsolve?.file && built.some(m => man.upsolve.topics?.[m.id])) {
        top += '<p class="nh-small"><a href="' + esc(app.href("upsolve")) + '">Upsolve</a> · Try unseen problems after the PYQs.</p>';
      }
      if (stats.answered) top += '<p class="nh-sofar">Covered <b>' + stats.answered + "</b> · Demonstrated <b>" + stats.correct + '</b> correct · <a href="' + esc(app.href("mistakes")) + '"><b>' + stats.mistakes + "</b> need revision</a></p>";
      const next = S.weakConcepts(st, S.conceptRows(man, app.data.toc, exam), ctx.now, 3).filter(w => st.bkt && st.bkt[w.key]);
      if (next.length) top += '<p class="nh-sub">Most worth a look next: ' + next.map(w => esc(app.data.conceptName(w.topic, w.concept))).join(", ") + ".</p>";
      h += T.cover({ name: app.artName(), kicker: man.subject || name, title: (name + " " + label).trim() + " study guide", html: top, next: up });
      h += C.marksRule(man, app.data.counts, app.data.toc, st, exam);
      h += '<div class="nh-actions">' + action(app.href("panic"), "nh-act-panic", "24h Panic", "Exam tomorrow? Start here.", "panic") + action(app.href("today"), "nh-act-today", "Today's plan", "What to study today, in order.", "today") + (asked ? action(app.href("sprint"), "nh-act-sprint", "15-minute sprint", "Six questions from your weak spots.", "sprint") : "") + "</div>";
      const intel = proofTile(app, exam, asked) + analysisTile(app, exam, rows, asked);
      if (intel) h += '<div class="nh-intel" role="region" aria-label="Exam intelligence">' + intel + "</div>";
      h += "</section>";
      if (exam === "et" && info?.status === "ready") {
        const clock = app.examClock(exam);
        if (clock.state === "undated") h += U.dateForm(app, exam, label, clock, false);
      }
      h += '<div data-r="score"></div>';

      h += C.conceptMap(app, st, exam);
      const earlier = built.filter(m => m.prior && m.recap);
      if (earlier.length) h += '<nav class="nh-recap-strip" aria-label="Recap earlier weeks"><span class="nh-micro">Recap earlier weeks</span>'
        + earlier.map(m => '<a class="nh-chip" href="' + esc(app.href("topic.recap", { id: m.id })) + '">' + esc(m.short || m.name) + "</a>").join("") + "</nav>";
      h += papersHtml(app, exam);
      h += built.length ? '<h2>Topics</h2><ul class="nh-tcs nh-topics">' + built.map(m => U.topicCard(app, m, st, exam)).join("") + "</ul>" + (later ? '<p class="nh-facts">' + R.plural(later, "more topic") + " will be added here.</p>" : "") : U.empty("No topics for this exam yet.");
      if (app.data.refreshers.length) h += '<h2>Short refreshers</h2><ul class="nh-list">' + app.data.refreshers.map(r => '<li><b>' + esc(r.title) + "</b><br><span class=\"nh-muted\">" + R.inline(r.summary || "") + "</span>" + (r.upgradesTo && S.isReady(app.data.topicMeta(r.upgradesTo)) ? ' <a href="' + esc(app.href("topic", { id: r.upgradesTo })) + '">Read the full lesson</a>' : "") + "</li>").join("") + "</ul>";

      return {
        title: man.subject || "Course", html: h,
        mount(root) {
          U.bindScope(root, app);
          U.bindDate(root, app, exam);
          const stopPrompts = N.mountPrompts(app, root.querySelector('[data-r="prompts"]'), exam);
          const board = root.querySelector('[data-r="score"]');
          /* show the scoreboard only when questions are already in memory: never trigger a full-exam pack fetch on #home */
          if (board && asked && S.answers(st, { exam, pyq: true }).length) {
            const loaded = (app.pyqsFor && app.pyqsFor(null, exam)) || [];
            if (loaded.length) board.innerHTML = N.scoreboard(app, exam);
          }
          C.bindMap(root, app, exam);
          return () => { stopPrompts(); };
        }
      };
    }
  };
});
