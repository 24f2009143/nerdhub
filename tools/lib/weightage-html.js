"use strict";
const { esc, frame, HOST } = require("./study-html");
const { hasSheet } = require("./sitemap");
const num = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const hub = "important-topics/";
const levels = { foundation: "Foundation", programming: "Diploma in Programming", "data-science": "Diploma in Data Science" };
const link = (url, text, cls = "") => '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + esc(url) + '">' + esc(text) + "</a>";
const marks = n => String(n / 100);
const fold = (label, body) => '<details class="fold"><summary>' + esc(label) + "</summary><div>" + body + "</div></details>";
function table(label, heads, rows) {
  return '<div class="tw" role="region" tabindex="0" aria-label="' + esc(label) + '"><table><thead><tr>' +
    heads.map(h => '<th scope="col">' + esc(h) + "</th>").join("") + "</tr></thead><tbody>" +
    rows.map(r => '<tr><th scope="row">' + r[0] + "</th>" + r.slice(1).map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
}

function page(site, rel, h1, title, description, body, faq) {
  const url = HOST + "/" + rel;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: h1, description, mainEntityOfPage: url, url, inLanguage: "en",
      author: { "@type": "Organization", name: "NerdHub", url: HOST + "/" }, isAccessibleForFree: true },
    { "@type": "FAQPage", "@id": url + "#faq", mainEntity: faq.map(([name, text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text }
    })) }
  ] };
  const crumbs = [["nerdhub", "/"], ["Important topics", "/" + hub]];
  if (rel !== hub) crumbs.push([site.short, "/" + rel]);
  const html = frame({ site, rel, h1, title, description, kind: "Past paper analysis", about: site.title,
    katex: "/mlt/vendor/katex/", crumbs, foot: "End Term weightage",
    body: body + '<h2 id="faq">Common questions</h2>' + faq.map(([q, a]) => fold(q, "<p>" + esc(a) + "</p>")).join("") });
  return html.replace("</head>", () => '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + `</script>
<style>
header,main,footer{max-width:64rem;overflow-wrap:anywhere}
.tw{margin-block:1rem;border-radius:var(--nh-radius-sm);box-shadow:var(--nh-shadow);background:var(--nh-card)}
.tw:focus-visible{outline:2px solid var(--nh-focus)}
.tw td{white-space:nowrap}
.tw th[scope=row]{min-width:10rem;max-width:18rem;position:sticky;left:0;background:var(--nh-card)}
.tw thead th{white-space:normal;min-width:5rem}
.tw[aria-label="Sitting by topic"] thead th:nth-child(n+4){min-width:11rem}
.tw td:nth-child(5):nth-last-child(2){white-space:normal;min-width:10rem}
.tw[aria-label="Sitting by topic"] th[scope=row]{min-width:8rem}
.tw[aria-label="Ranked topics"] th[scope=row] a{display:flex;align-items:center;min-height:44px}
.tw td a{display:inline-flex;align-items:center;min-height:44px}
.tw td:last-child{white-space:normal;min-width:7rem}
.plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.plans .q{margin:0}
main>p{max-width:75ch}
@media(max-width:42rem){.plans{grid-template-columns:minmax(0,1fr)}.tw th[scope=row]{min-width:7rem;max-width:8rem}.tw td,.tw th{padding:8px}.tw{font-size:14px}}
</style>
</head>`);
}

function report(x, percent) {
  const { e, topics, sits, base, plans, width } = x;
  const first = topics[0], legacy = e.legacy, kind = legacy ? "concepts" : "patterns";
  const practice = g => link(g.sample.url, g.sample.label + " Q" + g.sample.number + " · " + marks(g.sample.units) + (g.sample.units === 100 ? " mark" : " marks"));
  const ranks = topics.map((t, i) => [link("#" + e.exam + "-" + t.id, (i + 1) + ". " + t.name),
    "<b>" + t.share + "</b>", marks(t.units), t.count, t.cells.filter(Boolean).length + "/" + sits.length, t.cumulative, t.repeats.length, t.disputes.length]);
  const days = [...new Set(sits.map(p => p.date))];
  const changes = topics.map(t => [esc(t.name), t.before, t.after, t.trend]);
  const matrix = sits.map((p, j) => [esc(p.label), p.count, marks(p.units), ...topics.map(t => marks(t.cells[j]) + " · " + percent(t.cells[j], p.units))]);
  const drills = topics.map((t, i) => {
    const groups = t.groups.map(g => [esc(g.name), g.freq, g.count, practice(g)]);
    const issues = t.disputes.map(q => link(q.url, q.label + " Q" + q.number)).join(" · ");
    return `<section id="${e.exam}-${esc(t.id)}"><h3>${i + 1}. ${esc(t.name)} · ${t.share}</h3>
${groups.length ? "<p>" + groups[0][0] + " appeared in " + groups[0][1] + (groups[0][1] === 1 ? " sitting. Try " : " sittings. Try ") + groups[0][3] + ".</p>" +
      fold("All " + kind + " (" + groups.length + ")", table(t.name, ["Name", "Sittings", "PYQs", "Example"], groups)) : "<p>No published questions.</p>"}
${issues ? "<p>Disputed keys · " + issues + "</p>" : ""}</section>`;
  }).join("");
  return `<section id="${e.exam}"><h2>${esc(e.label)} · past paper analysis</h2>
<p class="meta">${esc(sits[0].label)} – ${esc(sits.at(-1).label)} · ${sits.length} sittings · ${x.count} PYQs · ${marks(x.total)} marks</p>
<p><strong>${esc(first.name)}</strong> carries the most marks overall, with ${marks(first.units)} of ${marks(x.total)} (${first.share}). Start with ${practice(first.groups[0])}.</p>
<p>${link(base, e.short + " " + e.label + " PYQs", "btn")}${link(base + "study/", "Study notes", "btn")}${e.exam === "et" ? link(base + "#mock", "Timed mock", "btn") : ""}</p>
<h3>${e.exam === "et" ? "Last-night pass strategy · minimum topics for 40% and 80%" : "Minimum topics by mark coverage"}</h3>
<p>These targets measure available marks. They cannot establish a pass or a course grade. The sitting counts below show how often each set offered enough marks, assuming full credit.</p>
<div class="plans">${plans.map(p => `<div class="q"><h3>${p.target}%+ · ${p.size} topics</h3><p>${topics.slice(0, p.size).map(t => link("#" + e.exam + "-" + t.id, t.name)).join(" → ")}</p>
<strong>${p.share} of pooled marks</strong><br>Reached ${p.target}% in ${p.hits} of ${sits.length} sittings.</div>`).join("")}</div>
<p><strong>One hour left?</strong> Spend 25 minutes on the first list. Start with ${esc(first.groups[0].name)} and attempt one example per topic without notes. Use 20 minutes for a mixed set and 15 to redo mistakes. For an A or S goal, work through the extra topics in the 80% list and check your course grading rules.</p>
<h3>Important chapters ranked by marks</h3>
<p>Read across for the running share. Each plan stops at the first rank that reaches its target. This uses the fewest topics possible for that pooled total. Shares use unrounded marks and display two decimals.</p>
${table("Ranked topics", ["Topic", "Share", "Marks", "PYQs", "Sittings", "Running", "Repeated " + kind, "Disputes"], ranks)}
<h3>Rising and fading topics</h3>
<p>Compare the latest ${width} exam dates with the preceding ${width}. Each column pools marks within its window. Same-day sessions stay together. Direction uses exact shares.</p>
${table("Share by window", ["Topic", "Previous · from " + days.at(-2 * width), "Recent · from " + days.at(-width), "Direction"], changes)}
${fold("Every sitting · marks and share by topic", "<p>Scroll across for all topics. Each cell gives marks and the percentage of that row’s total.</p>" + table("Sitting by topic", ["Paper", "PYQs", "Marks", ...topics.map(t => t.name)], matrix))}
<h3>Most repeated ${kind} and disputed official keys</h3>
<p>${x.repeats} ${kind} occur in at least two sittings. Each exact ${legacy ? "idea or concept tag from the legacy quiz" : "pattern label"} counts once per topic. A repeat can use different wording or numbers. Examples favour undisputed, higher-mark questions within each group.</p>
<p>${x.disputes} questions have a ${link("/key-ledger/", "Key Ledger")} entry. We include their printed marks. We exclude ${x.reserved} reserved questions and ${x.held} other questions under review.</p>
${drills}</section>`;
}

function render(subjects, percent) {
  const files = new Map();
  for (const { et, quizzes, rel } of subjects) {
    const { e, topics, plans, sits } = et, top = topics[0];
    const repeat = [...topics].sort((a, b) => b.cells.filter(Boolean).length - a.cells.filter(Boolean).length)[0];
    const body = `<p class="meta">IITM BS · ${levels[e.level]} · ${esc(e.title)}</p>
<nav class="toc">${[et, ...quizzes].map(x => link("#" + x.e.exam, x.e.label, "btn")).join("")}${hasSheet(e.subject) ? link("/" + e.subject + "/formula-sheet/", "Formula sheet", "btn") : ""}${link("/" + hub, "Compare subjects", "btn")}</nav>` +
      [et, ...quizzes].map(x => report(x, percent)).join("") + '<p>' + link(et.base + "#mock", "Test your revision", "btn") + "</p>";
    files.set(rel + "index.html", page(e, rel, e.short + " important topics and End Term weightage",
      "IITM BS " + e.short + " End Term weightage and most repeated topics",
      e.title + " past paper analysis across " + sits.length + " End Term sittings. Compare topic marks, repeated questions and 40% and 80% revision plans.", body, [
        ["Which " + e.short + " chapters carry the most End Term marks?", topics.slice(0, 3).map(t => t.name + " (" + t.share + ")").join(", ") + " lead by pooled marks."],
        ["Which " + e.short + " topic appears most often?", repeat.name + " appeared in " + repeat.cells.filter(Boolean).length + " of " + sits.length + " published sittings. It ranks first by frequency, breaking ties by marks and then topic ID."],
        ["Can I pass " + e.short + " by studying only " + plans[0].size + " topics?", "The top " + plans[0].size + " cover " + plans[0].share + " of historical marks. Your accuracy, course requirements and the next paper can change the outcome."],
        ["What should I practise tonight for " + e.short + "?", "Start with " + top.groups[0].name + " in " + top.name + ". Attempt the linked question, then check your method against the solution and try a timed set."]
      ]));
  }
  const all = subjects.flatMap(s => [s.et, ...s.quizzes]);
  const sum = (xs, fn) => xs.reduce((n, x) => n + fn(x), 0);
  const exams = subjects.map(s => s.et);
  const rows = Object.entries(levels).map(([level, name]) => {
    const sorted = subjects.filter(s => s.et.e.level === level).sort((a, b) => a.et.plans[1].size - b.et.plans[1].size || b.et.count - a.et.count);
    return "<h2>" + name + "</h2>" + table(name, ["Subject", "PYQs", "Sittings", "40% / 80%", "Top by marks", "Most frequent pattern"],
      sorted.map(({ et: x, rel }) => {
        const t = x.topics[0], g = x.topics.flatMap(y => y.groups).sort((a, b) => b.freq - a.freq || b.count - a.count)[0];
        return [link("/" + rel, x.e.short, "check") + "<br>" + esc(x.e.title), x.count, x.sits.length, x.plans.map(p => p.size).join(" / "),
          esc(t.name) + " · " + t.share, link(g.sample.url, g.name) + " · " + g.freq + " sittings"];
      }));
  }).join("");
  const count = sum(exams, x => x.count), total = sum(all, x => x.e.questions);
  files.set(hub + "index.html", page({ title: "IITM BS", level: "foundation", accent: "sapphire" }, hub,
    "IITM BS important topics by subject", "IITM BS End Term weightage and important chapters by subject",
    "Compare " + subjects.length + " Foundation and Diploma subjects by past paper marks, recurring concepts and minimum revision topics for 40% and 80% coverage.",
    `<p>Choose a course to compare published papers, work through repeated questions and start a timed mock. For a quick recap, open the ${link("/cheatsheets/", "printable cheat sheets")}.</p>
<div class="co"><strong>${subjects.length} subjects · ${num(count)} End Term questions · ${sum(exams, x => x.sits.length)} subject sittings</strong>
<p>Across quizzes and End Terms, the banks contain ${num(total)} questions. These guides use ${num(sum(all, x => x.count))} after excluding ${num(sum(all, x => x.reserved))} reserved and ${sum(all, x => x.held)} held questions. Quiz results appear separately inside each guide.</p></div>
<h2>How difficult is last-night revision?</h2><p>Compare breadth using the fewest topics covering 40% and 80% of End Term marks. Each group starts with the shortest 80% list. Topic size varies and the banks contain no student scores, so these counts measure revision breadth only.</p>` + rows,
    [["How is IITM BS exam weightage calculated?", "Divide all published marks for a topic by the total published marks for that exam. Larger papers contribute more."],
      ["Do repeated topics predict the next paper?", "No. Compare the individual sittings and test yourself on a mixed set before dropping a chapter."]]));
  return files;
}
module.exports = { render };
