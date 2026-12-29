'use strict';
const assert = require('node:assert/strict'), test = require('node:test');
const { compileExam, checkView } = require('../../lib/compile-exams');
const { exam, exams } = require('../../lib/catalog');
const { readExam } = require('../../lib/tiers');
const { REPO, packsDir } = require('../../lib/packs');
const { openTree } = require('../../lib/tree');
const { review, pyqsOf } = require('../../lib/teaching');
const { grade } = require('../../../engine/v1/core/quiz');
const { askable, textKey } = require('../lib/inline-pyqs');

for (const live of [false, true]) test('ET compiler round trip, ' + (live ? 'hybrid' : 'public'), { skip: live && !packsDir() }, () => {
  const tree = openTree(REPO, live ? packsDir() : null);
  let total = 0, goals = 0, local = 0;
  for (const e of exams.filter(x => x.exam === 'et')) {
    compileExam(e, tree, live);
    const data = readExam(e, tree), { topics, APP, packs } = data;
    checkView(e, data, live);
    const audit = review({ topics, toc: APP.toc });
    for (const k of ['prose', 'untwinned', 'uncovered', 'repeats']) assert.deepEqual(audit[k], []);
    const c = APP.counts.exams.et, held = new Set(c?.reservedPapers || [c?.reservedPaper]);
    const protectedText = new Set(Object.values(packs).flat().filter(q => held.has(q.paper)).map(textKey));
    for (const [id, t] of Object.entries(topics)) {
      total++;
      if (live) {
        assert.ok(t.test.length && t.test.length <= 5);
        for (const uid of t.test) {
          const q = packs[id].find(q => q.uid === uid);
          assert.ok(q && q.exam === 'et' && askable(q) && !held.has(q.paper) && !protectedText.has(textKey(q)));
        }
        for (const card of APP.cheat[id].cards) assert.ok(card.drill.length && card.drill.every(key =>
          packs[id].some(q => q.id === key && !held.has(q.paper))));
      } else assert.equal(t.test, undefined);
      if (e.id === 'sc-et') {
        assert.ok(t.sections.flatMap(s => s.terms || []).length >= 3);
        assert.ok(t.connect.length >= 2 && t.connect.every(row => row.length === 3 && row.every(Boolean)));
        const cards = require('../../../engine/v1/surfaces/_recall').cardsOf({ data: APP }, id);
        assert.ok(cards.length >= 2 && cards.every(c => c.kind === 'formula' && c.front && c.back));
        assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
        for (const { contrast } of APP.teacher[id].board) {
          assert.ok(contrast.head.length >= 2 && contrast.rows.length);
          assert.ok(contrast.rows.every(row => row.length === contrast.head.length + 1 && row.every(Boolean)));
        }
      }
      if (id === 'e2-writing') {
        assert.equal(t.recap.checks.length, 2);
        assert.ok(APP.manifest.teacher.topics.includes(id));
        assert.equal(APP.teacher[id].board[0].sec, 'e2-writing-1');
        assert.ok(t.sections[0].quiz.every(q => q.again?.id));
      }
      for (const s of t.sections) {
        if (s.goal) goals++;
        if (s.goalCheck) {
          local++;
          assert.equal(pyqsOf(s).length, 0);
          assert.equal(grade(s.quiz.find(q => q.id === s.goalCheck), '7').ok, true);
          s.goalCheck = 'bad';
          assert.throws(() => checkView(e, data, live), /local goal/);
          s.goalCheck = s.flow.at(-1).check;
        }
        const slide = APP.teacher[id].board.find(b => b.sec === s.id);
        assert.ok(slide.cue.length && slide.trap);
        if (e.id === 'mlf-et') assert.ok(slide.contrast.rows.length && s.mins > 0);
      }
    }
  }
  assert.deepEqual([total, goals, local], [205, 741, 1]);
});
