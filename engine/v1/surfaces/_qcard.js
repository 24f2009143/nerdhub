/* One question as a card, shared by Practice, past questions, Mistakes, topic tests and the mock (M-2.5). The page text is built by html()
 * (pure: a string from a question and a small state, so Node can test it); mount() adds the events.
 *
 * The rules this card holds:
 *  - the options are shown in core/quiz.js present() order, labelled A, B, C by position on screen; explanations never name a letter
 *  - the key stays hidden until Submit or a deliberate "Show solution"; the solution button waits until a hint has been offered
 *  - second try (opts.secondTry: practice, checks, transfer cards): a first wrong answer logs one miss and says why the choice is wrong,
 *    without the key; a right second answer is green and the question stays a mistake until it is answered right once more
 *  - past questions, topic tests and the mock take one attempt and reveal at once
 *  - the concept tag is hidden until the question has been attempted
 *  - a flagged question with no key is shown and never scored
 *  - after an answer each option carries a status (a mark and words, never colour alone); when the data has per-option notes the card also
 *    says what the option does (its outcome), why it is right or wrong, and "Why did I fall for this?"; without notes it shows the
 *    official key and the student's pick only, and says that a worked solution is not written yet
 *  - after a wrong answer the slip behind the student's own pick comes first, right under the verdict, before the worked method
 *  - a solution that carries a figure shows it beside the steps where the card is wide enough, under them where it is not
 *  - a solution with a keyNote says, above the method, what the official key says and what the maths gives; a note with an `answer` is a wrong key, and the question is shown but never counted
 *  - opts.calm (a lesson in steps): after a miss only three things show: why this answer is wrong, the one step that was missed, and "Try one
 *    like it"; the whole working, the notes on the other choices and the rest wait in one fold
 *  - a question with inputs of its own to run (q.viz) plays them in step with the working: one position moves both (viz/viz.js)
 *  - with no picture at all the question itself can stand beside the working, the words of the step in hand lit, and the lesson's example one tap away (rollout.beside)
 *  - without a figure, the trap and the rule are margin notes beside the steps on a wide card; the verdict and the slip sit beside the choices
 *  - a step that says which words of the question it uses (sol.stepUses) can show them: highlighted in the question and repeated under the step
 *  - once a past question is done the card offers a similar one, opened right there (opts.similar)
 *  - an answer choice or a solution step may hold a program or a table: those are drawn as blocks, never squeezed into one line
 *  - a multiple-select question answered with a single option asks for a second Submit before it counts
 *  - "Cover the options" (opts.cover, remembered on this device): an unanswered choice question hides its options until the student asks
 *    for them, so the answer is worked out and not recognised. Never in a mock or a test, and the letter keys do nothing while covered
 *  - the worked method opens one step at a time; the question id lives behind "Report", never on the card face
 *  - an unanswered past question can be parked for the morning (opts.park); after a wrong answer one optional tap says why (opts.tags)
 *  - a mock asks "How sure are you?" only when it wants to sort the lost marks afterwards (opts.confidence), and it is never required
 *  - once the answer is out, a quiet button under it offers a follow-up question to AI (opts.doubt); nothing opens by itself
 *  - a question with a page of its own offers "Copy link" (opts.link); if the browser will not copy, the address is shown to copy by hand
 *  - "Report" is a real form when the page offers it (opts.report): a reason, an optional note and one button. It is sent while the student is
 *    signed in and otherwise kept on this device, and the card says which happened and offers the text to copy; without opts.report it
 *    only shows the question id to copy
 * The card never writes the store itself: it calls opts.record(result) and the surface decides (so Node can run it with a recorder). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.qcard = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const R = dep("render"), Q = dep("quiz");
  const { esc, inline, rich, flow } = R;
  /** the pencil that opens the drawing layer, for a bar of buttons; shared/writing.js listens for it and styles it. "" where that file is not loaded */
  const drawButton = () => (typeof window !== "undefined" && window.NHWriting ? '<button type="button" class="nh-drawb nh-no-print" aria-label="Draw on the page" title="Draw on the page (D)">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg></button>' : "");
  const CONF = ["Sure", "Unsure", "Guess"];
  const TYPE_NAME = { MCQ: "Choose one", MSQ: "Choose all that apply", NUM: "Number", SA: "Short answer", TF: "True or false", COMP: "Comprehension" };
  let serial = 0;

  const FOLD = ["Fold the passage", "Show the whole passage"];
  const isLong = parent => parent.text.length > 160 || String(parent.text).trim().split("\n").length > 2 || !!parent.figureNote;

  /** the hint ladder: the question's own hints, else the solution's clues, then its idea (M-2.3) */
  function hintsOf(q) {
    if (Array.isArray(q.hints) && q.hints.length) return q.hints.slice();
    const s = q.sol || {}, out = [];
    if (Array.isArray(s.clues) && s.clues.length) out.push("Look at: " + s.clues.join("; "));
    if (s.idea) out.push(s.idea);
    return out;
  }
  const noteOf = (q, orig) => { const n = (q.sol && q.sol.optionNotes) || q.optionNotes || {}; const v = n[Q.LETTERS[orig]]; return typeof v === "string" ? { why: v } : v || null; };
  /** the words of the question each worked step uses (sol.stepUses: one list a step), as render's ctx.uses */
  function usesOf(q) {
    const by = new Map();
    [].concat((q.sol && q.sol.stepUses) || []).forEach((words, i) => (Array.isArray(words) ? words : []).forEach(w => {
      if (typeof w !== "string" || !w) return;
      if (!by.has(w)) by.set(w, []);
      by.get(w).push(i);
    }));
    return Array.from(by, ([text, steps]) => ({ text, steps }));
  }
  /* what running an option does, as the data names it; an unknown name is shown in plain lower case */
  const OUTCOMES = { COMPILE_ERROR: "does not compile", RUN_OK: "runs", RUN_THROWS: "throws", NO_END: "never ends" };
  const outcomeText = o => (o == null || o === "" ? "" : OUTCOMES[o] || String(o).toLowerCase().replace(/_/g, " "));
  /* every verdict has a mark of its own shape, so none is told apart by colour alone */
  const MARK = { ok: "\u2713", no: "\u2717", part: "\u25d0", again: "\u21bb", none: "\u2013" };
  const mark = k => '<span class="nh-mark" aria-hidden="true">' + MARK[k] + "</span>";
  const NUDGE_ONE = "You picked only 1 option \u2014 press Submit again to confirm";
  /** why the options a student picked tempted them, from the data's per-option notes: [] when the data has none or the answer was typed */
  /** a text whose picture is given in words: the description sits where the picture was (`after` lines in), else after the text */
  function withFigure(text, note, after, ctx) {
    const fig = note ? '<p class="nh-figtext"><b>Figure:</b> ' + inline(note) + "</p>" : "";
    const lines = String(text == null ? "" : text).split("\n");
    if (fig && after > 0 && after < lines.length) return rich(lines.slice(0, after).join("\n"), ctx) + fig + rich(lines.slice(after).join("\n"), ctx);
    return rich(text, ctx) + fig;
  }
  function causesOf(q, resp) {
    return (Array.isArray(resp) ? resp : []).map(i => noteOf(q, +i)).filter(n => n && n.cause).map(n => String(n.cause));
  }
  const keyText = q => [].concat(q.key == null ? [] : q.key).concat(q.accept || []).map(String).join("  or  ");
  /* a picture the data carries: an <svg> string, a lesson block ({t: ...}), or a figure ({svg}, {interactive} or a flowchart) */
  const asBlock = v => (!v ? null : typeof v === "string" ? (/^\s*<svg[\s>]/i.test(v) ? { t: "fig", svg: v } : null) : v.t ? v : v.svg || v.interactive || v.nodes || v.flow ? Object.assign({ t: "fig" }, v) : null);
  /** the pictures of the question ("stem"), beside its solution ("sol") or under the worked method ("steps"), as lesson blocks */
  function visualsOf(q, where) {
    const s = q.sol || {};
    const from = where === "sol" ? [].concat(s.figure || []) : where === "steps" ? [].concat(s.visual || []) : [].concat(q.figure || [], q.fig || []);
    return from.map(asBlock).filter(Boolean);
  }
  const missed = st => st.phase === "done" && !!st.res && (st.res.verdict === "incorrect" || st.res.verdict === "partial");
  /** the wrong options the student picked that the data explains, as positions on screen: what the slip box is about */
  function slips(q, p, st) {
    if (!missed(st) || p.isText) return [];
    const keys = p.keyLetters();
    return st.picked.filter(pos => { const opt = p.options[pos], n = opt && noteOf(q, opt.index); return !!n && keys.indexOf(opt.letter) < 0 && !!(n.cause || n.why); });
  }

  /** what the data knows about a typed answer that was wrong: the slip that leads to that number. Close is enough (0.14 for 0.143), the sign counts */
  function typedSlip(q, st) {
    const list = (q.sol && q.sol.slips) || [], got = missed(st) ? Q.toNumber(st.text) : null;
    if (got == null || !isFinite(got)) return null;
    return list.find(x => { const at = Q.toNumber(x.answer); return at != null && isFinite(at) && Math.abs(got - at) <= Math.max(.0051, Math.abs(at) * .011) * (Math.abs(at) < .1 ? .1 : 1); }) || null;
  }

  /** the answer that was actually given, for the follow-up helper: nothing for a choice that was ticked but never submitted */
  function answered(st) {
    if (!st.tried) return { picked: [], text: "" };
    if (st.shown && st.attempt > 1) return { picked: (st.lastPick || []).slice(), text: st.lastText || "" };   /* the solution was opened instead of a second try */
    return { picked: st.picked.slice(), text: st.text };
  }

  /** @returns {object} a fresh card state */
  function newState() { return { tried: false, attempt: 1, picked: [], text: "", conf: "none", hints: 0, res: null, phase: "answering", shown: false, nudge: "", steps: 0, label: "", next: null }; }

  /* whether this card offers the cover at all, and whether the options are hidden right now */
  const timed = mode => mode === "mock" || mode === "test" || mode === "test-open";
  const canCover = (q, st, o) => !!o.cover && !timed(o.mode) && !o.readonly && !o.bare && st.phase === "answering" && st.attempt === 1 && !st.shown && !["NUM", "SA"].includes(Q.qType(q));
  const confHtml = (st, id, legend) => '<fieldset class="nh-conf" role="radiogroup" aria-label="How sure are you?"><legend>' + legend + "</legend>" + CONF.map(c => '<label><input type="radio" name="' + id + '-c" value="' + c + '"' + (st.conf === c ? " checked" : "") + "><span>" + c + "</span></label>").join("") + "</fieldset>";
  function tagsHtml(tags) {
    const cur = tags.get();
    return '<div class="nh-why" role="group" aria-label="What happened? Optional"><span class="nh-small nh-muted">What happened? Optional.</span>'
      + tags.list.map(t => '<button type="button" class="nh-chip nh-chip-sm" data-act="tag" data-tag="' + esc(t[0]) + '" aria-pressed="' + (cur === t[0]) + '">' + esc(t[1]) + "</button>").join("") + "</div>";
  }
  const isCovered = (q, st, o) => canCover(q, st, o) && !!o.cover.get() && !st.uncovered;

  /* ---------- html ---------- */
  /* a choice that is a picture: the bank's own svg, filed by the choice's place in the bank. An imported exam pack never carries one */
  const pictureOf = (q, i) => { const svg = q.optionFigures && q.optionFigures[i]; return svg ? '<span class="nh-opt-fig">' + svg + "</span>" : ""; };
  function optionsHtml(q, p, st, o, id) {
    const done = st.phase === "done", reveal = done || st.shown, disputed = Q.isDisputed(q), official = reveal ? p.keyLetters() : [];
    const keyPos = reveal && disputed ? q.sol.keyNote.answer.map(p.letterOf) : official;   /* where the key is wrong the maths marks the choices, and the key's own are named */
    const anyNotes = reveal && !o.calm && p.options.some(opt => noteOf(q, opt.index)), inSlip = slips(q, p, st);
    return '<fieldset class="nh-opts"><legend class="' + (p.multi && !reveal ? "nh-opts-l" : "nh-sr") + '">' + esc(TYPE_NAME[p.type] || "Choose") + "</legend>" + p.options.map((opt, pos) => {
      const picked = st.picked.indexOf(pos) >= 0, isKey = keyPos.indexOf(opt.letter) >= 0;
      const verdict = reveal ? (isKey ? "key" : picked ? "wrong" : "") : "";
      const note = reveal && !o.calm ? noteOf(q, opt.index) : null;
      /* the status tag: always on the key and on a wrong pick; on every other option too once the data explains the options */
      const tag = !reveal ? "" : isKey ? '<span class="nh-opt-flag">' + mark("ok") + (disputed && official.indexOf(opt.letter) < 0 ? "Right by the maths" : "Correct") + "</span>"
        : disputed && official.indexOf(opt.letter) >= 0 ? '<span class="nh-opt-flag nh-opt-no">' + mark("no") + "In the official key" + (picked ? ", your answer" : "") + "</span>"
        : picked ? '<span class="nh-opt-flag">' + mark("no") + "Not correct, your answer</span>" : anyNotes ? '<span class="nh-opt-flag nh-opt-no">' + mark("no") + "Not correct</span>" : "";
      const outcome = note && note.outcome ? '<span class="nh-opt-outcome">' + esc(outcomeText(note.outcome)) + "</span>" : "";
      /* the cause of a pick that was wrong is said once, in the slip box above the method, not twice */
      const cause = note && note.cause && !isKey && inSlip.indexOf(pos) < 0 ? '<span class="nh-cause"><b>Why did I fall for this?</b> ' + inline(note.cause) + "</span>" : "";
      const noteHtml = note && (note.why || cause) ? '<span class="nh-opt-note">' + (note.why ? inline(note.why) : "") + cause + "</span>" : "";
      return '<label class="nh-opt" data-pos="' + pos + '" data-picked="' + picked + '"' + (verdict ? ' data-verdict="' + verdict + '"' : "") + ">"
        + '<input type="' + (p.multi ? "checkbox" : "radio") + '" name="' + id + '" value="' + pos + '"' + (picked ? " checked" : "") + (done || o.readonly ? " disabled" : "") + ">"
        + '<span class="nh-opt-l">' + opt.letter + '</span><span class="nh-opt-t"' + (R.isBlock(opt.text) ? ' data-block="1"' : "") + ">" + flow(opt.text, { bare: true }) + pictureOf(q, opt.index) + tag + outcome + noteHtml + "</span></label>";
    }).join("") + "</fieldset>";
  }
  const AGREES = {
    both: "Your answer is right. The official key misses another answer that is right too, so this question is not counted.",
    maths: "Your answer is what the maths gives. The official key says something else.",
    key: "Your answer is the official one, but the maths gives something else.",
    neither: "The official key and the maths disagree here, and your answer is neither. Both are below."
  };
  /* the same, where no choice listed is right: there is no answer to have found */
  const NONE_RIGHT = {
    key: "Your answer is the official one, but by the maths none of the choices is right.",
    neither: "By the maths none of the choices is right, and the official key marks another one."
  };
  function verdictHtml(q, st, o) {
    const r = st.res;
    if (r && r.verdict === "shown") return "";
    if (!r || (st.phase === "answering" && !st.nudge)) return st.nudge ? '<p class="nh-verdict" data-v="retry" tabindex="-1" role="status">' + mark("again") + esc(st.nudge) + "</p>" : "";
    if (Q.isDisputed(q)) return '<div class="nh-verdict" data-v="unscored" tabindex="-1" role="status"><b>' + mark("none") + "Not counted.</b> " + (q.sol.keyNote.answer.length ? AGREES : NONE_RIGHT)[r.agrees || "neither"] + "</div>";
    if (r.verdict === "unscored") return '<div class="nh-verdict" data-v="unscored" tabindex="-1" role="status"><b>' + mark("none") + "Not scored.</b> " + (Q.isHeld(q) ? "This question is under review, so it is shown but not counted." : "The key for this question is disputed or missing, so it is shown but not counted.") + "</div>";
    if (st.phase === "retry") {
      const p = Q.present(q, o.seed), chosen = (st.lastPick || []).map(i => p.options[i] && noteOf(q, p.options[i].index)).filter(Boolean);
      const why = chosen.map(n => n.why).filter(Boolean)[0], h = hintsOf(q)[0];
      return '<div class="nh-verdict" data-v="retry" tabindex="-1" role="status"><b>' + mark("again") + 'Not quite.</b> ' + (why ? inline(why) : h ? "Hint: " + inline(h) : "Look again.") + " Try once more.</div>";
    }
    const label = r.verdict === "correct" ? mark("ok") + (st.attempt > 1 ? "Correct on the second try." : "Correct.") : r.verdict === "partial" ? mark("part") + "Partly right: " + R.fmt(r.marks) + " of " + R.fmt(q.marks) + " marks." : mark("no") + "Not quite.";
    const keep = r.verdict === "correct" && st.attempt > 1 ? " It stays in your mistakes until you get it right first time." : "";
    const conf = (r.verdict === "correct" && st.conf !== "Sure" && st.conf !== "none") ? " Not yet secure: you were " + st.conf.toLowerCase() + "." : r.verdict === "incorrect" && st.conf === "Sure" ? " You were sure, so this is worth a second look." : "";
    const ans = q.type === "NUM" || q.type === "SA" ? " The answer is <code class=\"nh-icode\">" + esc(keyText(q)) + "</code>." : "";
    return '<div class="nh-verdict" data-v="' + r.verdict + '" tabindex="-1" role="status"><b>' + label + "</b>" + ans + keep + conf + "</div>";
  }
  function slipHtml(q, st, o) {
    const p = Q.present(q, o.seed), list = slips(q, p, st);
    if (!list.length) return "";
    return '<aside class="nh-slip"><h4>Why did I fall for this?</h4>' + list.map(pos => {
      const n = noteOf(q, p.options[pos].index);
      return "<p><b>You picked " + p.options[pos].letter + ".</b> " + inline(n.cause || n.why) + "</p>";
    }).join("") + "</aside>";
  }
  /* the answer said once more, in one place, after the working */
  function finalHtml(q, o) {
    if (q.key == null || q.key === "" || (Array.isArray(q.key) && !q.key.length)) return "";
    const p = Q.present(q, o.seed), disputed = Q.isDisputed(q);
    let a;
    if (p.isText) a = '<code class="nh-icode">' + esc(disputed ? q.sol.keyNote.answer.map(k => keyText({ key: k })).join(" or ") : keyText(q)) + "</code>";
    else {
      const keys = disputed ? q.sol.keyNote.answer.map(p.letterOf) : p.keyLetters();
      /* a choice that is a block of code or a table is named by its letter: it is already on screen above */
      a = p.options.filter(x => keys.indexOf(x.letter) >= 0).map(x => '<span class="nh-final-a"><b>' + x.letter + "</b>" + (R.isBlock(x.text) ? "" : " " + inline(x.text)) + "</span>").join("");
      if (disputed && !keys.length) a = "None of the choices listed";
    }
    return a ? '<div class="nh-final"><span class="nh-micro">' + (disputed ? "What the maths gives" : Q.isHeld(q) ? "Official key, under review" : "Final answer") + "</span>" + a + "</div>" : "";
  }
  /* where the official key and the maths disagree: both are said. A wrong key counts for nobody; under a note on wording or a misprint the key still marks */
  function keyNoteHtml(k) {
    if (!k || !k.official || !k.verified) return "";
    return '<aside class="nh-keynote" role="note"><span class="nh-keynote-pill">Verified Math Note</span><dl><div><dt>The official key says</dt><dd>' + inline(k.official) + "</dd></div><div><dt>" + (k.hold ? "Our working" : "The maths gives") + "</dt><dd>" + inline(k.verified) + "</dd></div></dl>"
      + (k.why ? '<div class="nh-prose">' + rich(k.why) + "</div>" : "") + '<p class="nh-small nh-muted">' + (k.answer || k.hold ? "This question is not counted, for you or against you." : "Marking here follows the official key.") + "</p></aside>";
  }
  /* the Report panel. With opts.report it is the form (state in st.report, so a redraw keeps what was typed); without, the id to copy */
  function reportHtml(q, st, o) {
    const id = q.uid || q.id, copyId = '<button type="button" class="nh-btn nh-btn-sm" data-copy data-copy-text="' + esc(id) + '">Copy id</button>';
    if (!o.report) return '<details class="nh-q-report"><summary>Report</summary><p>Something wrong with this question? Send its id with what looks wrong: <code class="nh-icode">' + esc(id) + "</code> " + copyId + "</p></details>";
    const rs = st.report || {}, res = rs.result, live = o.report.live(), open = rs.open || !!res ? " open" : "";
    if (res) {
      const text = res.sent ? "Report sent. Thank you, it reached the site owner."
        : res.saved ? (res.signedIn ? "It could not be sent just now, so it is saved on this device and goes with your next report while you are signed in." : "You are not signed in, so it is saved on this device and sent once you sign in." + (res.mail ? " Or email it now; the email shows your address to the site owner." : ""))
        : "It could not be sent, and this browser will not save it. Copy it below and send it to the address on the <a href=\"/privacy.html\">Privacy page</a>.";
      return '<details class="nh-q-report"' + open + "><summary>Report</summary><div class=\"nh-report\"><p class=\"nh-report-result\" role=\"status\" tabindex=\"-1\">" + text + "</p>"
        + (res.sent ? "" : '<div class="nh-row">' + (res.mail ? '<a class="nh-btn nh-btn-sm nh-btn-primary" data-r="mail" href="' + esc(res.mail) + '">Email this report</a>' : "") + '<button type="button" class="nh-btn nh-btn-sm" data-copy data-copy-text="' + esc(res.text) + '">Copy report</button></div>') + "</div></details>";
    }
    return '<details class="nh-q-report"' + open + '><summary>Report</summary><div class="nh-report"><p class="nh-small">Something wrong with this question or its answer key? Say what, and send it. Question id <code class="nh-icode">' + esc(id) + '</code>.</p>'
      + '<div class="nh-why" role="group" aria-label="What is wrong?">' + o.report.reasons.map(r => '<button type="button" class="nh-chip nh-chip-sm" data-act="report-reason" data-reason="' + esc(r) + '" aria-pressed="' + (rs.reason === r) + '">' + esc(r) + "</button>").join("") + "</div>"
      + '<label class="nh-field"><span>Note (optional)</span><textarea class="nh-report-note" rows="2" maxlength="1000" placeholder="What did you expect?">' + esc(rs.note || "") + "</textarea></label>"
      + '<p class="nh-small nh-muted">' + (live ? "Sends the question id, this page\u2019s address, the time, your reason and your note to the site owner. No name or email is added."
        : o.report.signedIn() ? "You look to be offline, so the report is kept on this device and goes with your next report while you are online. You can also copy it."
        : "You are not signed in, so the report is kept on this device and sent after you sign in. Once saved you can also email or copy it.") + "</p>"
      + '<div class="nh-row"><button type="button" class="nh-btn nh-btn-primary nh-btn-sm" data-act="report-send"' + (rs.reason && !rs.busy ? "" : " disabled") + ">" + (rs.busy ? "Sending…" : live ? "Send report" : "Save report") + "</button>" + copyId + "</div></div></details>";
  }
  const doubtHtml = (o, written) => (o.doubt ? '<div class="nh-doubt-open"><button type="button" class="nh-btn nh-btn-quiet nh-btn-sm" data-act="doubt" aria-haspopup="dialog">' + (written ? "Still have a doubt? Ask AI" : "Ask AI about this question") + "</button></div>" : "");
  const VIEWS = [["split", "Split"], ["steps", "Steps"], ["visual", "Visual"]];
  /** The question beside its working, for a solution with no picture of its own: true for every subject, or a list of the only topics that have it. */
  const rollout = { beside: true };
  const isBeside = (q, o) => (o.beside != null ? !!o.beside : rollout.beside === true || rollout.beside.includes(q.topic));
  function splitHtml(st, steps, visual, o, kind) {
    /* the question is no picture: its views are both sides, or the steps alone */
    const VIEWS_ = kind === "ask" ? VIEWS.slice(0, 2) : VIEWS, known = v => VIEWS_.some(x => x[0] === v);
    const kept = o.view && o.view.get(), view = known(st.view) ? st.view : known(kept) ? kept : "split";
    return '<div class="nh-solx' + (kind ? " nh-solx-" + kind : "") + '" data-view="' + view + '"><div class="nh-solx-bar nh-no-print" role="group" aria-label="Solution view">'
      + VIEWS_.map(v => '<button type="button" data-act="view" data-view="' + v[0] + '" aria-pressed="' + (view === v[0]) + '">' + v[1] + "</button>").join("")
      + '</div><div class="nh-solx-grid"><div class="nh-solx-steps">' + steps + '</div><div class="nh-solx-vis">' + visual + "</div></div></div>";
  }
  const lentHtml = l => '<p class="nh-lent">From the lesson <a href="' + esc(l.href) + '">' + inline(l.title) + '</a>: the same idea on a different example, not this question\u2019s numbers.</p>';
  /** the question again, where its working is read; the step in hand lights the words it uses (showUse) */
  function askHtml(q) {
    const marks = { uses: usesOf(q) }, drawn = visualsOf(q, "stem").length > 0, p = q.parent;
    return '<section class="nh-beside nh-prose" aria-label="The question" tabindex="0"><h5>The question</h5>' + (p && p.text ? withFigure(p.text, drawn ? null : p.figureNote, p.figureAfter, marks) : "")
      + withFigure(q.stem, drawn ? null : q.figureNote, q.figureAfter, marks) + (drawn ? '<div class="nh-q-visual" data-visual="stem"></div>' : "") + "</section>";
  }
  /** the lesson's example, one tap away and always named as another example */
  const smallerHtml = (st, o) => (!o.lent ? "" : '<div class="nh-smaller nh-no-print"><button type="button" class="nh-btn nh-btn-sm" data-act="smaller" aria-expanded="' + !!st.smaller + '">See a smaller example</button><div' + (st.smaller ? "" : " hidden") + ">"
    + lentHtml(o.lent) + '<div class="nh-sol-visual" data-lent' + (st.smaller ? ' data-visual="lent"' : "") + "></div></div></div>");
  function solHtml(q, st, o) {
    const s = q.sol, show = st.phase === "done" || st.shown;
    if (!show) return "";
    /* a stepped picture (a player or a trace) is pinned beside the method; anything else keeps the plain layout */
    const stage = visualsOf(q, "steps").some(b => b.t === "player" || b.t === "trace"), side = visualsOf(q, "sol").length;
    /* A course's own art wins. Only a revealed, otherwise unillustrated solution can ask for a computed diagram. */
    const bare = s && !side && !visualsOf(q, "steps").length;
    const own = bare && !!o.own && o.own(), exact = bare && !own && o.exact && o.exact(), beside = bare && !own && !exact && isBeside(q, o), lent = bare && !own && !exact && !beside && o.lent;
    /* words that cannot be marked (inside code, or across another mark) leave nothing to light */
    const pane = beside && Array.isArray(s.stepUses) ? askHtml(q) : "", ask = pane.includes("data-use=");
    let h = "";
    if (st.shown) h += '<p class="nh-small nh-muted">' + esc(Q.shownLabel(st.tried ? 1 : 0)) + ".</p>";
    if (q.explain) h += '<div class="nh-prose">' + rich(q.explain) + "</div>";
    if (!s && !q.explain) {
      const typed = q.type === "NUM" || q.type === "SA";
      h += '<p class="nh-nosol">' + (typed ? (st.shown ? "The official answer is <code class=\"nh-icode\">" + esc(keyText(q)) + "</code>. " : "") : "The official answer is marked above. ") + "A worked solution for this question is not written yet.</p>";
    }
    if (s) {
      const box = (kind, title, text) => '<aside class="nh-co ' + kind + '"><div class="nh-co-title">' + title + '</div><div class="nh-prose">' + rich(text) + "</div></aside>";
      if (s.idea) h += box("nh-co-def", "The idea", s.idea);
      if (s.method) h += "<h5>Method</h5><div class=\"nh-prose\">" + rich(s.method) + "</div>";
      if (Array.isArray(s.steps) && s.steps.length) {
        const n = s.steps.length, seen = Math.min(n, Math.max(1, st.steps));
        const uses = i => (s.stepUses && Array.isArray(s.stepUses[i]) && s.stepUses[i].length
          ? '<button type="button" class="nh-uses" data-act="uses" data-step="' + i + '" aria-pressed="' + (st.use === i) + '">Show in the question</button><div class="nh-uses-from" hidden></div>' : "");
        h += "<h5>Worked method" + (n > 1 ? ", one step at a time" : "") + '</h5><ol class="nh-steps">' + s.steps.map((t, i) => '<li class="nh-step"' + (i >= seen ? " hidden" : "") + ">" + flow(t) + uses(i) + "</li>").join("") + "</ol>";
        if (n > 1) h += '<div class="nh-row nh-no-print"><span class="nh-stepper-n" aria-live="polite">Step ' + seen + " of " + n + "</span>"
          + (seen < n ? '<button type="button" class="nh-btn nh-btn-sm" data-act="step">Next step</button><button type="button" class="nh-btn nh-btn-sm" data-act="allsteps">Show all steps</button>' : "") + "</div>";
      }
      /* a picture with nothing to step through sits under the method */
      if (!stage && visualsOf(q, "steps").length) h += '<div class="nh-sol-visual" data-visual="steps"></div>';
      h += finalHtml(q, o);
      if (s.verify) h += box("nh-co-ok", "Check it", s.verify);
      const notes = (s.trap ? box("nh-co-warn", "The trap", s.trap) : "") + (s.rule ? box("nh-co-formula", "The rule", s.rule) : "");
      /* beside the method as margin notes, unless a picture already has that side */
      if (notes) h = side || stage || own || exact || ask || lent ? h + notes : '<div class="nh-sol-cols"><div class="nh-sol-body">' + h + '</div><div class="nh-margin">' + notes + "</div></div>";
    }
    if (stage) h = splitHtml(st, h, '<div class="nh-sol-visual" data-visual="steps"></div>' + (side ? '<div class="nh-sol-side" data-visual="sol"></div>' : ""), o);
    else if (own) h = splitHtml(st, h, '<div class="nh-sol-visual" data-visual="viz"><p class="nh-small nh-muted">Drawing this question\u2026</p></div>', o, "own");
    else if (ask) h = splitHtml(st, h, pane + smallerHtml(st, o), o, "ask");
    else if (beside) h += smallerHtml(st, o);
    else if (exact) h = splitHtml(st, h, '<div class="nh-sol-visual" data-visual="exact"></div>', o);
    else if (lent) h = splitHtml(st, h, lentHtml(lent) + '<div class="nh-sol-visual" data-visual="lent"></div>', o, "lent");
    else if (side) h = '<div class="nh-sol-grid"><div class="nh-sol-main">' + h + '</div><div class="nh-sol-side" data-visual="sol"></div></div>';
    h += doubtHtml(o, !!(s || q.explain));
    if (s && s.transfer && typeof s.transfer === "object") h += "<h5>Now a twist" + (s.transfer.twist ? " · " + esc(s.transfer.twist) : "") + '</h5><div class="nh-transfer" data-transfer="1"></div>';
    const checked = o.keyStatus && s && !s.keyNote && !Q.isUnscored(q) ? '<p class="nh-sol-status"><span class="nh-badge" data-key="solution">Worked to the official key</span></p>' : "";
    return '<div class="nh-sol">' + checked + keyNoteHtml(s && s.keyNote) + h + "</div>";
  }
  /* ---------- the calm reveal ---------- */
  /** a miss, in three things: why, the step, and another go. Everything else is one tap away, and nothing is said that the data does not know */
  function calmHtml(q, st, o) {
    if (st.phase !== "done" && !st.shown) return "";
    const s = q.sol || {}, steps = Array.isArray(s.steps) ? s.steps : [], p = Q.present(q, o.seed);
    let h = "";
    if (missed(st)) {
      const hit = p.isText ? typedSlip(q, st) : null, said = slips(q, p, st).map(pos => noteOf(q, p.options[pos].index));
      const why = hit ? [hit.why] : said.map(n => [n.why, n.cause].filter(Boolean).join(" ")), at = hit ? hit.step : (said.find(n => n.step) || {}).step;
      if (why.length) h += '<h4>' + (p.isText ? "Where " + esc(st.text.trim()) + " comes from" : "Why your choice is wrong") + "</h4>" + why.map(t => "<p>" + inline(t) + "</p>").join("");
      else if (s.trap) h += '<aside class="nh-co nh-co-warn"><div class="nh-co-title">The usual slip here</div><div class="nh-prose">' + rich(s.trap) + "</div></aside>";
      if (at && steps[at - 1]) h += "<h4>The step you missed" + (steps.length > 1 ? ' <span class="nh-muted">step ' + at + " of " + steps.length + "</span>" : "") + '</h4><div class="nh-prose nh-calm-step">' + flow(steps[at - 1]) + "</div>";
      else if (s.idea) h += '<h4>The idea</h4><div class="nh-prose nh-calm-step">' + rich(s.idea) + "</div>";
    }
    /* the quick way through it, where the data names one: said after any answer, right or wrong */
    if (s.shortcut) h += '<p class="nh-shortcut"><b>Shortcut</b> ' + inline(s.shortcut) + "</p>";
    const n = o.similar && st.phase === "done" ? o.similar(st.next ? st.next.uid : null) : null;
    if (n && !st.next) h += '<div class="nh-next"><button type="button" class="nh-btn' + (missed(st) ? " nh-btn-primary" : "") + '" data-act="similar">Try one like it</button></div>';
    const others = p.isText ? "" : p.options.map(x => ({ x, n: noteOf(q, x.index) })).filter(r => r.n && r.n.why)
      .map(r => "<li><b>" + r.x.letter + ".</b> " + (r.n.outcome ? '<span class="nh-opt-outcome">' + esc(outcomeText(r.n.outcome)) + "</span> " : "") + inline(r.n.why) + "</li>").join("");
    h += '<details class="nh-full"' + (st.full || st.shown ? " open" : "") + '><summary>Full working</summary><div class="nh-full-in">' + solHtml(q, Object.assign({}, st, { steps: 9999 }), o)
      + (others ? '<h5>The other choices</h5><ul class="nh-full-o">' + others + "</ul>" : "") + (o.tags && missed(st) ? tagsHtml(o.tags) : "") + "</div></details>";
    return '<div class="nh-calm-r">' + h + "</div>" + (n ? '<div class="nh-similar"></div>' : "");
  }
  /* where a past question's answer comes from, said before it is answered: it names no option */
  function keyBadge(q) {
    if (Q.isDisputed(q)) return '<span class="nh-badge nh-badge-flag" data-key="disputed" title="Our working differs from the official key. Shown with both answers, never counted.">Key disputed</span>';
    if (Q.isHeld(q)) return '<span class="nh-badge nh-badge-flag" data-key="held" title="No single answer can be marked yet. Shown with our working, never counted.">Under review</span>';
    if (Q.isUnscored(q)) return '<span class="nh-badge nh-badge-flag" data-key="unscored">Not scored</span>';
    if (q.sol && q.sol.keyNote) return '<span class="nh-badge nh-badge-flag" data-key="noted" title="The wording or the print has a problem: see the note after you answer. Marking follows the official key.">Read the note</span>';
    return '<span class="nh-badge" data-key="official" title="Marked against the official answer key">Official key</span>';
  }
  /* "try a similar one": offered once the card is done; the box under it is where it opens */
  function nextHtml(q, st, o) {
    if (st.phase !== "done" || !o.similar) return "";
    const n = o.similar(st.next ? st.next.uid : null);
    if (!n) return "";
    return (st.next ? "" : '<div class="nh-next"><button type="button" class="nh-btn' + (missed(st) ? " nh-btn-primary" : "") + '" data-act="similar">Try a similar question</button><span class="nh-small nh-muted">' + esc(n.why) + "</span></div>")
      + '<div class="nh-similar"></div>';
  }
  /* one tap to ask the group about this question, once it is over */
  const sendHtml = (st, o) => (o.send && !o.readonly && !o.bare && o.mode !== "mock" && o.mode !== "test-open" && (st.phase === "done" || st.shown)
    ? '<div class="nh-next nh-no-print"><button type="button" class="nh-btn" data-act="send">Send this question</button></div>' : "");
  /**
   * The card as html.
   * @param {object} q a question record (M-2.3) @param {object} st state from newState()
   * @param {{mode?: string, seed?: string|number, secondTry?: boolean, readonly?: boolean, bare?: boolean}} [o] mode: "pyq" | "practice" | "mock" | "test"
   * @returns {string}
   */
  function html(q, st, o) {
    o = o || {};
    const p = Q.present(q, o.seed), id = "nhq" + (o.serial || 0), type = Q.qType(q), mock = o.mode === "mock" || o.mode === "test-open";
    const done = st.phase === "done", attempted = done || st.attempt > 1 || st.shown;
    /* one quiet line: "Dec 2023 · Q4 · 5 marks", then the idea once it has been answered */
    const head = [q.paper ? '<b class="nh-q-when">' + esc(q.paper) + "</b>" : "", q.qno ? '<span aria-label="Question ' + esc(q.qno) + '">Q' + esc(q.qno) + "</span>" : "", q.marks != null ? "<span>" + R.plural(+q.marks || 0, "mark") + "</span>" : "", attempted && q.concept && o.conceptName ? "<span>" + inline(o.conceptName) + "</span>" : ""]
      .filter(Boolean).join(' <i aria-hidden="true">·</i> ');
    const plain = /^\[?SRC\]?$/.test(String(q.tag || "").trim());   /* where an ordinary question comes from waits in the menu; anything unusual is said on the line */
    const badges = (q.tag && !plain ? R.badge(q.tag) : "") + (o.badges || []).map(b => '<span class="nh-badge" title="' + esc(b.title) + '">' + esc(b.label) + "</span>").join("");
    const hints = hintsOf(q), shown = hints.slice(0, st.hints);
    const pinned = !!(o.pinned && o.pinned());
    const pin = o.togglePin && !mock && !o.readonly ? '<button type="button" class="nh-pin nh-q-pin" data-act="pin" aria-pressed="' + pinned + '">' + (pinned ? "Pinned" : "Pin") + "</button>" : "";
    const review = o.lesson && !mock && !o.readonly ? '<a class="nh-q-link" target="_blank" rel="noopener" href="' + esc(o.lesson) + '">Review lesson (new tab)</a>' : "";
    const link = o.link && !mock && !o.readonly ? '<button type="button" class="nh-q-link" data-act="link">Copy link</button>' : "";
    const status = !mock && o.keyStatus ? keyBadge(q) : "";   /* a subject with official keys says so */
    const usual = !!status && status.indexOf("nh-badge-flag") < 0, coverSwitch = canCover(q, st, o) && !o.cover.forced
      ? '<button type="button" class="nh-switch" role="switch" aria-checked="' + !!o.cover.get() + '" data-act="cover">Cover the options</button>' : "";
    const canReport = !o.bare && !mock && (q.uid || q.id != null);
    const facts = (plain ? R.badge(q.tag) : "") + (usual ? status : "");
    const menu = pin + link + review + coverSwitch + (canReport ? '<button type="button" data-act="report-open">Report a problem</button>' : "") + (facts ? '<p class="nh-q-facts">' + facts + "</p>" : "");
    let h = o.bare ? "" : '<header class="nh-q-h"><span class="nh-q-meta">' + head + "</span>" + badges + (usual ? "" : status)
      + (menu ? '<details class="nh-q-more nh-no-print"><summary aria-label="More for this question">\u2026</summary><div class="nh-q-menu">' + menu + "</div></details>" : "") + "</header>";
    const marks = done || st.shown ? { uses: usesOf(q) } : undefined;
    /* a picture that is drawn under the question replaces its description in words; the words stay in the data for print, packs and AI */
    const drawn = visualsOf(q, "stem").length > 0;
    const passage = !!(q.parent && q.parent.text), folds = passage && isLong(q.parent);
    /* a passage shared by several questions: read in full once, two lines and a way back to it after that; beside the question when there is room */
    if (passage) h += '<div class="nh-ctx"><div class="nh-ctx-p"><div class="nh-q-parent nh-prose" data-folded="' + (folds && !!st.fold) + '">' + withFigure(q.parent.text, drawn ? null : q.parent.figureNote, q.parent.figureAfter, marks) + "</div>"
      + (folds ? '<button type="button" class="nh-ctx-b nh-no-print" data-act="context" aria-expanded="' + !st.fold + '">' + FOLD[+!!st.fold] + "</button>" : "") + '</div><div class="nh-ctx-q">';
    h += '<div class="nh-q-stem nh-prose">' + withFigure(q.stem, drawn ? null : q.figureNote, q.figureAfter, marks) + "</div>";
    if (drawn) h += '<div class="nh-q-visual" data-visual="stem"></div>';
    h += '<div class="nh-split-main"><form class="nh-q-form" novalidate>';
    if (p.isText) {
      // An array of keys holds alternatives. A bracketed key describes one list answer.
      const key = Array.isArray(q.key) ? q.key[0] : q.key;
      const list = type === "SA" && typeof key === "string" && /^[[(][^,]+,.+[\])]$/.test(key.trim());
      const placeholder = list ? "e.g. [2, 5]" : type === "NUM" ? "e.g. 3.5" : "Short answer";
      const tolerance = Number(q.tolerance);
      const hint = [list ? "Separate values with commas inside brackets." : "",
        (type === "NUM" || list) && Number.isFinite(tolerance) && tolerance > 0 ? "Tolerance ±" + tolerance + (list ? " per number" : "") : ""].filter(Boolean).join(" ");
      h += '<label class="nh-field"><span>Your answer</span><input class="nh-input" type="text" name="' + id + '" value="' + esc(st.text) + '" placeholder="' + placeholder
        + '" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (type === "NUM" ? "decimal" : "text") + '"' + (done || o.readonly ? " disabled" : "") + ">"
        + (hint ? '<small class="nh-muted">' + esc(hint) + "</small>" : "") + "</label>";
    }
    else if (canCover(q, st, o)) {
      const on = isCovered(q, st, o);
      h += '<div class="nh-veil" data-covered="' + on + '">' + optionsHtml(q, p, st, o, id)
        + (on ? '<div class="nh-veil-card"><b>Work out your answer first.</b><button type="button" class="nh-btn" data-act="uncover">I have it. Show the options</button></div>' : "") + "</div>";
    } else h += optionsHtml(q, p, st, o, id);
    if (!done && !mock && !o.readonly) {
      if (!o.calm) h += confHtml(st, id, "How sure are you?");
      h += '<div class="nh-q-actions"><button type="submit" class="nh-btn nh-btn-primary" data-act="submit">' + (st.phase === "retry" ? "Try again" : "Submit") + "</button>"
        + (st.hints < hints.length ? '<button type="button" class="nh-btn" data-act="hint">Show a hint</button>' : "")
        + (!st.shown && (st.hints > 0 || !hints.length || st.attempt > 1) ? '<button type="button" class="nh-btn nh-btn-quiet" data-act="show">Show solution</button>' : "")
        + (o.park && !o.calm && st.phase === "answering" && !o.cover?.forced ? '<button type="button" class="nh-btn nh-btn-quiet" data-act="park" aria-pressed="' + o.park.on() + '">' + (o.park.on() ? "Parked for the morning" : "Park for the morning") + "</button>" : "") + (o.calm ? "" : drawButton()) + "</div>";
    } else if (!done && o.mode === "mock" && o.confidence && !o.readonly) h += confHtml(st, id, "How sure are you? Optional.");
    h += "</form>";
    if (shown.length) h += '<details class="nh-q-hints" open aria-live="polite"><summary>Hints (' + shown.length + " of " + hints.length + ")</summary>" + shown.map((t, i) => '<p class="nh-hint"><b>Hint ' + (i + 1) + ".</b> " + inline(t) + "</p>").join("") + "</details>";
    h += "</div>";
    const verdict = verdictHtml(q, st, o), slip = mock || o.calm ? "" : slipHtml(q, st, o);
    const why = o.tags && !o.calm && !o.readonly && missed(st) ? tagsHtml(o.tags) : "";
    const side = '<div class="nh-split-side"><div class="nh-q-result" aria-live="polite">' + verdict + "</div>" + slip + why + "</div>";
    /* the choices and what was wrong with them: two columns once answered, if the card is wide (theme/surfaces.css) */
    const start = h.indexOf('<div class="nh-split-main">');
    h = h.slice(0, start) + '<div class="nh-split"' + (done && !o.calm && (verdict || slip) ? " data-notes" : "") + ">" + h.slice(start) + side + "</div>" + (passage ? "</div></div>" : "");
    h += o.calm ? calmHtml(q, st, o) + sendHtml(st, o) : solHtml(q, st, o) + sendHtml(st, o) + (mock || o.readonly ? "" : nextHtml(q, st, o));
    if (canReport) h += reportHtml(q, st, o);
    return h;
  }

  /* ---------- pictures ---------- */
  /**
   * What a page lends a card to draw with (mount's exact, own and visuals). It lives here so a page with no question never loads it.
   * own() is true while the question has a picture of its own to try; when that cannot be drawn the card goes on without it.
   * @param {object} app @param {object} q @param {Element} host @param {function(string): object} surf an engine file by name @param {function(): void} redraw
   */
  function pictures(app, q, host, surf, redraw) {
    const study = !(app.isReserved && app.isReserved(q)), here = () => host.isConnected && host.dataset.uid === (q.uid || q.id);
    let model, lost = !(q.viz && study && app.files);
    /* The card calls this only for an uncovered solution without its own art.
     * Keep the working readable while the matcher loads, including offline. */
    const exact = () => {
      if (model !== undefined) return model;
      model = null;
      if (q.exam !== "et" || !study) return null;
      if (surf("recipes")) model = surf("recipes").match(q);
      else if (app.files) app.files(["_recipes"]).then(() => {
        if (!here()) return;
        model = surf("recipes").match(q);
        if (model) redraw();
      }, () => { model = undefined; });
      return model;
    };
    function put(el, blocks, memo, stage, onFrame) {
      const B = surf("blocks"), bctx = app.blockCtx();
      Object.assign(bctx, { memo, stage, onFrame });
      el.innerHTML = B.list(blocks, bctx);
      B.mount(el, bctx, x => app.math(x));
      app.math(el);
    }
    /* the picture code is fetched only when a card has a picture to show */
    function visuals(el, blocks, memo, stage, card) {
      if (el.dataset.visual === "viz") {   /* the question's own picture, one position with the working */
        app.files("viz").then(() => surf("viz").mount(app, q, el, memo, card, put, surf("ink").pen)).catch(() => { lost = true; if (here()) redraw(); });
        return;
      }
      const recipe = el.dataset.visual === "exact" ? exact() : null, draw = () => put(el, recipe ? [surf("ink").player(recipe)] : blocks, memo, stage);
      if (!app.files) { draw(); return; }
      const files = (blocks.some(b => b && b.interactive) ? ["_interactive"] : []).concat("_motion", "_blocks");
      const pack = recipe && surf("recipes") && surf("recipes").packOf ? surf("recipes").packOf(recipe.kind) : null;
      Promise.all([app.files(files), recipe && app.files("diagrams"), pack && app.files(pack)]).then(() => { if (el.isConnected) draw(); })
        .catch(() => { el.innerHTML = '<p class="nh-notice" role="status">The picture could not be loaded. Reload the page to try again.</p>'; });
    }
    return { exact, own: () => !lost, visuals };
  }

  /* ---------- behaviour ---------- */
  /**
   * Draw a card into `host` and make it work.
   * @param {Element} host an element to fill (it gets the nh-q class)
   * @param {object} q @param {{mode?: string, secondTry?: boolean, seed?: string|number, record?: function(object): void, onDone?: function(object): void,
   *   onDraw?: function(Element): void, conceptName?: string, badges?: object[], pyq?: boolean, exam?: string, readonly?: boolean, bare?: boolean, state?: object,
   *   pinned?: function(): boolean, togglePin?: function(): boolean, visuals?: function(Element, object[], object=): void,
   *   cover?: {get: function(): boolean, set: function(boolean): void},
   *   exact?: function(): ?object, own?: function(): boolean, beside?: boolean, view?: {get: function(): string, set: function(string): void}, lent?: {blocks: object[], title: string, href: string},
   *   doubt?: function({seed: *, picked: number[], text: string}): void,
   *   link?: {url: string, copy: function(string): Promise<boolean>},
   *   send?: function(): ?Promise<boolean>,
   *   report?: {reasons: string[], live: function(): boolean, signedIn: function(): boolean, draft: function(string, string): object, submit: function(object): Promise<{sent: boolean, saved: boolean}>, text: function(object): string},
   *   similar?: function(?string): ?{uid: string, why: string, mount: function(Element, object): void}}} [o]
   * @returns {{state: object, response: function(): *, redraw: function(): void, grade: function(): object}}
   */
  function mount(host, q, o) {
    o = Object.assign({}, o);
    o.serial = ++serial;
    const st = o.state || newState(), type = Q.qType(q), isText = type === "NUM" || type === "SA", mock = o.mode === "mock";
    host.classList.add("nh-q");
    if (o.calm) host.classList.add("nh-calm");
    /* the passage was open on an earlier card of this visit: this one starts with it folded */
    if (q.parent && q.parent.text && o.passages && st.fold == null) {
      const key = (q.exam || o.exam || "") + "|" + (q.parent.id != null ? q.parent.id : q.parent.text);
      st.fold = o.passages.has(key);
      o.passages.add(key);
    }
    host.dataset.uid = q.uid || q.id || "";
    let transferCtl = null;
    const present = () => Q.present(q, o.seed);
    /* what the student did, for whoever is watching (surfaces/_ui.js); a watcher never disturbs the card */
    const tell = (type, detail) => { if (o.observe) try { o.observe(type, q, detail); } catch { /* the card goes on */ } };

    /* the similar question lives in its own card under this one, with its own state, so a redraw here does not lose it */
    function openNext() {
      const box = host.querySelector(".nh-similar"), n = box && st.next && o.similar && o.similar(st.next.uid);
      if (!n) return null;
      const card = box.ownerDocument.createElement("article");
      card.className = "nh-q";
      box.appendChild(card);
      n.mount(card, st.next.state);
      return card;
    }
    const mine = sel => Array.from(host.querySelectorAll(sel)).filter(el => !inner(el));
    let link = null;   /* the picture in step with the working (viz/viz.js), once it is drawn */
    const besideNow = () => mine(".nh-solx-ask").length > 0;
    /** open the working to `seen` steps where it stands, and mark step k as the one in hand. Nothing else on the card is drawn again */
    function showStep(k, seen) {
      const lis = mine(".nh-sol .nh-step"), n = lis.length, led = link || besideNow();
      st.steps = Math.max(st.steps, seen);
      lis.forEach((li, i) => {
        if (li.hidden && i < st.steps) { li.hidden = false; li.classList.add("nh-step-in"); }   /* only the newly opened steps move */
        li.classList.toggle("nh-at", !!led && i === k);
        if (led && i === k) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      const label = mine(".nh-sol .nh-stepper-n")[0];
      if (label) {
        label.textContent = "Step " + (link ? k + 1 : Math.min(n, st.steps)) + " of " + n;
        if (link) label.removeAttribute("aria-live");   /* the picture speaks for both */
        if (st.steps >= n) label.parentElement.querySelectorAll("button").forEach(b => {
          if (b === host.ownerDocument.activeElement && lis[k]) { lis[k].setAttribute("tabindex", "-1"); lis[k].focus({ preventScroll: true }); }
          b.remove();
        });
      }
      if (besideNow()) { st.use = k; showUse(); }
    }
    /* light the words the chosen step uses, and repeat them under it so a phone need not scroll back up */
    function showUse() {
      const lit = mine(".nh-q-stem [data-use], .nh-q-parent [data-use], .nh-beside [data-use]").filter(el => {
        const on = st.use != null && el.getAttribute("data-use").split(" ").indexOf(String(st.use)) >= 0;
        el.classList.toggle("nh-on", on);
        return on;
      }), again = lit.filter(el => el.closest(".nh-beside"));
      if (again.length) { const box = again[0].closest(".nh-beside"), r = box.getBoundingClientRect(), t = again[0].getBoundingClientRect(); if (t.top < r.top || t.bottom > r.bottom) box.scrollTop += t.top - r.top - r.height / 3; }
      mine('[data-act="uses"]').forEach(b => {
        const on = +b.dataset.step === st.use, from = b.nextElementSibling;
        b.setAttribute("aria-pressed", String(on));
        if (!from) return;
        from.hidden = !on;
        from.textContent = "";
        if (on) lit.filter(el => again.indexOf(el) < 0).forEach(el => { const copy = el.cloneNode(true); copy.removeAttribute("data-use"); from.appendChild(copy); });
      });
    }
    function drawVisual(el) {
      const where = el.getAttribute("data-visual"), figs = st.figs || (st.figs = {});
      o.visuals(el, where === "lent" ? o.lent.blocks : visualsOf(q, where), figs[where] || (figs[where] = {}), where !== "stem" && where !== "sol",   /* a figure a student has moved stays moved when the card redraws */
        { steps: () => mine(".nh-sol .nh-step"), show: k => showStep(k, k + 1), link: l => { link = l; } });
    }
    function draw(focusResult) {
      link = null;
      host.innerHTML = html(q, st, o);
      if (o.visuals) host.querySelectorAll("[data-visual]").forEach(drawVisual);
      const t = host.querySelector('[data-transfer="1"]');
      if (t && q.sol && q.sol.transfer) transferCtl = mount(t, q.sol.transfer, { mode: "practice", secondTry: true, seed: (o.seed || 0) + "|t", readonly: false, onDraw: o.onDraw, observe: o.observe, state: st.twist || (st.twist = newState()) });
      if (st.next) openNext();
      if (o.onDraw) o.onDraw(host);
      mine('[data-act="uses"]').forEach(b => { if (!mine('[data-use~="' + b.dataset.step + '"]').length) b.remove(); });   /* nothing to show, no button */
      if (besideNow()) showStep(st.use || 0, st.steps); else showUse();   /* after the maths is drawn: what is repeated under a step is copied from the question */
      if (focusResult) {
        /* only what the click just revealed moves in; a later redraw of the same card stays still */
        host.querySelectorAll(".nh-verdict, .nh-slip, .nh-calm-r, .nh-sol").forEach(el => el.classList.add("nh-in"));
        host.querySelectorAll('.nh-opt[data-verdict="wrong"]').forEach(el => el.classList.add("nh-nudge"));
        const v = host.querySelector(".nh-verdict"); if (v) v.focus({ preventScroll: false });
      }
    }
    const response = () => (isText ? st.text : present().toOriginal(st.picked));
    function payload(res) {
      return { ok: !!res.ok, conf: st.conf, resp: response(), topic: q.topic || null, concept: q.concept || null, marks: +q.marks || 0, twist: q.twist || null, kind: type, exam: q.exam || o.exam || null, pyq: o.pyq != null ? !!o.pyq : !!q.exam };
    }
    function submit() {
      /* a multiple-select question with one option chosen: ask once before it counts (most have two or three right options) */
      if (present().multi && !isText && st.picked.length === 1 && !st.confirmOne) {
        st.confirmOne = true; st.nudge = NUDGE_ONE; st.res = null; draw(true);
        return { verdict: "nudge", ok: null };
      }
      st.confirmOne = false;
      const res = Q.grade(q, response(), { attempt: st.attempt, secondTry: !!o.secondTry });
      if (res.verdict === "unanswered") { st.nudge = isText ? "Type an answer first." : "Choose an answer first."; st.res = null; draw(true); return res; }
      st.nudge = ""; st.res = res; st.tried = true;
      tell("attempt", { attempt_no: st.attempt, verdict: res.verdict, is_correct: res.verdict === "unscored" ? null : !!res.ok, confidence: st.conf, hints_used: st.hints, qtype: type, response: response() });
      if (res.verdict === "unscored") {
        st.phase = "done";
        if (o.record) o.record(Object.assign(payload(res), { unscored: true }));
      } else if (!res.final) {   /* a first miss inside the second-try rule: logged once, no key */
        const first = payload(res);   /* what was answered, before the form is cleared for the second try */
        st.phase = "retry"; st.lastPick = st.picked.slice(); st.lastText = st.text; st.attempt = 2; st.picked = []; st.text = "";
        if (o.record) o.record(first);
      } else {
        st.phase = "done";
        if (o.record && !(o.secondTry && st.attempt > 1)) o.record(payload(res));   /* the miss was logged already; a second attempt writes nothing */
      }
      draw(true);
      if (st.phase === "done" && o.onDone) o.onDone(res);
      return res;
    }
    let linkTimer = null;
    function copyLink(button) {
      o.link.copy(o.link.url).catch(() => false).then(ok => {
        clearTimeout(linkTimer);
        button.textContent = ok ? "Copied" : "Not copied";
        linkTimer = setTimeout(() => { button.textContent = "Copy link"; }, 1600);
        let box = host.querySelector(":scope > .nh-q-linkbox");
        if (ok) { if (box) box.remove(); return; }
        if (!box) {
          box = host.ownerDocument.createElement("label");
          box.className = "nh-field nh-q-linkbox";
          box.innerHTML = '<span>Copy this link yourself:</span><input type="text" readonly>';
          box.lastChild.value = o.link.url;
          button.closest(".nh-q-h").after(box);
          button.closest("details").open = false;
        }
        box.lastChild.focus();
        box.lastChild.select();
      });
    }
    /* a twist or a similar question is a card inside this card: what happens in it is its business */
    const inner = t => { const c = t && t.closest ? t.closest(".nh-q") : null; return !!c && c !== host; };
    host.addEventListener("change", e => {
      const t = e.target;
      if (!t || !t.name || inner(t)) return;
      if (t.type === "radio" && t.name.endsWith("-c")) { st.conf = t.value; return; }
      const pos = +t.value;
      if (t.type === "radio") st.picked = [pos];
      else if (t.type === "checkbox") st.picked = t.checked ? Array.from(new Set(st.picked.concat(pos))).sort((a, b) => a - b) : st.picked.filter(x => x !== pos);
      host.querySelectorAll(".nh-opt").forEach(l => { const i = l.querySelector("input"); if (i) l.dataset.picked = String(st.picked.indexOf(+i.value) >= 0); });
      if (st.confirmOne) { st.confirmOne = false; st.nudge = ""; const r = host.querySelector(".nh-q-result"); if (r) r.innerHTML = ""; }   /* a changed choice starts again */
    });
    host.addEventListener("input", e => {
      const t = e.target;
      if (!t || !t.classList || inner(t)) return;
      if (t.classList.contains("nh-input")) st.text = t.value;
      else if (t.classList.contains("nh-report-note") && o.report) (st.report || (st.report = {})).note = t.value;
    });
    /* the Report panel stays open through a redraw (toggle does not bubble, so it is heard on the way down) */
    host.addEventListener("toggle", e => { const t = e.target; if (o.report && t && t.classList && t.classList.contains("nh-q-report") && !inner(t)) (st.report || (st.report = {})).open = t.open; }, true);
    host.addEventListener("toggle", e => { const t = e.target; if (t && t.classList && t.classList.contains("nh-full") && !inner(t)) st.full = t.open; }, true);
    function paintReport(focusResult) {
      const el = host.querySelector(":scope > .nh-q-report");
      if (!el) return;
      el.outerHTML = reportHtml(q, st, o);
      const now = host.querySelector(":scope > .nh-q-report .nh-report-result");
      if (focusResult && now) now.focus({ preventScroll: true });
    }
    function sendReport(b) {
      const rs = st.report || (st.report = {});
      if (!rs.reason || rs.busy) return;
      rs.busy = true; rs.open = true;
      const draft = o.report.draft(rs.reason, rs.note || "");
      b.disabled = true; b.textContent = "Sending…";
      Promise.resolve().then(() => o.report.submit(draft)).catch(() => ({ sent: false, saved: false })).then(res => {
        rs.busy = false;
        rs.result = { sent: !!res.sent, saved: !!res.saved, signedIn: o.report.signedIn(), text: o.report.text(draft), mail: o.report.mail ? o.report.mail(draft) : "" };
        paintReport(true);
      });
    }
    /* the … menu closes on Escape, and on a press anywhere outside it */
    const menuOf = () => { const m = host.querySelector(":scope > .nh-q-h > .nh-q-more"); return m && m.open ? m : null; };
    host.addEventListener("focusout", e => { const m = menuOf(); if (m && e.relatedTarget && !m.contains(e.relatedTarget)) m.open = false; });
    host.addEventListener("keydown", e => { const m = e.key === "Escape" && menuOf(); if (m) { m.open = false; m.firstChild.focus(); e.stopPropagation(); } });
    host.addEventListener("submit", e => { e.preventDefault(); e.stopPropagation(); if (!mock && st.phase !== "done") submit(); });
    host.addEventListener("click", e => {
      const b = e.target && e.target.closest && e.target.closest("[data-act]");
      /* beside the question, a tap on a step takes it in hand */
      const li = !b && e.target.closest && !e.target.closest("a, button, summary, input") && e.target.closest(".nh-step");
      if (li && !inner(li) && !link && besideNow()) { showStep(mine(".nh-sol .nh-step").indexOf(li), st.steps); return; }
      if (!b || !host.contains(b) || inner(b)) return;
      const act = b.dataset.act;
      if (act === "send" && o.send) { const copied = o.send(); if (copied) copied.then(ok => { b.textContent = ok ? "Copied. Paste it in your group" : "Could not copy"; }); return; }
      if (act === "hint") { st.hints++; tell("hint", { hint_no: st.hints }); draw(false); const hs = host.querySelectorAll(".nh-hint"); if (hs.length) hs[hs.length - 1].setAttribute("tabindex", "-1"); }
      else if (act === "show") { if (!st.shown) tell("solution", { after_attempts: !st.tried ? 0 : st.phase === "retry" ? 1 : st.attempt }); st.shown = true; if (st.phase !== "done") { st.phase = "done"; st.res = st.res || { verdict: "shown", ok: null }; if (o.onDone) o.onDone(st.res); } draw(false); host.querySelectorAll(".nh-sol").forEach(el => { if (!inner(el)) el.classList.add("nh-in"); }); }
      else if (act === "step" || act === "allsteps") {
        const had = Math.max(1, st.steps);
        if (act === "allsteps") st.steps = 9999;
        if (link) link[act === "step" ? "next" : "end"]();
        else showStep(act === "step" ? had : st.use || 0, act === "step" ? had + 1 : 9999);
      }
      else if (act === "smaller") {
        const box = b.nextElementSibling, el = box.querySelector("[data-lent]");
        st.smaller = !st.smaller;
        box.hidden = !st.smaller; b.setAttribute("aria-expanded", String(st.smaller));
        if (st.smaller && !el.dataset.visual && o.visuals) { el.dataset.visual = "lent"; drawVisual(el); }
      }
      else if (act === "view") {
        const box = b.closest(".nh-solx");
        if (o.view) o.view.set(b.dataset.view);   /* the next solution opens the same way */
        st.view = box.dataset.view = b.dataset.view;   /* no redraw: the picture stays where the student left it */
        box.querySelectorAll('[data-act="view"]').forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      }
      else if (act === "uses") { const i = +b.dataset.step; if (besideNow()) showStep(i, st.steps); else { st.use = st.use === i ? null : i; showUse(); } }
      else if (act === "cover" && o.cover) {
        o.cover.set(!o.cover.get()); st.uncovered = false; draw(false);
        const s = host.querySelector('[data-act="cover"]'); if (s) s.focus({ preventScroll: true });
        host.ownerDocument.dispatchEvent(new CustomEvent("nh-cover", { detail: host }));   /* the other cards on the page follow */
      } else if (act === "uncover") { st.uncovered = true; draw(false); const first = host.querySelector(".nh-opt input"); if (first) first.focus({ preventScroll: true }); }
      else if (act === "park" && o.park) { const on = !!o.park.toggle(); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Parked for the morning" : "Park for the morning"; }
      else if (act === "tag" && o.tags) {
        const k = o.tags.get() === b.dataset.tag ? "" : b.dataset.tag;
        o.tags.set(k);
        host.querySelectorAll('[data-act="tag"]').forEach(x => { if (!inner(x)) x.setAttribute("aria-pressed", String(x.dataset.tag === k)); });
      }
      else if (act === "context") {
        st.fold = !st.fold;
        host.querySelector(".nh-q-parent").dataset.folded = String(st.fold);
        b.setAttribute("aria-expanded", String(!st.fold)); b.textContent = FOLD[+st.fold];
      }
      else if (act === "report-open") {
        const box = host.querySelector(":scope > .nh-q-report"), more = b.closest("details");
        if (more) more.open = false;
        if (box) { box.open = true; const s = box.querySelector("summary"); s.focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest" }); }
      }
      else if (act === "doubt" && o.doubt) o.doubt(Object.assign({ seed: o.seed }, answered(st)));
      else if (act === "link" && o.link) copyLink(b);
      else if (act === "report-reason" && o.report) {
        const rs = st.report || (st.report = {});
        rs.reason = rs.reason === b.dataset.reason ? "" : b.dataset.reason;
        host.querySelectorAll('[data-act="report-reason"]').forEach(x => { if (!inner(x)) x.setAttribute("aria-pressed", String(x.dataset.reason === rs.reason)); });
        const go = host.querySelector(':scope > .nh-q-report [data-act="report-send"]'); if (go) go.disabled = !rs.reason;
      }
      else if (act === "report-send" && o.report) sendReport(b);
      else if (act === "pin" && o.togglePin) { const on = !!o.togglePin(); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Pinned" : "Pin"; }
      else if (act === "similar" && o.similar && !st.next) {
        const n = o.similar(null);
        if (!n) return;
        st.next = { uid: n.uid, state: newState() };
        const row = b.closest(".nh-next");
        if (row) row.hidden = true;
        const card = openNext();
        if (card) { card.setAttribute("tabindex", "-1"); card.focus({ preventScroll: true }); card.scrollIntoView({ block: "start" }); }
      }
    });
    /* keyboard: A to E or 1 to 5 pick that option; Enter submits one question, never a whole mock (the mock has no submit here) */
    host.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || inner(e.target) || (e.target && (/^textarea$/i.test(e.target.tagName) || (/^input$/i.test(e.target.tagName) && e.target.type === "text")))) return;   /* typing a word into a note is not picking option A */
      const k = String(e.key || "").toLowerCase(), p = present();
      const pos = /^[a-h]$/.test(k) ? k.charCodeAt(0) - 97 : /^[1-8]$/.test(k) ? +k - 1 : -1;
      if (pos >= 0 && pos < p.options.length && !p.isText && st.phase !== "done" && !o.readonly && !isCovered(q, st, o)) {
        const input = host.querySelector('.nh-opt[data-pos="' + pos + '"] input');
        if (input) { input.click(); e.preventDefault(); }
      }
    });
    draw(false);
    const doc = host.ownerDocument;
    if (o.cover && doc && doc.addEventListener) {
      const follow = e => {
        if (!host.isConnected) doc.removeEventListener("nh-cover", follow);
        else if (e.detail !== host && canCover(q, st, o)) { st.uncovered = false; draw(false); }
      };
      doc.addEventListener("nh-cover", follow);
    }
    return {
      state: st, q, host, submit: () => { if (!mock && st.phase !== "done") submit(); }, response, redraw: () => draw(false), grade: () => Q.grade(q, response(), { attempt: 1 }),
      transfer: () => transferCtl
    };
  }

  return { html, mount, newState, drawButton, answered, hintsOf, keyText, outcomeText, causesOf, typedSlip, visualsOf, withFigure, keyNoteHtml, pictures, rollout, CONF, NUDGE_ONE };
});
