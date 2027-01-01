# Bank pipeline (`tools/banks/`)

To start an exam: name its sources `<subject>-<exam>.md` and `<subject>-<exam>.keys.json`, then run `node tools/banks/cli.js init SUBJECT EXAM [SHORT "Course title" LEVEL]`, which also adds it to `catalog.json`. To take an exam from its bank to a checked build, run `node tools/ship.mjs <bank>`. Use a bank ID to limit each command below.

Turns a Markdown **question bank** plus its **sidecar** (official keys and paper dates) into a pinned manifest, and fails loudly when anything does not add up. Node only, no dependencies.

```sh
node tools/banks/cli.js check             # committed outputs only; part of npm run gate
node tools/banks/cli.js build             # re-parse the private sources and compare with the committed manifest
node tools/banks/cli.js build --update    # same, then rewrite bank-manifest.json (a deliberate act: it re-pins every fingerprint)
node tools/banks/cli.js emit              # re-parse the private sources, then write the subject page's data files
node tools/banks/cli.js emit --from-packs # the same files from the committed packs: for a change to lessons or solutions only
node --test "tools/banks/tests/*.test.js"
```

The private files (`mlt_categorized_practice_questions_endterm.md`, `mlt_endterm_official_keys.json`) are read from `$NERDHUB_BANKS`, default `~/dev/nerdhub-sources/banks` (the same variable as `tools/verify-nerdhub.sh`).

A bank is split over two repositories. `tools/lib/packs.js` finds the private one: `NERDHUB_PACKS_DIR`, or `../nerdhub-packs` when it is there (`NERDHUB_PACKS_DIR=` turns that off). Without it `check` reports each bank as skipped.

| Where | What |
|---|---|
| `tools/banks/<bank>/site.json` (here) | the page's names, order and settings |
| `<packs>/bank-sidecars/<bank>/` | decisions, pins, solutions, lesson topics, `emitted.json` |
| `<route>/js/data/` (here) | `manifest.js` without its pack lists, `toc.js`, lesson topics, cheat sheet, empty `counts.js` and `backtest.js` |
| `<packs>/packs/<route>/` | `pyqs/`, full `counts.js`, `backtest.js`, `manifest-packs.json` |

`emit` writes both halves and refreshes the packs `manifest.json`. The hash in `emitted.json` is of the file a page gets, with the halves joined.

Per bank, the private folder holds these committed files:

| File | What it is | Who edits it |
|---|---|---|
| `bank-manifest.json` | one record per graded question (uid, section, type, marks, option count, `fp`, paper, key) plus counts and a bank-wide `bankFp` | generated (`build --update`) |
| `dropped.json` | everything the build leaves out, each with a reason: zero-mark items, and repeated copies of a parent | by hand; the build refuses a drop that is not listed, and a listing that is not a drop |
| `decisions.json` | choices only a human can make: the shipped papers, which copy of a conflicting parent to keep (pinned by fingerprint), `[DERIVED]`/`[FLAG]` key fallbacks | by hand |

`check` also reads the authored content (`lib/content.js`): TeX in a `trace` or `handTrace` body cell or answer, which the page
prints as source, and a topic whose `predict` and `yourMove` blocks all have the first choice as the answer.
It checks the shape of every lesson section too (`lib/lesson-schema.js`): a field the page reads as a list, `remember` among them, must
be a list, a block needs a known type with what it is drawn from, and a `flow` step may only name blocks and quiz checks that exist.

A full re-parse also fails on: header count differing from parsed blocks, leftover or unplaceable lines, a failed round trip, unbalanced `$`, duplicate ids, missing sidecar keys, `sidecar.options_count` differing from the parsed options, an answer outside the options, a sidecar id of a shipped paper missing from the bank, and fingerprint drift against the committed manifest. Each problem has a code (`OPTIONS_COUNT_MISMATCH`, `DROP_UNLISTED`, ...) that the tests name.

## Packs (`emit`)
The [final exam compiler](../lib/compile-exams.js) applies [ET lesson additions](lib/et-lessons.js) after joining the pinned halves. SC reads [revision data](../../sc/et/revision.json) and [slide comparisons](../../sc/et/contrasts.json) by topic and lesson ID. A lesson without a spare study question can bind `goalCheck` to a graded local quiz in its last step. It earns no past-question coverage. [Structural tests](tests/et-lessons.test.js) check both targets.

`lib/emit.js` writes what the v1 engine loads for a subject page: `manifest.js`, `counts.js`, `toc.js`, one `topic-<id>.js` and one `pyqs/<exam>/<id>.js` per topic. For `mlt-et` that is `mlt/endterm/js/data/`. It refuses to run unless the sources match the committed bank manifest, and it throws if a graded question would not land in exactly one pack. A whole-line `\[Image Description: ...\]` becomes `figureNote` (with `figureAfter` when text follows it); a parent travels with each child as `parent: {id, text, figureNote?}`. A concept is the bank's question pattern.

No picture file reaches a page. A bank may show one as `![words](../papers/<bank>/images/<name>.png)`, a path into the private sources;
`bank-sidecars/<bank>/typed.json` says what it shows, as `{"<name>.png": "..."}`: KaTeX, Markdown or a table, copied exactly, with the paper's own
misprints. `emit` puts that text in its place and stops at a picture that has none. For a drawing the text is one line
`\[Image Description: ...\]`, and the question's `stemFigure` in `solutions.json` redraws it as SVG. The gate's `no picture files` row
(`tools/lib/no-raster.js`) fails on any raster file or `<img` in an exam on this engine.

Two more files per bank:

| File | What it is | Who edits it |
|---|---|---|
| `site.json` | output folder, exam list and date, topic ids and names, each topic's formulas, rounding tolerances (each with its reason) | by hand. Topic ids are saved in students' synced progress: never rename one |
| `topics/<id>.json` (optional) | one topic object each, file named after its `id`. It replaces the inline topic of that id, or is added after the inline ones, in file-name order. Use it so topics can be authored in parallel | by hand. Inline `site.json` topics keep working unchanged; every reader goes through `readSite` in `lib/io.js` |
| `emitted.json` | sha256 of every file the emitter wrote | generated. `check` fails on a hand-edited, missing or extra pack, and on any question whose type, marks, paper or key differs from the bank manifest |

The emitter uses the official dates across the whole exam to set `counts.exams[exam].reservedPaper` when there are at least two sittings. `reservedPaper` in `catalog.json` names another paper to reserve instead. The full packs and `topics` totals serve mocks and progress. Use `studyTopics` and the public concept marks in `toc.js` for recommendations, even after personal reveal.

Each `topic-<id>.js` carries the topic's revision notes, which Panic mode, the Cheat sheet and search read:

- `remember.formulas`: copied from that topic in `site.json`, as `"remember": { "formulas": [{ "tex": "$...$", "means": "...", "breaksWhen": "optional" }] }`. `means` is plain words with no TeX. List the most important first.
- `remember.traps` and `methodCards`: collected from the `trap` and `rule` of each solved question outside the exam’s reserved newest paper (when there are at least two papers). A repeat is listed once; a method card is named after the question's pattern.

The cheat sheet itself (`js/data/cheat-data.js`) is written by hand beside the generated files; the private `cheat.test.js` checks that its cards cover each topic's concepts.

Not here yet: the Quiz 2 `kn01` crosswalk (deferred, Q10).

## Optional course fields

Edit `site.json`. Add shared refreshers at the root as
`"refreshers": [{"id":"r","title":"…","summary":"…"}]`.
The following fields belong on one topic. Omit unused fields. Use existing
section IDs for lessons and existing concept IDs for tags.

```json
{
  "story": {"one":"…","steps":[{"h":"…","t":"…"}]},
  "mindmap": {"center":"…","branches":[{"t":"…","kids":["…"],"sec":"weights"}]},
  "connect": [["from","to","how"]],
  "prereqs": ["r"],
  "videos": [{"lang":"hinglish","videoId":"abcdefghijk","title":"…","lesson":"weights","tags":["concept-id"],"startSec":0,"endSec":90}],
  "teacher": {"opening":"…","board":[{
    "sec":"weights","title":"…","ask":"…","plain":"…","chain":["…"],
    "contrast":{"head":["A","B"],"rows":[["criterion","…","…"]]},
    "rule":"…","cue":["clue","first move"],"trap":"…"
  }]}
}
```

- A story string or an object with just `one` uses lesson summaries as its timeline. Branches may omit `kids` and `sec`. A custom `roadmap` is a list of `[headline, sectionId]` pairs. Remaining lessons follow in section order.
- Topic and section clips require `lang` (`hinglish` or `english`), a verified 11-character YouTube `videoId` and `title`. Times are whole seconds. Optional fields include `channel`, `label`, `about`, `trap` and `misses`. For the non-English ET courses in [et-clips.js](lib/et-clips.js), validate the matched files first, then run `node tools/banks/import-et-clips.js MATCHED_DIR` (append `--check` to compare). The compiler replaces topic videos in both builds from each bank’s `clips.json`. These clips require a channel, lesson, concept tags, a window of at least 90 seconds and a watch-out note.
- Quick slides loads the generated `teacher.js` on demand. Only topics with a board show its chip. Each slide requires `sec`, `title`, `ask`, `plain` and `rule`. The other slide fields and `opening` are optional. Details come from the lesson.
- Marks and roadmap appear automatically for lessons with public PYQs. A question goes to the first matching lesson in roadmap order unless the topic has a `primaryLesson` entry such as `{"6406531862057":"weights"}`. Use the bare public question ID. Its lesson must cover the same concept. The emitter writes `q.sec` and preserves the official record and concept.
- Use fresh examples. Keep the reserved paper and its derivatives out of all fields. Then run `node tools/ship.mjs mlt-et`.

## Available blocks and visuals

Engine v1 already draws these. Check here before writing a new SVG or widget. A lesson's `core` (and `deep`) takes any of them; fields are in `engine/v1/surfaces/_blocks.js`.

| Block `t` | Use it for |
|---|---|
| `p`, `table`, `co`, `code`, `ex`, `order` | prose, tables, callouts, code, a worked example with hidden steps, a learning order |
| `fig` | a still `svg`, a `plane` (vectors, points, curves and ellipses on axes), a flowchart, or an `interactive` slider (`_interactive.js`) |
| `flow` | a flowchart with fixed positions |
| `player` | stepped frames with Next, Play and a timeline. A frame is a plot (`el`: lines, arrows, paths, points, bars, text), a program state, or a canvas. `printAll: true` prints every step |
| `trace` | a table revealed row by row; paper gets every row |
| `handTrace` | a trace with blank cells the student fills and checks |
| `predict`, `yourMove` | a guess before the reveal; choose the next step, with a reason for each choice |
| `tree` | which method does this question ask for: one tap for each clue, ending in the method. `{"title", "root": {"ask", "opts": [{"say", "then": {another question} or {"do", "use", "why"}}]}}`, two to five choices, four answers deep at most. Pairs with a `contrast` of the two methods most often mixed up |
| `whatIf`, `contrast`, `compare` | change one thing at a time; two near cases side by side; a comparison table |

### A lesson in steps

A section with a `flow` is taught one idea to a screen, with Back, Continue, a Read all switch and one More button. Without it the lesson is one long page, as before.

```json
"flow": [
  {"title": "Two groups, two lines", "core": [0, 1]},
  {"title": "The widest street wins", "core": [2], "plain": true},
  {"title": "Your turn: how wide?", "check": "svm-wid-g"},
  {"title": "When the formula lies", "core": [12], "remember": true},
  {"title": "Now a real one", "goal": true}
]
```

- `core` lists blocks by their place in the section's `core`. A step should fit one phone screen: one idea, one picture or one question. Split a long callout before you list it.
- `plain` puts the section's `plain` sentence on that step, so a guess can come before it. No step asks for it: it opens the first one.
- `check` is the id of one of the section's `quiz` questions. `remember` shows the section's `remember` lines, `goal` its past question. Put `goal` last.
- `pyq` is the id of a past question the lesson asks on the way: `{"title": "Past question: Rank", "pyq": "640653000000"}`. **Leave it out as a rule**: `emit` places two or three (the `goal` included; fewer where the papers ask fewer), never the same question twice in a course, never the reserved paper, and leaves the rest unseen for practice. Write one only to insist on a question. Lesson files hold the id alone; the words come from the packs, and a page without the packs leaves the step out.
- Set `"words": true` on one naming step after a teaching step to place the terms table. See [lesson order](../../engine/v1/README.md) for first visits, flat lessons and resume.
- `recall` (`{"ask": ["check id", ...]}`) offers up to three optional checks from the overview of a previously read topic. All right goes to the past question, one miss shows `plain` and `remember` on one screen, two open the lesson. `emit` writes it from the spine (below), and Today offers it again after 1, 2, 4, 8 and 16 days.
- `"steps": "auto"` in `site.json` teaches lessons that have no `flow` in steps, one block to a screen. A lesson with its own `flow` is left as written.
- What no step names (blocks, `diagnostic`, checks, clips, `deep`) waits under More. Nothing is dropped.
- A check there is answered once. After a miss the page shows why, the one step that was missed, and "Try one like it". For that, give it two or more `steps`, a `step` in each `optionNotes` entry or `slips` for a typed answer (below), and `again`: a whole question with the same idea and new numbers, which is never counted.

A solution takes `figure` (beside the method) and `visual` (a `player` with plot frames, or a `trace`, under the method). Both show only after the answer.

## Spines

`tools/spines/<subject>.json` joins the lessons that more than one exam of a course teaches. A course with one page needs no file.

```json
{
  "views": {"q2": {"keys": ["nerdhub:mlf:v1"], "owner": "nerdhub:mlf:sync-uid"}, "et": {}},
  "lessons": [{"id": "projections", "q2": ["proj:line", "proj:plane"], "et": ["et-projections:projection-line"]}]
}
```

- A row names each page's own `topic:section` ids, so nothing is renamed and no saved progress moves. `views` says where an older page keeps its progress; an engine page needs `{}`.
- From it `emit` writes `manifest.spine`, which `engine/v1/core/spine.js` reads when a page opens: a lesson counts as read once every lesson it stands for was read, and a concept starts from what was shown on the other page. Answers stay with their exam, what was learnt here is never overwritten, and another account's progress is never taken.
- A new exam page: add its view and its ids to the rows, then emit every page of the course. The gate's `teaching` row fails on an id that is not there.

## The teaching check

The gate's `teaching` and `archive dates` rows are `tools/lib/teaching.js`. A question asked in two lessons of a course fails. Template lessons, untaught patterns, lessons short of past questions, long steps and checks with no second version are counted against `tools/lib/teaching-debt.json`: a number there may only go down, so write the new one in when a rebuild lowers it.

## Upsolve

`tools/banks/<bank>/upsolve.json` turns on the Upsolve page: original problems, harder than the past papers, open to anyone from the
first day and meant for after them. The file is public, so nothing in it may come from a past paper, the reserved one above all, or copy another course's question. A
problem may grow from another course's exam: it is written afresh, in this course's notation and question types, and says which in `source`.

```json
{"problems": [{
  "id": "up-kernel-rank", "topic": "svm", "twist": "rank", "title": "A Gram matrix that is all one direction",
  "type": "MCQ", "stem": "...", "options": ["...", "...", "...", "..."], "key": "B", "hints": ["..."],
  "shortcut": "The one line that would have cracked it fast.",
  "source": {"exam": "GATE DA", "term": "2025", "q": "Q38", "file": "gate_da_2025.pdf", "page": 19},
  "sol": {"idea": "...", "steps": ["...", "..."], "trap": "...", "optionNotes": {"A": {"why": "...", "step": 1}}}
}]}
```

- `twist` is one of `TWISTS` in `engine/v1/surfaces/upsolve.js`. `topic` is a topic id of the course.
- `MCQ` and `MSQ` explain every wrong choice in `optionNotes`, with the `step` it missed. `NAT` (a typed number, with its rounding stated in the stem) has `key` as numbers in text and the usual wrong numbers in `slips`: `{"answer", "why", "step"}`; a rounded key takes a `tolerance` such as `0.01`. Choices are shuffled, so no text names a letter.
- `emit` checks all of that (`tools/banks/lib/upsolve.js`), writes `js/data/upsolve.js` and `manifest.upsolve`. The page asks for the file only when it is opened. Answers there are not recorded: only solved or missed, on the device.
- `source` is shown over the problem as `UP-07 · Adapted from <exam> · <term> · <q>`; `term` may be empty. `file` and `page` stay in this file. The number is the problem's place in the whole set.
- Never rename an id: a student's marks are kept by it.

## Solutions sidecar

Worked solutions are written by hand in `tools/banks/<bank>/mlt_endterm_solutions.json` (the file name is `files.solutions` in `catalog.json`, `solutions.json` unless it says otherwise) and
joined to their questions by id when the packs are emitted. The file is optional, and so is every question in it: a question with no entry
shows the official key and says that its solution is not written yet.

```json
{
  "schema": 1,
  "bank": "mlt-et",
  "solutions": {
    "6406531045129": {
      "hint": ["first hint", "second hint"],
      "idea": "one or two sentences",
      "steps": ["step 1", { "text": "step 2", "uses": ["learning rate", "\\eta=0.05"] }],
      "whyWrong": { "A": { "why": "why this choice is wrong", "cause": "the slip that leads to it" } },
      "trap": "the usual mistake",
      "rule": "the thing to remember",
      "figure": { "svg": "<svg viewBox=\"0 0 300 200\">...</svg>", "caption": "optional" },
      "checkedBy": "how the answer was verified"
    }
  }
}
```

- `steps` and `checkedBy` are required; `method` and `verify` are also accepted. Text may use `$maths$`, `` `code` `` and Markdown tables.
- A step may be `{ "text": "...", "uses": ["..."] }`: tapping it on the page highlights those parts of the question. Copy each one exactly
  from the question: plain words, a piece of code, or a piece of a formula (the whole formula is then highlighted). The build refuses one that is not there.
- `whyWrong` letters follow the bank's order (A is the first choice listed), not the shuffled order a student sees, and run from A to N. A keyed choice cannot be
  listed. `choiceAnalysis` (`{ "B": "..." }`, the same letters) is a neutral note on any choice, keyed ones too. Only the question's own page prints it; a letter stands in one of the two.
- `slips` is for typed answers: `[{ "answer": "0.143", "why": "where that number comes from", "step": 1 }]`. `step` counts from 1 and is optional, there and in a `whyWrong` note.
  A lesson in steps uses both to say which step was missed. List a wrong number only when one clear mistake leads to it, and recompute it in a test. The questions added in January 2027 keep their workings in `private-tests/tools/banks/tests/et-depth-recompute/<bank>.json`, one Python expression for each question, and `et-depth.test.js` compares every result with the key. An answer that is not listed gets the `trap` and the `idea`, and the page does not guess.
- `figure.svg` may only draw (no script, links or event handlers). Colour it with the theme tokens, such as `var(--nh-accent)`.
- `figure.interactive` (instead of `svg`) is a picture the student can move. It is numbers and labels only; the three kinds and their
  fields are listed at the top of `engine/v1/surfaces/_interactive.js`, which the build uses to check them. For example:
  `{ "type": "proj-ortho", "alt": "the picture in words", "column": [3, 1], "target": [2, 3], "w": { "symbol": "w", "min": -0.2, "max": 1.6, "step": 0.01, "value": 0.3 } }`
- `visual` is a stepped picture under the worked method: `{"t": "player", "title", "ax": {"x", "y"}, "frames": [{"el": [...], "say": "the picture in words"}]}` or `{"t": "trace", "cols", "rows", "notes"}`. The build checks its shape; recompute its numbers in a test.
- `viz` plays the question's own numbers in step with the working: `{"kind": "probing", "input": {"hash": "k mod 5", "keys": [9, 14, 3]}, "ask": "slot of 14", "at": [1, 3, 4]}`. `at` is the state each step ends on; results and captions are never written. `emit` and `check` refuse it unless four checks pass (`lib/viz.js`): **source**, every input stands in the question, in order and complete; **key**, the simulator's answer, marked by the engine's grader, is exactly the official key; **steps**, every number and element a step states holds in the states it covers and not one state sooner (the last step plays the run out, and has to hold where it ends), and a value nothing can read is refused; **fingerprint**, one hash of question, key, steps, inputs and states, so any change asks for a new `emit`. A disputed key, the paper kept unseen or a solution with a picture of its own takes none. A family is a simulator (`engine/v1/viz/kernels/<kind>.js`) and a reader (`tools/banks/viz/<kind>.js`: `source`, `claims`, perhaps `judge`; `lib/lines.js` reads steps by whole sentences). `suggestAt` proposes `at`.
- `stemFigure` (`{"svg": ...}`) is a picture the question needs before it is answered. `optionFigures` is for choices that are pictures:
  one `{"label", "svg"}` per choice in the bank's order. The label replaces the bank's description of the picture, and is what print shows.
- No text may name a choice by its letter ("option C"): the page shuffles the choices, so the check refuses it. Say what the choice states.
- `trap` and `rule` are also printed in the topic's public revision notes, without their question. Name the mistake itself ("Reporting the sample mean. The rate is one over it."), never the question's own numbers: the check refuses a trap with a decimal, a number of two digits or a point like (2, 1).
- `keyNote` is for an official key that disagrees with the maths: `{ "official": "what the key says", "verified": "what the maths gives",
  "why": "optional" }`. The page shows both as a **Verified Math Note** after an answer and still marks by the official key.
  Add `"answer"` only when the key itself is wrong or leaves out a right answer: a list of letters in the bank's order (`["B"]`, every right choice; `[]` when no
  choice listed is right), or typed answers (`["0.5"]`, `["6.9 to 7"]`). The question is then shown with both answers and never counted, and left out of timed papers and scores. A misprint
  or loose wording under a key that still holds has no `answer`.
  Add `"hold": true` instead of `answer` when the question as set has no one answer to mark against: it is shown as **Under review** and never counted.
- After any change: `node tools/banks/cli.js emit mlt-et` (add `--from-packs` where the sources are not to hand), then `node --test tools/banks/tests/*.test.js`. `check` fails if the sidecar and the packs are out of step.
- Recompute every number in the private `solutions.test.js` or a script of its own before adding it.

## Week map
[syllabus-week-map.json](syllabus-week-map.json) holds one cumulative window per exam and the weeks of every topic. Every topic needs sorted weeks in 1–12. A mixed topic is both new and available for review. Quiz cutoffs are study defaults pending grading documents. Weeks were checked on 31 December 2026 against each course's public page, its week-by-week slides and transcripts, and for TDS [this term's course site](https://tds.s-anand.net/). A week stands when both name the topic's subject, or one does and the other is silent. Where they disagree, past quiz papers decide: CT and Java follow the slides' order (graphs W9–W10; Streams W8, Swing W12), System Commands follows the eight-week page. MLT neural networks follows the W12 course page. A topic that no source settles goes under its course's `unconfirmed` with the reason. Its `topicWeeks` stay, provisionally, so that it remains in its exam; the site shows "Week unconfirmed", leaves it out of week search and counts its marks apart. It is never labelled new or earlier. English II (page and slides disagree) is wholly unconfirmed, as are the TDS topics outside this term's weeks. Move a topic out of the list only with a source that names its week.

## Canonical lesson
Run `node tools/lib/compile-exams.js` for the nine in-memory views. Shared sections come from one course, with paper links removed before projection. Only ready v1 banks reach production. The final build adds weeks and Recap after joining the pinned halves, preserving the original lesson, check and paper IDs.
Private `courses/<subject>/lessons/<id>.json` uses schema 1, reviewed provenance, exam concepts, plain, terms, stages (intuition, visual, name, worked), check with twin, and remember. Bind through a unique one-to-one spine row. Unreviewed files leave existing sections alone.

## Exam delta
Private `courses/<subject>/deltas/<exam>/<id>.json` supplies schema, lesson, exam, kind (edge or depth), why and optional add, deep, checks or remember. At most two screens may follow name, worked or check. See [compiler tests](tests/exam-compiler.test.js).

## Past questions
Partition by exam before placement. The build and gate reject foreign registrations, record IDs, folders, lesson references and reserved-paper joins. A dry run may lack questions. Production requires a complete bank. A question printed under the wrong quiz is taken out of that quiz everywhere: packs, counts, patterns, PYQ Proof and videos. Its topic may then have no past question at all, and still reaches 100% from its lessons and practice. The home page's totals are always the ones in `catalog.json`. A question whose picture is not typed yet stays out of the bank, so a count is what the page shows today and grows when the rest is added. A tier A exam may open with past questions and no lesson at all; once one topic has lessons, every topic needs them.

## Recap
The topic file holds idea (40 words), fig, moves (up to five), work, traps (up to four) and up to three local check IDs. The compiler uses existing lesson material when no explicit recap is supplied. Keep prose within 350 words and SVG within 4 KiB.
