"use strict";
const path = require("node:path"), fs = require("node:fs");
const { pictured } = require("../../lib/tiers");
const quiz = require("../../../engine/v1/core/quiz");
const { duplicate, hash } = require("./units");
const read = f => JSON.parse(fs.readFileSync(f, "utf8"));
function records(packs) {
  if (!packs) return { rows: [], entries: [] };
  return { rows: read(path.join(packs, "private-tests/tools/banks/tests/ledger.json")), entries: read(path.join(packs, "packs/key-ledger/entries.json")) };
}
function reconcile(bank, rows, entries, reserved) {
  const expected = rows.filter(r => r.publish && !r.dupOf).map(({ id, exam, paper, qno, class: kind, official, correct, proof }) =>
    ({ id, exam, paper, qno, kind, official, correct, proof }));
  const active = rows.filter(r => r.publish || r.reserved || r.deferred || r.noneRight);
  const disputed = bank.filter(quiz.isDisputed), byId = new Map(disputed.map(q => [q.id, q]));
  const invalid = [];
  if (duplicate(rows.map(r => r.id)) || hash(expected) !== hash(entries)) invalid.push("publication mismatch");
  for (const row of active) {
    const q = byId.get(row.id);
    if (!q || q.paper !== row.paper || Number(q.qno) !== Number(row.qno) ||
      !!row.noneRight !== !q.sol.keyNote.answer.length || !!row.reserved !== reserved.has(q.paper) ||
      (row.publish && (row.deferred || row.reserved)) || (row.dupOf && !rows.some(r => r.id === row.dupOf && r.publish && !r.dupOf))) {
      invalid.push("invalid disposition");
    }
  }
  const unresolved = disputed.filter(q => !active.some(r => r.id === q.id));
  return { invalid, unresolved, disputed };
}
/** open: a tier A exam whose PYQ Proof is still to come. Nothing joined yet is fine there; a partial join never is. */
function proofErrors(bank, reserved, items, open = false) {
  const latest = bank.map(q => q.date).sort().at(-1);
  const held = bank.filter(q => reserved.has(q.paper)), older = new Set(bank.filter(q => !reserved.has(q.paper)).map(q => q.id));
  if (duplicate(bank.map(q => q.id)) || bank.some(q => reserved.has(q.paper) !== (q.date === latest))) return ["invalid newest sitting"];
  if (open && !items.length) return [];
  if (hash(held.map(q => q.id).sort()) !== hash(items.map(i => i.latestId).sort()) ||
      items.some(i => i.priorIds?.some(id => !older.has(id)))) return ["invalid proof join"];
  return [];
}
function safeGrade(q) {
  const r = quiz.grade(q, q.options?.length ? [0] : "1");
  return r.verdict === "unscored" && !r.marks && !r.score && !r.logMiss && !r.keepInMistakes;
}
function questions(out, e, inventory, APP, ledger) {
  const { bank, study, reserved } = inventory, { units, flag } = out;
  const rows = ledger.rows.filter(r => r.exam === e.id), entries = ledger.entries.filter(r => r.exam === e.id);
  const { invalid, unresolved, disputed } = reconcile(bank, rows, entries, reserved);
  const items = APP.backtest.items;
  const proof = proofErrors(bank, reserved, items, e.tier === "A" && (APP.manifest.coming || []).includes("proof"));
  units("bank", bank, q => q.key != null && q.marks != null, q => [q.uid, q.topic, q.paper, q.concept, q.key, q.marks, q.stem, q.options]);
  units("protected", bank.filter(q => reserved.has(q.paper)), () => true, q => q.paper, proof);
  units("proof", bank.filter(q => reserved.has(q.paper)), q => items.some(i => i.latestId === q.id), q => items.find(i => i.latestId === q.id));
  // A course with no disputes still has a nonempty bank whose grading and ledger must agree.
  units("ledger", bank, q => !unresolved.includes(q), q => rows.find(r => r.id === q.id) || "no proof", invalid);
  units("grading", bank, q => !quiz.isUnscored(q) || safeGrade(q), q => [quiz.isUnscored(q), q.sol?.keyNote]);
  const check = (key, get) => units(key, study, q => !!get(q), get);
  check("hints", q => q.hints?.length || q.sol?.idea || q.sol?.clues?.length);
  check("worked", q => q.sol);
  check("solution-trap", q => q.sol?.trap);
  units("choice-notes", study.filter(q => q.options?.length), q => q.sol?.optionNotes, q => q.sol.optionNotes);
  for (const [key, field] of [["step-uses", "stepUses"], ["verify", "verify"]]) check(key, q => q.sol?.[field]);
  flag("slips", study.some(q => q.sol?.slips?.length));
  flag("visual", study.some(pictured));
  flag("question-figure", study.some(q => q.figure || q.optionFigures));
  return { disputes: disputed.length, unresolved: unresolved.length };
}
module.exports = { records, reconcile, questions, proofErrors };
