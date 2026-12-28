'use strict';
// Past questions inside a lesson. A lesson that is taught in steps (`flow`) gets two or three graded past questions on the way, its closing
// `goal` among them, and every other question on its concepts stays unseen for practice. Only ids are written: the lesson files are public,
// the questions are not. Worked out at every emit, so a new exam view, or a new paper, needs nobody to place anything.
//   { "title": "Past question: <concept>", "pyq": "<question id>" }
// A step written by hand in the lesson is kept where it stands and counts towards the number.
const quiz = require('../../../engine/v1/core/quiz.js');

/** how many past questions a lesson asks, its goal included, for a supply of `n` */
const wanted = (n) => (n >= 8 ? 3 : Math.min(n, 2));

const words = (text) => new Set(String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 3));
/** two printings of one question read the same once the spacing and the marks around the words are gone */
const textKey = (q) => [q.parent ? q.parent.text : '', q.stem, ...(q.options || []).slice().sort()].join('|').toLowerCase().replace(/[^a-z0-9.|]+/g, '');

/** can the card say right or wrong, and does the page have all it needs to ask? */
const askable = (q) => quiz.grade(q, '').verdict !== 'unscored' && !quiz.isDisputed(q) && !(q.figureNote && !q.figure);

/** every string of a lesson, to see which of two lessons on one concept a question belongs to */
function proseOf(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach((y) => proseOf(y, out));
  else if (x && typeof x === 'object') Object.values(x).forEach((y) => proseOf(y, out));
  return out;
}

/** which of the topic's lessons each question is for: the one named for it, else the one whose words are nearest */
function shareOut(sections, study) {
  const said = new Map(sections.map((s) => [s.id, words(proseOf([s.title, s.plain, s.core, s.remember]).join(' '))]));
  const pool = new Map(sections.map((s) => [s.id, []]));
  for (const q of study) {
    const fit = sections.filter((s) => (s.concepts || []).includes(q.concept));
    if (!fit.length || !askable(q)) continue;
    const asks = [...words([q.stem, ...(q.options || [])].join(' '))];
    const near = (s) => (s.id === q.sec ? 1e6 : asks.filter((w) => said.get(s.id).has(w)).length);
    pool.get(fit.reduce((a, b) => (near(b) > near(a) ? b : a)).id).push(q);
  }
  return pool;
}

/** the best next question for a lesson that already asks `chosen` */
function pick(pool, chosen, weight) {
  const days = new Set(chosen.map((q) => q.date)), ideas = new Set(chosen.map((q) => q.concept));
  const score = (q) => (q.sol && q.sol.steps ? 400 : 0) + (q.parent ? 0 : 120) + (ideas.has(q.concept) ? 0 : 90) + (days.has(q.date) ? 0 : 60)
    + Math.min(50, 10 * weight.get(q.concept)) - Math.min(120, Math.max(0, String(q.stem).length - 420) / 6) - 4 * (q.marks || 0);
  return pool.map((q) => ({ q, at: score(q) })).sort((a, b) => b.at - a.at || String(b.q.date).localeCompare(String(a.q.date)) || String(a.q.id).localeCompare(String(b.q.id)))[0]?.q;
}

/** where the questions go: the first once the idea has been worked and checked, the next just before what to remember */
function places(flow) {
  const closing = flow.findIndex((f) => f.remember || f.goal), end = closing < 0 ? flow.length : closing;
  const check = flow.findIndex((f) => f.check);
  const first = check >= 0 && check < end ? check + 1 : end;
  /* a lesson whose only check shares the step of what to remember: the question follows it */
  const late = first === end && closing >= 0 && flow[closing].remember && !flow[closing].goal ? closing + 1 : end;
  return first === end ? [end, late] : [first, end];
}

/** a lesson written as a plain list of blocks, in steps: what is told, what is guessed, what is checked, what to keep */
function stepsOf(s) {
  const NAMES = { p: 'The idea', code: 'Read the code', table: 'Side by side', predict: 'Predict first', trace: 'Trace each step', ex: 'Worked example', co: 'Watch for this' };
  const flow = [];
  (s.core || []).forEach((b, i) => {
    const last = flow[flow.length - 1], before = last && s.core[last.core[last.core.length - 1]];
    /* the text and its program, or a table and the warning about it, are one idea */
    if (last && last.core.length < 2 && ((b.t === 'code' && before.t === 'p') || (b.t === 'co' && before.t !== 'predict'))) last.core.push(i);
    else flow.push({ title: NAMES[b.t] || 'Look closely', core: [i] });
  });
  if (flow.length && s.plain) flow[flow.length > 1 && s.core[0].t === 'predict' ? 1 : 0].plain = true;
  (s.quiz || []).forEach((q, i, all) => flow.push({ title: all.length > 1 ? `Check ${i + 1}` : 'Check yourself', check: q.id }));
  if ((s.remember || []).length) flow.push({ title: 'What to keep', remember: true });
  return flow.concat({ title: 'Now a real one', goal: true });
}

/**
 * @param {{sections: object[], study: object[], concepts: object, used: Set<string>, steps?: string}} o
 *   study: the topic's records that students may see; used: texts already asked in this course; steps: "auto" to teach lessons without a flow in steps
 * @returns {object[]} the sections with their past questions placed; a section taught in one piece comes back as it was
 */
function placePyqs({ sections, study, concepts, used, steps }) {
  const byId = new Map(study.map((q) => [q.id, q])), named = (id) => byId.get(String(id).split(':').pop());
  const repeated = new Set(), pool = shareOut(sections, study), weight = new Map(), chosen = new Map(), flows = new Map();
  for (const q of study) weight.set(q.concept, (weight.get(q.concept) || 0) + 1);
  const take = (s, q) => { chosen.get(s.id).push(q); used.add(textKey(q)); };
  /* where two lessons name one goal, the lesson with fewer questions to choose from keeps it */
  for (const s of sections.slice().sort((a, b) => pool.get(a.id).length - pool.get(b.id).length)) {
    const flow = Array.isArray(s.flow) && s.flow.length ? s.flow : steps === 'auto' ? stepsOf(s) : null;
    chosen.set(s.id, []);
    if (!flow) continue;
    flows.set(s.id, flow);
    for (const id of [s.goal, ...flow.map((f) => f.pyq)].filter(Boolean)) {
      const q = named(id);
      if (!q) throw new Error(`lesson ${s.id} asks past question ${id}, which this topic does not have for students`);
      /* a goal another lesson of the course already asks is chosen again below */
      if (id === s.goal && used.has(textKey(q)) && !flow.some((f) => f.pyq === id)) repeated.add(s.id);
      else take(s, q);
    }
  }
  /* the lesson with the fewest to choose from chooses first; one question each time round, so no lesson takes what another needs */
  const taught = sections.filter((s) => flows.has(s.id)).sort((a, b) => pool.get(a.id).length - pool.get(b.id).length);
  const goals = new Map(taught.map((s) => [s.id, repeated.has(s.id) ? undefined : s.goal]));
  for (let round = 1; round <= 3; round++) {
    for (const s of taught) {
      const mine = chosen.get(s.id);
      if (mine.length >= round || round > wanted(pool.get(s.id).length)) continue;
      const q = pick(pool.get(s.id).filter((x) => !used.has(textKey(x))), mine, weight);
      if (!q) continue;
      take(s, q);
      if (!goals.get(s.id) && flows.get(s.id).some((f) => f.goal)) goals.set(s.id, q.id);
    }
  }
  return sections.map((s) => {
    const flow = flows.get(s.id);
    if (!flow) return s;
    const goal = goals.get(s.id), placed = new Set(flow.map((f) => f.pyq).filter(Boolean).map((id) => named(id).id));
    if (goal) placed.add(named(goal).id);
    const extra = chosen.get(s.id).filter((q) => !placed.has(q.id)).sort((a, b) => (a.marks || 0) - (b.marks || 0));
    const at = places(flow), out = flow.slice();
    extra.map((q, i) => ({ i: extra.length > 1 ? at[Math.min(i, 1)] : at[0], step: { title: `${i && extra[i - 1].concept === q.concept ? 'Another past question' : 'Past question'}: ${concepts[q.concept].name}`, pyq: q.id } }))
      .reverse().forEach(({ i, step }) => out.splice(i, 0, step));
    const { goal: _, ...rest } = s;
    return { ...rest, ...(goal ? { goal } : {}), flow: out };
  });
}

module.exports = { askable, placePyqs, places, stepsOf, textKey, wanted };
