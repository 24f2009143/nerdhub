/* The pictures a subject gets for nothing: the topic map, marks by topic, and the topics x paper table. All of them are computed
 * from what every subject already ships (the manifest, the generated counts and the question packs), so a new subject needs no code.
 * Only the map needs hand-written data, manifest.conceptMap, and is left out without it:
 *
 *   conceptMap: {
 *     wide:  {w, h, at: {<topicId>: [x, y]}},          where each circle sits on a wide screen
 *     tall?: {w, h, at: {...}},                        the same on a phone (the wide one is used without it)
 *     nodes: {<topicId>: [short mark, label]},         the name under the circle (its number is written inside)
 *     edges: [[fromTopicId, toTopicId, label?]]        an arrow points to the topic that builds on the other
 *   }
 *
 * Pure: data in, strings out. Every string from data is escaped. Colours are classes; surfaces.css gives them the tokens. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.charts = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), M = core("momentum"), T = core("topicmap");
  const U = surf("ui");
  const { esc } = R;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

  /** the built topics of an exam with their past-question weight, heaviest first */
  function weights(manifest, counts, exam) {
    const index = counts?.exams?.[exam] || {};
    const C = index.studyTopics || index.topics || {};
    return S.examTopics(manifest, exam).filter(S.isReady)
      .map(m => ({ id: m.id, name: m.name, short: m.short || m.name, marks: +(C[m.id] || {}).marks || 0, pyqs: +(C[m.id] || {}).pyqs || 0 }))
      .sort((a, b) => b.marks - a.marks || (a.name < b.name ? -1 : 1));
  }

  /** the marks rule: the exam drawn to scale on one hairline (core/topicmap.js draws it) */
  function marksRule(manifest, counts, toc, state, exam) {
    const by = {}, all = manifest.topics || [];
    weights(manifest, counts, exam).forEach(r => { by[r.id] = r; });
    return T.scale(S.examTopics(manifest, exam).map((m, i) => ({ num: i + 1, name: R.plain(m.short || m.name), marks: (by[m.id] || {}).marks, pct: S.topicProgress(state, m.id, { toc, counts, exam }).pct, color: "var(--nh-topic-" + (Math.max(0, all.findIndex(x => x.id === m.id)) % 13 + 1) + ")" })));
  }

  /** horizontal bars, one per row, with marks, share and question count in words. rows: [{name, marks, pyqs, href?}] heaviest first */
  function bars(rows) {
    const list = (rows || []).filter(r => r.marks > 0);
    if (!list.length) return "";
    const total = list.reduce((a, r) => a + r.marks, 0), max = Math.max.apply(null, list.map(r => r.marks));
    return '<ol class="nh-mb">' + list.map(r => "<li>"
      + (r.href ? '<a class="nh-mb-name" href="' + esc(r.href) + '">' + R.inline(r.name) + "</a>" : '<span class="nh-mb-name">' + R.inline(r.name) + "</span>")
      + '<span class="nh-mb-track" aria-hidden="true"><i style="width:' + Math.max(2, Math.round(100 * r.marks / max)) + '%"></i></span>'
      + '<span class="nh-mb-val"><b>' + esc(R.fmt(r.marks)) + "</b> " + (r.marks === 1 ? "mark" : "marks") + " · " + Math.round(100 * r.marks / total) + "% · " + esc(R.plural(r.pyqs, "question")) + "</span></li>").join("") + "</ol>";
  }

  /**
   * Marks per topic per paper, oldest paper first, at most the newest `limit` papers. Only papers with a readable date count.
   * @returns {{papers: {paper: string, top: string, bottom: string}[], rows: object[], max: number}|null} null with fewer than two dated papers
   */
  function paperMatrix(topics, pyqs, limit) {
    const dated = S.papersOf(pyqs).filter(p => !isNaN(p.time)).sort((a, b) => a.time - b.time).slice(-(limit || 12));
    if (dated.length < 2) return null;
    const col = new Map(dated.map((p, i) => [p.paper, i])), by = new Map();
    (pyqs || []).forEach(q => {
      const i = col.get(q.paper);
      if (i === undefined || !q.topic) return;
      if (!by.has(q.topic)) by.set(q.topic, dated.map(() => 0));
      by.get(q.topic)[i] += +q.marks || 0;
    });
    const rows = (topics || []).filter(t => by.has(t.id)).map(t => { const cells = by.get(t.id); return { id: t.id, name: t.name, short: t.short, cells, appears: cells.filter(v => v > 0).length }; });
    if (!rows.length) return null;
    const month = p => { const d = new Date(p.time); return MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    const seen = {};
    dated.forEach(p => { seen[month(p)] = (seen[month(p)] || 0) + 1; });
    const papers = dated.map(p => { const d = new Date(p.time); return { paper: p.paper, top: (seen[month(p)] > 1 ? d.getUTCDate() + " " : "") + MONTHS[d.getUTCMonth()], bottom: String(d.getUTCFullYear()) }; });
    return { papers, rows, max: Math.max.apply(null, rows.map(r => Math.max.apply(null, r.cells))) };
  }
  const level = (v, max) => (v <= 0 ? 0 : v / max <= 0.34 ? 1 : v / max <= 0.62 ? 2 : 3);
  /** the table for paperMatrix(); hrefOf(topicId) gives each row its link; cellHref(topicId, paper), when given, makes each square with
   * marks in it open exactly those questions */
  function heatTable(m, hrefOf, cellHref) {
    if (!m) return "";
    return '<div class="nh-tw nh-heatwrap" tabindex="0" role="region" aria-label="Marks by topic and paper"><table class="nh-heat"><thead><tr><th scope="col">Topic</th>'
      + m.papers.map(p => '<th scope="col">' + esc(p.top) + "<br>" + esc(p.bottom) + "</th>").join("") + '<th scope="col">Papers</th></tr></thead><tbody>'
      + m.rows.map(r => '<tr><th scope="row"><a href="' + esc(hrefOf(r.id)) + '">' + esc(r.short) + "</a></th>"
        + r.cells.map((v, i) => '<td class="nh-h' + level(v, m.max) + '">' + (!v ? "" : cellHref ? '<a href="' + esc(cellHref(r.id, m.papers[i].paper)) + '" aria-label="' + esc(r.short + ", " + m.papers[i].paper + ": " + R.fmt(v) + (v === 1 ? " mark" : " marks")) + '">' + esc(R.fmt(v)) + "</a>" : esc(R.fmt(v))) + "</td>").join("")
        + "<td><b>" + r.appears + "/" + m.papers.length + "</b></td></tr>").join("") + "</tbody></table></div>";
  }

  /* ---------- the topic map ---------- */
  function graphOf(app) {
    const cm = app.manifest.conceptMap;
    if (cm && cm.wide && cm.wide.at) return { ...cm, auto: false };
    const ext = typeof self !== "undefined" && self.NHGraphs;
    const key = app.artName ? app.artName() : app.manifest.slug;
    const edges = (cm && Array.isArray(cm.edges) && cm.edges.length) ? cm.edges : (ext && (ext[key] || ext[app.manifest.slug])) || null;
    return edges && edges.length ? { edges, nodes: (cm && cm.nodes) || {}, auto: true } : null;
  }
  /** the "How the topics connect" panel, or "" when neither manifest.conceptMap nor NHGraphs has edges for this course */
  function conceptMap(app, state, exam) {
    const cm = graphOf(app);
    if (!cm) return "";
    const names = cm.nodes || {}, all = app.manifest.topics || [], next = S.examTopics(app.manifest, exam);
    const nodes = weights(app.manifest, app.data.counts, exam).filter(t => cm.auto || own(cm.wide.at, t.id)).map(t => ({
      id: t.id, num: next.findIndex(m => m.id === t.id) + 1, name: (names[t.id] && names[t.id][1]) || t.short, marks: t.marks, href: U.topicHref(app, t.id),
      color: "var(--nh-topic-" + (Math.max(0, all.findIndex(m => m.id === t.id)) % 13 + 1) + ")", pct: S.topicProgress(state, t.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct }));
    const up = next.map(m => nodes.find(n => n.id === m.id)).find(n => n && n.pct < 100);
    const auto = cm.auto || exam === "et", flag = nodes.some(n => n.pct > 0) ? "Next" : "Start here";
    const map = T.draw({ nodes, edges: cm.edges, wide: auto ? null : cm.wide, tall: auto ? null : cm.tall, next: up && up.id, flag });
    const key = auto ? '<div class="nh-map-key">' + nodes.slice().sort((a, b) => a.num - b.num).map(n =>
      '<a data-map="' + esc(n.id) + '" href="' + esc(n.href) + '" style="--tc:' + esc(n.color) + '"><b>' + n.num + '</b>' + esc(n.name) + '</a>').join("") + "</div>" : "";
    const start = auto && up ? '<a class="nh-map-start" data-map="' + esc(up.id) + '" href="' + esc(up.href) + '">' + flag + " · " + up.num + " " + esc(up.name) + "</a>" : "";
    return map && '<section class="nh-panel nh-mapbox"' + (auto ? ' data-auto-map="1"' : "") + '><h2>How the topics connect</h2>'
      + '<div class="nh-map-guide"><p class="nh-small nh-muted">Select a topic to trace its prerequisites.</p>' + start + "</div>"
      + map + key + '<div class="nh-mapinfo" data-r="mapinfo" aria-live="polite" hidden></div></section>';
  }
  /** what a tap on a map circle says: the topics to learn before it, in order, where to start inside it, and the way in */
  function learnPanel(app, state, exam, id) {
    const m = app.data.topicMeta(id);
    if (!m) return "";
    const cm = graphOf(app);
    const mine = new Set(S.examTopics(app.manifest, exam).filter(S.isReady).map(t => t.id));
    const man = cm && cm.auto ? { ...app.manifest, conceptMap: { edges: cm.edges } } : app.manifest;
    const first = M.learnOrder(man, id).filter(t => mine.has(t));
    const pct = t => S.topicProgress(state, t, { toc: app.data.toc, counts: app.data.counts, exam }).pct;
    const nameOf = t => { const x = app.data.topicMeta(t); return x.short || x.name; };
    const concepts = ((app.data.toc || {})[id] || {}).concepts || {};
    const marks = c => (exam === "all" ? Object.keys(c.marks || {}).reduce((a, e) => a + (+c.marks[e] || 0), 0) : +(c.marks || {})[exam] || 0);
    const top = Object.keys(concepts).map(k => ({ name: concepts[k].name || k, marks: marks(concepts[k]) })).filter(c => c.marks > 0).sort((a, b) => b.marks - a.marks)[0];
    let h = "<h3>" + esc(m.short || m.name) + "</h3>";
    if (first.length) {
      h += '<p class="nh-small">Learn ' + (first.length === 1 ? "this first" : "these first, in this order") + ':</p><ol class="nh-path">' + first.map(t => '<li><a href="' + esc(U.topicHref(app, t)) + '">' + esc(nameOf(t)) + '</a> <span class="nh-small nh-muted">' + pct(t) + "% ready</span></li>").join("")
        + '<li data-here="1"><b>Then ' + esc(nameOf(id)) + '</b> <span class="nh-small nh-muted">' + pct(id) + "% ready</span></li></ol>";
    } else h += '<p class="nh-small">A starting topic: nothing has to come before it.</p>';
    if (top) h += '<p class="nh-small">Inside it, start with <b>' + R.inline(top.name) + "</b>, worth " + R.fmt(top.marks) + " past marks.</p>";
    return h + U.learnFirst(m) + '<div class="nh-row"><a class="nh-btn nh-btn-primary nh-btn-sm" href="' + esc(U.topicHref(app, id)) + '">Open ' + esc(nameOf(id)) + "</a></div>";
  }
  /** a plain tap on a circle highlights its connected path and shows the panel under the map; with a modifier key it is still a link */
  function bindMap(root, app, exam) {
    const box = root.querySelector(".nh-mapbox");
    if (!box) return;
    let selected = "";
    function focus(id) {
      if (!id) {
        box.removeAttribute("data-focus");
        box.querySelectorAll("[data-rel],[data-chosen]").forEach(x => { x.removeAttribute("data-rel"); x.removeAttribute("data-chosen"); });
        return;
      }
      box.setAttribute("data-focus", id);
      const keep = new Set([id]), links = [...box.querySelectorAll(".nh-map-e [data-from]")];
      links.forEach(e => e.removeAttribute("data-rel"));
      // Follow each direction separately, so a shared parent does not light unrelated siblings.
      for (const dir of ["from", "to"]) {
        const seen = new Set([id]);
        for (const here of seen) for (const edge of links) {
          if (edge.dataset[dir] !== here) continue;
          const other = edge.dataset[dir === "from" ? "to" : "from"];
          edge.setAttribute("data-rel", dir === "from" ? "out" : "in");
          seen.add(other); keep.add(other);
        }
      }
      box.querySelectorAll(".nh-map-l [data-from]").forEach(t => {
        if (keep.has(t.dataset.from) && keep.has(t.dataset.to)) t.setAttribute("data-rel", "on");
        else t.removeAttribute("data-rel");
      });
      box.querySelectorAll("[data-map]").forEach(x => {
        const mid = x.getAttribute("data-map");
        x.setAttribute("data-chosen", String(mid === id));
        if (keep.has(mid)) x.setAttribute("data-rel", mid === id ? "self" : "near");
        else x.removeAttribute("data-rel");
      });
    }
    const preview = e => {
      const node = e.target.closest?.("[data-map]");
      if (!selected && node && e.pointerType !== "touch" && box.dataset.focus !== node.dataset.map) focus(node.dataset.map);
    };
    const clear = e => {
      if (!selected && !e.relatedTarget?.closest?.("[data-map]")) focus("");
    };
    box.addEventListener("pointerover", preview);
    box.addEventListener("pointerout", clear);
    box.addEventListener("focusin", preview);
    box.addEventListener("focusout", clear);
    box.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest("[data-map]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const id = a.getAttribute("data-map"), out = box.querySelector('[data-r="mapinfo"]');
      if (selected === id) { selected = ""; focus(""); out.hidden = true; return; }
      selected = id;
      focus(id);
      out.innerHTML = learnPanel(app, app.store.get(), exam, id);
      out.hidden = false;
      app.math(out);
      if (out.scrollIntoView) out.scrollIntoView({ block: "nearest" });
    });
    box.addEventListener("keydown", e => {
      if (e.key === "Escape" && box.hasAttribute("data-focus")) {
        selected = ""; focus("");
        const out = box.querySelector('[data-r="mapinfo"]');
        if (out) out.hidden = true;
      }
    });
  }

  return { marksRule, weights, bars, paperMatrix, heatTable, conceptMap, learnPanel, bindMap };
});
