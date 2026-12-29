"use strict";
const videos = require("../../../engine/v1/surfaces/_videos");
const recall = require("../../../engine/v1/surfaces/_recall");
const { createRouter } = require("../../../engine/v1/core/router");
const { firstSteps } = require("../../../engine/v1/surfaces/_lesson");
const { TYPES } = require("../../../engine/v1/surfaces/_blocks");
const figures = require("../../../engine/v1/surfaces/_interactive").TYPES;
const { duplicate } = require("./units");
const slug = s => s.replace(/[A-Z]/g, ch => "-" + ch.toLowerCase());
const any = xs => xs?.length > 0;

function clips(out, app, topics, lessons, questions) {
  const { units } = out, bad = [], languages = ["hinglish", "english"];
  const placements = topics.flatMap(({ id, t }) => {
    const list = videos.clipsOf(app, id, t);
    if (list.length !== (t.videos || []).length) bad.push("invalid video");
    for (const v of list) {
      if (!languages.includes(v.lang) || !v.tags.length || v.tags.some(k => !Object.hasOwn(app.data.toc[id].concepts, k))
        || (v.lesson && !t.sections.some(s => s.id === v.lesson))) bad.push("invalid language, tag or lesson in " + id);
    }
    return list.map(v => ({ id: [id, v.lang, v.id, v.start].join("/"), topic: id, v }));
  });
  const at = (topic, lang) => placements.filter(p => p.topic === topic && (!lang || p.v.lang === lang)).map(p => p.v);
  const pairs = topics.flatMap(t => languages.map(lang => ({ id: t.id + "/" + lang, topic: t.id, lang })));
  units("bilingual", pairs, p => at(p.topic, p.lang).length, p => at(p.topic, p.lang), bad);
  units("lesson-clips", lessons, l => videos.forLesson(app, l.topic, l.t, l.s).length,
    l => videos.forLesson(app, l.topic, l.t, l.s).map(v => v.id));
  const reach = q => languages.filter(lang => at(q.topic, lang).some(v => v.tags.includes(q.concept)));
  units("either-language", questions, q => reach(q).length, reach);
  units("both-languages", questions, q => reach(q).length === 2, reach);
  units("video-window", placements, p => p.v.end > p.v.start, p => [p.v.start, p.v.end]);
  units("misses", placements, p => p.v.misses, p => p.v.misses);
  units("video-trap", placements, p => p.v.trap, p => p.v.trap);
}
function boards(out, lessons, teacher, advertised) {
  const slides = Object.entries(teacher || {}).flatMap(([t, b]) => b.board.map(s => [t + "/" + s.sec, s]));
  const byId = new Map(slides), keys = new Set(lessons.map(l => l.id));
  const bad = slides.some(([id]) => !keys.has(id)) || byId.size !== slides.length ? ["orphan or duplicate slide"] : [];
  for (const [key, field] of [["teacher-board", "trap"], ["teacher-cues", "cue"], ["teacher-contrast", "contrast"]]) {
    out.units(key, lessons, l => advertised.includes(l.topic) && byId.get(l.id)?.[field], l => byId.get(l.id)[field], bad.slice());
  }
}
function cards(out, topics, questions, publicOnly = false) {
  const list = topics.flatMap(({ id, sheet }) => (sheet.cards || []).map(c => ({ id: id + "/" + c.id, topic: id, c })));
  const study = new Set(questions.map(q => q.topic + "/" + q.id));
  const invalid = [];
  for (const { topic, c } of list) {
    const ids = (c.drill || []).map(String);
    if (duplicate(ids) || (!publicOnly && ids.some(id => !study.has(topic + "/" + id)))) invalid.push("wrong topic, duplicate or protected drill in " + topic);
  }
  out.units("drill", list, x => !publicOnly && any(x.c.drill), x => x.c.drill, invalid);
  for (const [key, field] of [["cheat-trap", "trap"], ["cheat-trick", "trick"], ["tiny", "tiny"]]) {
    out.units(key, list, x => x.c[field], x => x.c[field]);
  }
}
function course(out, entry, { APP, topics: data, packs }, tree) {
  const { flag, units } = out, m = APP.manifest, app = { data: APP, manifest: m };
  const topics = m.topics.filter(t => t.status !== "planned").map(meta => ({ id: meta.id, meta, t: data[meta.id], sheet: APP.cheat?.[meta.id] || {} }));
  const lessons = topics.flatMap(({ id, t }) => t.sections.map(s => ({ id: id + "/" + s.id, topic: id, s, t })));
  const blocks = l => [...l.s.core, ...l.s.deep || []], all = lessons.flatMap(blocks);
  const counts = APP.counts.exams[entry.exam], reserved = new Set(counts?.reservedPapers || [counts?.reservedPaper]);
  const bank = Object.entries(packs).flatMap(([topic, qs]) => qs.map(q => ({ ...q, topic })));
  const study = bank.filter(q => !reserved.has(q.paper));
  const topic = (key, get) => units(key, topics, x => !!get(x), get);
  const lesson = (key, get) => units(key, lessons, l => !!get(l.s), l => get(l.s));
  const items = xs => any(xs) && xs;
  const exam = m.exams[entry.exam];
  flag("spine", m.spine?.views?.length, m.spine);
  flag("cold-recall", lessons.some(l => l.s.flow?.some(f => f.recall)));
  flag("full-course", m.fullCourse);
  topic("week-map", x => m.weekMap?.source && x.meta.weeks?.length && [exam.weeks, exam.newWeeks, x.meta.weeks, x.meta.fresh, x.meta.prior]);
  topic("recap", x => x.meta.recap && x.t.recap);
  lesson("canonical-lesson", s => s.canonical);
  lesson("exam-delta", s => s.delta);
  topic("pyq-injection", x => {
    const own = packs[x.id] || [], allowed = new Set(own.filter(q => !reserved.has(q.paper)).flatMap(q => [q.id, q.uid]));
    const refs = x.t.sections.flatMap(s => [s.goal, ...(s.flow || []).map(f => f.pyq)]).filter(Boolean);
    return own.length && own.every(q => q.exam === entry.exam && q.uid === entry.exam + ":" + q.id) && refs.every(k => allowed.has(k)) && [entry.exam, refs];
  });
  flag("week-marks", exam.newWeeks?.length && counts?.blocks);
  flag("conventions", m.conventions);
  flag("exam-date", exam.examDate, exam.examDate);
  flag("forecast", tree.exists(entry.dir + "/forecast.json"));
  topic("related", x => items(x.meta.relatedLessons));
  topic("prerequisites", x => items(x.t.prereqs?.filter(id => APP.refreshers.some(r => r.id === id))));
  topic("concept-graph", x => m.conceptMap?.wide?.at?.[x.id]);
  topic("lessons", x => items(x.t.sections.map(s => [s.id, s.concepts])));
  topic("story", x => x.t.story);
  topic("mind-map", x => x.t.mindmap);
  topic("connect", x => items(x.t.connect));
  topic("custom-order", x => items(x.t.roadmap));
  topic("topic-test", x => items(x.t.test));
  topic("glossary", x => items(x.t.sections.flatMap(s => s.terms || [])));
  topic("recall", x => items(recall.cardsOf(app, x.id)));
  topic("formulas", x => items(x.t.remember?.formulas));
  topic("flash", x => items(x.t.flash));
  topic("checklist", x => items(x.t.checklist));
  topic("cheat", x => any(x.sheet.cards) && items(x.sheet.lookup));
  topic("traps", x => items(x.t.remember?.traps));
  topic("methods", x => items(x.t.methodCards));
  topic("extra-practice", x => items(x.t.practice));
  topic("repair", x => Object.values(APP.toc[x.id].concepts).some(c => c.repair));
  lesson("minutes", s => s.mins);
  lesson("steps", s => items(s.flow));
  lesson("lesson-resume", s => any(s.flow));
  lesson("quick-read", s => !any(s.flow));
  lesson("teach-before-ask", s => {
    if (!s.flow?.length) return any(s.core);
    const sequence = firstSteps(s.flow.filter(f => !f.recall), !!s.plain);
    const teach = sequence.findIndex(f => any(f.core)), ask = sequence.findIndex(f => f.pyq || f.goal || f.check);
    return teach >= 0 && (ask < 0 || ask > teach);
  });
  lesson("embedded-questions", s => {
    const ids = (s.flow || []).map(f => f.pyq || (f.goal && s.goal)).filter(Boolean);
    return ids.length >= 2 && ids;
  });
  // checkView validates that a local goal is a graded final step, never counted as an embedded paper.
  lesson("goal", s => s.goal || s.goalCheck);
  lesson("diagnostic", s => s.diagnostic);
  lesson("quiz", s => items(s.quiz));
  lesson("again", s => items((s.quiz || []).filter(q => q.again)));
  lesson("deep", s => items(s.deep));
  boards(out, lessons, APP.teacher, m.teacher?.topics || []);
  cards(out, topics, study, !tree.packs);
  clips(out, app, topics, lessons, study);
  const moving = b => b.interactive || b.frames?.length > 1 || (b.t === "trace" && b.rows?.length > 1);
  topic("motion", x => x.t.sections.some(s => blocks({ s }).some(moving)));
  flag("activity", all.some(b => moving(b) || ["yourMove", "predict", "handTrace", "tree"].includes(b.t)));
  flag("interactive", all.some(b => b.interactive));
  for (const t of TYPES) flag("block-" + slug(t), all.some(b => b.t === t));
  for (const t of figures) flag("figure-" + t, all.some(b => b.interactive?.type === t));
  flag("plugins", m.plugins?.length);
  flag("patches", Object.keys(APP.patched || {}).length);
  const problems = APP.upsolve?.problems || [], router = createRouter();
  const offered = new Set(topics.map(t => t.id));
  units("upsolve", topics, t => problems.some(p => p.topic === t.id), t => problems.filter(p => p.topic === t.id),
    problems.some(p => !offered.has(p.topic)) || !!problems.length !== !!m.upsolve ? ["invalid Upsolve registration"] : []);
  units("problem-link", problems, p => router.parse(router.format("upsolve.topic", { id: p.topic, problem: p.id })).params.problem === p.id, p => p.topic);
  return { bank, study, reserved, topics, lessons };
}
module.exports = { course, clips, boards, cards };
