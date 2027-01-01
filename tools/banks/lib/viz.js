'use strict';
// The four checks a question's own picture must pass before it is emitted. Nothing here knows a subject: a simulator
// (engine/v1/viz/kernels/<kind>.js) computes the states, and its reader (tools/banks/viz/<kind>.js) says where the inputs stand in the
// question and what a worked step claims.
//   1 source   every input is in the question, in its order
//   2 key      the simulator's answer, marked by the engine's own grader, is the official key, and no other choice is right
//   3 steps    every value a worked step states holds in the states it covers, and first holds at the state it ends on
//   4 fp       a fingerprint of the question, key, steps, inputs and computed states: anything that changes asks for the checks again
// A reader exports:
//   source(input, hay, run, inOrder, { all, tight, q }) -> [what is not in the question]        hay: the question as plain text (see plain())
//   drawn: [input fields that source() compares with the question's own picture]        optional: they are not looked for in its text
//   claims(run, step) -> void                                                step.claim(regex, match => is it true?, optional name)
//   judge(option text, run, ask, q) -> boolean                                optional: is this choice right? (default: it equals the answer)
const fs = require('node:fs');
const path = require('node:path');
const { sha256 } = require('./hash');
const { plain } = require('./viz-text');
const { grade } = require('../../../engine/v1/core/quiz.js');

const KERNELS = path.resolve(__dirname, '../../../engine/v1/viz/kernels'), READERS = path.resolve(__dirname, '../viz');
const FIELDS = ['kind', 'input', 'ask', 'at'];
const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** the simulator and the reader of a family, or null */
function family(kind) {
  if (!/^[a-z][a-z-]*$/.test(String(kind)) || !fs.existsSync(path.join(KERNELS, kind + '.js')) || !fs.existsSync(path.join(READERS, kind + '.js'))) return null;
  return { kernel: require(path.join(KERNELS, kind + '.js')), reader: require(path.join(READERS, kind + '.js')) };
}

const figures = (q) => [].concat(q.figure || [], (q.parent || {}).figure || []).map((f) => (/aria-label="([^"]*)"/.exec(f.svg || '') || [])[1]);
const questionText = (q) => [q.parent && q.parent.text, q.parent && q.parent.figureNote, q.stem, q.figureNote, ...figures(q)].filter(Boolean).map(plain).join('\n');

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (v) => `(?<![\\w.])${escapeRe(v)}(?![\\w]|\\.\\d)`;
/** is this whole list in the text, value after value with nothing but punctuation and "and" between, forwards or backwards? */
function inOrder(list, hay) {
  const gap = `(?:[\\s,;'"\\[\\]()]|and\\b|then\\b)*`, more = `(?:,|\\band\\b)\\s*['"]?`, one = `(?:\\d+|[A-Z]\\b)`;
  /* the whole list: a value left off either end is a different list */
  const find = (l) => new RegExp(`(?<!${one}['"]?\\s*${more})${l.map(word).join(gap)}(?!['"]?\\s*${more}${one})`).test(hay);
  return find(list) || find(list.slice().reverse());
}
/** every number and text written in the inputs, wherever it sits */
const leaves = (v) => (v && typeof v === 'object' ? Object.values(v).flatMap(leaves) : [v]);
/* spaces and case never decide whether a line of code or a formula is the question's */
const tight = (s) => plain(s).replace(/\bkey\b/g, 'k').replace(/\s+/g, '').toLowerCase();

function sourceIssues(input, q, reader, run) {
  const hay = questionText(q), all = [hay, ...(q.options || []).map(plain)].join('\n'), squeezed = tight(all), bad = [];
  /* a field read off the question's own picture is for its reader to compare */
  const written = Object.fromEntries(Object.entries(input).filter(([k]) => !(reader.drawn || []).includes(k)));
  for (const v of leaves(written)) {
    const there = typeof v === 'number' ? new RegExp(word(v)).test(all) : isText(v) && (tight(v).length < 3 ? new RegExp(word(v)).test(all) : squeezed.includes(tight(v)));
    if (!there) bad.push(`"${v}" is not in the question`);
  }
  return bad.concat(reader.source(input, hay, run, inOrder, { all, tight, q }));
}

/* a choice says the answer: the same number to the places it prints, or the same words */
const bare = (s) => plain(s).replace(/['"\s]/g, '').replace(/\.$/, '').toLowerCase();
function same(option, answer) {
  if (typeof answer === 'number') {
    const m = /^\s*(-?\d+(?:\.(\d+))?)\s*$/.exec(plain(option));
    return !!m && Math.abs(+m[1] - answer) <= (m[2] ? 0.5 * 10 ** -m[2].length : 0) + 1e-9;
  }
  return bare(option) === bare(answer) || bare(option) === bare(answer).replace(/^\[|\]$/g, '');
}
function keyIssues(q, run, ask, reader) {
  const judge = reader.judge || ((o) => same(o, run.answer));   /* the question itself last, for one that asks which are not */
  let response = String(run.answer);
  if (q.type === 'MCQ' || q.type === 'MSQ') {
    response = q.options.flatMap((o, i) => (judge(typeof o === 'string' ? o : o.text, run, ask, q) ? [i] : []));
    if (JSON.stringify(response) !== JSON.stringify([].concat(q.key).sort((a, b) => a - b))) return [`the simulator finds choice(s) ${JSON.stringify(response)} right, the key says ${JSON.stringify(q.key)}`];
  }
  return grade(q, response).verdict === 'correct' ? [] : [`the simulator answers ${JSON.stringify(response)}, which the key does not accept`];
}

/** read one step against the states after `from`, up to `to`. Values that no claim covers are left over, and are refused */
function readStep(text, run, from, to, reader) {
  const said = plain(text), taken = new Array(said.length).fill(false), bad = [];
  let count = 0;
  const claim = (re, test) => {
    const all = new RegExp(re.source, [...new Set(re.flags + 'g')].join(''));
    for (let m; (m = all.exec(said));) {
      if (!m[0]) { all.lastIndex++; continue; }
      const end = m.index + m[0].length;
      if (taken.slice(m.index, end).some(Boolean)) { all.lastIndex = m.index + 1; continue; }
      const r = test(m);
      if (r === undefined) { all.lastIndex = m.index + 1; continue; }   /* not this claim after all */
      taken.fill(true, m.index, end);
      if (r !== null) count++;   /* null: a phrase that states nothing about the picture */
      if (r === false) bad.push(`"${m[0].trim()}" does not hold there`);
    }
  };
  reader.claims(run, { text: said, from, to, state: run.states[to], range: run.states.slice(from + 1, to + 1), before: run.states[Math.max(0, from)], claim });
  const rest = [...said].map((c, i) => (taken[i] ? ' ' : c)).join('');
  const loose = rest.match(reader.values ? reader.values(run) : /\d+(?:\.\d+)?/g);
  if (loose) bad.push(`cannot tie ${loose.map((x) => `"${x}"`).join(', ')} to the picture: say it another way, or teach tools/banks/viz to read it`);
  return { bad, count };
}
function stepIssues(steps, run, at, reader) {
  const bad = [];
  let from = -1;
  steps.forEach((text, k) => {
    const to = at[k], r = readStep(text, run, from, to, reader), fail = (m) => bad.push(`step ${k + 1}: ${m}`);
    r.bad.forEach(fail);
    if (!r.bad.length && to > Math.max(from, 0)) {
      if (!r.count && k < steps.length - 1) fail('states nothing the picture can check, so it cannot say where it ends');
      /* the last step has no later one to leave states to: it plays the run out, and has to hold where the run ends */
      const sooner = r.count && k < steps.length - 1 && readStep(text, run, from, to - 1, reader);
      if (sooner && !sooner.bad.length) fail(`is already complete at state ${to - 1}, so state ${to} belongs to a later step`);
    }
    from = to;
  });
  return bad;
}

const picture = (q) => { const s = q.sol || {}; return s.visual || s.figure; };
/**
 * Check one entry against the finished question record.
 * @param {{kind: string, input: object, ask: string, at: number[]}} entry @param {object} q the record as the page gets it
 * @param {function(string): ?{kernel: object, reader: object}} [find] where families come from (tests bring their own)
 * @returns {{issues: string[], item?: object, run?: object}} item: what the page is sent
 */
function verifyViz(entry, q, find = family) {
  const no = (m) => ({ issues: [`viz: ${m}`] });
  if (!entry || typeof entry !== 'object' || !Object.keys(entry).every((k) => FIELDS.includes(k))) return no(`takes ${FIELDS.join(', ')} only: results and captions are computed`);
  const f = find(entry.kind);
  if (!f) return no(`no simulator "${entry.kind}" in engine/v1/viz/kernels with a reader in tools/banks/viz`);
  if (!entry.input || !isText(entry.ask)) return no('needs "input" and "ask"');
  if (!q.sol || !Array.isArray(q.sol.steps) || !q.sol.steps.length) return no('needs worked steps to run beside');
  if (picture(q)) return no('the solution already has a picture of its own');
  if (q.sol.keyNote) return no('the key is in dispute or noted, so there is nothing sure to draw');
  let run;
  try { run = f.kernel.run(JSON.parse(JSON.stringify(entry.input)), entry.ask); } catch (e) { return no(e.message); }
  const { at } = entry, n = run.states.length, steps = q.sol.steps;
  if (!Array.isArray(at) || at.length !== steps.length || !at.every((x, i) => Number.isInteger(x) && x >= (i ? at[i - 1] : 0) && x < n)) return no(`"at" needs one state for each of the ${steps.length} steps, never going back, from 0 to ${n - 1}`);
  /* a check that cannot finish has not passed */
  const check = (name, list) => { try { return list().map((m) => `viz ${name}: ${m}`); } catch (e) { return [`viz ${name}: ${e.message}`]; } };
  const issues = [
    ...check('source', () => sourceIssues(entry.input, q, f.reader, run)),
    ...check('key', () => keyIssues(q, run, entry.ask, f.reader)),
    ...check('steps', () => stepIssues(steps, run, at, f.reader)),
  ];
  if (at[at.length - 1] !== n - 1) issues.push(`viz steps: the last step ends at state ${at[at.length - 1]}, and the picture goes on to ${n - 1}`);
  if (issues.length) return { issues, run };
  const item = { kind: entry.kind, v: f.kernel.version, n, fp: fingerprint(entry, q, f.kernel.version, run), input: entry.input, ask: entry.ask, at };
  return { issues, item, run };
}
const fingerprint = (entry, q, version, run) => sha256(JSON.stringify([q.uid, q.type, questionText(q), q.options || null, q.key, q.tolerance || 0, q.sol.steps, [entry.kind, entry.input, entry.ask, entry.at], version, run.states])).slice(0, 10);

/** the first `at` under which every step holds: a start for whoever writes an entry, checked like any other */
function suggestAt(entry, q) {
  const f = family(entry.kind), run = f.kernel.run(entry.input, entry.ask), at = [];
  let from = -1;
  for (const text of q.sol.steps) {
    let to = Math.max(from, 0);
    const last = run.states.length - 1;
    if (at.length === q.sol.steps.length - 1 && !readStep(text, run, from, last, f.reader).bad.length) { at.push(last); break; }
    while (to < run.states.length && readStep(text, run, from, to, f.reader).bad.length) to++;
    if (to === run.states.length) return { at, stuck: at.length + 1, why: run.states.map((_, i) => i).filter((i) => i >= Math.max(from, 0)).map((i) => i + ': ' + readStep(text, run, from, i, f.reader).bad.join('; ')) };
    at.push(to); from = to;
  }
  return { at, last: run.states.length - 1 };
}

module.exports = { verifyViz, suggestAt, plain, inOrder, family, readStep, FIELDS };
