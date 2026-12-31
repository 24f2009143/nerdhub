'use strict';
// Reads questions and worked steps about stacks and queues for engine/v1/viz/kernels/sequence.js.
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const CALL = String.raw`(?:\w+\.)?(?:push|pop|enqueue|dequeue)\s*(?:\(.*\))?`;
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** every line of the question that works on a container is an op, once and in order, and every loop has the question's count */
function source(input, hay, run, inOrder, { tight }) {
  const bad = [], lines = input.ops.flatMap((op) => (typeof op === 'string' ? [op] : op.recurse || op.do));
  const asked = hay.split('\n').map((l) => l.trim()).filter((l) => new RegExp(`^(?:\\w+\\s*=\\s*)?${CALL};?$`, 'i').test(l) && !/\bself\.|\bthis\./.test(l));
  if (!eq(lines.map(tight), asked.map(tight))) bad.push(`the question runs ${asked.length} line(s) on its containers (${asked.join('; ')}), the inputs run ${lines.length} (${lines.join('; ')})`);
  const loops = input.ops.filter((op) => op.do).map((op) => String(op.each ? op.each.length : op.times)), counts = [...hay.matchAll(/\brange\((\d+)\)/g)].map((m) => m[1]);
  if (!eq(loops, counts)) bad.push(`the question loops ${counts.join(', ') || 'never'} times, the inputs ${loops.join(', ') || 'never'}`);
  for (const [name, list] of Object.entries(input.start)) if (list.length && !inOrder(list, hay)) bad.push(`the start of ${name} is not a list in the question`);
  for (const op of input.ops) {
    if (op.each && !inOrder(op.each, hay)) bad.push('the values of a loop are not a list in the question');
    if (op.recurse && !new RegExp(`not\\s+${esc(op.until)}\\.is_?empty\\(\\)`, 'i').test(hay)) bad.push(`the question does not stop when ${op.until} is empty`);
  }
  return bad;
}

const elements = (run) => [...new Set(run.states.flatMap((s) => [...Object.values(s.box).flat(), ...s.calls, ...s.out, ...Object.values(s.vars)].map((x) => x.v)))].sort((a, b) => b.length - a.length);
/* what no step may say unread: any number, and any element that is a letter */
const values = (run) => new RegExp(`(?<![\\w.])(?:\\d+|${elements(run).filter((v) => !/^\d+$/.test(v)).map(esc).join('|') || '\\d+'})(?!\\w)`, 'g');

function claims(run, { text, to, state, range, claim }) {
  const V = `(?:${elements(run).map(esc).join('|')})(?!\\w)`, N = `(?:${run.names.map(esc).join('|')})(?:\\.\\w+)?`;
  const SEP = String.raw`(?:\s*,\s*(?:and\s+)?(?:then\s+|last\s+)?|\s+and\s+(?:then\s+)?|\s+first,\s+then\s+|\s+)`, LIST = `(?<!\\w)${V}(?:${SEP}${V})*(?:\\s+first)?`;
  const re = (s, f = '') => new RegExp(s, f), list = (s) => s.match(re(`(?<!\\w)${V}`, 'g')) || [];
  const of = (s, n) => s.box[n.split('.')[0]].map((x) => x.v), top = (n) => of(state, n).slice(-1)[0], front = (n) => of(state, n)[0];
  const only = (kind) => run.names.filter((n) => run.kind[n] === kind), some = (n, kind, f) => (n ? [n] : only(kind)).some(f);
  const taken = range.flatMap((s) => s.did.taken.map((x) => x.v)), put = range.flatMap((s) => s.did.put.map((x) => x.v));
  const upTo = run.states.slice(0, to + 1), end = to === run.states.length - 1;

  claim(/next call .{0,40}does nothing|deepest call does nothing/, () => range.some((s) => / is empty$/.test(s.line)));
  claim(/[Ii]ndexing starts at 0/, () => null);
  claim(re(`(\\w+)(?:\\.\\w+)?\\[(\\d+)\\] is the (\\w+) item:? (${V})`), (m) => end && NTH[+m[2]] === m[3] && of(state, m[1])[+m[2]] === m[4]);
  claim(re(`(${N}) from top is \\[?(${LIST})\\]?`), (m) => eq(of(state, m[1]).reverse(), list(m[2])));
  claim(re(`(${N}) now has (${V}) on top of (${V})`), (m) => eq(of(state, m[1]), [m[3], m[2]]));
  claim(re(`(${N}) (?:holds only|has only) (${V})`), (m) => eq(of(state, m[1]), [m[2]]));
  claim(re(`(?<!\\w)(${N})(?: from (?:front|bottom to top)| \\((?:from )?front[^)]*\\))?\\s*(?:=|is(?: now)?)\\s*\\[?(${LIST})\\]?`), (m) => eq(of(state, m[1]), list(m[2])));
  claim(re(`(?<!\\w)(${N})\\s*(?:=\\s*\\[\\]|(?:is )?(?:now )?empty)`), (m) => of(state, m[1]).length === 0);
  claim(/(?:is|gives?) (?:now )?\[\]|queue is empty/, () => run.names.length === 1 && of(state, run.names[0]).length === 0);
  claim(re(`(${V}) is on top(?: of (${N}))?`), (m) => some(m[2], 'stack', (n) => top(n) === m[1]));
  claim(re(`queue front is (${V})|(${V}) at the front`), (m) => some(null, 'queue', (n) => front(n) === (m[1] || m[2])));
  claim(re(`rear element is (${V})`), (m) => some(null, 'queue', (n) => of(state, n).slice(-1)[0] === m[1]));
  claim(re(`top element is (${V})`), (m) => some(null, 'stack', (n) => top(n) === m[1]));
  claim(re(`(?:output|Result|answer) is (${V})`), (m) => end && run.answer === m[1]);
  claim(re(`(${V}) is enqueued first`), (m) => some(null, 'queue', (n) => of(run.states[0], n)[0] === m[1]));
  claim(re(`pushes start from (${V}): (${LIST})`), (m) => some(null, 'stack', (n) => eq(of(run.states[0], n), list(m[2])) && of(run.states[0], n)[0] === m[1]));
  /* how many: "Two pops", "pops four times" */
  const how = { pop: 'taken', dequeue: 'taken', push: 'put', enqueue: 'put' };
  const many = (word, verb) => { const v = verb.replace(/(?:e?s)$/, '').replace(/^dequeu$/, 'dequeue').replace(/^enqueu$/, 'enqueue'), kind = v === 'pop' || v === 'push' ? 'stack' : 'queue'; return range.reduce((n, s) => n + s.did[how[v]].filter((x) => run.kind[x.from || x.to] === kind).length, 0) === ONES.indexOf(word.toLowerCase()); };
  claim(re(`\\b(${ONES.join('|')}) (pop|push|dequeue|enqueue)(?:\\(\\) calls|e?s)`, 'i'), (m) => many(m[1], m[2]));
  claim(re(`\\b(pop|push|dequeue|enqueue)e?s (${ONES.join('|')}) times`, 'i'), (m) => many(m[2], m[1]));
  /* whole sequences */
  claim(re(`(?:popped|removed) sequence is (${LIST})`), (m) => eq(state.out.map((x) => x.v), list(m[1])));
  claim(re(`enter in the order (${LIST})`), (m) => eq(upTo.flatMap((s) => s.did.put.map((x) => x.v)), list(m[1])));
  claim(re(`calls hold, in order: (${LIST})`), (m) => eq(state.calls.map((x) => x.v), list(m[1])));
  claim(re(`After (${V}) is removed`), (m) => upTo.flatMap((s) => s.did.taken).slice(-1)[0]?.v === m[1]);
  /* a bare list in brackets: what the one container holds, at the end or on the way there */
  const lists = [...text.matchAll(re(`\\[${LIST}\\]`, 'g'))], final = lists.length ? lists[lists.length - 1].index : -1;
  claim(re(`\\[(${LIST})\\]`), (m) => run.names.length === 1 && (m.index === final ? [state] : range).some((s) => eq(of(s, run.names[0]), list(m[1]))));
  /* what moved, in the order it moved: one call names one value, a list names them all */
  let last = -1;
  const seen = { put: { verb: -1, next: 0 }, taken: { verb: -1, next: 0 } };
  claim(re(`\\b(?:push|enqueue)\\((${V})\\)`, 'i'), (m) => { last = put.indexOf(m[1], last + 1); return last >= 0; });
  claim(re(LIST), (m) => {
    const l = list(m[0]), said = text.slice(0, m.index), verb = (said.match(/\b(?:enqueues?|push(?:es|ing)?|receives?|adds?|dequeues?|pops?|removes?|returns?|gives?|moves?|move)\b/gi) || ['']).pop().toLowerCase();
    const way = /^(?:enq|push|rec|add)/.test(verb) ? 'put' : /^(?:deq|pop|rem|ret)/.test(verb) ? 'taken' : '', runs = way === 'put' ? [put] : way ? [taken] : [taken, put];
    /* "dequeues E ..., then dequeues D": each time the same verb comes back, it is about a later one */
    if (way && l.length === 1 && said.toLowerCase().lastIndexOf(verb) !== seen[way].verb) { const i = runs[0].indexOf(l[0], seen[way].next); seen[way] = { verb: said.toLowerCase().lastIndexOf(verb), next: i + 1 }; return i >= 0; }
    return runs.some((r) => (l.length > 1 ? eq(r, l) : r.includes(l[0])));
  });
}
module.exports = { source, values, claims };
