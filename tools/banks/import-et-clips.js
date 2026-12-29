'use strict';
// Import only validated public clip fields. Never copy match evidence or read the private packs.
const fs = require('node:fs');
const path = require('node:path');
const { exams } = require('../lib/catalog');
const { openTree } = require('../lib/tree');
const { readExam } = require('../lib/tiers');
const { courses, applyClips } = require('./lib/et-clips');

function prepare(id, input, data) {
  if (!courses.has(id) || input.course !== id || input.schema !== 'codex-prep/matched-clips-v1' ||
      !Array.isArray(input.clips) || input.clipsCount !== input.clips.length) {
    throw Error('Unexpected clip input for ' + id);
  }
  const byTopic = Object.create(null);
  for (const clip of input.clips) {
    const { topicId, lang, videoId, title, channel, lesson, tags, startSec, endSec } = clip;
    const video = { lang, videoId, title, channel, lesson, tags, startSec, endSec };
    // A specific teaching note takes precedence over a repeated course-wide reminder.
    const prior = data.topics[topicId]?.videos?.find(v => v.videoId === videoId && v.lang === lang &&
      v.tags?.some(tag => tags?.includes(tag)));
    for (const field of ['label', 'about', 'trap', 'misses']) {
      const note = prior?.[field] ?? clip[field];
      if (note != null) video[field] = note;
    }
    (byTopic[topicId] ||= []).push(video);
  }
  applyClips(data, byTopic);
  return byTopic;
}

function run(folder, check) {
  const tree = openTree(path.resolve(__dirname, '../..'), null);
  const output = Array.from(courses, id => {
    const entry = exams.find(e => e.id === id && e.exam === 'et');
    const input = JSON.parse(fs.readFileSync(path.join(folder, id + '.clips.json'), 'utf8'));
    const topics = prepare(id, input, readExam(entry, tree));
    return { id, file: path.join(__dirname, id, 'clips.json'), text: JSON.stringify(topics, null, 2) + '\n' };
  });
  for (const { id, file, text } of output) {
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) continue;
    if (check) throw Error('Stale clips for ' + id);
    fs.writeFileSync(file, text);
    console.log('Updated ' + id);
  }
}

if (require.main === module) {
  const [folder, option, ...extra] = process.argv.slice(2);
  if (!folder || (option && option !== '--check') || extra.length) throw Error('Usage: node tools/banks/import-et-clips.js MATCHED_DIR [--check]');
  run(folder, option === '--check');
}
module.exports = { prepare };
