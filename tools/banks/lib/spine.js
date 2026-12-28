'use strict';
// One course, several exam pages. tools/spines/<subject>.json lists each lesson that more than one page teaches, by the ids each page
// already uses, so no saved id ever changes. From it a page gets two things: where to look for progress made on the others
// (manifest.spine, read by engine/v1/core/spine.js), and which of its lessons were met before (they open with a cold check).
const fs = require('node:fs');
const path = require('node:path');
const { REPO } = require('../../lib/packs');
const { runData } = require('../../lib/page-data');

const ORDER = ['q1', 'q2', 'et'];
const split = (bankId) => { const at = bankId.lastIndexOf('-'); return { subject: bankId.slice(0, at), exam: bankId.slice(at + 1) }; };

/** a subject's spine, or null for a course with one page */
function readSpine(subject, root = REPO) {
  const file = path.join(root, 'tools', 'spines', `${subject}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

/** what is wrong with a spine, as sentences. lessonsOf(exam): the "topic:section" keys that page has, or null when that cannot be known here */
function spineProblems(spine, lessonsOf) {
  const bad = [], ids = new Set();
  for (const e of Object.keys(spine.views)) if (!ORDER.includes(e)) bad.push(`view "${e}" is not an exam`);
  const known = Object.fromEntries(Object.keys(spine.views).map((e) => [e, lessonsOf(e)]));
  for (const l of spine.lessons) {
    if (!l.id || ids.has(l.id)) bad.push(`lesson id "${l.id}" is missing or used twice`);
    ids.add(l.id);
    const views = Object.keys(l).filter((k) => k !== 'id');
    if (views.length < 2) bad.push(`${l.id}: one page only; a spine row joins two`);
    for (const e of views) {
      if (!spine.views[e]) bad.push(`${l.id}: "${e}" is not one of the views`);
      else for (const k of l[e]) if (known[e] && !known[e].has(k)) bad.push(`${l.id}: ${e} has no lesson ${k}`);
    }
  }
  return bad;
}

/** {"topic:section": [concept keys]} of a page the emitter has written */
function conceptsOf(subject, exam, root = REPO) {
  const site = path.join(root, 'tools', 'banks', `${subject}-${exam}`, 'site.json');
  if (!fs.existsSync(site)) return null;
  const toc = path.join(root, JSON.parse(fs.readFileSync(site, 'utf8')).out, 'toc.js');
  if (!fs.existsSync(toc)) return {};
  return Object.fromEntries(Object.entries(runData(fs.readFileSync(toc, 'utf8'), 'toc.js').toc).flatMap(([t, x]) => x.sections.map((s) => [`${t}:${s.id}`, (s.concepts || []).map((c) => `${t}:${c}`)])));
}

/**
 * What one page needs of its course's spine.
 * @returns {?{views: object[], before: string[]}} views goes into the manifest; before: this page's lessons that an earlier exam also teaches
 */
function spineOf(bankId, own, root = REPO) {
  const { subject, exam } = split(bankId), spine = readSpine(subject, root);
  if (!spine || !spine.views[exam]) return null;
  const mine = Object.fromEntries(own.flatMap((t) => (t.sections || []).map((s) => [`${t.id}:${s.id}`, (s.concepts || []).map((c) => `${t.id}:${c}`)])));
  const uniq = (keys, by) => [...new Set(keys.flatMap((k) => by[k] || []))];
  const views = Object.keys(spine.views).filter((e) => e !== exam).map((e) => {
    const v = spine.views[e], page = `nerdhub:${subject}-${e}`;
    const theirs = v.concepts ? Object.fromEntries(Object.entries(v.concepts).map(([k, ids]) => [k, ids.map((c) => `${k.split(':')[0]}:${c}`)])) : conceptsOf(subject, e, root) || {};
    const links = spine.lessons.filter((l) => l[e] && l[exam]).map((l) => ({ from: l[e], to: l[exam], learnt: uniq(l[e], theirs), teaches: uniq(l[exam], mine) }));
    return { exam: e, keys: v.keys || [`${page}:v1`], owner: v.owner || `${page}:sync-uid`, links };
  }).filter((v) => v.links.length);
  const earlier = ORDER.slice(0, ORDER.indexOf(exam));
  return { views, before: [...new Set(spine.lessons.filter((l) => l[exam] && earlier.some((e) => l[e])).flatMap((l) => l[exam]))] };
}

/** the cold check of a lesson met before: up to three of its own checks, their second versions first since the lesson has not shown those */
function withRecall(section) {
  if (!Array.isArray(section.flow) || !section.flow.length || section.flow.some((f) => f.recall)) return section;
  const checks = section.quiz || [], twin = (q) => (q && q.again && typeof q.again === 'object' ? [q.again] : []);
  const ask = [...checks.flatMap(twin), ...(section.diagnostic ? [section.diagnostic] : []), ...twin(section.diagnostic), ...checks].slice(0, 3).map((q) => q.id);
  return ask.length < 2 ? section : { ...section, flow: [{ title: 'Still remember it?', recall: { ask } }, ...section.flow] };
}

module.exports = { readSpine, spineOf, spineProblems, split, withRecall };
