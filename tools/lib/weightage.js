"use strict";
const { isHeld } = require("../../engine/v1/core/quiz");
const { esc } = require("./study-html"), { questionsOf } = require("./seo-edge");
const { render } = require("./weightage-html");
const { hasSheet } = require("./sitemap");
const HUB = "important-topics/";
const sum = a => a.reduce((n, v) => n + v, 0);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const unique = a => [...new Set(a)];
const percent = (n, d) => (Math.floor((20000 * n + d) / (2 * d)) / 100).toFixed(2) + "%";

function dateKey(q, label) {
  if (/^\d{4}-\d{2}(-\d{2})?$/.test(q.date)) return q.date;
  const year = label.match(/\b20\d\d\b/);
  const month = label.match(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i);
  if (!year || !month) throw Error("Unknown sitting " + label);
  const m = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(month[0].toLowerCase()) / 3 + 1;
  return year[0] + "-" + String(m).padStart(2, "0");
}

function analyse(e, { rows, reserved }, ledger, edge) {
  const base = "/" + e.dir + "/", ids = new Set(), papers = new Map();
  let held = 0;
  const topics = rows.map(({ m, t, qs }) => {
    const patterns = new Map(), marks = new Map(), disputes = [];
    for (const q of qs) {
      const id = String(q.id);
      if (!q.id || ids.has(id)) throw Error("Bad ID " + e.id + "/" + id);
      ids.add(id);
      if (reserved.has(id)) continue;
      if (isHeld(q)) { held++; continue; }
      const label = e.legacy ? q.date || q.paper || q.exam : q.paper;
      const units = Math.round(q.marks * 100);
      if (!label || !Number.isSafeInteger(units) || units / 100 !== q.marks || units <= 0) throw Error("Check " + e.id + "/" + id);
      if (!papers.has(label)) papers.set(label, { label, date: dateKey(q, label), units: 0, count: 0 });
      const paper = papers.get(label);
      paper.units += units;
      paper.count++;
      marks.set(label, (marks.get(label) || 0) + units);
      const key = e.id + "/" + id;
      const disputed = ledger.has(key);
      const jump = e.dir === "mlt" ? "?pyq=" + id + "#t-" + m.id :
        e.dir === "pdsa" ? "#topic-" + m.id + "/pyqs/" + id : "#pyq/" + (q.uid || e.exam + ":" + id);
      const url = edge ? questionsOf(e) + id + "/" : base + jump;
      const item = { label, number: q.qno, units, disputed, url };
      if (disputed) disputes.push({ ...item, url: "/key-ledger/" + (edge ? key + "/" : "") });
      const name = (q.pattern || (e.legacy && (q.idea || q.concept)) || "").trim();
      if (!name) throw Error("Missing pattern " + key);
      if (!patterns.has(name)) patterns.set(name, []);
      patterns.get(name).push(item);
    }
    const groups = [...patterns].map(([name, items]) => {
      const freq = unique(items.map(x => x.label)).length;
      items.sort((a, b) => Number(a.disputed) - Number(b.disputed) || b.units - a.units || cmp(a.url, b.url));
      return { name, freq, count: items.length, sample: items[0] };
    }).sort((a, b) => b.freq - a.freq || b.count - a.count || cmp(a.name, b.name));
    return { id: m.id, name: m.name || m.title || t.name || m.id, marks, units: sum([...marks.values()]),
      groups, repeats: groups.filter(g => g.freq > 1), disputes, count: sum(groups.map(g => g.count)) };
  }).sort((a, b) => b.units - a.units || cmp(a.id, b.id));
  if (ids.size !== e.questions || !reserved.size || !papers.size || !topics.length) throw Error("Incomplete " + e.id);
  const sits = [...papers.values()].sort((a, b) => cmp(a.date, b.date) || cmp(a.label, b.label));
  const dates = unique(sits.map(p => p.date)), width = Math.min(3, Math.floor(dates.length / 2));
  if (!width) throw Error("Too few dates " + e.id);
  const recent = sits.filter(p => p.date >= dates.at(-width));
  const prior = sits.filter(p => p.date >= dates.at(-2 * width) && p.date < dates.at(-width));
  const total = sum(sits.map(p => p.units)), plans = [];
  let running = 0;
  for (const [i, t] of topics.entries()) {
    t.cells = sits.map(p => t.marks.get(p.label) || 0);
    t.share = percent(t.units, total);
    running += t.units;
    t.cumulative = percent(running, total);
    const windowShare = group => [sum(group.map(p => t.marks.get(p.label) || 0)), sum(group.map(p => p.units))];
    const [a, b] = windowShare(prior), [c, d] = windowShare(recent);
    t.trend = c * b > a * d ? "Rising" : c * b < a * d ? "Fading" : "Flat";
    t.before = percent(a, b);
    t.after = percent(c, d);
    for (const target of [40, 80]) {
      if (running * 100 < target * total || plans.some(x => x.target === target)) continue;
      const hits = sits.filter((p, j) => 100 * sum(topics.slice(0, i + 1).map(x => x.cells[j])) >= target * p.units).length;
      plans.push({ target, size: i + 1, share: t.cumulative, hits });
    }
    delete t.marks;
  }
  return { e, base, topics, sits, total, plans, width, held, reserved: reserved.size,
    count: sum(sits.map(p => p.count)), repeats: sum(topics.map(t => t.repeats.length)),
    disputes: sum(topics.map(t => t.disputes.length)) };
}

function guides(ready, read, load, entries, edge) {
  const ledger = new Set(entries.map(x => x.exam + "/" + x.id));
  const exams = ready.map(e => analyse(e, load(e), ledger, edge));
  if (sum(exams.map(x => x.disputes)) !== entries.length) throw Error("Weightage ledger mismatch");
  const subjects = exams.filter(x => x.e.exam === "et").map(et => ({
    et, quizzes: exams.filter(x => x.e.subject === et.e.subject && x !== et), rel: et.e.subject + "/" + HUB
  }));
  const files = render(subjects, percent);
  function insert(file, anchor, link) {
    const html = read(file);
    if (html.split(anchor).length !== 2) throw Error("Check weightage link in " + file);
    files.set(file, html.replace(anchor, () => link + anchor));
  }
  insert("index.html", '<a href="/guide/">How to use nerdhub', '<a href="/important-topics/">Exam weightage →</a>');
  // The stored formula sheets do not name these pages: a build without question packs has none.
  for (const { et, rel } of subjects) if (hasSheet(et.e.subject)) insert(et.e.subject + "/formula-sheet/index.html",
    '<a href="/tools/grade/' + et.e.subject + '/">Grade Calculator</a>', '<a href="/' + rel + '">Important Topics</a>');
  for (const { et, quizzes, rel } of subjects) for (const { e } of [et, ...quizzes]) {
    const link = '<a href="/' + rel + (e.exam === "et" ? "" : "#" + e.exam) + '">' + esc(e.short) + ' important topics and exam weightage</a>';
    insert(e.dir + "/index.html", "</body>", '<p style="text-align:center;padding:1rem 1rem 6rem">' + link + "</p>\n");
  }
  return files;
}

function addGuides(tree, files) {
  const { ready, exams } = require("./catalog");
  const { load } = require("../build-search");
  const entries = require("./key-ledger").readEntries(tree, exams);
  const edge = require("node:fs").existsSync(__dirname + "/seo-build.js");
  const pages = guides(ready, tree.read, e => load(e.dir, tree, false), entries, edge);
  for (const [file, html] of pages) files.set(file, html);
  // With the edge patch, seo-build publishes the index including the existing static child.
  if (!edge) files.set("sitemap-index.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://nerdhub.tech/sitemap.xml</loc></sitemap></sitemapindex>\n');
}
module.exports = { analyse, guides, addGuides };
