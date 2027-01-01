'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { scope, partition, assertLive, compileCourse, windows, courses, applyDelta } = require('../lib/exam-compiler');
const { canonical, binding } = require('../lib/canonical');
const { readExam } = require('../../lib/tiers');
const { REPO, packsDir } = require('../../lib/packs');
const { exam: entry } = require('../../lib/catalog');
const { openTree } = require('../../lib/tree');
const { checkView, compileExam } = require('../../lib/compile-exams');
const { firstSteps, flowOf } = require('../../../engine/v1/surfaces/_lesson');
const tree = openTree(REPO, packsDir());
const record = (exam, id, topic, concept) => ({ exam, id, uid: exam + ':' + id, paper: 'practice', topic, concept,
  type: 'SA', key: ['3'], stem: 'Synthetic ' + id, marks: 1, date: '2025-01-01' });

for (const [subject, expected] of [['mlf', [8, 10, 13]], ['java', [4, 9, 13]], ['mad1', [7, 8, 10]]]) {
  test(subject + ' compiles one course into three non-empty, isolated windows', () => {
    const e = entry(subject + '-et'), { APP, topics } = readExam(e, tree);
    const source = APP.manifest.topics.map(m => ({ id: m.id, sections: topics[m.id].sections }));
    const first = source[0], s = first.sections[0];
    const keys = ['q1', 'q2', 'et'];
    const supply = keys.map((k, i) => record(k, String(i + 1), first.id, s.concepts[0]));
    const views = compileCourse(e.id, source, supply);
    keys.forEach((exam, i) => {
      const rows = views[exam];
      assert.equal(rows.length, expected[i]);
      assert.ok(rows.every(t => t.sections.length && t.weeks.every(w => w <= 4 * (i + 1))));
      assert.deepEqual(rows.flatMap(t => t.pyqs), [supply[i]]);
      const lessons = rows.flatMap(t => t.sections);
      assert.deepEqual(lessons.flatMap(l => [l.goal, ...l.flow.map(f => f.pyq)]).filter(Boolean), [supply[i].id]);
      assert.equal(rows.find(t => t.id === first.id).sections[0].core, s.core);
      assert.deepEqual(windows[exam].newWeeks, [1, 2, 3, 4].map(w => w + 4 * i));
    });
    assert.throws(() => compileCourse(e.id, source, [record('q1', '9', 'late', 'x')]), /outside exam/);
    if (subject === 'java') {
      const weeks = Object.fromEntries(views.et.map(t => [t.id, t.weeks]));
      for (const [id, value] of Object.entries({ generics: [5], collections: [6], exceptions: [7], cloning: [8],
        streams: [8], io: [9], threads: [10, 11], sync: [10, 11], events: [12] })) assert.deepEqual(weeks['jv-' + id], value);
    }
  });
}

test('an unconfirmed topic stays in its exam but is never called new or earlier, and needs a reason', () => {
  const map = { ...courses['java-et'], topicWeeks: { a: [9], b: [1] }, unconfirmed: { a: 'no source' } };
  const [a, b] = scope('java-et', 'et', [{ id: 'a' }, { id: 'b' }], map);
  assert.deepEqual([a.weeks, a.weeksUnconfirmed, a.fresh, a.prior], [[9], true, false, false]);
  assert.deepEqual([b.weeksUnconfirmed, b.prior], [undefined, true]);
  assert.throws(() => scope('java-et', 'et', [{ id: 'a' }], { ...map, unconfirmed: { a: '' } }), /reason/);
  assert.throws(() => scope('java-et', 'et', [{ id: 'a' }], { ...map, unconfirmed: { gone: 'x' } }), /reason/);
});

test('bad windows, missing topics, mixed PYQs, missing banks and planned or legacy live routes fail closed', () => {
  const id = 'java-et', e = entry(id), m = { defaultExam: 'et', exams: { et: { status: 'ready' } } };
  for (const w of [[], [0], [13], [2, 1], [1, 1], ['1']]) {
    assert.throws(() => scope(id, 'et', [{ id: 'a' }], { ...courses[id], topicWeeks: { a: w } }), /invalid weeks/);
  }
  assert.throws(() => scope(id, 'q1', [{ id: 'jv-io' }]), /empty/);
  assert.throws(() => scope(id, 'et', [{ id: 'missing' }]), /invalid weeks/);
  assert.throws(() => scope(id, 'et', [], undefined, { weeks: [1], newWeeks: [2] }), /outside/);
  assert.throws(() => assertLive(e, m, 0), /bank/);
  assert.throws(() => assertLive({ ...e, status: 'planned' }, m, e.questions), /planned/);
  assert.throws(() => assertLive({ ...e, engine: 'legacy' }, m, e.questions), /non-v1/);
  m.exams.et.status = 'planned';
  assert.throws(() => assertLive(e, m, e.questions), /planned/);
  assert.throws(() => partition([{ ...record('q1', '1'), uid: 'q2:1' }]), /Cross-exam/);
  assert.throws(() => partition([record('q1', '1'), record('et', '1')]), /Duplicate/);
});

test('a fully relabelled foreign question, a foreign lesson link or an empty pack fails the build guard', { skip: !tree.packs }, () => {
  const e = entry('mlf-et'), data = compileExam(e, openTree(REPO, tree.packs), true);
  const id = data.APP.manifest.topics[0].id, q = data.packs[id][0];
  const old = q.uid;
  q.exam = 'q2'; q.uid = 'q2:' + q.id;
  assert.throws(() => checkView(e, data, true), /cross-exam/);
  q.exam = 'et'; q.uid = old;
  const s = data.topics[id].sections[0], goal = s.goal;
  s.goal = 'q1:1';
  assert.throws(() => checkView(e, data, true), /foreign/);
  s.goal = goal;
  data.packs[id] = [];
  assert.throws(() => checkView(e, data, true), /bank/);
});

test('reviewed stages, additive depth and a single teaching-first check survive the real loader', () => {
  const stage = block => ({ title: 'Teaching', blocks: [block] }), p = { t: 'p', text: 'First' };
  const check = { id: 'c', type: 'SA', stem: 'One plus two?', key: '3', sol: { steps: ['One', 'Three'], trap: 'Count twice' } };
  const source = { schema: 1, id: 'sum', title: 'Sum', plain: 'Put together', terms: [['sum', 'total']], concepts: { et: ['a'] },
    stages: { intuition: stage(p), visual: stage({ t: 'table', head: ['x'], rows: [['1']] }), name: stage(p),
      worked: stage({ t: 'ex', problem: 'One more', steps: ['Add'] }) }, check: { ...check, again: { ...check, id: 'b', stem: 'Two plus one?' } } };
  const delta = { schema: 1, kind: 'depth', why: 'Extra example', exam: 'et', lesson: 'sum', add: [{ after: 'worked', title: 'More', blocks: [p] }] };
  assert.equal(canonical(source, 'et', 's', delta), null);
  source.provenance = { reviewedBy: 'fixture', reviewedOn: '2026-12-29' };
  const s = canonical(source, 'et', 's', delta);
  const steps = firstSteps(flowOf({ manifest: {} }, 't', s).steps.filter(f => !f.recall), true);
  assert.deepEqual(steps.filter(f => f.check).map(f => f.check), ['s-c']);
  assert.equal(s.quiz[0].again.id, 's-b');
  assert.ok(steps.findIndex(f => f.words) > steps.findIndex(f => f.blocks.length));
  assert.equal(steps[5].title, 'More');
  for (const bad of [{ core: [] }, { add: Array(3).fill(delta.add[0]) }, { exam: 'q1' }, { goal: '1' }]) {
    assert.throws(() => applyDelta(s, { ...delta, ...bad }, 'et', 'sum'), /delta/);
  }
  assert.throws(() => canonical({ ...source, pyq: '123' }, 'et', 's'), /source/);
  assert.throws(() => binding({ views: { et: {} }, lessons: [{ id: 'a', et: ['t:s'] }, { id: 'b', et: ['t:s'] }] }, 'a', 'et'), /ambiguous/);
});

test('a projection keeps its own delta and excludes every reserved sitting from teaching', () => {
  const section = { id: 's', title: 'Demo', concepts: { q1: ['x'], q2: ['y'], et: ['z'] },
    core: [{ t: 'p', text: 'Teach' }], flow: [{ title: 'Teach', core: [0] }] };
  const topic = { id: 'et-learning', sections: [section] }, key = topic.id + ':s';
  const extra = { schema: 1, kind: 'edge', why: 'An extra case', lesson: key, exam: 'q2', remember: ['Check this'] };
  const views = compileCourse('mlf-et', [topic], [record('et', 'x', topic.id, 'z')], { q2: { [key]: extra } }, { et: new Set(['practice']) });
  assert.equal(views.q1[0].sections[0].remember, undefined);
  assert.deepEqual(views.q2[0].sections[0].remember, ['Check this']);
  assert.equal(views.et[0].sections[0].remember, undefined);
  assert.deepEqual(views.et[0].noSupply, ['s']);
  assert.equal(views.et[0].pyqs.length, 1);
  assert.equal(views.et[0].sections[0].goal, undefined);
});

test('ET tests reject foreign exams and exclude reserved sessions, reprints and duplicate stems', () => {
  const { topicTests } = require('../lib/emit');
  const make = id => record('et', id, 'one', 'a');
  const q = make('1'), held = { ...make('2'), paper: 'AM', date: '2026-01-01' };
  const pm = { ...held, id: '3', uid: 'et:3', paper: 'PM', stem: 'Session two' };
  const other = { ...make('4'), stem: held.stem }, duplicate = { ...make('5'), stem: q.stem };
  const pool = [q, duplicate, pm, other, make('6'), make('7'), make('8'), make('9'), { ...make('99'), concept: 'b' }];
  const pick = one => topicTests({ one, two: [held] }, { reservedPaper: 'AM' });
  const expected = { one: ['et:1', 'et:99', 'et:6', 'et:7', 'et:8'], two: [] };
  assert.deepEqual(pick(pool), expected);
  assert.deepEqual(pick(pool.reverse()), expected);
  for (const bad of [record('q1', '1'), record('q2', '1'), { ...q, uid: 'q1:1' }]) {
    assert.throws(() => pick([bad]), /Cross-exam/);
  }
});

test('a substituted reserved or foreign test fails the assembled view audit', { skip: !tree.packs }, () => {
  const e = entry('mlf-et'), data = compileExam(e, openTree(REPO, tree.packs), true);
  const held = data.APP.counts.exams.et.reservedPaper;
  const [id, qs] = Object.entries(data.packs).find(([, rows]) => rows.some(q => q.paper === held));
  for (const bad of ['q2:1', qs.find(q => q.paper === held).uid]) {
    data.topics[id].test[0] = bad;
    assert.throws(() => checkView(e, data, true), /reserved topic test/);
  }
});

test('compiled ET calendar and archive keep the index, papers and old links in agreement', () => {
  for (const id of ['english1', 'english2', 'sc', 'bdm', 'mad2', 'ba']) {
    const { APP } = compileExam(entry(id + '-et'), openTree(REPO), false);
    assert.equal(APP.manifest.exams.et.examDate, '2027-01-10');
  }
  const e = entry('mlt-et'), view = openTree(REPO, tree.packs);
  compileExam(e, view, !!tree.packs);
  const { APP, packs } = readExam(e, view), exam = APP.manifest.exams.et;
  for (const [old, label, date, n] of [['18 Dec 2025', '21 Dec 2025', '2025-12-21', 17], ['06 May 2026', '10 May 2026', '2026-05-10', 16]]) {
    assert.equal(exam.paperAliases[old], label);
    assert.ok(exam.papers.includes(label) && !exam.papers.includes(old));
    if (!tree.packs) continue;
    const counts = APP.counts.exams.et, rows = Object.values(packs).flat().filter(q => q.paper === label);
    assert.equal(rows.length, n);
    assert.ok(rows.every(q => q.date === date));
    assert.equal(counts.paperMarks[label], rows.reduce((a, q) => a + q.marks, 0));
    assert.equal(Object.values(counts.topics).reduce((a, t) => a + (t.papers[label] || 0), 0), n);
  }
});

test('a questions-only tier A exam compiles without lessons, and an exam that has lessons may not lose one topic', () => {
  const light = entry('bdm-q1'), { topics } = compileExam(light, openTree(REPO, null), false);
  assert.ok(Object.values(topics).every(t => !t.sections?.length && !t.recap));
  assert.throws(() => compileExam({ ...light, tier: 'B' }, openTree(REPO, null), false), /empty lessons/);
  const full = entry('mlt-q1'), t = openTree(REPO, null), id = 'q1-t2', file = full.dir + '/js/data/topic-' + id + '.js', data = readExam(full, t).topics[id];
  t.overlay.set(file, () => 'APP.registerTopic("' + id + '", ' + JSON.stringify({ ...data, sections: [] }) + ');');
  assert.throws(() => compileExam(full, t, false), /empty lessons/);
});
