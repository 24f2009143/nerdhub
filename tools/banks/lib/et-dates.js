'use strict';
// Cached exam calendar (papers/_harvest-2026-12/work/cache/home.json, active End Term)
// and its course list (exam3.json). This is a programme date, not a session time.
const scheduled = new Set(['english1-et', 'english2-et', 'sc-et', 'bdm-et', 'mad2-et', 'ba-et']);

// The old labels match PDF CreationDate. Every graded ID matched the named sitting.
const corrections = new Map([
  ['18 Dec 2025', { old: '2025-12-18', paper: '21 Dec 2025', date: '2025-12-21', source: '2025-12-21__mlt-et__AN.pdf', n: 17 }],
  ['06 May 2026', { old: '2026-05-06', paper: '10 May 2026', date: '2026-05-10', source: '2026-05-10__mlt-et__FN.pdf', n: 16 }],
]);

function archiveDate(p) {
  const fix = p.course === 'mlt' && p.exam === 'et' && corrections.get(p.paper);
  if (!fix || p.date !== fix.old) return p;
  return { ...p, paper: fix.paper, date: fix.date, source: fix.source };
}

function applyDates(id, { APP, packs }, files) {
  const exam = APP.manifest.exams.et;
  if (scheduled.has(id) && !exam.examDate) exam.examDate = '2027-01-10';
  if (id !== 'mlt-et') return;
  const label = p => corrections.get(p)?.paper || p;
  const relabel = bag => Object.fromEntries(Object.entries(bag).map(([k, v]) => [label(k), v]));
  const old = exam.papers.filter(p => corrections.has(p));
  if (!old.length) return;
  exam.paperAliases = Object.fromEntries(old.map(p => [p, label(p)]));
  exam.papers = exam.papers.map(label);
  const counts = APP.counts.exams.et;
  if (!counts) return;
  counts.papers = counts.papers.map(label);
  counts.paperMarks = relabel(counts.paperMarks);
  for (const topic of Object.values(counts.topics)) topic.papers = relabel(topic.papers);
  files.set('counts.js', 'APP.counts = ' + JSON.stringify(APP.counts) + ';\n');
  const matched = new Map();
  for (const [topic, pyqs] of Object.entries(packs)) {
    for (const q of pyqs) {
      const fix = corrections.get(q.paper);
      if (!fix) continue;
      if (q.date !== fix.old || q.paper === counts.reservedPaper) throw Error('Unexpected MLT archive date');
      matched.set(q.paper, (matched.get(q.paper) || 0) + 1);
      Object.assign(q, { paper: fix.paper, date: fix.date });
    }
    files.set('pyqs/et/' + topic + '.js', 'APP.registerPack("et", ' + JSON.stringify(topic) + ', ' + JSON.stringify({ pyqs }) + ');\n');
  }
  for (const p of old) if (matched.get(p) !== corrections.get(p).n) throw Error('Recheck MLT source paper ' + p);
}
module.exports = { applyDates, archiveDate };
