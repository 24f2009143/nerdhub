# Engine v1

The study engine behind every exam page made by the bank pipeline. The older Quiz 2 sites (`legacy` in `catalog.json`) have engines of their own and share
the look, the topic map and `shared/`.

This page is the contract as it is now. History is in `git log`; how things look is in `DESIGN.md`; the format of lessons and solutions is in
`tools/banks/README.md`; how to test is in `tests/README.md`. `VERSION` in `boot.js` is raised on every engine change. A release that changes only written pages, such as the `/iitm-bs/` guides, raises the last number too, so a visit or an error report names the site the student had open. `boot.js`, the feature manifest and its receipt always carry the same version.

## Local study receipts and First Run

After a practice card, sprint or mock, the surface supplies only its session kind, answered count, right count and second-attempt recoveries to the optional receipt view in `shared/studio.js`. Returning to a practice card cannot increase the count. The shared version omits the counts, and the stamp, verdict and witness line that `shared/life.js` derives from them. On 10 January 2027 (IST) a receipt carries no joke and no follow invitation. Neither version reads the question bank, account or saved answers. Zero answers produce no receipt. A voluntary follow invitation appears only inside a receipt. A local dismissal and studio seals stay outside study progress. No progress version or sync change.

## Theme handoff, presence and living copy

`shared/theme-boot.js` runs before any page script. Day mode is the default whatever the device prefers. A saved theme locks Dark Reader out. With none saved, Dark Reader arriving switches the page to native night mode without saving a choice; the engine reads that from `window.nhTheme` and repaints on `nh:theme`. `shared/life.js` holds the presence socket only while the page is visible, keeps margin notes off busy study routes and goes quiet on exam day. `tests/life_browser_test.js` owns these behaviours.

## Starting a page

`tools/lib/exam-pages.js` writes these pages; an exam marked `ownPage` in `catalog.json` has one written by hand.

```html
<div id="nh-root"></div>
<script src="engine/v1/core/data.js"></script>
<script>window.APP = NHEngine.data.shared</script>   <!-- plain data files register into this -->
<script src="js/data/manifest.js"></script>          <!-- then counts, toc -->
<script src="engine/v1/boot.js"></script>
<script>NHEngine.start({manifest: APP.manifest})</script>
```

Light is the first paint. Only a saved dark or system preference opts into a night palette. Both builds set the same fallback in the standalone Quiz 2 copies during assembly.

The options of `start` are listed at the top of `boot.js`. It builds the store, the bank, the router and the plug-ins, draws the shell and opens the
page for the hash. A surface's files load when its route opens; a data file is tried three more times, a failure is never cached, and the page then
offers "Try again". Nothing in here may throw at a student.

A data file calls `APP.registerTopic(id, topic)`, `patchTopic`, `registerPack(exam, topicId, pack)`, `registerGlossary` or `registerRefreshers`, or sets
`APP.manifest`, `APP.counts`, `APP.backtest`, `APP.cheat`, `APP.upsolve`.

## Rules that hold everywhere

1. **No subject names** under `engine/v1` outside `engine/v1/tests/subjects` (a test looks). What differs between subjects comes from the manifest and the data.
2. **Every string is untrusted.** It reaches the page through `core/render.js` and nothing else. Surfaces return HTML strings.
3. **No colour and no shadow here.** `theme/surfaces.css` reads `--nh-*` tokens from `assets/css/tokens.css`; `core/theme.js` lists the ones it needs and measures contrast.
4. **A verdict is never only a colour:** it has a mark and words.
5. **The core is pure.** No DOM, clock, network or random numbers inside the logic: they are passed in.
6. **What is synced (ADR 0002).** Only answers (`topics[t].q["<exam>:<id>"]`) and the other fields `core/merge.js` knows. Mistakes, readiness and momentum are worked out from answers and never stored; `mistakes[]` and `events[]` are never written. Everything in `prefs` stays on the device.
7. **Ids are for ever.** Topic, section and question ids are in students' saved progress.
8. **Offline and private.** No request leaves the site until a student asks for one (Play on a clip, Sign in, the AI drawer).

## Pages

| Route | File | What it is |
|---|---|---|
| `#home`, `#exam/<exam>`, `#today` | `home.js`, `today.js` | cover, one next step, topic map and cards; the day's plan from the exam date |
| `#topic/<id>` and `/lesson/<section>`, `/teacher`, `/pyqs`, `/test`, `/revise` | `topic.js` | Three tabs: Lessons, PYQs (with `Quick 5-Q check` keeping `/test`), and Cheat sheet (both `/teacher` and `/revise/flashcards` redirect to `/revise`). `/sub/<sub>`, `#pyq/<id>` and `#class/<token>` are answered here too |
| `#upsolve`, `#upsolve/<topic>` | `upsolve.js` | original harder problems, when `manifest.upsolve` is set |
| `#practice`, `#mock`, `#mistakes`, `#sprint`, `#tonight`, `#paper/<paper>`, `#paper/<paper>/all` | `practice.js`, `mock.js`, `mistakes.js`, `run.js` | past questions chosen, timed, repeated |
| `#panic`, `#analysis`, `#cheat`, `#proof`, `#pinned`, `#glossary` | same names | last days and exam intelligence: 24h Panic, PYQ Analysis, cheat sheet, PYQ Proof, pins, terms |
| `#search`, `#settings`, `#share/<token>`, `#pack` | same names | search (`/` or ⌘K opens it over any page), settings and backup, shared lists, a question pack kept as a file |
| `#plan`, `#things`, `#traps`, `#coverage`, `#examday` | `MOVED` in `boot.js` | redirected cleanly to `#today`, `#cheat`, `#panic`, and `#analysis`; unknown hashes render `stub.js` |

Files that start with `_` are parts: `_qcard` the question card, `_lesson` and `_blocks` lessons, `_teacher` the board, `_interactive` figures that move,
`_motion` the glide between two frames, `_videos` clips (a chunk of its own), `_recall` quick recall, `_overview`, `_charts`, `_weeks`, `_nudge`, `_palette`, `_classroom`, `_ui`.
A surface is `{routes, need(ctx), render(ctx) -> {title, html, mount(root)}}`.

Without packs (`npm run build:oss`) the routes that need past questions are not offered.

## What to know before changing something

- **Question card.** Options are shuffled with a seed and lettered by position. After an answer each option has its status and its reason, then come the worked steps, the trap and the rule. The question id is behind **Report**, which opens the form (the older sites print it on the card). `drawButton()` puts the pencil at the end of the action row.
- **Keys.** Marking follows the official key. `sol.keyNote = {official, verified, why?}` shows a **Verified Math Note** above the method. With `answer` (choices by their place in the bank, or typed keys; `[]` when no choice listed is right) the key itself is wrong or incomplete: the card marks the choices by the maths, names the official ones, and the question counts for nobody (`NHQuiz.isDisputed`), also for answers given before the note was written. With `hold: true` instead of `answer` the question is under review: shown with our working, never counted (`NHQuiz.isHeld`), and on no ledger. A question with no official answer is shown and not marked. The AI drawer is told both answers.
- **Stepped lessons.** `section.flow` shows one idea at a time, everything else waits under More, and **Read all** shows the whole page. The check in it is answered once; a miss names the step that went wrong and offers `again`, which is not counted. From 1001 px up its type is a fifth larger, and the page is as wide as the lesson and its list, in the middle. Until a lesson is read it is shown for a first visit (`_lesson.js` `firstSteps`): its plain sentence first, no cold check, past questions after the teaching. On every visit the word list follows the intuition, on the authored name step or after the first teaching block for older flows. Flat lessons teach the core before the word list and the ungraded question preview. An interrupted first visit keeps its order until the saved lesson changes.
- **Teacher board.** Everything on a slide is in sight at once: question, chain, contrast, rule, cue, trap. Holding the answer back is a switch the student may turn on.
- **Timed paper.** The running mock is data (`core/session.js`) in `prefs.mockRun`, so a closed tab can go on. Times go to `core/pacing.js`. The menus step aside; the pencil is in its top bar.
- **Drawing on the page.** `shared/writing.js` is a lightweight synchronous stub (Focus mode, `D`/`F` precedence, `NHWriting.pencil()`). On first activation it lazily loads `shared/writing-studio.js`, a document-space vector annotation studio (pass-through cursor, pen, highlighter, arrow, box, inline text, object eraser, 5 semantic token swatches, undo/redo, clear, drag/collapse, mobile bottom dock).
- **The studio cat.** `shared/theme-boot.js` fetches `shared/nudge.js` once, a moment after the page's own load. No first load may include it. `pwa.js` fetches `shared/studio.js` for a receipt or the Backer Club, after `shared/support.js`, which holds every support address. The cat reads `lesson_completed`, `pyq_answered` and the `mock_*` events from `nhTrack`, so a surface that starts a timed paper must report it.
- **Saving for offline.** `app.saveOffline` keeps the pages and questions. After an update of the site a saved exam is topped up on its own.
- **Two tabs.** The store compares before each save and merges what another tab wrote; `store.watch(window)` redraws where nothing is half done.
- **The exam date** is `manifest.exams[x].examDate`, or the one a student types (`prefs.examDates`). Days are counted in the device's time zone. Inside two weeks, Home, the topic map and the top bar's first step start with the topic that carried the most past marks (`startOrder` in `core/select.js`). Inside 48 hours Panic comes first.
- **Past papers.** The course home lists every paper newest first, from the counts alone; each opens whole, in question order (`#paper/<paper>/all`). A reserved paper is labelled as the student's mock and opens behind the same keep-it-unseen question as its paper page.
- **24h Panic** opens with the top topics, the formulas and the traps, with a button to each part; the exam-day checklist waits at the end until the last day.
- **Send this question.** An answered or revealed past question offers it, with the label the card prints and the question's own link, through the site's Share where the page has it. A reserved question never offers it.
- **The newest paper** stays unseen until a mock or the student opens it (`prefs.latestOpen`).
- **Plug-ins** (`core/plugins.js`) add block types, player canvases, badges and data checks, and nothing else.
- **Deep links** are part of the contract: study pages, search and shared links use the routes above. `core/router.js` takes a subject's old hashes as aliases.

## Core

| File | Does |
|---|---|
| `bank.js`, `data.js` | load packs and topics once, on demand; the registry data files write to |
| `store.js`, `merge.js` | progress under `nerdhub:<slug>:v<dataVersion>`, migrations, export; joining two copies without losing any |
| `quiz.js` | show and mark a question: ranges, tolerance, lists, partial marks, the second try |
| `select.js`, `adapt.js`, `momentum.js`, `exam.js`, `pacing.js` | everything worked out from answers: what to do next, readiness, plans, time |
| `session.js`, `share.js`, `report.js`, `reading.js` | a running mock, share tokens and packs (read as untrusted), reports waiting to be sent, reading options |
| `render.js`, `theme.js`, `topicmap.js`, `router.js`, `plugins.js` | text to safe HTML, tokens and contrast, the map and cards every subject shares, routes, plug-ins |

Each file works as a Node module and as a plain script, and `boot.js` loads what a page left out. When a file is added, add it to `CORE` or `FILES`
there: `tools/bundle.mjs` packs from those lists.

## Progress

The hub uses the catalog directory for visits and the subject-exam ID for ordinary v1 stores. The original own-page pilot keeps its subject store. Each ready exam gets one meter. Only past-question attempts count and an unscored answer never increases solved. Format links using the most specific route that accepts the supplied parameters.

## Revision

The topic Cheat sheet matches `cheat-data.js` cards to `teacher.js` board entries by concept and lesson or title. Worked answers stay with their own prompts. Hide answers works within the page, with individual reveals and no saved changes. Drills load only the card’s own study questions and exclude reserved papers even after reveal. The top-nav Cheat sheet (`#cheat`) also loads `teacher.js` softly and renders unmatched board slides alongside authored cards; display formulas wrap on narrow screens, and paired lowercase `<u>…</u>` renders as underlined text in `core/render.js` (outside code and math spans).

The lesson bundle registers `cheat` after `_blocks`. The loader checks `NHEngine.surfaces` for surface dependencies, including when another surface requests them. A hashed bundle must never be overwritten by a redundant loose file. The worker revalidates loose engine scripts before use and keeps its offline fallback. The [browser checks](../../tests/README.md) cover cold revision loads and refreshes.

## Prerequisite maps

End Term maps use prerequisite order from the manifest or `shared/topic-graphs.js`. Their places come from `shared/topic-grids.js`: rows of topic ids, at most three rows of five, drawn with straight arrows by `gridLayout` in `core/topicmap.js` and turned on its side for a phone. A shared grid that holds every topic of the exam replaces a manifest's own drawing; maps with no shared grid keep their own coordinates. `engine/v1/tests/subjects/topicmap_layouts.test.js` checks fit, direction and clear arrows. Point, focus or tap to trace predecessors and successors. A tap opens the study path.

## First visit

The lesson order above applies to Continue and Read all. A saved first visit belongs to one lesson key. Direct lesson links teach first even after a shared read. Only the dismissible overview offer and Today link to the optional `/lesson/:section/recall` check. Skip to lesson jumps to the teaching step. See [lesson tests](tests/lesson_steps.test.js).

## Recap

`#topic/:id/recap` opens the topic summary under Lessons. Without data a bookmark links back to lessons. On a mapped course, Home links earlier weeks directly and marks topics that intersect the new weeks. Each exam serves only its own questions.

## Course weeks

A topic with mapped weeks shows them (`W1–W2`) in the topic list, on its card, above its title and on its lessons. `weeksUnconfirmed: true` shows "Week unconfirmed" and no number. Search, here and on the front page, reads `w9`, `week 9` and `w1-w4` and lists the topics taught in those weeks, alone or with other words. PYQ Analysis and PYQ Proof break past marks down by week: no question carries a week, so a topic over several weeks is shared equally between them, and unconfirmed topics are counted apart. Reading and search rules are in [core/select.js](core/select.js), the breakdown in [surfaces/_weeks.js](surfaces/_weeks.js); see [week tests](tests/weeks.test.js).

At 30 days since the newest dated read or answer for that topic, the overview leads with Recap. A read imported by the spine retains its timestamp. Opening the summary records no progress. Optional checks use the existing lesson recall box, with a link to the lesson after a miss. See [consumer tests](tests/recap.test.js).

## End Term topic tests

The final [emitter](../../tools/banks/lib/emit.js) groups eligible study questions by concept and takes up to five in rounds, newest first within each concept. It excludes every sitting on the reserved day, reprints across topics, disputed keys and unaskable items. Only the hybrid build writes exam-qualified references and a test count in the topic index. The [Test tab](surfaces/topic.js) resolves the whole list against the same topic and exam even after a mock reveal. Attempts keep the existing paper UID and the best completed score uses the existing topic test key. See [consumer checks](tests/topic-test.test.js).

## Solution diagrams

The solution slot belongs to the question card. Authored `sol.visual` and `sol.figure` take priority, then the question's own picture (below). Once the solution opens, an End Term card with none of them can compute a player from its own inputs. The card skips reserved papers even after personal reveal, flagged questions and solutions with key notes. If no reader recognises the inputs, the fallback below remains. Choices can be shuffled, so diagrams name values and patterns, never option letters. A question may have up to fourteen choices, A to N; each letter key picks its own choice.

To extend coverage across courses, add a concept reader in [the recipe registry](surfaces/_recipes.js). Extract bounded inputs from the stem, shared passage, original options, or structured question-figure `aria-label` descriptions (never `sol.figure`). Return nothing on incomplete or ambiguous data. Leave the question, key, storage and packs alone. Add a drawing function in a module loaded by `FILES.diagrams` (`_matching`, `_geometry`, `_systems`, `_arrays`, `_graphs`, `_ml`) or one of the optional on-demand chunks (`FILES.diagramsMath`: `_linalg`, `_stats`; `FILES.diagramsData`: `_relational`, `_business`; `FILES.diagramsCode`: `_traces`) and map its `kind` in `PACKS`. [The pen](surfaces/_ink.js) escapes labels, materialises SVG on demand and gives stable identities to moving objects. Give every frame a description and keep calculation precision until display. [The player](surfaces/_blocks.js) owns the timeline, drag, keys, prediction, motion preference and redraw position. The matching diagram chunk loads on the first reveal.

### A picture in step with the working

A question whose record has `viz` plays its own numbers beside its worked steps, and one position moves both: *Next step*, a tap on a step, the slider and *Play* all lead to the same place. The bank gives inputs only, `{kind, input, ask, at}`. [The simulator](viz/kernels) of that `kind` computes every state in the browser and in the build, and `at` says which state each step ends on. [viz.js](viz/viz.js) holds the registry and the link between the player and the steps; it knows no subject. The inputs are in `pyqs/<exam>/viz/<topic>.js`, fetched with the `viz` chunk when the first such solution opens. A picture whose fingerprint, simulator version or step count does not match the question is not drawn: the card goes on as if there were none, offline too.

To add a family for any subject, write two files and change nothing else:

1. `viz/kernels/<kind>.js` registers `{version, run(input, ask)}`. `run` returns `{title, height, states, draw(state, pen), answer}`, and each state has `say` (the state in words) and `tel` (the values read under it). Compute from the inputs, throw on anything it cannot read, and raise `version` when a state changes. The bundle finds the file by itself. Cut a long label to its own box: a character is 0.6 of the font size wide, and [fits.js](tests/fits.js) measures every state.
2. `tools/banks/viz/<kind>.js` reads the question and the worked steps for the build's [four checks](../../tools/banks/README.md#solutions-sidecar).

A reader with `lines(run)` lists the sentences each state makes true, and `claimLines` (`tools/banks/lib/lines.js`) ties a step to its states by them: write the steps in those words. The families so far: `sequence` (stacks and queues), `probing` (hash tables), `code-run` (a short Python program), `scan` (pairs, pivots and binary search in a list), `merging` (sorted lists and Huffman codes), `heap`, `graph-walk` (searches, topological orders, spanning trees, shortest paths and a test inside loops over an adjacency matrix) and `highlighted-table` (confusion matrices, chi-square, regression output, part-worths, data envelopment analysis and chances in a table).

A graph is drawn where the question's own picture has its vertices: the entry gives the places, and the reader compares them with that picture. A reader names such fields in `drawn`, because they are not in the text.

### The question beside its working

A solution with no picture of its own shows the question again beside the steps, with the words of the step in hand lit (`stepUses`), and the lesson's example behind *See a smaller example*, named as another example. On a phone the lit words sit under the step instead. With no words to light the steps take the full width. Words in code are lit too, in backticks and in a fenced block: `markedCode` in [render.js](core/render.js) splits the coloured tokens at the edges of the words, so colours, line numbers and the copied text stay as they were. `rollout.beside` in [_qcard.js](surfaces/_qcard.js) is the one switch: `true` for every subject, as it ships, or a list of topics. With it off the lesson's example stands beside the steps. A formula inside a sentence wraps between its parts when it is wider than the line, so a long list of numbers never widens the page.

`node tests/solution_picture_browser_test.js` checks both on a hybrid build, and sweeps every subject.

The feature probe counts routes with their own pictures. The tier report counts individual study questions and excludes reserved sittings. Test a reader with [invented inputs](tests/diagrams.test.js), then check real bindings in [the hybrid suite](tests/subjects/diagrams.test.js) and run `node engine/v1/tests/subjects/exact_browser_test.js` on the hybrid build.
