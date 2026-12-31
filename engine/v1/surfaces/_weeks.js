/* Past marks by course week, for PYQ Analysis and PYQ Proof. Only those two pages load it. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.weeks = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc } = R;

  /**
   * Past-paper marks and questions by course week. No question is tagged with a week, so a topic that spans several weeks is shared equally
   * between them, and the weeks add up to the total. A topic whose week is not confirmed is counted apart.
   * @param {object[]} topics manifest topics @param {{id: string, marks: number, pyqs: number}[]} rows one per topic
   * @returns {{weeks: {week: number, marks: number, pyqs: number, ids: string[]}[], unconfirmed: {marks: number, pyqs: number, ids: string[]}, total: number}|null}
   */
  function weights(topics, rows) {
    const meta = new Map((topics || []).map(t => [t.id, t])), list = (topics || []).filter(t => (t.weeks || []).length);
    if (!list.length) return null;
    const by = new Map(), unconfirmed = { marks: 0, pyqs: 0, ids: [] };
    list.filter(t => !t.weeksUnconfirmed).forEach(t => t.weeks.forEach(w => by.set(w, { week: w, marks: 0, pyqs: 0, ids: [] })));
    let total = 0;
    (rows || []).slice().sort((a, b) => b.marks - a.marks).forEach(r => {
      const t = meta.get(r.id), marks = +r.marks || 0, pyqs = +r.pyqs || 0;
      if (!t || (!marks && !pyqs)) return;
      total += marks;
      if (t.weeksUnconfirmed || !(t.weeks || []).length) { unconfirmed.marks += marks; unconfirmed.pyqs += pyqs; unconfirmed.ids.push(t.id); return; }
      t.weeks.forEach(w => { const x = by.get(w), n = t.weeks.length; x.marks += marks / n; x.pyqs += pyqs / n; x.ids.push(t.id); });
    });
    return { weeks: Array.from(by.values()).sort((a, b) => a.week - b.week), unconfirmed, total };
  }
  /** Where the past marks came from, week by week (weights() above): the three heaviest weeks stand out. "" where the course
   * has no week map. rows: [{id, marks, pyqs}], one per topic. */
  function panel(app, exam, rows, title) {
    const topics = S.examTopics(app.manifest, exam), W = weights(topics, rows);
    if (!W || !W.total) return "";
    const head = '<section class="nh-weeks" aria-label="' + esc(title) + '"><h2>' + esc(title) + "</h2>";
    if (!W.weeks.length) return head + '<p class="nh-small nh-muted">The weeks of this course could not be confirmed from the course page and slides, so there is no week-by-week split.</p></section>';
    const share = n => S.pct(n, W.total) + "%", num = n => R.fmt(Math.round(n));
    const link = id => { const m = app.data.topicMeta(id); return '<a href="' + esc(U.topicHref(app, id)) + '">' + esc((m && (m.short || m.name)) || id) + "</a>"; };
    const by = new Map(W.weeks.map(x => [x.week, x])), all = ((app.manifest.exams || {})[exam] || {}).weeks || [];
    const list = (all.length ? all : W.weeks.map(x => x.week)).map(n => by.get(n) || { week: n, marks: 0, pyqs: 0, ids: [] });
    const max = Math.max.apply(null, list.map(x => x.marks)), top = new Set(list.filter(x => x.marks > 0).sort((a, b) => b.marks - a.marks).slice(0, 3).map(x => x.week));
    const blocks = [[1, 4], [5, 8], [9, 12]].map(b => ({ b, rows: list.filter(x => x.week >= b[0] && x.week <= b[1]) })).filter(x => x.rows.length);
    const u = W.unconfirmed;
    let h = head;
    if (blocks.length > 1) h += '<ul class="nh-stats">' + blocks.map(x => "<li><b>" + share(x.rows.reduce((a, r) => a + r.marks, 0)) + "</b><span>weeks " + x.b[0] + " to " + x.b[1] + "</span></li>").join("") + (u.marks ? "<li><b>" + share(u.marks) + "</b><span>week unconfirmed</span></li>" : "") + "</ul>";
    h += '<ol class="nh-mb nh-wkb">' + list.map(x => '<li data-week="' + x.week + '"' + (top.has(x.week) ? ' data-top="true"' : "") + '><b class="nh-wkb-w">W' + x.week + '</b><span class="nh-mb-track" aria-hidden="true"><i style="width:' + (x.marks ? Math.max(2, Math.round((100 * x.marks) / max)) : 0) + '%"></i></span>'
      + '<span class="nh-mb-val">' + (x.ids.length ? "<b>" + num(x.marks) + "</b> marks · " + share(x.marks) + " · " + num(x.pyqs) + " qs" : by.has(x.week) ? "no marks" : "no confirmed topic") + "</span>"
      + (x.ids.length ? '<span class="nh-wkb-t">' + x.ids.map(link).join(" · ") + "</span>" : "") + "</li>").join("") + "</ol>";
    if (u.ids.length) h += '<p class="nh-small nh-wkb-u"><b>Week unconfirmed:</b> ' + num(u.marks) + " marks (" + share(u.marks) + "), " + num(u.pyqs) + " questions, from " + u.ids.map(link).join(" · ") + ".</p>";
    return h + '<p class="nh-small nh-muted">Questions are not tagged by week: a topic taught over several weeks has its marks and questions shared equally between them. This describes our question bank, not official exam weight.</p></section>';
  }

  return { weights, panel };
});
