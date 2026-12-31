'use strict';
// The four checks on a question's own picture, on invented questions: what passes, and what each check refuses.
const test = require('node:test');
const assert = require('node:assert/strict');
const { verifyViz } = require('../lib/viz');

const Q = () => ({ uid: 'x:q1', id: 'q1', type: 'SA', key: ['0'], stem: 'A table has $h(k) = k \\bmod 5$ and linear probing. The keys `9, 14, 3` go in, in that order. In which slot is 14?',
  sol: { steps: ['$9 \\bmod 5 = 4$, so 9 goes to slot 4.', '$14 \\bmod 5 = 4$. Slot 4 is full, so 14 goes to slot 0.', '$3 \\bmod 5 = 3$, so 3 goes to slot 3.'] } });
const E = () => ({ kind: 'probing', input: { hash: 'k mod 5', keys: [9, 14, 3] }, ask: 'slot of 14', at: [1, 3, 4] });
const issues = (change) => { const e = E(), q = Q(); change(e, q); return verifyViz(e, q).issues.join('\n'); };

test('a good entry passes, and the page is sent inputs and a fingerprint, no results', () => {
  const { issues: none, item } = verifyViz(E(), Q());
  assert.deepEqual(none, []);
  assert.deepEqual(Object.keys(item), ['kind', 'v', 'n', 'fp', 'input', 'ask', 'at']);
  assert.match(item.fp, /^[0-9a-f]{10}$/);
});
test('break the key', () => assert.match(issues((e, q) => { q.key = ['1']; }), /viz key/));
test('break the source: a wrong key, a missing key, another order, another hash', () => {
  for (const f of [(e) => { e.input.keys[2] = 8; }, (e) => { e.input.keys.pop(); e.at = [1, 3, 3]; }, (e) => { e.input.keys = [14, 9, 3]; }, (e) => { e.input.hash = 'k mod 6'; }, (e, q) => { q.stem = q.stem.replace('9, 14, 3', '9, 14, 2'); }]) assert.match(issues(f), /viz source/);
});
test('break a step: a wrong slot, a wrong remainder, a number nothing can check', () => {
  const step = (k, a, b) => (e, q) => { assert.ok(q.sol.steps[k].includes(a)); q.sol.steps[k] = q.sol.steps[k].replace(a, b); };
  for (const f of [step(1, 'slot 0', 'slot 1'), step(0, '= 4', '= 3'), step(1, 'Slot 4 is full', 'Slot 3 is full'), step(2, '3 goes', 'about 7 keys fit, and 3 goes')]) assert.match(issues(f), /viz steps/);
});
test('move a boundary: too soon, too late, backwards, or short of the end', () => {
  for (const at of [[0, 3, 4], [2, 3, 4], [1, 2, 4], [1, 4, 4], [1, 3, 3], [3, 1, 4], [1, 3], [1, 3, 5]]) assert.notEqual(issues((e) => { e.at = at; }), '', JSON.stringify(at));
});
test('only inputs are taken, never results; and nothing is drawn over a disputed key or another picture', () => {
  assert.match(issues((e) => { e.answer = 0; }), /only/);
  assert.match(issues((e) => { e.kind = '../lib/viz'; }), /no simulator/);
  assert.match(issues((e, q) => { q.sol.keyNote = 'two answers'; }), /dispute/);
  assert.match(issues((e, q) => { q.sol.visual = { t: 'player' }; }), /picture of its own/);
});
test('the fingerprint moves with the question, its key, its working and the entry', () => {
  const fp = (f) => { const e = E(), q = Q(); f(e, q); const r = verifyViz(e, q); assert.deepEqual(r.issues, []); return r.item.fp; }, base = fp(() => {});
  assert.equal(fp(() => {}), base);
  for (const f of [(e, q) => { q.stem += ' Explain.'; }, (e, q) => { q.key = ['0', 'zero']; }, (e, q) => { q.sol.steps[2] += ' Done.'; }, (e, q) => { q.uid = 'x:q2'; }]) assert.notEqual(fp(f), base);
});
/* a family from another subject, made here: a kernel and a reader, and the checks above work on it as they are */
test('a family for another subject needs no change to the checks', () => {
  const dot = {
    kernel: { version: 1, run: ({ u, v }) => { let sum = 0; const states = [{ say: 'Start at 0.', tel: [], sum, i: -1 }]; u.forEach((a, i) => { sum += a * v[i]; states.push({ say: 'Add one product.', tel: [], sum, i, part: a * v[i] }); }); return { title: 'Dot product', height: 100, states, draw: () => '', answer: sum, u, v }; } },
    reader: { source: (input, hay, run, inOrder) => ['u', 'v'].filter((n) => !inOrder(input[n], hay)).map((n) => n + ' is not in the question'),
      claims: (run, { state, range, claim }) => {
        claim(/(\d+) × (\d+) = (\d+)/, (m) => range.some((s) => s.i >= 0 && run.u[s.i] === +m[1] && run.v[s.i] === +m[2] && s.part === +m[3]));
        claim(/total is (\d+)/, (m) => state.sum === +m[1]);
      } },
  };
  const q = { uid: 'x:d', type: 'MCQ', stem: 'Find $u \\cdot v$ for u = (2, 3) and v = (4, 5).', options: ['20', '23', '14'], key: 1, sol: { steps: ['$2 \\times 4 = 8$, so the total is 8.', '$3 \\times 5 = 15$, so the total is 23.'] } };
  const e = { kind: 'dot', input: { u: [2, 3], v: [4, 5] }, ask: 'sum', at: [1, 2] }, run = (x, y) => verifyViz({ ...e, ...x }, { ...q, ...y }, () => dot).issues.length;
  assert.equal(run(), 0);
  for (const [x, y] of [[{}, { key: 0 }], [{ input: { u: [2, 4], v: [4, 5] } }], [{ at: [0, 2] }], [{ at: [2, 2] }], [{}, { sol: { steps: [q.sol.steps[0], q.sol.steps[1].replace('15', '16')] } }]]) assert.ok(run(x, y) > 0);
});
