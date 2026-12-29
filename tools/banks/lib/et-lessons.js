'use strict';
const { english } = require('./et-english');
const { mlf } = require('./et-mlf');
const { addMotion } = require('./et-motion');
const { addClips } = require('./et-clips');
const { sectionProblems } = require('./lesson-schema');

function closeWith(t, section, goal) {
  const s = t.sections.find(x => x.id === section);
  if (s.goal) throw Error('Check existing goal of ' + section);
  s.goal = goal;
  s.flow = s.flow.filter(f => f.pyq !== goal).concat({ title: 'Now a real one', goal: true });
}

// These public additions are keyed to stable lesson IDs in the pinned course.
function systemCommands({ APP, topics }) {
  const revision = require('../../../sc/et/revision.json');
  const contrasts = require('../../../sc/et/contrasts.json');
  for (const [id, { terms, connect, formulas }] of Object.entries(revision)) {
    const topic = topics[id];
    for (const [sec, rows] of Object.entries(terms)) {
      const lesson = topic.sections.find(s => s.id === sec);
      if (!lesson || lesson.terms?.length) throw Error('Check terms for ' + sec);
      lesson.terms = rows;
    }
    if (topic.connect?.length || topic.remember.formulas?.length) throw Error('Check revision for ' + id);
    topic.connect = connect;
    topic.remember.formulas = formulas;
  }
  const slides = new Map(Object.values(APP.teacher).flatMap(t => t.board.map(s => [s.sec, s])));
  for (const [sec, contrast] of Object.entries(contrasts)) {
    const slide = slides.get(sec);
    if (!slide || slide.contrast) throw Error('Check comparison for ' + sec);
    slide.contrast = contrast;
  }
}

// Apply to the joined data, before Recap, so the lesson, index and teacher agree.
function addLessons(id, data, files) {
  const { APP, topics } = data;
  addMotion(id, topics);
  addClips(id, data);
  english(id, data);
  if (id === 'mlf-et') mlf(data);
  if (id === 'sc-et') systemCommands(data);
  if (id === 'mad1-et') closeWith(topics['md-python'], 'py-file', '6406532128232');
  if (id === 'python-et') {
    closeWith(topics['py-values'], 'types', '640653565458');
    closeWith(topics['py-lists'], 'aliasing', '640653565443');
  }
  for (const t of Object.values(topics)) for (const s of t.sections) {
    const bad = sectionProblems(s);
    if (bad.length) throw Error(id + '/' + s.id + ': ' + bad.join(', '));
  }
  if (id === 'mlf-et' || id === 'english2-et' || id === 'sc-et') files.set('teacher.js', 'APP.teacher = ' + JSON.stringify(APP.teacher) + ';\n');
  if (id === 'english2-et') files.set('toc.js', 'APP.toc = ' + JSON.stringify(APP.toc) + ';\n');
}
module.exports = { addLessons };
