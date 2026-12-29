'use strict';
const { lintSvg } = require('../../lib/svg-lint');
const { esc, plain } = require('../../../engine/v1/core/render');
const { recallQs } = require('../../../engine/v1/surfaces/_lesson');

const words = s => s.trim().split(/\s+/).length;
const text = s => typeof s === 'string' && !!s.trim();
const size = r => words([r.idea, r.fig.caption, ...r.moves, r.work.problem, r.work.code || '',
  ...r.work.lines, r.work.answer, ...r.traps.flat()].join(' ').replace(/\$[^$]*\$/g, ' '));

function validRecap(r, sections) {
  const list = (xs, n, test) => Array.isArray(xs) && xs.length > 0 && xs.length <= n && xs.every(test);
  const w = r?.work, f = r?.fig;
  return text(r?.idea) && words(r.idea) <= 40 && text(f?.svg) && !lintSvg(f.svg).length && text(f.caption) &&
    list(r.moves, 5, text) && text(w?.problem) && list(w.lines, 20, text) && text(w.answer) &&
    (!w.code || text(w.code)) && list(r.traps, 4, x => list(x, 2, text) && x.length === 2) &&
    Array.isArray(r.checks) && r.checks.length <= 3 && new Set(r.checks.map(c => c?.q)).size === r.checks.length &&
    r.checks.every(c => text(c?.q) && sections.has(c.sec) && recallQs(sections.get(c.sec), [c.q]).length) && size(r) <= 350;
}

// Prefer an existing static diagram. Otherwise draw the lesson sequence, in reading order.
function picture(sections) {
  const fig = sections.flatMap(s => s.core).find(b => b.t === 'fig' && b.svg && !lintSvg(b.svg).length && text(b.caption));
  if (fig) return { svg: fig.svg, caption: fig.caption };
  const titles = sections.map(s => plain(s.title));
  const labels = titles.map((title, i) => {
    const y = i * 36 + 20;
    const label = title.length > 36 ? title.slice(0, 35).replace(/\s+\S*$/, '') + '…' : title;
    return '<circle cx="16" cy="' + y + '" r="5" fill="var(--nh-accent)"/><text x="32" y="' + (y + 4) + '">' + esc(label) + '</text>';
  });
  return { caption: 'Lesson order', svg: '<svg viewBox="0 0 320 ' + (titles.length * 36 + 4) +
    '" role="img" aria-label="' + esc(titles.join(' → ')) + '" fill="currentColor" font-size="12"><path d="M16 20v' +
    (36 * (titles.length - 1)) + '" stroke="currentColor"/>' + labels.join('') + '</svg>' };
}

function recapOf(t) {
  const { sections } = t, byId = new Map(sections.map(s => [s.id, s]));
  const validate = r => {
    if (!validRecap(r, byId)) throw Error(t.id + ': invalid recap (' + size(r) + ' words)');
    return r;
  };
  if (t.recap) return validate(t.recap);
  const blocks = sections.flatMap(s => s.core);
  const checks = sections.flatMap(s => (s.quiz || []).map(q => ({ sec: s.id, q })));
  const examples = blocks.filter(b => b.t === 'ex' && b.steps?.length && !b.figure && !b.svg);
  const ex = examples.sort((a, b) => JSON.stringify(a).length - JSON.stringify(b).length)[0];
  // A worked check can stand in for an example. Never ask it again on this page.
  const sample = !ex && checks.find(c => c.q.sol?.steps?.length && c.q.type === 'SA') ||
    (!ex && checks.find(c => c.q.sol?.steps?.length));
  const q = sample?.q, prediction = blocks.find(b => b.t === 'predict' && b.answer && b.why);
  const problem = ex?.problem || (q ? [q.stem, ...(q.options || []).map((o, i) => String.fromCharCode(65 + i) + '. ' + o)].join('\n\n') : prediction.prompt);
  const lines = [...(ex?.steps || q?.sol?.steps || [prediction.why])];
  const answer = ex?.answer || (!ex && !q && prediction.answer) || (lines.length > 1 ? lines.pop() : lines[0]);
  const moves = sections.map(s => s.remember?.[0] || s.plain).slice(0, 5);
  const traps = sections.flatMap(s => {
    const slip = s.quiz?.find(c => c.sol?.trap)?.sol.trap || s.core.find(b => b.mistake)?.mistake;
    return slip ? [[slip, s.remember?.[1] || s.remember?.[0] || s.plain]] : [];
  }).slice(0, 2);
  if (!traps.length) traps.push([prediction.prompt, blocks.find(b => b.t === 'co').text]);
  const available = checks.filter(c => c !== sample);
  const first = available.filter((c, i) => available.findIndex(x => x.sec === c.sec) === i);
  const picked = [...first, ...available.filter(c => !first.includes(c))].slice(0, 3);
  const lead = sections[0].plain;
  const r = { idea: words(lead) <= 40 ? lead : lead.split(/(?<=\.) /)[0], fig: picture(sections), moves,
    work: { problem, ...(ex?.code ? { code: ex.code } : {}), lines, answer }, traps,
    checks: picked.map(c => ({ sec: c.sec, q: c.q.id })) };
  while (size(r) > 350 && traps.length > 1) traps.pop();
  while (size(r) > 350 && moves.length > 1) moves.pop();
  return validate(r);
}

module.exports = { recapOf, validRecap };
