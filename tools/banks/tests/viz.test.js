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

/* one invented question for each family: it passes, and any number changed in a step, an input or the key is refused */
const FAMILIES = {
  'code-run': [{ type: 'SA', key: ['6'], stem: 'What does this print?\n```python\nt = 0\nfor x in [1, 2, 3]:\n    t += x\nprint(t)\n```', sol: { steps: ['`x = 1`: now `t = 1`.', '`x = 2`: now `t = 3`.', '`x = 3`: `t = 3 + 3 = 6`. The output is 6.'] } },
    { kind: 'code-run', input: { code: 't = 0\nfor x in [1, 2, 3]:\n    t += x\nprint(t)' }, ask: 'output' }],
  scan: [{ type: 'SA', key: ['4'], stem: 'How many inversions does the list `[4, 1, 3, 2, 5]` have, where a pair of places $i<j$ is an inversion if $L[i] > L[j]$?', sol: { steps: ['For 4, the later values 1, 3 and 2 are smaller: 3 pairs. For 1, no later value counts.', 'For 3, the later value 2 is smaller: 1 pair.', 'Total: $3+0+1+0+0 = 4$.'] } },
    { kind: 'scan', input: { list: [4, 1, 3, 2, 5], rule: 'inversion' }, ask: 'how many' }],
  merging: [{ type: 'SA', key: ['43'], stem: 'Three sorted lists of sizes 5, 10 and 15 are merged two at a time. How many comparisons does the best order need in the worst case?', sol: { steps: ['Merge 5 and 10 into 15: 14 comparisons. The sizes are now 15, 15.', 'Merge 15 and 15 into 30: 29 comparisons.', 'Total: $14+29 = 43$.'] } },
    { kind: 'merging', input: { sizes: [5, 10, 15] }, ask: 'comparisons' }],
  heap: [{ type: 'MCQ', key: 1, options: ['[2, 1, 5, 9, 4]', '[1, 2, 5, 9, 4]'], stem: 'What is the min-heap `[2, 4, 5, 9]` after `insert(1)`?', sol: { steps: ['1 goes to index 4.', '1 swaps with 4 and 2. 1 is the root.', 'The list is now [1, 2, 5, 9, 4].'] } },
    { kind: 'heap', input: { order: 'min-heap', heap: [2, 4, 5, 9], insert: [1] }, ask: 'list' }],
  'graph-walk': [{ type: 'SA', key: ['4'], stem: "In the directed graph with edges A to B 1, A to C 4, B to C 2, C to D 1 and B to D 6, run Dijkstra's algorithm from A. What is the distance to D?", sol: { steps: ['Settle A at 0. B becomes 0 + 1 = 1, C becomes 0 + 4 = 4.', 'Settle B at 1. C becomes 1 + 2 = 3, D becomes 1 + 6 = 7.', 'Settle C at 3. D becomes 3 + 1 = 4.', 'The shortest path to D is A, B, C, D, of length 4.'] } },
    { kind: 'graph-walk', input: { graph: 'directed', edges: ['A to B 1', 'A to C 4', 'B to C 2', 'C to D 1', 'B to D 6'], walk: 'Dijkstra', from: 'A' }, ask: 'distance to D' }],
  'highlighted-table': [{ type: 'SA', key: ['0.8'], stem: 'A classifier gives this confusion matrix.\n\n| Actual Predicted | Ripe | Raw |\n|---|---|---|\n| Ripe | 12 | 3 |\n| Raw | 5 | 20 |\n\nWhat is the recall of the class Ripe?', sol: { steps: ['Each row is an actual class and each column a predicted class.', 'Row Ripe holds what is actually Ripe: 12 + 3 = 15.', 'Of those, 12 are predicted Ripe.', 'Recall of Ripe = 12 / 15 = 0.8.'] } },
    { kind: 'highlighted-table', input: { table: { rows: ['Ripe', 'Raw'], cols: ['Ripe', 'Raw'], cells: [[12, 3], [5, 20]] }, down: 'Actual' }, ask: 'recall of Ripe' }],
};
const { suggestAt } = require('../lib/viz');
for (const [kind, [q0, e0]] of Object.entries(FAMILIES)) test(`${kind}: an invented question passes, and every changed number is refused`, () => {
  const copy = (x) => JSON.parse(JSON.stringify(x)), q = () => ({ uid: 'x:' + kind, id: 'q', ...copy(q0) }), at = suggestAt(copy(e0), q()).at, e = () => ({ ...copy(e0), at: at.slice() });
  assert.deepEqual(verifyViz(e(), q()).issues, []);
  let tried = 0;
  q0.sol.steps.forEach((text, k) => { for (const m of text.matchAll(/(?<![\w.])\d+/g)) { const x = q(); x.sol.steps[k] = text.slice(0, m.index) + (+m[0] + 1) + text.slice(m.index + m[0].length); tried++; assert.notDeepEqual(verifyViz(e(), x).issues, [], x.sol.steps[k]); } });
  const wrong = q(); wrong.key = Array.isArray(q0.key) ? ['999'] : 0;
  assert.match(verifyViz(e(), wrong).issues.join(), /viz key/);
  const walk = (o, f) => Object.keys(o).forEach((i) => (typeof o[i] === 'object' ? walk(o[i], f) : f(o, i)));
  walk(e0.input, (_, i) => { const x = e(); let n = 0; walk(x.input, (o, j) => { if (j === i && !n++) o[j] = typeof o[j] === 'number' ? o[j] + 100 : o[j] + 'x'; }); assert.notDeepEqual(verifyViz(x, q()).issues, [], i); });
  assert.ok(tried > 5);
});
test('a vertex is drawn where the question\'s own picture has it, or not placed at all', () => {
  const [q0, e0] = FAMILIES['graph-walk'], q = JSON.parse(JSON.stringify(q0)), e = JSON.parse(JSON.stringify(e0)), at = { A: [20, 20], B: [120, 20], C: [120, 90], D: [220, 90] };
  q.figure = { svg: '<svg>' + Object.entries(at).map(([v, [x, y]]) => `<circle cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y + 4}">${v}</text>`).join('') + '</svg>' };
  e.input.place = at;
  e.at = suggestAt(e, q).at;
  assert.deepEqual(verifyViz(e, q).issues, []);
  e.input.place = { ...at, D: [220, 91] };
  assert.match(verifyViz(e, q).issues.join(), /not where the question's picture has them/);
});
test('a table is the one in the question, read the way the question reads it', () => {
  const [q0, e0] = FAMILIES['highlighted-table'], q = JSON.parse(JSON.stringify(q0)), bad = (f) => { const e = JSON.parse(JSON.stringify(e0)); e.at = suggestAt(e, q).at; f(e); return verifyViz(e, q).issues.join(); };
  assert.equal(bad(() => {}), '');
  assert.match(bad((e) => { e.input.down = 'Predicted'; }), /not the one in the question/);
  assert.match(bad((e) => { e.ask = 'precision of Ripe'; }), /does not ask for/);
  assert.match(bad((e) => { e.input.table.cells[1][0] = 6; }), /not the one in the question/, 'a cell the answer does not use counts too');
});
test('the last step plays the run out, and has to hold where the run ends', () => {
  const [q0, e0] = FAMILIES['code-run'], q = JSON.parse(JSON.stringify(q0)), e = JSON.parse(JSON.stringify(e0));
  q.sol.steps = ['`x = 1`: now `t = 1`.', 'The rest goes the same way. The output is 6.'];
  Object.assign(e, { at: suggestAt(e, q).at });
  assert.deepEqual(verifyViz(e, q).issues, []);
  q.sol.steps[1] = 'The rest goes the same way. The output is 3.';
  assert.match(verifyViz(e, q).issues.join(), /viz steps/);
});
