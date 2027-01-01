'use strict';
// Reads questions and worked steps about one pass over a list for engine/v1/viz/kernels/scan.js.
const { claimLines } = require('../lib/lines');
const words = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
const pairsOf = (s) => [...String(s).matchAll(/\(\s*(\d+)\s*,\s*(\d+)\s*\)/g)].map((m) => m[1] + ',' + m[2]);

function source(input, hay, run, inOrder, { tight }) {
  const bad = [];
  if (!inOrder(input.list, hay)) bad.push('the list is not a whole list in the question');
  if (input.rule) {
    /* the plain rule is the question's when it sets no other */
    const own = /inversion if L\[i\]\s*(?:>=?|≥|\\geq?)/.test(hay), plainly = /larger number appears before a smaller|inversion/.test(hay);
    if (input.rule === 'inversion' ? own && run.k !== 1 || own && !/inversion if L\[i\]\s*>\s*L\[j\]/.test(hay) || !plainly : !tight(hay).includes('inversionif' + tight(input.rule))) bad.push(`the rule ${input.rule} is not the question's`);
  }
  if (input.pivot && !/pivot/.test(hay)) bad.push('the question does not ask for a pivot');
  if (input.find !== undefined && !(/binary ?search/i.test(hay) && /(?:first index \+ last index|low ?\+ ?high)\) ?\/\/ ?2/.test(hay))) bad.push('the question does not search that way');
  return bad;
}
function judge(option, run, ask) {
  const nums = (option.match(/\d+/g) || []).map(Number);
  if (ask === 'pairs') return JSON.stringify(pairsOf(option).sort()) === JSON.stringify(pairsOf(run.answer).sort());
  if (ask === 'is a pair' || ask === 'is a pair of indices') { const p = pairsOf(option); return p.length === 1 && pairsOf(run.answer).includes(p[0]); }
  if (ask === 'pivots') return nums.length === 1 && run.ok.includes(nums[0]);
  if (ask === 'compared') return nums.join() === String(run.answer).replace(/\s/g, '');
  return nums.length === 1 && nums[0] === run.answer;
}
/** the sentences each state makes true */
function lines(run) {
  const L = run.list, n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  return (s) => {
    if (run.kind === 'pairs') {
      if (s.done) { const c = L.map((_, i) => s.under[i]), few = c.filter(Boolean); return [c, few].flatMap((x) => [`${x.join('+')} = ${s.seen}`]).concat(run.pairs.length ? [`All the pairs are ${run.pairs.map(([i, j]) => `(${L[i]},${L[j]})`).join(', ')}`, `As indices they are ${run.pairs.map((x) => `(${x.join(',')})`).join(', ')}`, n(s.seen, 'pair') + ' in all'] : []); }
      if (s.at === undefined) return [];
      const v = L[s.at], h = s.hits.map((j) => L[j]), bound = s.limit === null ? '' : `, a later value counts when it is ${run.eq ? 'at most' : 'below'} ${+s.limit.toFixed(2)}`;
      if (!h.length) return [`For ${v}, no later value counts`, `For ${v}${bound}. None is`, `${v} is last, so it has no pair`];
      return [`For ${v}, the later ${h.length > 1 ? 'values' : 'value'} ${words(h)} ${h.length > 1 ? 'are' : 'is'} smaller: ${n(h.length, 'pair')}`, `For ${v}${bound}. ${h.length > 1 ? 'These are' : 'That is'} ${words(h)}: ${n(h.length, 'pair')}`, `For ${v}, the pairs are ${h.map((x) => `(${v},${x})`).join(', ')}`, `For ${v}, the only pair is (${v},${h[0]})`];
    }
    if (run.kind === 'pivots') {
      if (s.done) return [`${words(run.ok)} could have been the pivot`, `Only ${words(run.ok)} could have been the pivot`, `The count is ${run.ok.length}`];
      if (s.at === undefined) return [];
      const v = L[s.at], b = s.before, a = s.after;
      return s.good ? [`${v} fits: everything before it is smaller and everything after it is larger`] : [a.length && `${v} fails: ${words(a)} ${a.length > 1 ? 'come after it but are' : 'comes after it but is'} smaller`, b.length && `${v} fails: ${words(b)} ${b.length > 1 ? 'come before it but are' : 'comes before it but is'} larger`];
    }
    if (s.done) return [`The values compared are ${s.seen.join(', ')}`, `The count is ${s.seen.length}`];
    if (s.at === undefined) return [`first = 0 and last = ${s.hi}`];
    return [`first = ${s.lo} and last = ${s.hi}, so mid = (${s.lo}+${s.hi})//2 = ${s.at}`, `The value there is ${s.v}`, s.found ? `${s.v} is found` : s.v < run.find ? `${s.v} < ${run.find}, so first becomes ${s.next[0]}` : `${s.v} > ${run.find}, so last becomes ${s.next[1]}`];
  };
}
const claims = (run, step) => { claimLines(run, step, lines(run)); };
module.exports = { source, judge, claims, lines };
