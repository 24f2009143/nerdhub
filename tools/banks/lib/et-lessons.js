'use strict';
const { english } = require('./et-english');
const { mlf } = require('./et-mlf');
const { addMotion } = require('./et-motion');
const { sectionProblems } = require('./lesson-schema');

function closeWith(t, section, goal) {
  const s = t.sections.find(x => x.id === section);
  if (s.goal) throw Error('Check existing goal of ' + section);
  s.goal = goal;
  s.flow = s.flow.filter(f => f.pyq !== goal).concat({ title: 'Now a real one', goal: true });
}

// Apply to the joined data, before Recap, so the lesson, index and teacher agree.
function addLessons(id, data, files) {
  const { APP, topics } = data;
  addMotion(id, topics);
  english(id, data);
  if (id === 'mlf-et') mlf(data);
  if (id === 'mad1-et') closeWith(topics['md-python'], 'py-file', '6406532128232');
  if (id === 'python-et') {
    closeWith(topics['py-values'], 'types', '640653565458');
    closeWith(topics['py-lists'], 'aliasing', '640653565443');
  }
  for (const t of Object.values(topics)) for (const s of t.sections) {
    const bad = sectionProblems(s);
    if (bad.length) throw Error(id + '/' + s.id + ': ' + bad.join(', '));
  }
  if (id === 'mlf-et' || id === 'english2-et') files.set('teacher.js', 'APP.teacher = ' + JSON.stringify(APP.teacher) + ';\n');
  if (id === 'english2-et') files.set('toc.js', 'APP.toc = ' + JSON.stringify(APP.toc) + ';\n');
}
module.exports = { addLessons };
