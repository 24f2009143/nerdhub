'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { placePyqs, places, stepsOf, textKey, wanted } = require('../lib/inline-pyqs');
const { spineOf, spineProblems, readSpine, split, withRecall } = require('../lib/spine');
const { sectionProblems } = require('../lib/lesson-schema');

const q = (id, over) => ({ id, type: 'MCQ', stem: `Question ${id}`, options: ['x', 'y'], key: 'A', concept: 'c', date: `2025-0${1 + (id.charCodeAt(0) % 8)}-01`, marks: 2, sol: { steps: ['s'] }, ...over });
const many = (n, over) => Array.from({ length: n }, (_, i) => q(String.fromCharCode(97 + i), over));
const lesson = (id, over) => ({ id, title: id, concepts: ['c'], core: [{ t: 'p', text: 'x' }], quiz: [{ id: `${id}-1` }], remember: ['r'], flow: [{ title: 'A', core: [0] }, { title: 'B', check: `${id}-1` }, { title: 'C', remember: true }, { title: 'D', goal: true }], ...over });
const place = (sections, study, over) => placePyqs({ sections, study, concepts: { c: { name: 'Idea' }, d: { name: 'Other' } }, used: new Set(), ...over });
const asks = (s) => [...s.flow.map((f) => f.pyq).filter(Boolean), s.goal].filter(Boolean);

test('a lesson asks three past questions when there are plenty, two when there are few, and spreads them out', () => {
  assert.deepEqual([0, 1, 2, 7, 8, 40].map(wanted), [0, 1, 2, 2, 3, 3]);
  const [s] = place([lesson('a')], many(9));
  assert.equal(asks(s).length, 3);
  assert.equal(new Set(asks(s)).size, 3);
  assert.deepEqual(s.flow.map((f) => (f.pyq ? 'pyq' : f.check ? 'check' : f.remember ? 'keep' : f.goal ? 'goal' : 'core')), ['core', 'check', 'pyq', 'keep', 'pyq', 'goal'], 'never two in a row');
  assert.equal(s.flow.find((f) => f.pyq).title, 'Past question: Idea');
});

test('only ids are written: no words, options or keys of a question reach the lesson', () => {
  const [s] = place([lesson('a')], many(9, { stem: 'SECRETSTEM', options: ['SECRETOPTION', 'y'] }).map((x, i) => ({ ...x, stem: x.stem + i })));
  assert.ok(!/SECRET/.test(JSON.stringify(s)));
});

test('no question twice in a course, by its text, and never one kept for the mock', () => {
  const study = many(9), used = new Set([textKey(study[0])]);
  const out = place([lesson('a'), lesson('b')], study.concat(q('z', { stem: 'question  B!' })), { used });
  const all = out.flatMap(asks);
  assert.equal(new Set(all).size, all.length);
  assert.ok(!all.includes('a'), 'the reserved text was asked');
  assert.ok(!(all.includes('b') && all.includes('z')), 'two printings of one question');
});

test('a goal that two lessons name is asked once and the other gets its own', () => {
  const out = place([lesson('a', { goal: 'a' }), lesson('b', { goal: 'a' })], many(9));
  assert.equal(out.flatMap(asks).filter((x) => x === 'a').length, 1);
  assert.ok(out.every((s) => s.goal));
});

test('a question with no key, a disputed one or one with a missing figure is not asked', () => {
  assert.deepEqual(asks(place([lesson('a')], [q('a', { key: null }), q('b', { figureNote: 'missing' })])[0]), []);
});

test('a step written by hand stays where it is; an id the students may not see stops the build', () => {
  const flow = [{ title: 'A', core: [0] }, { title: 'Mine', pyq: 'c' }, { title: 'D', goal: true }];
  const [s] = place([lesson('a', { flow })], many(9));
  assert.equal(s.flow.filter((f) => f.pyq === 'c').length, 1);
  assert.throws(() => place([lesson('a', { goal: 'nope' })], many(3)), /does not have for students/);
});

test('a lesson written as a list of blocks is taught in steps only where the site asks for it', () => {
  const flat = lesson('a', { flow: undefined, core: [{ t: 'predict', prompt: 'Guess', choices: ['a', 'b'] }, { t: 'p', text: 'x' }, { t: 'code', src: 'x' }, { t: 'co', text: 'x' }], plain: 'One sentence.' });
  assert.equal(place([flat], many(9))[0].flow, undefined);
  const s = place([flat], many(9), { steps: 'auto' })[0];
  assert.deepEqual(s.flow.flatMap((f) => f.core || []), [0, 1, 2, 3], 'every block once, in order');
  assert.equal(s.flow.filter((f) => f.plain).length, 1);
  assert.ok(s.flow.at(-1).goal && asks(s).length === 3);
  assert.deepEqual(sectionProblems(s), []);
  assert.deepEqual(places(stepsOf(flat)).length, 2);
});

test('the cold check asks second versions first and needs two questions', () => {
  const s = lesson('a', { quiz: [{ id: 'one', again: { id: 'two' } }], diagnostic: { id: 'd' } });
  assert.deepEqual(withRecall(s).flow[0].recall.ask, ['two', 'd', 'one']);
  assert.equal(withRecall(withRecall(s)).flow.filter((f) => f.recall).length, 1);
  assert.equal(withRecall(lesson('a')).flow[0].recall, undefined);
});

test('the schema refuses a cold check that is not in the lesson, and a tree with a loose end', () => {
  const s = (over) => sectionProblems(lesson('a', over));
  const tree = (root) => s({ core: [{ t: 'tree', root }] });
  assert.deepEqual(tree({ ask: 'a?', opts: [{ say: 'y', then: { do: 'x' } }, { say: 'n', then: { do: 'z' } }] }), []);
  assert.ok(tree({ ask: 'a?', opts: [{ say: 'y', then: { do: 'x' } }] }).length, 'one choice is no choice');
  assert.ok(tree({ ask: 'a?', opts: [{ say: 'y', then: {} }, { say: 'n', then: { do: 'z' } }] }).length, 'a way that ends nowhere');
  assert.ok(tree({ do: 'x' }).length, 'no question');
  assert.ok(s({ flow: [{ title: 'R', recall: { ask: ['nope'] } }, ...lesson('a').flow] }).length);
});

test('every spine joins real views, and a page learns where its lessons were met before', () => {
  assert.deepEqual(split('mlt-et'), { subject: 'mlt', exam: 'et' });
  assert.equal(readSpine('no-such-course'), null);
  for (const s of ['mlf', 'mlt', 'pdsa', 'mad1', 'java']) {
    const spine = readSpine(s);
    assert.deepEqual(spineProblems(spine, () => null), [], s);
    const own = Object.values(spine.lessons.flatMap((l) => l.et || []).reduce((a, k) => { const [t, id] = k.split(':'); (a[t] = a[t] || { id: t, sections: [] }).sections.push({ id, concepts: ['c'] }); return a; }, {}));
    const got = spineOf(`${s}-et`, own);
    assert.ok(got.before.length >= 10 && got.views.every((v) => v.keys.length && v.owner && v.links.length), s);
  }
  assert.ok(spineProblems({ views: { q2: {}, et: {} }, lessons: [{ id: 'a', q2: ['x:y'], et: ['e:f'] }, { id: 'a', q2: ['x:y'] }] }, (e) => (e === 'q2' ? new Set() : null)).length >= 3);
});
