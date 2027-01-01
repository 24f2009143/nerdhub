"use strict";
const { esc } = require("./study-html");
const L = require("./static-lesson");
const { isHeld } = require("../../engine/v1/core/quiz");
const { route } = require("./seo-edge");
const letter = i => String.fromCharCode(65 + i);
const code = x => x ? "<pre><code>" + esc(x.code || x) + "</code></pre>" : "";
const table = x => x?.rows ? L.table(x.head || [], x.rows.map(row => row.cells || row)) : "";
const list = (items, tag = "ol") => items.length ? "<" + tag + ">" + items.map(x => "<li>" + x + "</li>").join("") + "</" + tag + ">" : "";
// MLT's authored fragments and audited drawings are the only preformatted inputs.
function markup(html) {
  if (/<\s*(?:script|iframe|embed|object|style|link|base|form|foreignObject)\b|\son\w+\s*=|(?:href|src)\s*=\s*["']?(?!["']?#)/i.test(html)) throw Error("Active question markup");
  return html;
}
function answer(q) {
  const k = q.key;
  if (q.num) return String(q.num.ans) + (q.num.tol ? " ± " + q.num.tol : "");
  if (k?.show != null) return k.show;
  if (k?.lo != null) return k.lo + " to " + k.hi;
  const format = value => [].concat(value ?? []).map(x =>
    q.options?.length && typeof x === "number" ? letter(x) : x).join(", ");
  return [format(k?.opts || k), ...[q.altKey, ...(q.alsoKey || []), ...(k?.alt || [])].filter(Boolean).map(format)]
    .filter(Boolean).join(" or ") || "No confirmed key. See the reasoning below.";
}
function fragments(q, mlt, drawings) {
  const s = q.sol, note = s?.keyNote;
  if (!(q.stem || q.wording) || !(s?.steps?.length || s?.method)) throw Error("Missing working for " + q.id);
  const rich = text => text == null || text === "" ? "" : mlt ? markup(String(text)) : L.rich(String(text)).replace(/<button type="button" class="nh-copy"[^>]*>Copy<\/button>/g, "");
  const fig = x => x ? "<figure>" + markup(x.svg || drawings.figSVG(x)) + (x.caption ? "<figcaption>" + esc(x.caption) + "</figcaption>" : "") + "</figure>" : "";
  const options = (q.options || []).map((o, i) => rich(typeof o === "string" ? o : o.md || o.text || o.t) +
    (o.tree ? markup(drawings.treeSVG(o.tree, { dx: 34, dy: 48, alt: o.alt || "tree option" })) : "") +
    (q.optionFigures?.[i] ? fig({ svg: q.optionFigures[i] }) : ""));
  const question = rich(q.context || q.parent?.text) + rich(q.parent?.figureNote) + rich(q.stem || q.wording) +
    code(q.code) + table(q.table) + fig(q.figure || q.fig) + rich(q.figureNote || q.figNote) +
    (options.length ? '<ol type="A">' + options.map(x => "<li>" + x + "</li>").join("") + "</ol>" : "");
  const solution = (note ? "<h3>Official key</h3>" + rich(note.official) + "<h3>Independent result</h3>" + rich(note.verified) + rich(note.why)
    : "<p><b>Answer</b> " + esc(answer(q)) + "</p>") +
    [s.warn, s.asked, s.given, s.clue, s.first, s.idea, s.method].map(rich).join("") +
    code(s.code) + fig(s.figure || s.fig) + list((s.steps || []).map(rich)) + table(s.trace) + table(s.trace2) +
    [s.range, s.verify, s.rule].map(rich).join("");
  const explanations = { ...(s.optionNotes || s.opts || s.optWhy || {}), ...s.choiceAnalysis };
  const choices = Object.entries(explanations).map(([key, x]) =>
    "<b>" + esc(s.optWhy ? letter(+key) : key) + ".</b> " + rich(x?.why ?? x?.md ?? x));
  // Some packs supply only a worked derivation. Identify excluded choices from
  // the verified result, without inventing a reason or trusting a disputed key.
  const accepted = note?.answer || q.key;
  if (options.length && Array.isArray(accepted) && accepted.every(Number.isInteger) && !q.alsoKey && !q.altKey) {
    for (let i = 0; i < options.length; i++) {
      if (!accepted.includes(i) && !explanations[s.optWhy ? i : letter(i)]) {
        choices.push("<b>" + letter(i) + ".</b> Excluded by the " + (note?.answer ? "independent result" : "answer key") + " above.");
      }
    }
  }
  const notes = list(choices, "ul") +
    list((s.slips || []).map(x => esc(x.answer) + " — " + rich(x.why)), "ul") +
    [s.others, s.other, s.trap].map(rich).join("");
  return { question, solution, notes };
}
function sitting(e, q) {
  if (e.dir === "mlt") return q.exam + (q.year && !String(q.exam).includes(q.year) ? " " + q.year : "");
  return e.legacy ? q.date || q.paper || q.exam : q.paper;
}
function collect(e, data, ledger, drawings) {
  const home = "/" + e.dir + "/", base = home + (e.legacy ? "q2/" : "") + "questions/";
  const ids = new Map(), groups = new Map(), pages = new Map();
  const topics = data.rows.map(({ m, t, qs }) => {
    const title = m.name || m.title || t.name || m.id;
    const items = [];
    for (const q of qs) {
      const id = String(q.id), url = base + id + "/";
      if (data.reserved.has(id) || isHeld(q)) continue;
      if (!q.id || !route.test(url) || ids.has(id)) throw Error("Invalid or ambiguous ID " + url);
      const jump = home + (e.dir === "mlt" ? "?pyq=" + id + "#t-" + m.id :
        e.dir === "pdsa" ? "#topic-" + m.id + "/pyqs/" + id : "#pyq/" + (q.uid || e.exam + ":" + id));
      const entry = ledger.get(e.id + "/" + id);
      const row = { q, id, url, jump, entry, topic: title, paper: sitting(e, q), number: q.qno };
      if (!row.paper || !row.number) throw Error("Missing sitting " + url);
      ids.set(id, row);
      items.push(row);
    }
    return { title, items, why: m.why || m.blurb || t.tagline, lessons: (t.sections || []).map(s => s.title).filter(Boolean) };
  });
  // Resolve only within this exam's eligible set. Never expose a held repeat target.
  for (const row of ids.values()) {
    let anchor = row;
    const visited = new Set();
    while (anchor.q.repeatOf) {
      const target = ids.get(String(anchor.q.repeatOf).split(":").pop());
      if (!target) break;
      if (visited.has(target)) throw Error("Circular repeat " + row.url);
      visited.add(target);
      anchor = target;
    }
    const q = anchor.q;
    const signature = JSON.stringify([q.type, q.stem || q.wording, q.context || q.parent?.text, q.options,
      q.code, q.table, q.fig, q.figure, q.optionFigures, q.figureNote, q.key, q.num, q.sol.keyNote]);
    if (!groups.has(signature)) groups.set(signature, []);
    groups.get(signature).push(row);
  }
  const winners = [...groups.values()].map(group => {
    group.sort((a, b) => Number(!!a.q.repeatOf) - Number(!!b.q.repeatOf) || a.id.localeCompare(b.id));
    const [first, ...copies] = group;
    first.copies = copies;
    for (const x of copies) pages.set(x.url, { to: first.url + "#id-" + x.id });
    return first;
  });
  const related = x => winners.filter(y => y !== x && y.topic === x.topic).concat(winners.filter(y => y !== x && y.topic !== x.topic))
    .slice(0, 4).map(y => [y.url, y.topic + " · " + y.paper + " · Q" + y.number]);
  for (const x of ids.values()) {
    const { q, entry, id, paper, number, jump, topic, url } = x;
    if (!x.copies && !entry) continue;
    const dispute = "/key-ledger/" + e.id + "/" + id + "/";
    const record = { id, home, topic, paper, number, jump, type: q.type, marks: q.marks, short: e.short,
      title: e.title, label: e.label, level: e.level, accent: e.accent, related: related(x),
      sittings: (x.copies || []).map(y => [y.id, y.paper, y.number, y.jump]), ...fragments(q, e.dir === "mlt", drawings) };
    if (x.copies) pages.set(url, { ...record, cross: entry ? dispute : "" });
    if (entry) {
      if (entry.paper !== paper || String(entry.qno) !== String(number)) throw Error("Ledger mismatch " + dispute);
      const proof = "<h2>Disputed answer key</h2>" + L.table(["Official key", "Independent result"], [[entry.official, entry.correct]]) +
        "<h3>Proof</h3>" + L.rich(entry.proof);
      pages.set(dispute, { ...record, proof, cross: pages.get(url).to || url });
    }
  }
  return { pages, topics, winners };
}
module.exports = { collect, fragments };
