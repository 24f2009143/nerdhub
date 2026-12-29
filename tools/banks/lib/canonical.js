'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { applyDelta } = require('./exam-compiler');
const { sectionProblems } = require('./lesson-schema');
const { readSpine } = require('./spine');

// Only a one-to-one binding can replace a hand-owned section. Check all exams, including siblings.
function binding(spine, id, exam) {
  const row = spine.lessons.find(l => l.id === id);
  if (!row?.[exam]) throw Error(id + ': missing binding');
  for (const e of Object.keys(spine.views)) {
    if (row[e] && (row[e].length !== 1 || spine.lessons.some(l => l !== row && l[e]?.includes(row[e][0])))) {
      throw Error(id + ': ambiguous binding');
    }
  }
  return row[exam][0];
}

function canonical(source, exam, id, delta) {
  const { title, plain, terms, stages, check, remember, concepts, provenance } = source;
  const bad = why => { throw Error(source.id + ': ' + why); };
  if (!provenance?.reviewedBy?.trim() || !provenance.reviewedOn) return null;
  if (source.schema !== 1 || !concepts?.[exam]?.length || !plain || !terms?.length ||
      /"(pyq|goal|uid|paper)":|\b640653\d{5,}\b/.test(JSON.stringify(source))) bad('invalid canonical source');
  if (!stages.visual.blocks.some(b => ['fig', 'table'].includes(b.t)) ||
      !stages.worked.blocks.some(b => b.t === 'ex')) bad('missing visual or example');
  const prefix = q => {
    if (!q?.id || !q.stem || q.key == null || !q.sol?.trap || !(q.sol.steps?.length >= 2)) bad('incomplete check');
    return { ...q, id: id + '-' + q.id };
  };
  const main = { ...prefix(check), again: prefix(check.again) };
  if (main.id === main.again.id || main.stem === main.again.stem) bad('duplicate twin');
  const core = [], flow = [{ title: 'Still yours?', recall: { ask: [main.again.id] } }];
  for (const key of ['intuition', 'visual', 'name', 'worked']) {
    const stage = stages[key];
    if (!stage.blocks.length) bad('empty ' + key);
    flow.push({ title: stage.title, core: stage.blocks.map(b => core.push(b) - 1),
      ...(key === 'intuition' ? { plain: true } : {}), ...(key === 'name' ? { words: true } : {}) });
  }
  flow.push({ title: 'Your turn', check: main.id, remember: true }, { title: 'Now solve it', goal: true });
  const section = applyDelta({ id, title, plain, terms, core, flow, remember, concepts: concepts[exam], quiz: [main] },
    delta, exam, source.id);
  const issues = sectionProblems(section);
  if (issues.length) bad(issues.join(', '));
  return { ...section, canonical: source.id, ...(delta ? { delta: delta.kind } : {}) };
}

// Private authoring input is optional. Do not change the fingerprint of an unadopted bank.
function bindLessons(site, bank, packs) {
  const base = path.join(packs, 'courses', bank.subject), lessons = path.join(base, 'lessons');
  if (!fs.existsSync(lessons)) return;
  const spine = readSpine(bank.subject);
  const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const file of fs.readdirSync(lessons).filter(f => f.endsWith('.json')).sort()) {
    const source = read(path.join(lessons, file));
    if (source.id + '.json' !== file) throw Error('Canonical lesson filename mismatch');
    if (!source.concepts[bank.exam]) continue;
    const [topic, id] = binding(spine, source.id, bank.exam).split(':');
    const extra = path.join(base, 'deltas', bank.exam, file);
    const s = canonical(source, bank.exam, id, fs.existsSync(extra) ? read(extra) : null);
    if (!s) continue;
    const t = site.topics.find(x => x.id === topic);
    if (!t) throw Error('Missing canonical topic ' + topic);
    const list = t.sections ||= [], i = list.findIndex(x => x.id === id);
    if (i >= 0) {
      const ids = x => [x.diagnostic, ...x.quiz || []].flatMap(q => [q?.id, q?.again?.id]).filter(Boolean);
      if (ids(list[i]).some(k => !ids(s).includes(k))) throw Error('Adoption loses saved checks in ' + id);
      list[i] = s;
    } else list.push(s);
  }
}
module.exports = { binding, canonical, bindLessons };
