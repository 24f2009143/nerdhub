'use strict';
const { courseFields } = require('./course');

// These courses replace the entire topic list, including any untimed legacy clips.
// Leave other exams (especially English I and II) on their own authoring path.
const courses = new Set([
  'mlt-et', 'pdsa-et', 'mlf-et', 'mad1-et', 'ba-et', 'bdm-et', 'ct-et', 'dbms-et',
  'java-et', 'mad2-et', 'math1-et', 'math2-et', 'mlp-et', 'python-et', 'sc-et',
  'stats1-et', 'stats2-et', 'tds-et',
]);

function applyClips({ APP, topics }, byTopic) {
  const seen = new Set();
  for (const [id, videos] of Object.entries(byTopic)) {
    if (!Object.hasOwn(topics, id)) throw Error('Unknown video topic ' + id);
    const { sections } = topics[id];
    courseFields({ id, sections, videos }, [], APP.toc[id].concepts);
    for (const v of videos) {
      const key = [id, v.lang, v.videoId, v.startSec].join('/');
      if (seen.has(key) || !v.lesson || !v.tags?.length || !v.misses || !v.channel ||
          !Number.isInteger(v.startSec) || !Number.isInteger(v.endSec) || v.endSec - v.startSec < 90 ||
          /\b(iitm|iit\s*madras|b\.?\s*s\.?\s*degree\s*programme|iitmbs)\b/i.test(v.channel)) {
        throw Error('Invalid or duplicate ET placement ' + key);
      }
      seen.add(key);
    }
  }
  if (!seen.size) throw Error('Empty ET clip list');
  for (const meta of APP.manifest.topics) {
    const topic = topics[meta.id];
    if (Object.hasOwn(byTopic, meta.id)) {
      topic.videos = byTopic[meta.id];
      meta.clips = true;
    } else {
      delete topic.videos;
      if (!topic.sections.some(s => s.videos?.length)) delete meta.clips;
    }
  }
}

function addClips(id, data) {
  if (courses.has(id)) applyClips(data, require('../' + id + '/clips.json'));
}
module.exports = { courses, applyClips, addClips };
