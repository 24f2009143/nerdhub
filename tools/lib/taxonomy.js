"use strict";
const fs = require("node:fs"), path = require("node:path");
const { esc, frame } = require("./study-html");
const { fragments } = require("./seo-data");
const { courses } = require("../banks/syllabus-week-map.json");
const root = "/pyq/";
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const link = (url, text) => '<a href="' + esc(url) + '">' + esc(text) + '</a>';
const nav = links => '<nav class="browse">' + links.join(" · ") + '</nav>';
const unique = a => [...new Set(a)];
const sample = rows => rows.find(x => x.entry) || rows[0];
function group(rows, key) {
  const map = new Map();
  for (const x of rows) {
    const k = key(x);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(x);
  }
  return [...map];
}

// Term names are archive groupings. Preserve the actual sitting label, even a month-only label.
function period(paper, exam) {
  const year = paper.match(/\b20\d\d\b/)?.[0];
  const month = paper.match(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i)?.[0];
  if (!year || !month) throw Error("Unknown paper date " + paper);
  const m = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(month.toLowerCase()) / 3 + 1;
  const term = m <= (exam === "et" ? 5 : 4) ? "January" : m <= (exam === "et" ? 9 : 8) ? "May" : "September";
  return { year, term, month: year + "-" + String(m).padStart(2, "0") };
}

function course(banks, drawings) {
  const site = banks.find(b => b.e.exam === "et").e;
  const source = site.id === "tds-et" ? require("../banks/tds-et/site.json").syllabus.source : courses[site.id].weekMap.source;
  const code = /^https:\/\/study\.iitm\.ac\.in\/ds\/course_pages\/(BS[A-Z]{2}\d{4})\.html$/.exec(source)?.[1];
  if (!code) throw Error("Check course code for " + site.id);
  const base = root + code.toLowerCase() + "/";
  const rows = [];
  for (const { e, data, topics, pages } of banks) {
    const map = courses[e.id];
    topics.forEach(({ items }, i) => {
      const { m } = data.rows[i];
      const weeks = map ? (map.unconfirmed?.[m.id] ? [] : map.topicWeeks[m.id]) : m.weeks || [];
      if (!Array.isArray(weeks) || weeks.some(n => !Number.isInteger(n) || n < 1 || n > 12)) throw Error("Check weeks " + m.id);
      const topicUrl = base + "topic/" + e.exam + "/" + m.id + "/";
      for (const x of items) {
        const r = pages.get(x.url);
        const canonical = r.to ? r.to.split("#")[0] : x.url;
        const ledger = "/key-ledger/" + e.id + "/" + x.id + "/";
        const proof = pages.get(ledger);
        if (proof) proof.archive = topicUrl;
        if (!r.to) r.archive = topicUrl;
        const content = proof || (r.to ? fragments(x.q, e.dir === "mlt", drawings) : r);
        const date = period(x.paper, e.exam);
        const termUrl = base + "papers/" + date.year + "/" + date.term.toLowerCase() + "/";
        const slug = x.paper.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
        rows.push({ ...x, ...date, e, weeks, topicUrl, termUrl, canonical, content, ledger,
          sitting: termUrl + e.exam + "-" + slug + "/", anchor: e.exam + "-" + x.id });
      }
    });
  }
  rows.sort((a, b) => cmp(b.month, a.month) || cmp(a.sitting, b.sitting) ||
    Number(a.number) - Number(b.number) || cmp(a.url, b.url));
  return { rows, site, code, base, source };
}

// Scope repeated SVG marker and clip references to each drawing.
function scope(html, prefix) {
  let i = 0;
  return html.replace(/<svg\b[\s\S]*?<\/svg>/gi, svg => {
    const id = prefix + "-" + (++i) + "-";
    return svg.replace(/(\sid=["']|url\(#|href=["']#)([\w:.-]+)/g, (_, start, name) => start + id + name);
  });
}

function article(x, here) {
  const { content: r, e } = x;
  const ref = (u, label) => u === here ? esc(label) : link(u, label);
  const note = r.proof ? '<aside>' + r.proof + link(x.ledger, "Review the key ledger") + '</aside>' :
    x.q.sol.keyNote ? '<aside>Key note · Compare the published and independent results below.</aside>' : "";
  return '<article class="q" id="' + esc(x.anchor) + '"><h2>' +
    ref(x.sitting, e.short + " · " + e.label + " · " + x.paper) + " · Q" + esc(x.number) + '</h2><p>' +
    ref(x.topicUrl, x.topic) + (x.q.marks != null ? ' · ' + esc(x.q.marks) + (Number(x.q.marks) === 1 ? ' mark' : ' marks') : '') +
    ' · ID ' + esc(x.id) + '</p>' + scope(r.question + note + '<h3>Worked solution</h3>' +
    r.solution + (r.notes ? '<h3>Options and common mistakes</h3>' + r.notes : ""), x.anchor) +
    nav([link(x.canonical, "Question and solution"), link(x.jump, "Try in practice")]) + '</article>';
}

function ranking(rows, key) {
  return group(rows, key).map(([name, items]) => ({ name, items, count: unique(items.map(x => x.sitting)).length }))
    .filter(g => g.count > 1).sort((a, b) => b.count - a.count || b.items.length - a.items.length || cmp(a.name, b.name));
}
function repeats(rows, url) {
  const exact = ranking(rows, x => x.canonical);
  const patterns = ranking(rows.filter(x => x.q.pattern), x => x.e.label + " · " + x.q.pattern).slice(0, 10);
  const render = (groups, pattern) => groups.map(g => {
    const x = sample(g.items);
    return '<h2>' + esc(pattern ? g.name : x.topic) + ' · ' + g.count + ' sittings</h2>' +
      nav(g.items.map(y => link(y.sitting + "#" + y.anchor, y.paper + " Q" + y.number))) + article(x, url);
  }).join("");
  // One example per group. Do not repeat an article already shown as a repeated exercise.
  const seen = new Set(exact.map(g => sample(g.items).url));
  return '<p>Ranked by distinct public sittings, then question count. Different paper sets count separately.</p>' +
    (exact.length ? '<h2>Repeated exercises</h2><p>Matching questions or pack-linked repeats, grouped by their canonical solution.</p>' +
      render(exact, false) : '<p>No exercise in this bank is linked to the same solution across different sittings.</p>') +
    '<h2>Recurring question patterns</h2><p>These examples share an exam task. Wording and numbers can change. Only questions with a named pattern count here.</p>' +
    render(patterns.filter(g => !seen.has(sample(g.items).url)), true);
}

function publish(tree, banks, drawings, write) {
  const paths = new Set();
  const subjects = group(banks, b => b.e.subject).map(([, list]) => course(list, drawings))
    .sort((a, b) => cmp(a.code, b.code));
  const css = "assets/pyq-print.css";
  write(css, fs.readFileSync(path.join(__dirname, "taxonomy.css"), "utf8"));
  const available = (url, text) => tree.exists(url.slice(1) + "index.html") ? link(url, text) : "";
  function page(c, url, label, intro, body) {
    const rel = url.slice(1);
    if (!/^pyq\/(?:[a-z0-9-]+\/)*$/.test(rel) || paths.has(rel) || !body.includes('<h3>Worked solution</h3>'))
      throw Error("Missing questions or duplicate path " + url);
    paths.add(rel);
    const site = c?.site || { level: "foundation", accent: "sapphire" };
    const name = c ? c.code + " " + site.short : "IITM BS";
    const h1 = name + " · " + label;
    const crumbs = [["NerdHub", "/"]];
    if (c) crumbs.push(["IITM BS PYQs", root]);
    if (c && url !== c.base) crumbs.push([name, c.base]);
    crumbs.push([label, url]);
    const links = c ? [link(c.base, "All PYQs"), link(c.base + "#weeks", "Week-wise"),
      link(c.base + "#topics", "Topic-wise"), link(c.base + "#papers", "Papers"),
      link(c.base + "most-repeated/", "Most repeated"), link(c.base + "print/", "Solved PDF")] : [];
    const tools = c ? [available("/" + site.subject + "/important-topics/", "Important Topics"),
      available("/" + site.subject + "/formula-sheet/", "Formula Sheet"),
      available("/tools/grade/" + site.subject + "/", "Grade Calculator")] :
      [available("/important-topics/", "Important Topics"), available("/cheatsheets/", "Formula Sheets")];
    const html = frame({ rel, site, h1, about: site.title || "IITM BS", foot: name, crumbs,
      title: h1 + (c ? " | IITM BS" : "") + " | NerdHub",
      description: h1 + ". " + intro + " Worked solutions and printable questions, free without login.",
      kind: "Solved previous year questions", katex: "/mlt/vendor/katex/",
      body: '<p>' + (c ? esc(site.title) + ' · ' : '') + esc(intro) + '</p>' +
        (links.length ? nav(links) : "") + nav([...tools, available("/tools/", "Calculators") || link("/tools/grade/", "Grade calculator")].filter(Boolean)) +
        '<p class="print"><button type="button" onclick="window.print()">Print or save as PDF</button> Choose Save as PDF in the print dialog.</p>' +
        body + nav([link(url, "Back to top"), link(root, "All courses")]) })
      .replace("</head>", '<link rel="stylesheet" href="/' + css + '">\n</head>')
      .replace(/<script defer src="\/shared\/(?:analytics|page-share|life)\.js"><\/script>/g, "");
    fs.mkdirSync(path.join(tree.root, rel), { recursive: true });
    write(rel + "index.html", html);
  }
  function backlink(file, url, text) {
    if (!tree.exists(file)) return;
    const html = tree.read(file);
    if (!html.includes("</main>")) throw Error("Check PYQ link placement " + file);
    if (!html.includes('data-pyq-archive')) write(file, html.replace("</main>", () =>
      '<p data-pyq-archive>' + link(url, text) + '</p></main>'));
  }
  for (const file of ["important-topics", "cheatsheets", "tools", "tools/grade"])
    backlink(file + "/index.html", root, "Solved PYQs by course code");
  const directory = [];
  for (const c of subjects) {
    const { base, site, rows, code } = c;
    const articles = (items, url) => items.map(x => article(x, url)).join("");
    const list = (url, label, items, hint = "") => {
      const n = items.filter(x => x.entry).length;
      page(c, url, label, items.length + " solved questions · " + n + " ledger disputes.",
        hint + articles(items, url));
      return link(url, label + " (" + items.length + ")");
    };
    const weeks = [], topics = [], papers = [], print = [];
    for (const [url, items] of group(rows, x => x.topicUrl).sort(([a], [b]) => cmp(a, b))) {
      const x = items[0];
      topics.push(list(url, x.topic + " · " + x.e.label + " PYQs", items,
        '<p>' + (x.weeks.length ? "Syllabus weeks " + x.weeks.join(", ") : "Week mapping unavailable") + '</p>'));
    }
    // Combine identical week sets to avoid multiple URLs with the same questions.
    const bundles = new Map();
    for (let n = 1; n <= 12; n++) {
      const items = rows.filter(x => x.weeks.includes(n));
      if (!items.length) continue;
      const signature = unique(items.map(x => x.topicUrl)).join("|");
      if (!bundles.has(signature)) bundles.set(signature, { items, numbers: [] });
      bundles.get(signature).numbers.push(n);
    }
    for (const { items, numbers } of bundles.values()) {
      const label = numbers.map(n => "Week " + n).join(" & ") + " PYQs";
      weeks.push(list(base + "week/" + numbers.join("-") + "/", label, items,
        '<p>Grouped by syllabus topic. A topic can span several weeks.</p>' +
        nav(group(items, x => x.topicUrl).map(([u, a]) => link(u, a[0].topic)))));
    }
    for (const [year, annual] of group(rows, x => x.year)) {
      const yearUrl = base + "papers/" + year + "/";
      const terms = [];
      for (const [url, term] of group(annual, x => x.termUrl)) {
        const seats = [], examples = [];
        for (const [u, items] of group(term, x => x.sitting)) {
          const x = items[0];
          if (items.some(y => y.paper !== x.paper)) throw Error("Ambiguous paper " + u);
          const label = x.e.label + " · " + x.paper;
          seats.push(list(u, label + " solved PYQ paper", items, nav([link(yearUrl, year + " papers"), link(url, x.term + " term")])));
          print.push(link(u, label));
          examples.push(sample(items));
        }
        const title = term[0].term + " " + year + " term papers";
        terms.push(link(url, title));
        page(c, url, title, term.length + " available questions in " + seats.length + " paper sets.",
          '<p>Term estimated from the exam month. Use the original sitting label to identify your paper.</p>' + nav(seats) +
          '<h2>One example per paper</h2>' + articles(examples, url));
      }
      papers.push(link(yearUrl, year + " papers"));
      page(c, yearUrl, year + " PYQ papers", annual.length + " questions across " + terms.length + " terms.",
        nav(terms) + '<h2>Practice by term</h2>' + articles(group(annual, x => x.term).map(([, a]) => sample(a)), yearUrl));
    }
    const repeated = base + "most-repeated/", printable = base + "print/";
    page(c, repeated, "Most repeated questions and patterns", "Based on " + rows.length + " published questions.", repeats(rows, repeated));
    page(c, printable, "Solved PYQ PDF · printable revision set", "Print one example per topic or select a paper below.",
      nav(print) + articles(group(rows, x => x.topicUrl).map(([, a]) => sample(a)), printable));
    const stats = rows.length + " published questions across " + print.length + " papers.";
    page(c, base, "Week-wise and topic-wise PYQs", stats,
      '<p>' + link(c.source, "IIT Madras course page") + ' · Reserved mock questions and withheld keys are excluded.</p>' +
      '<h2 id="weeks">Week-wise PYQs</h2>' + (weeks.length ? nav(weeks) : '<p>No confirmed week mapping. Choose a topic below.</p>') +
      '<h2 id="topics">Topic-wise PYQs</h2>' + nav(topics) +
      '<h2 id="papers">Year and term papers</h2>' + nav(papers) +
      '<h2>Try one from each exam</h2>' + articles(group(rows, x => x.e.exam).map(([, a]) => sample(a)), base));
    directory.push(link(base, code + " · " + site.title));
    for (const dir of [site.subject + "/important-topics", site.subject + "/formula-sheet", "tools/grade/" + site.subject])
      backlink(dir + "/index.html", base, code + " · Solved PYQs by week, topic and paper");
  }
  page(null, root, "Solved PYQs by course code", "Foundation and Diploma previous year papers with step-by-step solutions.",
    '<ol class="courses">' + directory.map(l => "<li>" + l + "</li>").join("") + "</ol>" +
    '<h2>Sample questions</h2>' + group(subjects, c => c.site.level).map(([, a]) => {
      const x = sample(a[0].rows);
      return article({ ...x, anchor: x.e.subject + "-" + x.anchor }, root);
    }).join(""));
  return [...paths];
}
module.exports = { publish, period, ranking };
