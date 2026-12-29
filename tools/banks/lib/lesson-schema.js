'use strict';
// The shape of a lesson section, as the pages read it. A wrong shape does not fail a build: it fails in the student's browser
// ("This page did not load"), so it has to fail here. What a lesson says is checked elsewhere (content.js).
const { issue } = require('./errors');

const text = (x) => typeof x === 'string' && !!x.trim();
const object = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const list = (of) => (x) => Array.isArray(x) && x.every(of);
const texts = list(text);
const any = () => true;
/* a table row or a trace row: a list of cells, printed as they are */
const rows = list(Array.isArray);

const SECTION = {
  required: { id: [text, 'text'], title: [text, 'text'], concepts: [texts, 'a list of text'] },
  optional: {
    plain: [text, 'text'], goal: [text, 'text'], studying: [text, 'text'], why: [text, 'text'], invariant: [text, 'text'],
    remember: [texts, 'a list of text, also when there is only one thing to remember'], levers: [texts, 'a list of text'],
    terms: [list((r) => Array.isArray(r) && texts(r)), 'a list of [word, meaning] rows'],
    core: [list(object), 'a list of blocks'], deep: [list(object), 'a list of blocks'], quiz: [list(object), 'a list of questions'],
    diagnostic: [object, 'one question'], flow: [list(object), 'a list of steps'],
  },
};
/* every block a page can draw (engine/v1/surfaces/_blocks.js), with the fields it cannot draw without */
const BLOCKS = {
  p: { text: [text, 'text'] },
  co: { text: [text, 'text'] },
  table: { head: [Array.isArray, 'a list'], rows: [rows, 'a list of rows'] },
  trace: { cols: [Array.isArray, 'a list'], rows: [rows, 'a list of rows'] },
  handTrace: { cols: [Array.isArray, 'a list'], given: [rows, 'a list of rows'], blanks: [rows, 'a list of [row, column]'], key: [Array.isArray, 'a list'] },
  predict: { prompt: [text, 'text'], choices: [Array.isArray, 'a list'] },
  yourMove: { prompt: [text, 'text'], choices: [Array.isArray, 'a list'] },
  whatIf: { base: [(x) => typeof x === 'string', 'text, which may be empty'], twists: [list(object), 'a list'] },
  ex: { problem: [text, 'text'], steps: [texts, 'a list of text'] },
  player: { frames: [list(object), 'a list of frames'] },
  contrast: { left: [object, 'one side'], right: [object, 'one side'] },
  code: { src: [any, 'code'] },
  tree: { root: [object, 'a question with its choices'] },
  fig: {}, flow: {}, order: {}, compare: {},
};
const STEP = { title: [text, 'text'], core: [list(Number.isInteger), 'a list of positions in core'], check: [text, 'a quiz id'], pyq: [text, 'the id of a past question'], recall: [(x) => object(x) && texts(x.ask) && x.ask.length > 0 && x.ask.length < 4, '{"ask": [one to three quiz ids]}'], words: [(x) => typeof x === 'boolean', 'true or false'], plain: [(x) => typeof x === 'boolean', 'true or false'], remember: [(x) => typeof x === 'boolean', 'true or false'], goal: [(x) => typeof x === 'boolean', 'true or false'] };

/** a decision tree: every question has two to five choices, every way ends in what to do, and no way is longer than four answers */
function treeProblems(node, at, depth = 0) {
  if (!object(node)) return [`${at} must be a question or an ending`];
  if (node.opts === undefined) return [...(text(node.do) ? [] : [`${at} ends without "do"`]), ...['use', 'why'].filter((k) => node[k] !== undefined && !text(node[k])).map((k) => `${at}.${k} must be text`)];
  if (!text(node.ask)) return [`${at} needs "ask"`];
  if (depth > 3) return [`${at} is more than four answers deep`];
  if (!Array.isArray(node.opts) || node.opts.length < 2 || node.opts.length > 5) return [`${at} needs two to five choices`];
  return node.opts.flatMap((o, i) => (object(o) && text(o.say) ? treeProblems(o.then, `${at}.opts[${i}]`, depth + 1) : [`${at}.opts[${i}] needs "say"`]));
}

/** what is wrong with one section, as sentences; [] when a page can draw it */
function sectionProblems(s) {
  if (!object(s)) return ['a section must be an object'];
  const bad = [];
  const fields = (value, spec, at, needed) => {
    for (const [key, [fits, what]] of Object.entries(spec)) {
      if (value[key] === undefined ? needed : !fits(value[key])) bad.push(`${at}${key} must be ${what}`);
    }
  };
  fields(s, SECTION.required, '', true);
  fields(s, SECTION.optional, '', false);
  for (const part of ['core', 'deep']) {
    (Array.isArray(s[part]) ? s[part] : []).forEach((b, i) => {
      if (!object(b)) return;
      const spec = Object.hasOwn(BLOCKS, b.t) ? BLOCKS[b.t] : null;
      if (!spec) bad.push(`${part}[${i}] has no known block type: ${b.t}`);
      else fields(b, spec, `${part}[${i}] (${b.t}) `, true);
      if (b.t === 'tree' && object(b.root)) bad.push(...treeProblems(b.root, `${part}[${i}] (tree) root`), ...(b.root.opts ? [] : [`${part}[${i}] (tree) root needs choices`]));
    });
  }
  const checks = [s.diagnostic, ...(Array.isArray(s.quiz) ? s.quiz : [])].filter(object);
  const asked = new Set((Array.isArray(s.quiz) ? s.quiz : []).map((q) => q && q.id)), cold = new Set(checks.flatMap((q) => [q.id, q.again && q.again.id]));
  (Array.isArray(s.flow) ? s.flow : []).forEach((f, i) => {
    if (!object(f)) return;
    const at = `flow[${i}] `;
    fields(f, { title: STEP.title }, at, true);
    fields(f, STEP, at, false);
    if (f.words) {
      const prior = s.flow.slice(0, i);
      if (prior.some(step => step?.words)) bad.push(at + 'words may appear only once');
      if (f.pyq || f.goal || f.recall || !prior.some(step => step?.core?.length && !step.pyq && !step.goal && !step.recall)) bad.push(at + 'words needs a teaching step before it');
    }
    for (const k of Array.isArray(f.core) ? f.core : []) if (Number.isInteger(k) && !(Array.isArray(s.core) && s.core[k])) bad.push(`${at}core names block ${k}, which is not there`);
    if (text(f.check) && !asked.has(f.check)) bad.push(`${at}check names ${f.check}, which is not in quiz`);
    if (f.recall && Array.isArray(f.recall.ask)) for (const id of f.recall.ask) if (!cold.has(id)) bad.push(`${at}recall names ${id}, which is not a check of this section`);
  });
  return bad;
}

/** @param {{topics: object[]}} site @returns {object[]} issues */
function lessonIssues(site) {
  const issues = [];
  for (const t of site.topics) {
    if (t.sections === undefined) continue;
    if (!Array.isArray(t.sections)) { issues.push(issue('LESSON_SHAPE', `topic ${t.id}: sections must be a list`, { id: t.id })); continue; }
    t.sections.forEach((s, i) => {
      for (const why of sectionProblems(s)) issues.push(issue('LESSON_SHAPE', `topic ${t.id}, section ${(s && s.id) || i + 1}: ${why}`, { id: t.id }));
    });
  }
  return issues;
}

module.exports = { lessonIssues, sectionProblems, BLOCKS };
