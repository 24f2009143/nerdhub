'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { motion } = require('../lib/et-motion');
const { compileExam } = require('../../lib/compile-exams');
const { exam } = require('../../lib/catalog');
const { openTree } = require('../../lib/tree');
const { REPO } = require('../../lib/packs');
const { sectionProblems } = require('../lib/lesson-schema');

test('each new ET visual is stepped inside a lesson before its first paper', () => {
  let total = 0;
  for (const [id, additions] of Object.entries(motion)) {
    const { topics } = compileExam(exam(id), openTree(REPO), false);
    for (const [topic, [lesson, b]] of Object.entries(additions)) {
      const s = topics[topic].sections.find(x => x.id === lesson);
      assert.deepEqual(sectionProblems(s), []);
      const at = s.flow.findIndex(f => f.core?.some(i => s.core[i] === b));
      assert.ok(at > 0 && !s.flow.slice(0, at).some(f => f.goal || f.pyq));
      if (b.t === 'trace') {
        assert.ok(b.rows.length >= 3 && b.rows.length === b.notes.length);
        assert.ok(b.rows.every(r => r.length === b.cols.length));
      } else assert.ok(b.frames.length >= 3 && b.frames.every(f => f.say && f.el.length));
      total++;
    }
  }
  assert.equal(total, 15);
});

test('plot heights follow the worked examples', () => {
  const bars = id => motion['stats2-et'][id][1].frames.map(f => f.el.map(e => e.p[2]));
  assert.deepEqual(bars('s2-limits'), [[8], [4], [2]]);
  const [prior, joint, posterior] = bars('s2-bayes');
  assert.deepEqual(joint, prior.map((p, i) => p * [0.2, 0.6][i]));
  assert.ok(posterior.every((p, i) => Math.abs(p - joint[i] / (joint[0] + joint[1])) < 1e-10));
  for (const f of motion['stats2-et']['s2-joint-continuous'][1].frames) {
    const [x, y] = f.el.at(-1).p;
    assert.equal(y, 1 - x);
  }
  const [a, b] = motion['ba-et']['ba-conjoint'][1].frames.at(-1).el.map(e => e.p[2]);
  assert.equal(a / (a + b), 0.75);
});
