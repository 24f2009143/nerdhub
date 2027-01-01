"use strict";
/* Is a course taught well, as far as a machine can tell? Reads the lesson files as a page loads them, so it needs no packs:
 *   repeats    the same question asked in two lessons of one course, a past question or a check
 *   clones     lessons that are one template with the words changed: most of a course sharing one skeleton, or a paragraph that stands in two lessons
 *   uncovered  kinds of past question no lesson teaches
 *   short      lessons in steps with fewer than two past questions on the way (their goal included)
 *   prose      steps with more to read than fits a screen
 *   untwinned  lessons in steps whose check cannot be tried again with new numbers, or that check nothing
 * and, with the packs, the archive: a paper's label against its date, and its date against the days that exam was really held.
 * A repeat is always an error. The rest is debt some courses still carry: tools/lib/teaching-debt.json holds each number, which may only go down. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const WORDS = 120, SAME = 10, PARAGRAPH = 80;
const letters = s => String(s).toLowerCase().replace(/[^a-z0-9.+*/=<>-]+/g, "");
const wordsIn = s => String(s || "").replace(/\$[^$]*\$/g, " x ").split(/\s+/).filter(Boolean).length;

/** {topics, toc} of a page's data folder */
function readCourse(dir) {
  const APP = { topics: {}, registerTopic(id, t) { APP.topics[id] = t; } }, box = vm.createContext({ APP, window: { APP } });
  for (const f of fs.readdirSync(dir).filter(x => /^(topic-.*|toc)\.js$/.test(x))) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), box, { filename: f });
  return { topics: APP.topics, toc: APP.toc || {} };
}
const lessonsOf = course => Object.entries(course.topics).flatMap(([topic, t]) => (t.sections || []).map(s => ({ at: topic + "/" + s.id, topic, s })));
const checksOf = s => [s.diagnostic, ...(s.quiz || [])].filter(Boolean).flatMap(q => [q, q.again]).filter(q => q && q.stem);
const bare = id => String(id).split(":").pop();
const pyqsOf = s => [...(s.flow || []).map(f => f.pyq), (s.flow || []).some(f => f.goal) || !s.flow ? s.goal : null].filter(Boolean).map(bare);

function repeats(lessons) {
  const seen = new Map(), bad = [];
  const see = (key, at, what) => { if (seen.has(key) && seen.get(key) !== at) bad.push(what + " in both " + seen.get(key) + " and " + at); else seen.set(key, at); };
  for (const { at, s } of lessons) {
    const own = pyqsOf(s);
    for (const id of own) see("pyq " + id, at, "past question " + id);
    if (new Set(own).size < own.length) bad.push(at + " asks one past question twice");
    for (const q of checksOf(s)) see("check " + letters([q.stem, ...(q.options || []).slice().sort()].join("|")), at, "check " + q.id);
  }
  return bad;
}

/** the shape of a lesson with its words taken out; past questions and cold checks are placed by the build, so they say nothing about the author */
const skeleton = s => (s.core || []).map(b => b.t).join() + "|" + (s.flow || []).filter(f => !f.pyq && !f.recall).map(f => [(f.core || []).join("+"), f.check && "c", f.remember && "r", f.goal && "g"].filter(Boolean).join("")).join();
function clones(lessons) {
  const groups = new Map(), said = new Map(), out = new Set();
  for (const l of lessons) {
    const k = skeleton(l.s);
    groups.set(k, [...(groups.get(k) || []), l.at]);
    for (const b of l.s.core || []) {
      const p = letters(b.text || b.prompt || b.problem || "");
      if (p.length < PARAGRAPH) continue;
      if (said.has(p) && said.get(p) !== l.at) out.add(l.at); else said.set(p, l.at);
    }
  }
  for (const g of groups.values()) if (g.length >= SAME && g.length * 2 > lessons.length || g.length === lessons.length && g.length > 4) g.forEach(at => out.add(at));
  return [...out];
}

function uncovered(course) {
  return Object.entries(course.toc).flatMap(([topic, t]) => {
    const taught = new Set(t.sections.flatMap(s => s.concepts || []));
    return Object.entries(t.concepts).filter(([id, c]) => !taught.has(id) && Object.values(c.marks || {}).some(m => m > 0)).map(([id]) => topic + "/" + id);
  });
}
const short = lessons => lessons.filter(l => (l.s.flow || []).length && pyqsOf(l.s).length < 2).map(l => l.at);

const untwinned = lessons => lessons.filter(({ s }) => (s.flow || []).length && !(s.quiz || []).some(q => q.again && q.again.id)).map(l => l.at);

/** steps that are walls of text: what is read before anything is done, seen or answered */
function prose(lessons) {
  return lessons.flatMap(({ at, s }) => (s.flow || []).map((f, i) => {
    const blocks = (f.core || []).map(k => (s.core || [])[k]).filter(Boolean);
    const n = blocks.reduce((a, b) => a + (b.t === "p" || b.t === "co" ? wordsIn(b.text) : 0), 0) + (f.plain ? wordsIn(s.plain) : 0) + (f.remember ? wordsIn((s.remember || []).join(" ")) : 0);
    return n > WORDS ? at + " step " + (i + 1) + ": " + n + " words" : "";
  }).filter(Boolean));
}

/** everything but the archive, for one course */
function review(course) {
  const lessons = lessonsOf(course);
  return { lessons: lessons.length, repeats: repeats(lessons), clones: clones(lessons), uncovered: uncovered(course), short: short(lessons), prose: prose(lessons), untwinned: untwinned(lessons) };
}

/* ---------- the archive ---------- */
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** the day a paper's label names: "13 Sep 2026 AN" and "2023 Apr FN" -> "2026-09-13", "2023-04"; null when it names none */
function labelDate(label) {
  let m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})\b/.exec(label);
  const iso = (y, mon, d) => { const i = MONTHS.indexOf(mon.toLowerCase()); return i < 0 ? null : [y, String(i + 1).padStart(2, "0"), ...(d ? [d.padStart(2, "0")] : [])].join("-"); };
  if (m) return iso(m[3], m[2], m[1]);
  m = /^(\d{4}) ([A-Za-z]{3})[a-z]*(?: (\d{1,2}))?\b/.exec(label);
  return m ? iso(m[1], m[2], m[3]) : null;
}
/* Days that are right although only one course on the site has them: 15 courses have an official Quiz 2 paper for each of the three,
 * and the Quiz 1 paper is the qualifier exam, whose own title names the day */
const SAT = new Set(["q1 2023-08-06", "q2 2023-08-06", "q2 2023-12-03", "q2 2024-03-24"]);
/**
 * One exam is sat by every course on the same few days, so the courses check each other: a day only one course has is the day a paper was
 * printed, or an exam filed under the wrong name.
 * @param {{course: string, exam: string, paper: string, date: string, source?: string}[]} papers
 * @returns {{course: string, paper: string, why: string}[]}
 */
function archive(papers) {
  const held = new Map(), out = [];
  for (const p of papers) if (p.date.length === 10) { const k = p.exam + " " + p.date; held.set(k, (held.get(k) || new Set()).add(p.course)); }
  const exams = new Map();
  for (const p of papers) exams.set(p.exam, (exams.get(p.exam) || new Set()).add(p.course));
  for (const p of papers) {
    const says = labelDate(p.paper), no = why => out.push({ course: p.course, paper: p.paper, why });
    if (!says) no("its label names no date");
    else if (!p.date.startsWith(says) && !says.startsWith(p.date)) no("its label says " + says + ", its date " + p.date);
    const printed = p.source && /^(\d{4}-\d{2}-\d{2})__(.+?)__/.exec(p.source);
    if (printed && !printed[1].startsWith(p.date)) no("its file is dated " + printed[1] + ", its date " + p.date);
    /* one scan can hold several courses' papers ("combined"), but only one exam */
    const file = p.source && /__([a-z0-9]+)-([a-z0-9]+)__/.exec(p.source);
    if (file && ((file[1] !== p.course && file[1] !== "combined") || file[2] !== p.exam)) no("its file belongs to " + file[1] + "-" + file[2]);
    // The combined QPF4 cover explicitly dates this sitting. Its English section spans pages 25–46.
    const confirmed = p.course === "english1" && p.exam === "et" && p.paper === "16 Jul 2023" && p.date === "2023-07-16"
      && (!p.source || p.source === "undated__combined-et__set-b98d818be22253c3.pdf");
    if (!confirmed && !SAT.has(p.exam + " " + p.date) && p.date.length === 10 && exams.get(p.exam).size > 3 && held.get(p.exam + " " + p.date).size < 2) no("no other course sat this exam on " + p.date);
  }
  return out;
}

/* ---------- debt ---------- */
const KINDS = ["clones", "uncovered", "short", "prose", "untwinned"];
/** compares counts with what is allowed; worse is a problem, better asks for the new number to be written down */
function compare(id, found, debt) {
  const had = debt[id] || {}, bad = [], better = [];
  for (const k of KINDS) {
    const n = found[k].length, may = had[k] || 0;
    if (n > may) bad.push(id + ": " + k + " " + n + ", allowed " + may + " (" + found[k].slice(0, 4).join("; ") + (n > 4 ? "; ..." : "") + ")");
    else if (n < may) better.push(id + " " + k + " " + may + " -> " + n);
  }
  return { bad: bad.concat(found.repeats.map(x => id + ": " + x)), better };
}

/* ---------- the whole site ---------- */
const ROOT = path.join(__dirname, "../..");
const debtOf = () => JSON.parse(fs.readFileSync(path.join(__dirname, "teaching-debt.json"), "utf8"));
const coursePages = () => require("./catalog.js").ready.filter(e => e.engine !== "legacy" && fs.existsSync(path.join(ROOT, e.dir, "js/data/toc.js")));

/** the "teaching" row of the gate. @returns {{errors: string[], notes: string[], detail: string}} */
function checkTeaching() {
  const debt = debtOf(), errors = [], better = [], asks = [0, 0, 0, 0], owed = { clones: 0, uncovered: 0 };
  let lessons = 0;
  for (const e of coursePages()) {
    const { APP, topics } = require("./compile-exams").compileExam(e, require("./tree").openTree(ROOT), false);
    const course = { topics, toc: APP.toc }, found = review(course), c = compare(e.id, found, debt.courses);
    errors.push(...c.bad); better.push(...c.better);
    if (e.exam === "et") { lessons += found.lessons; for (const l of lessonsOf(course)) asks[Math.min(3, pyqsOf(l.s).length)]++; }
    for (const k of Object.keys(owed)) owed[k] += found[k].length;
  }
  errors.push(...spines());
  return { errors, notes: better.length ? ["teaching: better than tools/lib/teaching-debt.json, write it down: " + better.join(", ")] : [],
    detail: lessons + " end term lessons, " + (asks[2] + asks[3]) + " with 2 or 3 past questions, 0 repeats; owed: " + owed.clones + " template lessons, " + owed.uncovered + " untaught patterns" };
}
/** every row of tools/spines names lessons that are really there */
function spines() {
  const { readSpine, spineProblems } = require("../banks/lib/spine.js"), pages = coursePages();
  return [...new Set(pages.map(e => e.subject))].flatMap(subject => {
    const spine = readSpine(subject);
    if (!spine) return [];
    return spineProblems(spine, exam => {
      const e = pages.find(x => x.subject === subject && x.exam === exam);
      return e ? new Set(lessonsOf(readCourse(path.join(ROOT, e.dir, "js/data"))).map(l => l.at.replace("/", ":"))) : null;
    }).map(x => "tools/spines/" + subject + ".json: " + x);
  });
}

/** the "archive dates" row: needs the packs, and looks at the names of the source files too where they are on this machine */
function checkArchive(packs) {
  const { sourcesDir } = require("../banks/lib/io.js"), papers = [], known = new Set(debtOf().archive), dir = path.join(packs, "bank-sidecars");
  let sourced = 0;
  for (const bank of fs.readdirSync(dir).sort()) {
    const file = path.join(dir, bank, "bank-manifest.json"), keys = path.join(sourcesDir(), bank + ".keys.json"), at = bank.lastIndexOf("-");
    if (!fs.existsSync(file)) continue;
    const from = new Map(fs.existsSync(keys) ? JSON.parse(fs.readFileSync(keys, "utf8")).map(k => [String(k.id), k.source_pdf]) : []), seen = new Map();
    if (from.size) sourced++;
    for (const q of JSON.parse(fs.readFileSync(file, "utf8")).questions) seen.set(q.paper + "|" + from.get(q.id), { course: bank.slice(0, at), exam: bank.slice(at + 1), paper: q.paper, date: q.paperDate, source: from.get(q.id) });
    papers.push(...Array.from(seen.values(), require("../banks/lib/et-dates").archiveDate));
  }
  const odd = archive(papers).map(x => ({ key: x.course + ": " + x.paper, say: x.course + ": " + x.paper + ": " + x.why })), found = new Set(odd.map(x => x.key));
  return {
    errors: odd.filter(x => !known.has(x.key)).map(x => x.say).concat([...known].filter(k => !found.has(k)).map(k => k + " is mended: take it out of tools/lib/teaching-debt.json")),
    notes: odd.filter(x => known.has(x.key)).map(x => "archive: " + x.say),
    detail: papers.length + " papers, " + sourced + " banks checked against their source files, " + found.size + " known mismatches"
  };
}

module.exports = { checkArchive, checkTeaching, KINDS, WORDS, archive, clones, compare, labelDate, lessonsOf, prose, pyqsOf, readCourse, repeats, review, short, skeleton, uncovered, untwinned };
