"use strict";
const fs = require("node:fs"), path = require("node:path");
const { ready } = require("./catalog");
const { frame, HOST, esc } = require("./study-html");
const { courses } = require("../banks/syllabus-week-map.json");
const { analyse } = require("./weightage");
const { projects, playbooks, tracks, drills } = require("./intent-guides");
const subjects = ready.filter(e => e.exam === "et");
const root = "/study-plan/", admission = "https://study.iitm.ac.in/ds/admissions.html";
const academics = "https://study.iitm.ac.in/ds/academics.html";
const book = id => "/" + id + "/syllabus/";
const prep = id => "/qualifier/preparation/" + (id ? id + "/" : "");
const project = id => "/projects/" + id + "/";
const track = id => root + id + "/";
const hard = root + "subject-difficulty/", combo = root + "term-combinations/";
const link = (url, label) => '<a href="' + esc(url) + '">' + esc(label) + "</a>";
const nav = links => "<p>" + links.filter(Boolean).join(" · ") + "</p>";
const list = items => "<ol>" + items.map(x => "<li>" + x + "</li>").join("") + "</ol>";
const table = (head, rows) => '<div class="tw" tabindex="0"><table><thead><tr>' +
  head.map(x => '<th scope="col">' + esc(x) + "</th>").join("") + "</tr></thead><tbody>" +
  rows.map(row => "<tr>" + row.map(x => "<td>" + x + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
const file = url => url.slice(1) + "index.html";
const pct = (a, b) => (100 * a / b).toFixed(1) + "%";
function paths() {
  return [root, hard, combo, prep(), ...subjects.map(e => book(e.subject)), ...Object.keys(drills).map(prep),
    ...Object.keys(projects).map(project), ...Object.keys(tracks).map(track), ...Object.keys(playbooks)].map(u => u.slice(1)).sort();
}

// Reuse the release filters, including the reserved sitting. Keep only selected examples.
function profile(e, data, topics, pages, ledger) {
  const id = e.subject, map = courses[e.id], syllabus = require("../banks/" + e.id + "/site.json").syllabus;
  const code = /^https:\/\/study\.iitm\.ac\.in\/ds\/course_pages\/(BS[A-Z]{2}\d{4})\.html$/.exec(syllabus.source)?.[1];
  if (!code || syllabus.weeks.length !== 12) throw Error("Check syllabus " + id);
  const stats = analyse(e, data, ledger, false);
  const rows = topics.map(({ items, title }, i) => {
    const key = data.rows[i].m.id, weeks = map.unconfirmed?.[key] ? [] : map.topicWeeks[key];
    if (!weeks || weeks.some(w => !Number.isInteger(w) || w < 1 || w > 12)) throw Error("Check week " + key);
    return { key, title, items, weeks, study: stats.base + "study/" + require("./exam-study").topicSlug(key) + "/" };
  });
  const examples = (drills[id] || []).map(([key, selected], i) => {
    const row = rows.find(r => r.key === key && r.weeks.includes(i + 1));
    const sample = row?.items.find(x => x.id === selected && !x.entry && !x.q.sol.keyNote && !pages.get(x.url).to &&
      !x.q.parent && !x.q.figureNote && !x.q.fig && !x.q.figure && !x.q.context);
    if (!sample) throw Error("Review qualifier sample " + key);
    const { question, solution } = pages.get(sample.url);
    return { question, solution, sample, row };
  });
  const items = topics.flatMap(t => t.items);
  if (items.length !== stats.count) throw Error("Coverage mismatch " + id);
  const counts = stats.sits.map(s => s.count).sort((a, b) => a - b), mid = counts.length / 2;
  const median = (counts[Math.floor(mid)] + counts[Math.ceil(mid) - 1]) / 2;
  const multi = items.filter(x => x.q.type === "MSQ").length, short = items.filter(x => x.q.type === "SA").length;
  return { id, e, code, syllabus, stats, rows, examples, median, multi, short, archive: "/pyq/" + code.toLowerCase() + "/" };
}

function grading(tree, id) {
  const url = "/tools/grade/" + id + "/", html = tree.read(file(url));
  const legend = html.match(/<section class="rules"><h2>([^<]+)<\/h2>(<p>.*?<\/p>)/);
  const rule = html.match(/<tbody><tr><td>.*?<\/td><td>(.*?)<\/td>/);
  if (!legend || !rule || !rule[1].includes("Eligibility")) throw Error("Review grade formula " + id);
  return '<h2>Grading formula and eligibility</h2><p class="meta">' + legend[1] +
    '. Check your term document before using these weights.</p><div class="box">' + rule[1] + "</div>" +
    legend[2] + nav([link(url, "Calculate course grade"), link("/tools/end-term/", "Required End Term marks")]);
}

function publish(tree, profiles, write) {
  const all = subjects.map(e => profiles.get(e.subject));
  const index = new Map(), taxonomy = tree.exists("pyq/index.html");
  const shelf = c => taxonomy ? link(c ? c.archive : "/pyq/", "PYQ archive") : link(c ? c.stats.base + "study/" : "/important-topics/", "Browse by topic");
  const title = c => link(book(c.id), c.e.short);
  function emit(url, name, description, body, c) {
    if (index.has(url)) throw Error("Duplicate " + url);
    index.set(url, name);
    const rel = url.slice(1), site = c?.e || profiles.get("math1").e;
    const crumbs = [["Home", "/"]];
    if (url !== root) crumbs.push(["Study plans", root]);
    if (url.startsWith(prep()) && url !== prep()) crumbs.push(["Qualifier", prep()]);
    crumbs.push([name, url]);
    const links = [link(root, "Study plans"), link("/tools/", "Calculators"), link("/key-ledger/", "Key Ledger"),
      link("/oppe/", "OPPE arena"), link(c ? "/" + c.id + "/formula-sheet/" : "/cheatsheets/", "Formula sheets"), shelf(c)];
    // Analytics stays, as on every other page: shared/analytics.js is a static file and reaches PostHog through /nb/ on its own.
    const html = frame({ rel, site, crumbs, title: "IITM BS " + name, h1: name, description, about: c?.e.title || name,
      kind: "Study guide", foot: "Study plans", katex: "/mlt/vendor/katex/",
      body: body + "<h2>Practice and planning</h2>" + nav(links) })
      .replace(/<script defer src="\/shared\/(?:life|page-share)\.js"><\/script>/g, "");
    fs.mkdirSync(path.join(tree.root, rel), { recursive: true });
    write(file(url), html);
  }
  for (const c of all) {
    const { e, id, syllabus, code, stats: s, rows } = c;
    const study = r => link(r.study, r.title);
    const weeks = syllabus.weeks.map((label, i) => [i + 1, esc(label),
      rows.filter(r => r.weeks.includes(i + 1)).map(study).join(" · ") || "No confirmed match"]);
    const gaps = rows.filter(r => !r.weeks.length);
    const start = s.topics.slice(0, 3).map(t => {
      const r = rows.find(x => x.key === t.id);
      return study(r) + " · " + pct(t.units, s.total) + " of marks. Try " + esc(t.groups[0].name) +
        " (" + t.groups[0].freq + " sittings).";
    });
    emit(book(id), e.short + " syllabus, week split and grading formula · " + code,
      e.title + " in 12 weeks. Check assessment weights, eligibility and week practice questions across " + s.sits.length + " published End Term sittings.",
      '<p>' + esc(e.title) + " · " + link(syllabus.source, code + " course outline") + " · snapshot " + esc(syllabus.checked) + "</p>" +
      nav([link("#weeks", "Week split"), link("#grade", "Grading"), link(track(e.level), "Study order"),
        projects[id] && link(project(id), "Project and viva"), drills[id] && link(prep(id), "Qualifier preparation")]) +
      '<h2 id="weeks">Syllabus and week practice questions</h2><p>Each link opens a topic with practice. Topics can span several weeks. The week labels describe the teaching sequence, not the scope of a particular quiz.</p>' +
      table(["Week", "Course outline", "Related practice"], weeks) +
      (gaps.length ? "<h3>Practice without confirmed week numbers</h3>" + nav(gaps.map(study)) : "") +
      '<section id="grade">' + grading(tree, id) + "</section><h2>Where to start revising</h2><p>" + s.count +
      " published End Term questions across " + s.sits.length + " sittings. Start with the three largest shares of recorded marks.</p>" + list(start) +
      nav([link("/" + id + "/important-topics/", "Full breakdown"), link(s.base + "#mock", "Timed mock test"),
        taxonomy && link(c.archive + "#weeks", "Week archive"), taxonomy && link(c.archive + "#papers", "Past papers")]), c);
  }
  const qualifiers = Object.keys(drills).map(id => profiles.get(id));
  const admissionLinks = nav([link(admission, "IITM regular entry rules"), link("/qualifier/", "Check assignment and exam cutoffs")]);
  for (const c of qualifiers) {
    const body = c.examples.map(({ sample, question, solution, row }, i) =>
      '<section class="q" id="w' + (i + 1) + '"><h2>Week ' + (i + 1) + " · " + esc(c.syllabus.weeks[i]) + "</h2><p>" +
      esc(drills[c.id][i][2]) + '</p><p class="meta">End Term · ' + esc(sample.paper) + " · Q" + esc(sample.number) +
      " · " + esc(sample.q.type) + "</p>" + question + "<details><summary>Check answer and working</summary>" + solution +
      "</details>" + nav([link(row.study, "More on " + row.title), link(sample.jump, "Try in practice mode")]) + "</section>").join("");
    emit(prep(c.id), c.e.short + " Qualifier preparation with solved Foundation PYQs",
      "Practise " + c.e.title + " with four related End Term examples, one per Qualifier week. Check the method and retry each topic.",
      "<p>These are Foundation End Term PYQs matched by topic to the first four weeks. They are not past Qualifier papers. Some examples go beyond the introductory level. Use your weekly outline to check scope.</p>" +
      nav([title(c), link(prep(), "Four-subject practice plan")]) + body + admissionLinks, c);
  }
  emit(prep(), "Qualifier Exam preparation and PYQ practice",
    "Plan four weeks of Maths 1, Stats 1, English 1 and CT with 16 solved Foundation questions. Check regular-entry rules and practise across subjects.",
    "<p>For regular entry, IITM covers four courses over four weeks. Check the assignment requirement in each course before exam preparation. The exam has both individual and average cutoffs. A strong overall score can still leave one subject below its minimum.</p>" +
    admissionLinks + "<h2>Which PYQs are these?</h2><p>The available banks contain Foundation End Term questions. The links select related examples by topic. No original Qualifier paper is claimed.</p>" +
    table(["Week", ...qualifiers.map(c => c.e.short)], [1, 2, 3, 4].map(w => [w, ...qualifiers.map(c =>
      link(prep(c.id) + "#w" + w, c.examples[w - 1].row.title))])) +
    "<h2>Build a four-subject sample paper</h2>" + list([
      "Each week, finish the assigned coursework. Open that row in four tabs and keep solutions closed. Give each example five minutes as a practice constraint.",
      "Record the first decisive line of reasoning for every answer, including guesses. Mark a correct guess for review.",
      "Next day, retry each miss with a fresh question from its topic. If the same mistake recurs, revisit that week’s lesson before starting another set.",
      "After Week 4, practise switching subjects under time pressure. Use the official instructions for duration and navigation. These 16 examples do not estimate admission chances."
    ]) + '<h2>Check the weakest subject first</h2><p>For example, scores of 70, 65, 55 and 30 average 55. If your category requires 40 in every subject, the fourth score misses by 10. Enter the actual four scores and category in the calculator.</p>');
  const demand = c => [title(c), c.stats.sits.length, c.median, pct(c.multi, c.stats.count), pct(c.short, c.stats.count), c.stats.plans[1].size + "/" + c.stats.topics.length];
  emit(hard, "Subject difficulty by End Term paper format",
    "Compare question volume, multiple-select share, short answers and topic breadth across 20 IITM BS subjects using published End Term papers.",
    "<p>Read down the column that costs you time. High multiple-select share means checking more alternatives. Short answers require producing a result. A broad mark distribution makes selective revision harder. None measures pass probability.</p>" +
    table(["Course", "Sittings", "Median Q", "MSQ", "Short", "80% topics"], [...all].sort((a, b) => b.median - a.median).map(demand)) +
    "<h2>What the numbers mean</h2><p>Median Q counts published questions per sitting. Percentages pool questions across sittings. The last column counts how many topics, largest mark share first, reach 80% of historical marks, out of all bank topics. Topic granularity varies. Reserved papers and held questions are excluded. Partial papers can lower counts.</p>" +
    "<h2>Calibrate against your own pace</h2><p>Try five questions cold in each candidate subject. Time the attempt and correction separately. Multiply your median minutes per attempt by Median Q for a rough practice budget. Track coding labs and projects separately. The banks contain no student performance data.</p>" +
    nav([link(combo, "Compare course combinations"), link("/important-topics/", "Marks by topic")]));
  const pairs = [
    ["math1", "stats1", "Reuse graph reading. Alternate line fitting with interpreting association. Check scales before computing a slope."],
    ["ct", "english1", "Combine trace tables with short language drills. Keep a separate error log for boundaries and word choice."],
    ["python", "stats2", "Simulate a small distribution after solving it on paper. Reserve a second session for programming tests."],
    ["dbms", "mad1", "Turn an entity diagram into a schema, then a form. Leave a full session for broken migrations before a demo."],
    ["pdsa", "java", "Two coding tracks compete for timed practice. Trace a graph in Python and then explain how Java represents its adjacency lists."],
    ["bdm", "ba", "Reconcile a sales table before fitting a model. Keep time for collecting data if also taking a project."],
    ["mlt", "mlp", "Derive a loss, then validate it on a held-out split. Separate notebook debugging from algebra practice."]];
  emit(combo, "Term combinations and workload planning",
    "Compare seven course pairings with published paper counts and weekly time checks. Plan room for coding, project demos and assignments.",
    "<p>These are study pairings. Verify prerequisites, co-requisites, credit limits and availability in " + link(academics, "IITM Academics") + " and your registration portal before choosing a term.</p>" +
    table(["Pair", "Combined median Q¹", "Shared work and risk"], pairs.map(([x, y, tip]) => {
      const a = profiles.get(x), b = profiles.get(y);
      return [title(a) + " + " + title(b), a.median + b.median, tip];
    })) + "<p>¹ Sum of two separate medians of published End Term question counts. It excludes weekly work and cannot predict a simultaneous paper.</p>" +
    "<h2>Test the busiest week</h2><p>Example with 14 hours available. Block 3 hours for a project demo and 2 for spillover. Two courses needing 4 hours each leave one hour spare. A second 3-hour lab would exceed the budget by two hours. Repeat with your measured time for lectures, assignments and corrections.</p>" +
    nav([link(hard, "Compare formats"), link("/tools/cgpa/", "Model credit-weighted grades")]));
  for (const [id, [name, stages]] of Object.entries(tracks)) {
    const sequence = stages.flatMap(([ids]) => ids.split(" "));
    const expected = all.filter(c => c.e.level === id).map(c => c.id);
    if (sequence.length !== expected.length || expected.some(x => !sequence.includes(x))) throw Error("Track drift " + id);
    emit(track(id), name + " study order and roadmap",
      "Work through " + name + " in " + stages.length + " stages. Use readiness checks, early lessons and End Term practice to decide when to move on.",
      "<p>Use these stages to order independent study. Check " + link(academics, "registration requirements") + " separately. Try the checkpoint without notes before moving on.</p>" +
      stages.map(([ids, task, check], i) => '<section class="course"><h2>' + (i + 1) + ". " +
        ids.split(" ").map(x => title(profiles.get(x))).join(" + ") + "</h2><p>" + task + "</p><p><strong>Checkpoint</strong> " + check + "</p>" +
        list(ids.split(" ").map(x => {
          const c = profiles.get(x);
          return link(c.stats.base + "study/", c.e.short + " lessons") + " · Week 1 covers " + esc(c.syllabus.weeks[0]) +
            ". " + link(c.stats.base + "#mock", "Check with a mock test") + (projects[x] ? " · " + link(project(x), "Project rehearsal") : "");
        })) + "</section>").join("") + nav([link(combo, "Compare pairs"), link(hard, "Question formats")]));
  }
  for (const [id, [goal, steps, viva, failure]] of Object.entries(projects)) {
    const c = profiles.get(id);
    emit(project(id), c.e.short + " project and viva guide · " + c.code + "P", goal,
      "<p>" + goal + " This is a rehearsal brief. Confirm deliverables and permitted tools in your current rubric. Check the project listing in " + link(academics, "IITM Academics") + ".</p>" +
      "<h2>Build a reproducible demo</h2>" + list(steps) + "<h2>Viva questions and answer checks</h2>" +
      viva.map(([q, a]) => "<h3>" + q + "</h3><p>" + a + "</p>").join("") +
      '<h2>When the demo breaks</h2><div class="box">' + failure + "</div><h2>Reconnect to the course</h2>" +
      nav([title(c), link(c.stats.base + "study/", "Theory and practice"), link(track(c.e.level), "Study order")]), c);
  }
  for (const [url, [name, intro, sections]] of Object.entries(playbooks)) {
    emit(url, name, intro, "<p>" + intro + "</p>" + sections.map(([h, ...steps]) => "<h2>" + h + "</h2>" + list(steps)).join("") +
      nav(Object.keys(playbooks).filter(x => x !== url).map(x => link(x, playbooks[x][0]))) +
      nav([link("/key-ledger/", "Compare " + all.reduce((n, c) => n + c.stats.disputes, 0) + " End Term key disputes and other entries"), link("/important-topics/", "Find a mock test")]));
  }
  const menus = ids => list(ids.map(u => link(u, index.get(u))));
  emit(root, "Study plans, syllabuses and exam guides",
    "Choose an IITM BS study order, find 12-week subject handbooks and grading formulas, or rehearse a Diploma project viva and exam-day checks.",
    "<p>Applying for regular entry? Start with " + link(prep(), "four weeks of Qualifier practice") +
    ". Choosing courses? Compare " + link(hard, "paper formats") + " and " + link(combo, "term combinations") + ".</p>" +
    Object.keys(tracks).map(k => "<h2>" + link(track(k), tracks[k][0] + " roadmap") + "</h2>" +
      list(all.filter(c => c.e.level === k).map(c => title(c) + " · " + esc(c.code) + " · " + esc(c.e.title)))).join("") +
    "<h2>Project and viva practice</h2>" + menus(Object.keys(projects).map(project)) + "<h2>Exam day and answer keys</h2>" + menus(Object.keys(playbooks)));
  if (index.size !== paths().length || paths().some(p => !index.has("/" + p))) throw Error("Intent inventory mismatch");
  enrich(tree, all, taxonomy, write);
}

// Modify only deployed hub HTML. Keep the same canonical, title and schema identities.
function enrich(tree, all, taxonomy, write) {
  function add(url, text, links) {
    const f = file(url), original = tree.read(f);
    const block = '<p data-study-plan="1">' + links.concat(link(root, "All study guides")).join(" · ") + "</p>";
    const old = original.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!old || !original.includes("</main>")) throw Error("Review hub " + f);
    const clean = original.replace(/<p data-study-plan="1">.*?<\/p>/g, "");
    let html = clean.replace("</main>", () => url === "/oppe/" ? "</main>" + block : block + "</main>");
    if (text) {
      html = html.replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]+"/g, (_, prefix) => prefix + esc(text) + '"')
        .replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g, (_, start, json) => {
          const data = JSON.parse(json, (k, v) => k === "description" && esc(v) === old ? text : v);
          return start + JSON.stringify(data).replace(/</g, "\\u003c") + "</script>";
        });
    }
    write(f, html);
  }
  add("/tools/", "Calculate IITM BS grades and required marks. Compare term combinations, subject difficulty and course grading formulas.", [link(combo, "Plan a term"), link(hard, "Compare subjects")]);
  add("/qualifier/", "Check IITM BS Qualifier assignment eligibility and four exam cutoffs by category. Follow a four-week practice plan with related Foundation PYQs.", [link(prep(), "Qualifier Exam preparation")]);
  add("/important-topics/", "Compare IITM BS End Term weightage and repeated topics. Choose a timed mock test or build a sample paper from published questions.", [link(hard, "Subject difficulty"), link("/exam-day/", "Exam day checklist")]);
  add("/cheatsheets/", "Save an IITM BS revision notes PDF by subject. Print formula sheets with worked examples and practise End Term questions.", [link(root, "Subject syllabuses")]);
  add("/key-ledger/", "Compare an IITM BS official answer key with independent proofs by paper and question. Review the evidence before a challenge. Unofficial analysis.", [link("/exam-day/answer-key-challenge/", "Official answer key challenge checklist")]);
  add("/oppe/", null, [link(track("programming"), "Programming study order"), link("/exam-day/tcs-ion/", "Computer-based exam practice")]);
  if (taxonomy) add("/pyq/", null, [link(prep(), "Qualifier preparation with Foundation PYQs")]);
  for (const c of all) {
    const { id, e, stats: s } = c;
    const samples = s.topics.slice(0, 5).map(t => {
      const row = c.rows.find(r => r.key === t.id);
      const item = row.items.find(x => !x.entry && !x.q.sol.keyNote);
      return item && link(item.jump, t.name + " Q" + item.number);
    }).filter(Boolean);
    const handbook = link(book(id), e.short + " syllabus and grading formula");
    add("/" + id + "/important-topics/", e.title + " End Term marks across " + s.sits.length +
      " sittings. Build a sample paper from repeated topics or start a timed mock test.", [handbook, link(s.base + "#mock", "Timed mock test"), "<strong>Mini sample paper</strong> — attempt these before checking solutions", ...samples]);
    add("/" + id + "/formula-sheet/", e.title + " revision notes PDF. Print the formula sheet, check worked examples and revisit the syllabus by week.", [handbook, link(book(id) + "#weeks", "Week practice questions")]);
    if (taxonomy) add(c.archive, c.code + " " + e.short + " week practice questions and solved PYQs by topic and paper. Print a practice set or check the worked solutions.", [handbook, link(c.archive + "#weeks", "Week practice questions")]);
  }
}
const ANALYTICS = '<script defer src="/shared/analytics.js"></script>';
function verify(files, read) {
  const blocked = JSON.parse(read("_routes.json")).include.map(x => x.slice(0, -1));
  for (const p of paths()) {
    const html = read(p + "index.html");
    if (!html.includes('rel="canonical" href="' + HOST + "/" + p + '"') || !html.includes('href="/study-plan/"')) throw Error("Bad study page " + p);
    if (html.split(ANALYTICS).length !== 2) throw Error("Analytics must load once in " + p);
    for (const url of ["/" + p, ...Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), m => m[1])]) {
      const target = new URL(url, HOST + "/" + p);
      if (target.origin !== HOST) continue;
      const name = target.pathname;
      if (blocked.some(prefix => name.startsWith(prefix)) || !files.has(name.endsWith("/") ? file(name) : name.slice(1))) throw Error("Missing or dynamic " + url + " in " + p);
    }
  }
}
module.exports = { paths, profile, publish, verify };
