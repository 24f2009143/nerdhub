'use strict';
// Reads questions and worked steps about joining the two smallest for engine/v1/viz/kernels/merging.js.
const { claimLines } = require('../lib/lines');
const r = (n) => +n.toFixed(6);

function source(input, hay, run, inOrder) {
  const bad = [], w = input.weights;
  if (input.sizes) {
    if (!inOrder(input.sizes, hay) && !inOrder(input.sizes.map((_, i) => 'L' + (i + 1)), hay.replace(/\(\d+\)/g, ''))) bad.push('the sizes are not a whole list in the question');
    const named = [...hay.matchAll(/\bL\d\((\d+)\)/g)].map((m) => +m[1]);
    if (named.length && named.join() !== input.sizes.join()) bad.push('the sizes are not the lists\' own');
    if (!/merge/.test(hay) || !/comparisons/.test(hay)) bad.push('the question does not count comparisons');
    return bad;
  }
  if (!/huffman/i.test(hay)) bad.push('the question is not about Huffman codes');
  if (Array.isArray(w)) { if (!inOrder(w, hay)) bad.push('the weights are not a whole list in the question'); return bad; }
  /* letter by letter: a table with the letters over the weights, or letters each followed by its weight */
  const rows = hay.split('\n').filter((l) => /^\s*\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((x) => x.trim())), names = Object.keys(w), given = {};
  for (let i = 0; i + 1 < rows.length; i++) for (let k = i + 1; k < rows.length; k++) if (rows[i].length === rows[k].length) rows[i].forEach((n, c) => { if (/^\w$/.test(n) && /^[\d.]+$/.test(rows[k][c])) given[n] = rows[k][c]; });
  for (const m of hay.matchAll(/'(\w)':\s*([\d.]+)/g)) given[m[1]] = m[2];
  const listed = /[Cc]haracters ((?:\w, )+\w) occur with probabilities ((?:[\d./]+, )+[\d./]+)/.exec(hay);
  if (listed) listed[1].split(', ').forEach((n, i) => { given[n] = listed[2].split(', ')[i]; });
  if (names.length !== Object.keys(given).length || names.some((n) => (+given[n] === +given[n] ? +given[n] !== +w[n] : given[n] !== w[n]))) bad.push(`the question's weights are ${JSON.stringify(given)}`);
  if (input.messages !== undefined && !new RegExp(`message M of ${input.messages} characters`).test(hay)) bad.push('the question does not give that many letters');
  if (run.message && !new RegExp(`(?:encode|for|letter|message)(?: the)?(?: letter| message)?,? ${run.message}\\b`).test(hay)) bad.push(`the question does not ask for ${run.message}`);
  return bad;
}
function judge(option, run, ask) {
  const nums = (option.match(/\d+(?:\.\d+)?/g) || []);
  if (ask === 'lengths') return nums.join(', ') === run.answer;
  const o = /^\s*(\d+(?:\.(\d+))?)\s*$/.exec(option);
  return !!o && Math.abs(+o[1] - run.answer) <= (o[2] ? 0.5 * 10 ** -o[2].length : 0) + 1e-9;
}
function lines(run) {
  const nm = (g) => (run.plain ? String(r(g.w)) : `${g.has.join('')} (${r(g.w)})`), end = run.states.length - 1;
  return (s, i) => {
    const list = s.pool.map(nm).join(', '), sizes = s.pool.map((g) => r(g.w)).join(', ');
    if (i === 0) return [`In order they are ${list}`, `Sort the sizes: ${sizes}`];
    if (i < end) {
      const w = r(s.w), a = nm(s.a), b = nm(s.b), made = run.plain ? w : `${s.a.has.concat(s.b.has).join('')} (${w})`;
      return [`Merge ${a} and ${b} into ${w}: ${s.cost} comparisons`, `The sizes are now ${sizes}`, `Join ${a} and ${b} into ${made}`, `Left: ${list}`];
    }
    const sum = `${run.costs.map(r).join('+')} = ${run.total}`, bits = run.names.map((k) => `${k} ${run.bits[k]}`).join(', '), per = [...run.message].map((k) => run.bits[k]);
    return [`Total: ${sum}`, `Bits per letter: ${bits}`, `The average is ${sum}`, `The sum of what was made is ${sum}`, run.message.length > 1 && `${per.join('+')} = ${run.answer}`, run.message.length === 1 && `${run.message} went into ${run.answer} ${run.answer === 1 ? 'join' : 'joins'}, so its code has ${run.answer} ${run.answer === 1 ? 'bit' : 'bits'}`, `That is ${run.answer} bits`];
  };
}
const claims = (run, step) => { claimLines(run, step, lines(run)); };
module.exports = { source, judge, claims, lines };
