'use strict';
// Reads questions and worked steps about binary heaps for engine/v1/viz/kernels/heap.js.
const { claimLines } = require('../lib/lines');
const nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), words = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

function source(input, hay, run, inOrder, { all }) {
  const bad = [];
  if (!hay.includes(input.order) || hay.includes(run.max ? 'min-heap' : 'max-heap')) bad.push(`the question is not about a ${input.order}`);
  if (input.heap && !inOrder(input.heap, hay)) bad.push('the heap is not a whole list in the question');
  if (input.insert) { const said = [...hay.matchAll(/insert\((\d+)\)/g)].map((m) => +m[1]); if (!eq(said, input.insert)) bad.push(`the question inserts ${said.join(', ')}`); }
  if (input.last !== undefined && !new RegExp(`last value inserted was ${input.last}\\b`).test(hay)) bad.push(`the question does not say that ${input.last} came last`);
  if (input.lists) for (const l of input.lists) if (!inOrder(l, all)) bad.push(`${l.join(', ')} is not a choice`);
  return bad;
}
/** a question may ask for the lists that are not heaps, or the values that cannot have come last */
function judge(option, run, ask, q) {
  const not = /\bnot\b|cannot/.test(q ? q.stem : ''), l = nums(option);
  if (ask === 'is a heap') return run.ok.some((x) => eq(x, l)) !== not;
  if (ask === 'could be last') return l.length === 1 && run.can.includes(l[0]) !== not;
  return eq(l, nums(run.answer));
}
function lines(run) {
  const { max } = run, more = max ? 'larger' : 'smaller', all = (l) => `[${l.join(', ')}]`;
  return (s) => {
    if (run.lists) return s.good ? [`${all(s.list)} is a ${run.order}: every parent is at ${max ? 'least' : 'most'} as large as its children`] : [`${all(s.list)} is not a ${run.order}: ${s.child} sits under ${s.parent} but is ${more}`];
    const n = s.list.length;
    if (s.key !== undefined) return s.sits
      ? [`The list is now ${all(s.list)}`, s.under !== undefined && `${s.key} stays under ${s.under}`, s.at === 0 && `${s.key} is the root`].concat(s.passed.length ? [`${s.key} swaps with ${words(s.passed)}`] : [`${s.key} does not move`])
      : s.over === undefined ? [`${s.key} goes to index ${s.at}`] : [];
    if (s.trail) return [`The way up from there is ${s.trail.join(', ')}`, `The way up is through indices ${s.places.join(', ')}`];
    if (s.back !== undefined) return [`${s.back} goes back to index ${s.to}`];
    if (s.tried !== undefined) return [`Without ${s.tried} the list is ${all(s.old)}, ${s.good ? `a ${run.order}` : `not a ${run.order}`}`];
    if (s.done) return run.can ? [`Only ${words(run.can)} can have come last`, `${words(s.off)} are off the way up`] : [`Before the insert the heap was ${all(s.list)}`];
    return s === run.states[0] ? [`The last place is index ${n - 1}`, `There are ${n} values`] : [];
  };
}
const claims = (run, step) => { claimLines(run, step, lines(run)); };
module.exports = { source, judge, claims, lines };
