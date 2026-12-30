/* PYQ Analysis (#analysis): exam-wide mark weighting, Pareto 80% cut, question-type mix, and the lazy Topics × paper heatmap.
 * First paint reads only manifest.js and counts.js (zero question-pack fetches); the heatmap loads packs on demand so the course
 * overview (#home) stays fast and focused. Describes our question bank, not official exam weight. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.analysis = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui"), C = surf("charts");
  const { esc } = R;

  function typeMix(counts, exam) {
    const E = counts && counts.exams && counts.exams[exam];
    const T = (E && E.topics) || {}, by = {};
    Object.keys(T).forEach(id => {
      const types = (T[id] && T[id].types) || {};
      Object.keys(types).forEach(k => { by[k] = (by[k] || 0) + (+types[k] || 0); });
    });
    const rows = Object.keys(by).filter(k => by[k] > 0).sort((a, b) => by[b] - by[a]);
    if (!rows.length) return "";
    const total = rows.reduce((a, k) => a + by[k], 0);
    return "<h2>Marks by question type</h2>"
      + '<div class="nh-proofbar nh-typemix" aria-hidden="true">' + rows.map((k, i) => '<i data-mix="' + (i % 4) + '" style="flex-grow:' + by[k] + '"></i>').join("") + "</div>"
      + '<ul class="nh-intel-legend">' + rows.map((k, i) => '<li data-mix="' + (i % 4) + '"><b>' + esc(k) + "</b> " + R.fmt(by[k]) + " marks (" + S.pct(by[k], total) + "%)</li>").join("") + "</ul>";
  }

  function blocks(app, exam) {
    const E = (app.data.counts.exams || {})[exam], info = (app.manifest.exams || {})[exam];
    if (!E || !E.blocks || !info || !info.newWeeks || !info.newWeeks.length) return "";
    const keys = Object.keys(E.blocks);
    if (!keys.length) return "";
    return '<p class="nh-facts">Past-paper marks by block of weeks: ' + keys.map(k => "weeks " + esc(k.replace("-", " to ")) + ": " + R.fmt(E.blocks[k])).join(" · ") + ". This describes our question bank, not official exam weight.</p>";
  }

  return {
    routes: ["analysis"],
    need: () => null,
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, st = ctx.state, man = app.manifest;
      const rows = C.weights(man, app.data.counts, exam);
      const asked = rows.reduce((a, r) => a + r.pyqs, 0);
      const marks = rows.reduce((a, r) => a + r.marks, 0);
      const E = (app.data.counts.exams || {})[exam] || {};
      const papers = (E.papers || []).length;
      const P = S.panicRanking(rows, 0.8);
      const paretoPct = P.total ? Math.round((100 * P.rows.slice(0, P.cut).reduce((a, r) => a + r.marks, 0)) / P.total) : 0;

      let h = U.examHead(app, exam, "PYQ Analysis", "analysis", "Where past-paper marks sit across topics, question types, and sittings. Describes our question bank, not official exam weight.") + U.scopePill(app, exam);
      if (!asked) {
        return {
          title: "PYQ Analysis",
          html: h + U.notice("No past-paper counts are loaded for this exam yet. Open a topic to read lessons or practice questions.") + '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Back to course</a></p>',
          mount: root => U.bindScope(root, app)
        };
      }
      h += U.stats([
        [String(asked), "past questions"],
        [R.fmt(marks), "marks"],
        [papers ? String(papers) : String(rows.length), papers ? "papers" : "topics"],
        [P.cut + " of " + rows.length, "topics carry " + paretoPct + "%"]
      ]);
      h += C.marksRule(man, app.data.counts, app.data.toc, st, exam);
      h += '<div class="nh-intel-note"><a class="nh-btn nh-btn-sm" href="' + esc(app.href("proof")) + '">Open PYQ Proof →</a> <a class="nh-btn nh-btn-sm nh-btn-quiet" href="' + esc(app.href("panic")) + '">24h Panic ranking</a></div>';
      const chart = C.bars(rows.map(r => ({ name: r.name, marks: r.marks, pyqs: r.pyqs, href: U.topicHref(app, r.id) })));
      if (chart) h += "<h2>Marks by topic</h2>" + chart + blocks(app, exam);
      h += typeMix(app.data.counts, exam);
      h += '<section data-r="heat"><h2>Topics × paper (marks)</h2><p class="nh-small nh-muted">Loading paper matrix…</p></section>';

      return {
        title: "PYQ Analysis",
        html: h,
        mount(root) {
          U.bindScope(root, app);
          const host = root.querySelector('[data-r="heat"]');
          let alive = true;
          app.ensureExam(exam).then(() => {
            if (!alive || !host) return;
            const m = C.paperMatrix(rows, (app.searchable || app.pyqsFor)(null, exam), 12);
            const table = C.heatTable(m, id => U.topicHref(app, id), (id, paper) => app.href("paper.topic", { paper, id }));
            host.innerHTML = table
              ? "<h2>Topics × paper (marks)</h2>" + table + '<p class="nh-facts">Tap any square to open those exact questions. A stronger tint means more marks from that topic in that paper.</p>'
              : "<h2>Topics × paper (marks)</h2>" + '<p class="nh-small nh-muted">Need at least two dated papers to draw the matrix.</p>';
          }, () => {
            if (alive && host) host.innerHTML = "<h2>Topics × paper (marks)</h2>" + '<p class="nh-small nh-muted">Paper matrix is unavailable offline until you open a few topics.</p>';
          });
          return () => { alive = false; };
        }
      };
    }
  };
});
