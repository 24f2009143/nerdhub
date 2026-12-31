'use strict';
const { courses, windows } = require('../syllabus-week-map.json');
const { examTopics } = require('../../../engine/v1/core/select');
const { sectionProblems } = require('./lesson-schema');
const { placePyqs, stepsOf, textKey } = require('./inline-pyqs');

const exams = ['q1', 'q2', 'et'];
const intersects = (a, b) => a.some(w => b.includes(w));
function weeks(list, at) {
  if (!Array.isArray(list) || !list.length || list.some((w, i) =>
    !Number.isInteger(w) || w < 1 || w > 12 || (i && w <= list[i - 1]))) throw Error(at + ': invalid weeks');
  return list;
}
function scope(id, exam, topics, map = courses[id], window = windows[exam]) {
  if (!map?.weekMap?.source || !map.weekMap.checked || !window) throw Error(id + ': missing week map');
  const all = weeks(window.weeks, id), fresh = weeks(window.newWeeks, id);
  if (fresh.some(w => !all.includes(w))) throw Error(id + ': newWeeks outside exam');
  const unsure = map.unconfirmed || {};
  for (const [topic, why] of Object.entries(unsure)) if (!map.topicWeeks[topic] || !why) throw Error(id + '/' + topic + ': unconfirmed needs a mapped topic and a reason');
  /* an unconfirmed topic keeps its provisional weeks, so it stays in its exam, but is never called new or earlier and its weeks are not shown */
  const mapped = topics.map(t => ({ ...t, weeks: weeks(map.topicWeeks[t.id], id + '/' + t.id), ...(unsure[t.id] ? { weeksUnconfirmed: true } : {}) }));
  const selected = examTopics({ topics: mapped, exams: { [exam]: window } }, exam);
  if (!selected.length || new Set(selected.map(t => t.id)).size !== selected.length) throw Error(id + ': empty or duplicate exam topics');
  return selected.map(t => ({ ...t, weeks: t.weeks.filter(w => all.includes(w)),
    fresh: !t.weeksUnconfirmed && intersects(t.weeks, fresh), prior: !t.weeksUnconfirmed && t.weeks.some(w => all.includes(w) && !fresh.includes(w)) }));
}

function assertExam(exam, q) {
  if (!exams.includes(exam) || q.exam !== exam || !q.id || q.uid !== exam + ':' + q.id) throw Error('Cross-exam or invalid PYQ in ' + exam);
}
function partition(records) {
  const by = { q1: [], q2: [], et: [] }, seen = new Set();
  for (const q of records) {
    assertExam(q.exam, q);
    if (seen.has(String(q.id))) throw Error('Duplicate PYQ across course banks');
    seen.add(String(q.id));
    by[q.exam].push(q);
  }
  return by;
}
function assertLive(entry, manifest, count) {
  if (entry.status !== 'ready' || entry.engine !== 'v1' || manifest.exams[entry.exam]?.status !== 'ready' ||
      manifest.defaultExam !== entry.exam) throw Error(entry.id + ': planned or non-v1 emission');
  if (!(count > 0) || count !== entry.questions) throw Error(entry.id + ': missing or incomplete live bank');
}

// Adopt an existing lesson without bringing its paper references to another exam.
function adopt(section) {
  const { goal, flow, ...core } = section;
  core.flow = (flow?.length ? flow : stepsOf(core)).filter(f => !f.pyq && !f.recall)
    .flatMap(({ goal: closing, ...step }) => closing && Object.keys(step).length === 1 ? [] : [step]);
  return core;
}
function applyDelta(core, delta, exam, lesson) {
  if (!delta) return core;
  const { schema, kind, why, add = [], deep = [], checks = [], remember = [] } = delta;
  const allowed = ['schema', 'lesson', 'exam', 'kind', 'why', 'add', 'deep', 'checks', 'remember'];
  if (schema !== 1 || delta.lesson !== lesson || delta.exam !== exam || !['edge', 'depth'].includes(kind) || !why?.trim() ||
      Object.keys(delta).some(k => !allowed.includes(k)) || ![add, deep, checks, remember].every(Array.isArray) ||
      add.length > 2 || /"(pyq|goal|uid|paper)":/.test(JSON.stringify(delta))) throw Error(lesson + ': invalid additive delta');
  const blocks = [...core.core], flow = [...(core.flow || [])];
  for (const step of add.slice().reverse()) {
    const index = flow.findIndex(f => step.after === 'name' ? f.words : step.after === 'worked' ?
      f.core?.some(i => blocks[i].t === 'ex') : step.after === 'check' && f.check);
    if (index < 0 || !step.blocks?.length) throw Error(lesson + ': invalid delta anchor');
    flow.splice(index + 1, 0, { title: step.title, core: step.blocks.map(b => blocks.push(b) - 1) });
  }
  const result = { ...core, core: blocks, flow, deep: [...core.deep || [], ...deep], remember: [...core.remember || [], ...remember],
    quiz: [...core.quiz || [], ...checks] };
  const ids = result.quiz.flatMap(q => [q.id, ...(q.again ? [q.again.id] : [])]);
  if (ids.some(id => !id) || new Set(ids).size !== ids.length || sectionProblems(result).length) throw Error(lesson + ': invalid delta output');
  return result;
}

// A pinned section already carries its reviewed flow and exam-specific paper references.
// Reuse those bindings only on their original route. A new projection starts from adopt().
function projectLessons(t, exam, deltas = {}) {
  if (!t.sections?.length) throw Error(t.id + ': empty lessons');
  return t.sections.map(s => {
    const key = t.id + ':' + s.id;
    const concepts = Array.isArray(s.concepts) ? s.concepts : s.concepts?.[exam];
    if (!concepts?.length) throw Error(key + ': no exam concepts');
    return applyDelta({ ...s, concepts }, deltas[key], exam, key);
  });
}

// One table of teaching blocks per course. A projection never mutates the table or a sibling's checks.
function compileCourse(id, topics, records, deltas = {}, reserved = {}) {
  const banks = partition(records);
  const source = Array.from(topics, t => ({ ...t, sections: t.sections.map(adopt) }));
  return Object.fromEntries(exams.map(exam => {
    const selected = scope(id, exam, source).sort((a, b) => a.weeks[0] - b.weeks[0]);
    const ids = new Set(selected.map(t => t.id));
    if (banks[exam].some(q => !ids.has(q.topic))) throw Error(exam + ': PYQ outside exam topics');
    const held = q => reserved[exam]?.has(q.paper);
    const used = new Set(banks[exam].filter(held).map(textKey));
    const view = selected.map(t => {
      const pyqs = banks[exam].filter(q => q.topic === t.id);
      const sections = projectLessons(t, exam, deltas[exam]);
      const study = pyqs.filter(q => !held(q));
      const concepts = Object.fromEntries(study.map(q => [q.concept, { name: q.pattern || q.concept }]));
      const lessons = placePyqs({ sections: sections.map(s => ({ ...s, flow: [...s.flow || [], { title: 'Now solve it', goal: true }] })),
        study, concepts, used });
      const noSupply = lessons.filter(s => !s.goal && !s.flow.some(f => f.pyq)).map(s => s.id);
      return { ...t, sections: lessons, pyqs, noSupply };
    });
    return [exam, view];
  }));
}

module.exports = { projectLessons, scope, partition, assertExam, assertLive, compileCourse, applyDelta, windows, courses };
