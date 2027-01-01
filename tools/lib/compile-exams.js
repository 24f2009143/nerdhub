'use strict';
// Final, in-memory stage after joining the pinned bank halves. Neither input tree is rewritten.
const { exams, all } = require('./catalog');
const { manifestText } = require('./page-data');
const { readExam } = require('./tiers');
const { examTopics } = require('../../engine/v1/core/select');
const { projectLessons, scope, windows, courses, assertLive, partition, compileCourse } = require('../banks/lib/exam-compiler');
const { topicTests } = require('../banks/lib/emit');
const { recapOf, validRecap } = require('../banks/lib/recap');

function treeHasForeignPaths(manifest, exam) {
  return manifest.topics.some(t => Object.entries(t.packs).some(([key, files]) =>
    /* a topic's own pictures are listed beside its questions, so "Save for offline" keeps them too */
    (key !== exam && key !== exam + '/viz') || !Array.isArray(files) || files.some(f => !/^[a-z0-9-]+\.js$/.test(f))));
}

/* A tier A exam may open with its past questions before any lesson is written. All or nothing: an exam that has lessons may not lose one topic's. */
const questionsOnly = (entry, topics) => entry.tier === 'A' && Object.values(topics).every(t => !t.sections?.length);

function checkView(entry, data, live) {
  const { APP, packs, topics } = data, m = APP.manifest, e = entry.exam;
  const fail = reason => { throw Error(entry.id + ': ' + reason); };
  if (treeHasForeignPaths(m, e)) fail('cross-exam pack path');
  const records = Object.values(packs).flat();
  if (live) assertLive(entry, m, records.length);
  else if (records.length) fail('private questions in public build');
  if (partition(records)[e].length !== records.length) fail('cross-exam PYQ');
  const ids = new Set(m.topics.map(t => t.id));
  if (!ids.size || examTopics(m, e).length !== ids.size || Object.keys(packs).some(id => !ids.has(id))) fail('empty or mismatched topic list');
  const counts = APP.counts.exams[e], held = new Set(counts?.reservedPapers || [counts?.reservedPaper]);
  const expected = live && e === 'et' ? topicTests(packs, counts) : null;
  const bare = questionsOnly(entry, topics);
  for (const meta of m.topics) {
    const t = topics[meta.id], qs = packs[meta.id] || [];
    if (!t || !meta.weeks.length || (bare ? t.recap : !t.sections.length || !validRecap(t.recap, new Map(t.sections.map(s => [s.id, s]))))) fail('incomplete topic ' + meta.id);
    for (const s of t.sections) {
      if (s.goalCheck && (s.goal || s.flow?.at(-1)?.check !== s.goalCheck ||
          !s.quiz?.some(q => q.id === s.goalCheck && q.stem && q.key != null && !q.exam && !q.uid))) fail('invalid local goal');
    }
    if (!live && t.test?.length) fail('private test in public build');
    if (!live) continue;
    if (!qs.length || !meta.packs[e]?.length || qs.length !== counts.topics[meta.id]?.pyqs) fail('missing topic bank');
    if (expected && (!expected[meta.id]?.length || JSON.stringify(t.test) !== JSON.stringify(expected[meta.id]) ||
        APP.toc[meta.id].test !== t.test.length)) fail('invalid, foreign or reserved topic test ' + meta.id);
    const eligible = new Set(qs.filter(q => !held.has(q.paper)).flatMap(q => [q.uid, q.id]));
    for (const s of t.sections) {
      if ([s.goal, ...s.flow?.map(f => f.pyq) || []].some(k => k && !eligible.has(k))) fail('foreign or reserved lesson PYQ');
    }
  }
  return records.length;
}

function compileExam(entry, tree, live) {
  const data = readExam(entry, tree), { APP, topics } = data, m = APP.manifest;
  const { id, exam } = entry, dir = entry.dir + '/js/data/';
  if (entry.engine !== 'v1' || entry.status !== 'ready' || m.exams[exam]?.status !== 'ready') throw Error(id + ': planned or legacy route');
  if (live) assertLive(entry, m, Object.values(data.packs).flat().length);
  const selected = scope(id, exam, m.topics);
  if (selected.length !== m.topics.length) throw Error(id + ': topic lost during compilation');
  Object.assign(m.exams[exam], windows[exam]);
  m.weekMap = courses[id].weekMap;
  m.topics = selected;
  const files = new Map();
  if (exam === 'et') require('../banks/lib/et-dates').applyDates(id, data, files);
  if (exam === 'et') require('../banks/lib/et-lessons').addLessons(id, data, files);
  const tests = live && exam === 'et' ? topicTests(data.packs, APP.counts.exams.et) : null;
  for (const meta of questionsOnly(entry, topics) ? [] : selected) {
    const t = topics[meta.id];
    t.sections = projectLessons({ id: meta.id, sections: t.sections }, exam);
    if (tests) {
      t.test = tests[meta.id];
      APP.toc[meta.id].test = t.test?.length;
    }
    t.recap = recapOf({ ...t, id: meta.id });
    meta.recap = true;
  }
  checkView(entry, data, live);
  files.set('manifest.js', manifestText('', m, APP.refreshers, true));
  for (const { id: topic } of selected) {
    files.set('topic-' + topic + '.js', 'APP.registerTopic(' + JSON.stringify(topic) + ', ' + JSON.stringify(topics[topic]) + ');\n');
  }
  if (tests) files.set('toc.js', 'APP.toc = ' + JSON.stringify(APP.toc) + ';\n');
  for (const [file, text] of files) tree.overlay.set(dir + file, () => text);
  return data;
}

function compileTree(tree, live) {
  for (const entry of exams) compileExam(entry, tree, live);
  return tree;
}

// Inspect the written files independently of the compiler, including paths the engine would ignore.
function audit(tree, live) {
  let count = 0, total = 0;
  const bySubject = new Map();
  for (const entry of all) {
    if (entry.legacy) continue;
    const dir = entry.dir + '/js/data/';
    if (entry.status !== 'ready') {
      if (tree.exists(entry.dir + '/index.html') || tree.exists(dir + 'manifest.js')) throw Error(entry.id + ': planned route emitted');
      continue;
    }
    if (tree.list(dir + 'pyqs').some(e => e !== entry.exam)) throw Error(entry.id + ': foreign exam folder');
    const data = readExam(entry, tree);
    count += checkView(entry, data, live);
    total += data.APP.manifest.topics.length;
    const records = bySubject.get(entry.subject) || [];
    records.push(...Object.values(data.packs).flat());
    bySubject.set(entry.subject, records);
  }
  for (const records of bySubject.values()) partition(records);
  return { count, total };
}

// Dry runs never write a route. Exercise the same cumulative course with each exam's own supply.
function pilots(tree) {
  const result = {};
  for (const entry of exams.filter(e => e.exam === 'et' && ['mlf', 'java', 'mad1'].includes(e.subject))) {
    const { APP, topics, packs } = readExam(entry, tree);
    const core = APP.manifest.topics.map(m => ({ id: m.id, sections: topics[m.id].sections }));
    const records = Object.entries(packs).flatMap(([topic, qs]) => qs.map(q => ({ ...q, topic })));
    const counts = APP.counts.exams.et;
    result[entry.subject] = compileCourse(entry.id, core, records, {}, { et: new Set(counts?.reservedPapers || [counts?.reservedPaper]) });
  }
  return result;
}
module.exports = { compileTree, compileExam, checkView, audit, pilots };
if (require.main === module) {
  const { REPO, packsDir } = require('./packs');
  const views = pilots(require('./tree').openTree(REPO, packsDir()));
  for (const [subject, course] of Object.entries(views)) for (const [exam, topics] of Object.entries(course)) {
    console.log(subject, exam, topics.length, 'topics,', topics.flatMap(t => t.sections).length, 'lessons,', topics.flatMap(t => t.pyqs).length, 'bank questions');
  }
}
