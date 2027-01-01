"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { parse, validate } = require("../features/schema");
const { rules, load, releaseErrors } = require("../features/check");
const { routes, routerErrors, exampleErrors } = require("../features/probes");
const { measure, digest, assess } = require("../features/probes/units");
const { clips, boards, cards, course } = require("../features/probes/course");
const { reconcile, proofErrors } = require("../features/probes/questions");
const { docs, roadmap } = require("../features/inventory");

const clone = v => JSON.parse(JSON.stringify(v));
const schema = load("schema");
const packs = require("../lib/packs").packsDir();

test("study receipts pass only a session kind and positive integer to the renderer", () => {
  const { receiptButton } = require("../../engine/v1/surfaces/_ui");
  for (const kind of ["Practice", "Sprint", "Mock"]) {
    assert.match(receiptButton(kind, 3), new RegExp('data-receipt="' + kind + '" data-answered="3"'));
  }
  assert.match(receiptButton("Sprint", 9, 8, 2), /data-answered="9" data-right="8" data-recovered="2"/);
  assert.doesNotMatch(receiptButton("Mock", 9, "<script>", 0), /data-right|data-recovered|<script/);
  assert.equal(receiptButton("Sprint", 0), "");
  assert.equal(receiptButton("secret", 5), "");
  assert.equal(receiptButton("Mock", "<script>"), "");
  assert.equal(receiptButton("Practice", -1), "");
});

test("ET placements replace legacy clips and bind lessons, languages, windows and notes", () => {
  const { prepare } = require("../banks/import-et-clips");
  const { addClips } = require("../banks/lib/et-clips");
  const old = { videoId: "abcdefghijk", lang: "english", tags: ["concept"], trap: "Manual trap", misses: "Specific note" };
  const t = { sections: [{ id: "lesson", concepts: ["concept"] }], videos: [old, { channel: "IIT Madras" }] };
  const APP = { manifest: { topics: [{ id: "topic" }] }, toc: { topic: { concepts: { concept: {} } } } };
  const data = { APP, topics: { topic: t } };
  for (const id of ["english1-et", "english2-et", "mlt-q2"]) addClips(id, data);
  assert.equal(t.videos[0], old);
  const clip = { topicId: "topic", title: "A lesson", channel: "Teacher", lesson: "lesson", tags: ["concept"],
    videoId: old.videoId, lang: "english", startSec: 12, endSec: 102, misses: "Course note", _meta: { score: 1 } };
  const input = { course: "mlt-et", schema: "codex-prep/matched-clips-v1", clipsCount: 2,
    clips: [clip, { ...clip, lang: "hinglish", videoId: "12345678901" }] };
  const load = changes => prepare(input.course, { ...input, clips: [{ ...clip, ...changes }, input.clips[1]] }, data);
  for (const bad of [{ channel: "IIT Madras" }, { endSec: 101 }, { lesson: "other" }, { tags: ["bad"] }, input.clips[1]]) {
    assert.throws(() => load(bad), /invalid|duplicate/i);
  }
  load({});
  assert.equal(APP.manifest.topics[0].clips, true);
  assert.equal(t.videos[0].trap, old.trap);
  assert.equal(t.videos[0].misses, old.misses);
  assert.equal(t.videos[1].misses, clip.misses);
  assert.ok(t.videos.every(v => !("_meta" in v) && v.channel === "Teacher"));
  const out = measure("mlt-et", "public");
  clips(out, { manifest: APP.manifest, data: APP }, [{ id: "topic", t }],
    [{ id: "topic/lesson", topic: "topic", t, s: t.sections[0] }], []);
  for (const k of ["bilingual", "lesson-clips", "video-window", "misses"]) {
    assert.deepEqual(out.cells[k].invalid, []);
    assert.deepEqual(out.cells[k].covered, out.cells[k].eligible);
  }
});

test("strict JSON parser rejects duplicate keys", () => {
  assert.throws(() => parse('{"a":1,"a":2}'), /duplicate JSON key a/);
  assert.deepEqual(parse('{"a":{"b":1},"c":{"b":2}}'), { a: { b: 1 }, c: { b: 2 } });
});

test("manifest schema rejects invalid decision combinations and calendar dates", () => {
  const m = clone(load("manifest"));
  assert.deepEqual(validate(m, schema), []);

  const badDate = clone(m);
  badDate.routes["mlt-et"].public.entry.review = "2027-02-30";
  assert.match(validate(badDate, schema).join("\n"), /invalid calendar date/);

  const liveWithTicket = clone(m);
  liveWithTicket.routes["mlt-et"].public.entry.ticket = "review-ledger";
  assert.match(validate(liveWithTicket, schema).join("\n"), /invalid decision fields or surface/);

  const plannedNoDue = clone(m);
  plannedNoDue.routes["mlt-et"].public.entry = {
    state: "planned",
    reason: "Temporarily hidden while testing negative rules.",
    owner: "engine",
    review: "2027-03-31",
    surface: "hidden",
    ticket: "review-ledger"
  };
  assert.match(validate(plannedNoDue, schema).join("\n"), /invalid decision fields or surface/);
});

test("rules catch route drift, expired dates, placeholder reasons, cycles, and missing specs", () => {
  const base = load("manifest"), roster = routes(), day = "2026-12-29";
  assert.deepEqual(rules(base, roster, day), []);

  const missingRoute = clone(base);
  delete missingRoute.routes["stats1-et"];
  assert.match(rules(missingRoute, roster, day).join("\n"), /catalog and manifest route IDs differ/);

  const badEngine = clone(base);
  badEngine.engine = "0.0.1";
  assert.match(rules(badEngine, roster, day).join("\n"), /engine VERSION mismatch/);

  const placeholder = clone(base);
  placeholder.routes["mlt-et"].public.entry.reason = "TODO fill this in later.";
  assert.match(rules(placeholder, roster, day).join("\n"), /placeholder reason/);

  const expired = clone(base);
  expired.routes["mlt-et"].public.entry.review = "2026-01-01";
  assert.match(rules(expired, roster, day).join("\n"), /review or due date expired/);

  const badAdapter = clone(base);
  badAdapter.routes["mlt-et"].adapter = "legacy";
  assert.match(rules(badAdapter, roster, day).join("\n"), /adapter missing or wrong/);

  const badSpec = clone(base);
  badSpec.registry.entry.spec = "engine/v1/README.md#does-not-exist";
  assert.match(rules(badSpec, roster, day).join("\n"), /missing spec/);

  const cycle = clone(base);
  cycle.registry.entry.depends = ["resume"];
  cycle.registry.resume.depends = ["entry"];
  assert.match(rules(cycle, roster, day).join("\n"), /dependency cycle/);

  const badSingle = clone(base);
  badSingle.routes["mlt-et"].public["exam-switcher"] = {
    state: "exempt",
    reason: "Claimed single exam despite siblings existing.",
    owner: "course",
    review: "2027-03-31",
    surface: "hidden",
    approval: "single-exam"
  };
  assert.match(rules(badSingle, roster, day).join("\n"), /sibling exists/);

  const requiredDrop = clone(base);
  requiredDrop.routes["mlt-et"].hybrid.ledger = {
    state: "planned",
    reason: "Required capability downgraded without approval.",
    owner: "assessment",
    review: "2027-03-31",
    surface: "limited",
    ticket: "review-ledger",
    due: "2027-04-30"
  };
  // ledger is not forced required in non-release, so test teach-before-ask which is always required on v1
  requiredDrop.routes["mlt-et"].public["teach-before-ask"] = {
    state: "planned",
    reason: "Attempting to downgrade required teaching order.",
    owner: "teaching",
    review: "2027-03-31",
    surface: "limited",
    ticket: "review-ledger",
    due: "2027-04-30"
  };
  assert.match(rules(requiredDrop, roster, day).join("\n"), /teach-before-ask\/required capability/);

  // only a tier A exam may say that its lessons are still to come, and only for the three parts a questions-only page lacks
  const lessonless = clone(base), open = { state: "exempt", reason: "Lessons are still to come in this exam.", owner: "teaching", review: "2027-03-31", surface: "hidden", approval: "questions-only" };
  lessonless.routes["mlt-et"].public["teach-before-ask"] = open;
  assert.match(rules(lessonless, roster, day).join("\n"), /invalid questions-only exemption/);
  assert.doesNotMatch(rules(lessonless, roster.map(e => e.id === "mlt-et" ? { ...e, tier: "A" } : e), day).join("\n"), /mlt-et/);
  lessonless.routes["mlt-et"].public["week-map"] = { ...open, owner: "course" };
  assert.match(rules(lessonless, roster.map(e => e.id === "mlt-et" ? { ...e, tier: "A" } : e), day).join("\n"), /week-map\/invalid questions-only exemption/);
});

test("assess blocks regressions, empty live denominators, duplicate units, and hidden coverage", () => {
  const out = measure("demo-et", "hybrid");
  out.units("demo", [{ id: "a" }, { id: "b" }], x => x.id === "a", x => "v1");
  const baseDigest = digest(out.cells.demo);
  const limited = { state: "planned", surface: "limited" };
  assert.equal(assess(out.cells.demo, limited, baseDigest), "");

  // Constant count with swapped binding still fails baseline integrity
  const swapped = measure("demo-et", "hybrid");
  swapped.units("demo", [{ id: "a" }, { id: "b" }], x => x.id === "a", () => "v2");
  assert.match(assess(swapped.cells.demo, limited, baseDigest), /unit, quality or binding changed/);

  // Live cell cannot be partial or empty
  assert.match(assess(out.cells.demo, { state: "live", surface: "enabled" }, baseDigest), /incomplete or hidden/);
  const empty = measure("demo-et", "hybrid");
  empty.units("demo", [], () => true);
  assert.match(assess(empty.cells.demo, { state: "live", surface: "enabled" }, digest(empty.cells.demo)), /incomplete or hidden/);

  // Hidden cell must not expose coverage
  assert.match(assess(out.cells.demo, { state: "exempt", surface: "hidden" }, baseDigest), /hidden capability offered/);

  // Duplicate unit IDs fail closed
  const dup = measure("demo-et", "hybrid");
  dup.units("demo", [{ id: "a" }, { id: "a" }], () => true);
  assert.match(assess(dup.cells.demo, { state: "live", surface: "enabled" }, digest(dup.cells.demo)), /duplicate unit/);
});

test("clips, teacher boards, and card drills reject lost slides, bad tags, and cross-topic IDs", () => {
  const app = {
    data: { toc: { t1: { concepts: { c1: {} } } } },
    manifest: {}
  };
  const topic = {
    id: "t1",
    t: {
      sections: [{ id: "s1", concepts: ["c1"], core: [{ t: "p", text: "Teach." }] }],
      videos: [{ videoId: "dQw4w9WgXcQ", lang: "hinglish", title: "Clip", tags: ["bad-tag"], startSec: 0, endSec: 60 }]
    }
  };
  const clipOut = measure("demo-et", "hybrid");
  clips(clipOut, app, [topic], [{ id: "t1/s1", topic: "t1", t: topic.t, s: topic.t.sections[0] }], [{ id: "q1", topic: "t1", concept: "c1" }]);
  assert.match(clipOut.cells.bilingual.invalid.join(), /invalid language, tag or lesson/);

  const boardOut = measure("demo-et", "hybrid");
  boards(boardOut, [{ id: "t1/s1", topic: "t1" }, { id: "t1/s2", topic: "t1" }], { t1: { board: [{ sec: "s1", trap: "t" }] } }, ["t1"]);
  assert.deepEqual(boardOut.cells["teacher-board"].covered, ["t1/s1"]);

  const orphanOut = measure("demo-et", "hybrid");
  boards(orphanOut, [{ id: "t1/s1", topic: "t1" }], { t1: { board: [{ sec: "ghost", trap: "t" }] } }, ["t1"]);
  assert.match(orphanOut.cells["teacher-board"].invalid.join(), /orphan or duplicate slide/);

  const cardOut = measure("demo-et", "hybrid");
  cards(cardOut, [{ id: "t1", sheet: { cards: [{ id: "k1", drill: ["other-topic-q"] }] } }], [{ id: "q1", topic: "t1" }], false);
  assert.match(cardOut.cells.drill.invalid.join(), /wrong topic, duplicate or protected drill/);
});

test("reconcile and proofErrors catch unresolved disputes, publication mismatch, and broken joins", () => {
  const reserved = new Set(["2026 Sep AN"]);
  const disputedQ = {
    id: "101",
    paper: "2026 Jan FN",
    qno: 1,
    date: "2026-01-01",
    sol: { keyNote: { official: "A", verified: "B", answer: [1] } }
  };
  const heldPaper = { id: "202", paper: "2026 Sep AN", qno: 1, date: "2026-09-01" };
  const bank = [disputedQ, heldPaper];

  const missingLedger = reconcile(bank, [], [], reserved);
  assert.equal(missingLedger.unresolved.length, 1);
  assert.equal(missingLedger.unresolved[0].id, "101");

  const mismatch = reconcile(bank, [{ id: "101", exam: "demo-et", paper: "2026 Jan FN", qno: 1, class: "err", official: "A", correct: "B", proof: "p", publish: true }], [], reserved);
  assert.match(mismatch.invalid.join(), /publication mismatch/);

  assert.match(proofErrors(bank, reserved, [{ latestId: "202", priorIds: ["999"] }]).join(), /invalid proof join/);
  assert.match(proofErrors(bank, reserved, []).join(), /invalid proof join/);
  assert.deepEqual(proofErrors(bank, reserved, [], true), []);
  assert.match(proofErrors(bank, reserved, [{ latestId: "202", priorIds: ["999"] }], true).join(), /invalid proof join/);
  assert.match(proofErrors([disputedQ, { ...heldPaper, date: "2025-01-01" }], reserved, []).join(), /invalid newest sitting/);
});

test("routerErrors catches lossy routes and exampleErrors rejects ordinal OPPE lookup", () => {
  const lossyRouter = {
    parse: h => h.split("/").length > 2
      ? { known: true, name: "upsolve.topic", params: { id: "t", problem: "p" }, hash: h }
      : { known: true, name: "upsolve.topic", params: { id: "t" }, hash: h },
    format: () => "#upsolve/t"
  };
  assert.match(routerErrors([["upsolve.topic", "upsolve/:id/:problem"]], lossyRouter).join(), /lossy route/);
  assert.deepEqual(routerErrors(), []);

  assert.match(exampleErrors([{ id: "real-id" }], q => q.id.includes("unbound") ? "code" : null).join(), /position/);
  assert.deepEqual(exampleErrors([{ id: "real-id" }], q => q.id === "real-id" ? "code" : null), []);
});

test("the OPPE pages and the starter workspace are separate routes, and a page that loses a problem's checks is caught", () => {
  const { observe } = require("../features/probes"), { records } = require("../features/probes/questions");
  const { openTree } = require("../lib/tree"), root = require("node:path").resolve(__dirname, "../..");
  const tree = openTree(root, null), e = routes().find(r => r.id === "java-arena");
  assert.deepEqual(routes().filter(r => r.adapter === "oppe").map(r => r.id), ["pdsa-oppe"]);
  assert.equal(routes().filter(r => r.adapter === "arena").length, 4);
  assert.equal(new Set(routes().map(r => r.id)).size, routes().length);
  assert.equal(observe(e, tree, records(null)).cells.samples.covered.length, 6);
  const broken = { ...tree, read: f => tree.read(f).replace(f.startsWith("oppe/java") ? "<b>Input 2</b>" : "\0", "") };
  const cell = observe(e, broken, records(null)).cells.samples;
  assert.equal(cell.covered.length, 5);
  assert.equal(assess(cell, load("manifest").routes["java-arena"].public.samples, ""), "incomplete or hidden");
});

test("teach-before-ask rejects check/pyq/goal before teaching and flat lessons without core", () => {
  const makeOut = section => {
    const out = measure("demo-et", "hybrid");
    const topicData = { t1: { sections: [section] } };
    const APP = {
      manifest: { topics: [{ id: "t1", status: "ready" }], exams: { et: {} }, teacher: { topics: [] } },
      counts: { exams: { et: { reservedPaper: "R" } } },
      toc: { t1: { concepts: { c1: {} } } },
      topics: topicData,
      cheat: {},
      teacher: {},
      refreshers: []
    };
    const tree = { exists: () => false };
    course(out, { id: "demo-et", exam: "et", dir: "demo/et" }, { APP, topics: topicData, packs: { t1: [] } }, tree);
    return out.cells["teach-before-ask"];
  };
  assert.deepEqual(makeOut({ id: "s1", core: [] }).covered, []);
  assert.deepEqual(makeOut({ id: "s1", core: [{ t: "p", text: "Teach." }] }).covered, ["t1/s1"]);
  assert.deepEqual(makeOut({ id: "s1", core: [{ t: "p", text: "Teach." }], flow: [{ title: "Check", check: "c1" }, { title: "Learn", core: [0] }] }).covered, []);
  assert.deepEqual(makeOut({ id: "s1", core: [{ t: "p", text: "Teach." }], flow: [{ title: "Learn", core: [0] }, { title: "Check", check: "c1" }] }).covered, ["t1/s1"]);
});

test("docs ownership passes and releaseErrors blocks skipped rows and unsigned trees", () => {
  const m = load("manifest");
  assert.deepEqual(docs(m), []);
  assert.ok(roadmap(m).startsWith("# Capability reviews"));

  const errs = releaseErrors([{ name: "tests: private", skip: true, ok: true, detail: "skipped" }], {});
  assert.match(errs.join("\n"), /required check incomplete: tests: private/);
  assert.match(errs.join("\n"), /missing or invalid signed release evidence/);
});

test("the engine, the feature manifest and its receipt name one version", () => {
  const read = f => require("node:fs").readFileSync(require("node:path").resolve(__dirname, "../..", f), "utf8");
  const version = read("engine/v1/boot.js").match(/const VERSION = "(\d+\.\d+\.\d+)"/)[1];
  for (const name of ["manifest", "receipt"]) assert.equal(JSON.parse(read("tools/features/" + name + ".json")).engine, version, name);
});

test("the home page totals are the catalog's question counts", () => {
  const { all } = require("../lib/catalog"), page = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../dashboard.js"), "utf8");
  const rows = [...page.matchAll(/\{ slug: "([^"]+)"[^}]*?total: (\d+) \}/g)];
  assert.ok(rows.length > 5);
  for (const [, dir, total] of rows) assert.equal(Number(total), all.find(e => e.dir === dir)?.questions, dir);
  for (const e of all) if (e.status === "ready" && e.progress) assert.ok(rows.some(r => r[1] === e.dir), e.dir + " keeps progress but has no row on the home page");
});

test("every quote a worked step marks stands in the question the student reads", { skip: !packs && "needs packs" }, () => {
  const fs = require("node:fs"), path = require("node:path"), { all } = require("../lib/catalog");
  const plain = s => s.replace(/\\-/g, "-"), lost = [];
  let quotes = 0;
  for (const e of all) {
    const dir = path.join(packs, "packs", e.dir, "js/data/pyqs/et");
    if (!fs.existsSync(dir)) continue;
    const registerPack = (_, topic, { pyqs }) => {
      for (const q of pyqs || []) for (const words of (q.sol?.stepUses || []).flat()) {
        quotes++;
        if (!plain(q.stem).includes(plain(words))) lost.push(e.id + " " + q.id + ": " + words);
      }
    };
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) new Function("APP", fs.readFileSync(path.join(dir, f), "utf8"))({ registerPack });
  }
  assert.ok(quotes > 1000);
  assert.deepEqual(lost, []);
});
