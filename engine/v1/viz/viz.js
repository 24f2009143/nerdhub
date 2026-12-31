/* A picture that runs beside one question's own worked steps.
 *
 * The bank gives the inputs only: {kind, input, ask, at}. A simulator (viz/kernels/<kind>.js) computes every state from them, here and in the
 * build alike, and the build refuses an entry whose source, key or steps disagree with it (tools/banks/lib/viz.js). Nothing in this file
 * knows a subject. A new family is a new file in viz/kernels/ and its reader in tools/banks/viz/: no list, loader or player changes.
 *
 *   kernel(kind, {version, run(input, ask)})   run() returns {title, height, states, draw(state, pen)}; a state holds at least
 *                                              {say, tel}: the state in words, and [[label, value], ...] read under the picture
 *   at[k]                                      the state worked step k ends on, so one position drives the picture and the working */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.viz = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const kernels = {}, items = {};
  const BEAT = 640;   /* ms a state stays while a step plays */
  const kernel = (kind, def) => { kernels[kind] = def; };
  /** called by pyqs/<exam>/viz/<topic>.js */
  const add = (exam, topic, list) => { items[exam + "|" + topic] = list; };

  /** the entry as a player block (surfaces/_blocks.js); null when this simulator is not the one the build checked it with */
  function model(item, pen) {
    const k = item && kernels[item.kind];
    if (!k || k.version !== item.v) return null;
    const run = k.run(item.input, item.ask);
    if (run.states.length !== item.n) return null;
    return { t: "player", exact: item.kind, title: run.title, frames: run.states.map(s => pen.frame(s.say, () => run.draw(s, pen), s.tel, s.ask, run.height)) };
  }
  /**
   * The picture of one question, fetched the first time a solution asks for it.
   * @returns {Promise<?{at: number[], block: object}>} null: there is none this page can trust, so the card falls back
   */
  async function open(app, q, pen) {
    const key = q.exam + "|" + q.topic;
    if (!items[key]) {
      const url = app.data.packUrl(app.data.topicMeta(q.topic), q.exam + "/viz", q.topic + ".js");
      if (!await app.loadData(url.slice(app.data.siteBase.length))) return null;
    }
    const item = (items[key] || {})[q.id];
    /* a question and its picture are two files: one of them can be an older saved copy */
    if (!item || item.fp !== q.viz || item.at.length !== q.sol.steps.length) return null;
    if (!kernels[item.kind]) await app.files(["viz/kernels/" + item.kind]);
    const block = model(item, pen);
    return block && { at: item.at, block };
  }

  /** the step a state belongs to: the first that ends at or after it, or the last of several that end on it */
  function stepAt(at, i) {
    let k = 0;
    while (k < at.length - 1 && at[k] < i) k++;
    while (k < at.length - 1 && at[k] === i && at[k + 1] === i) k++;
    return k;
  }
  /**
   * Tie a player to the worked steps: one position, moved from either side.
   * @param {{player: Element, at: number[], memo: object, show: function(number): void, steps: function(): Element[], ready: function(object): void}} o
   *   player: the block, after _blocks.js mounted it (.nhGo moves it); show(k) opens and marks step k on the card; ready() is given the controls before the first of them
   * @returns {{next: function(): void, end: function(): void, frame: function(number): void, step: function(): number}}
   */
  function link(o) {
    const { player: w, at, memo } = o, win = w.ownerDocument.defaultView, last = at.length - 1;
    let step = Math.min(memo.step || 0, last), timer = 0, mine = false, told = 0;
    const pos = () => +w.dataset.i;
    const still = () => !w.offsetParent || !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const stop = () => { win.clearInterval(timer); timer = 0; };
    const go = (i, instant) => { mine = true; w.nhGo(i, instant); mine = false; };
    /* one voice: the state is read out once the picture rests, not at every state it passes */
    const voice = w.ownerDocument.createElement("p");
    voice.className = "nh-sr"; voice.setAttribute("aria-live", "polite");
    w.after(voice);
    const quiet = () => { const c = w.querySelector('[data-r="caption"]'); if (c) c.removeAttribute("aria-live"); };
    const tell = () => {
      win.clearTimeout(told);
      told = win.setTimeout(() => { const c = w.querySelector('[data-r="caption"]'); if (c && !timer) voice.textContent = "Step " + (step + 1) + ". " + c.textContent; }, 500);
    };
    const mark = moved => {
      memo.step = step;
      o.show(step);
      tell();
      if (!moved) return;
      /* where the picture is pinned above the working, the step it moved to is brought out from under it */
      const box = el => (el ? el.getBoundingClientRect() : null), li = o.steps()[step], r = box(li), p = box(w.closest(".nh-solx-vis"));
      if (!p || p.left > r.left + 40) return;
      /* the button for the next step is kept in reach too, clear of the bar a phone has along the bottom */
      const more = li.closest(".nh-sol").querySelector('[data-act="step"]'), end = more ? box(more).bottom : r.bottom;
      const floor = Math.min(win.innerHeight, ...Array.from(w.ownerDocument.querySelectorAll(".nh-bottom, .nh-qnav"), box).filter(b => b.height && win.innerHeight - b.bottom < 2).map(b => b.top));
      const room = r.top - p.bottom - 12, by = room < 0 ? room : Math.max(0, Math.min(end - floor + 12, room));
      if (by) win.scrollBy({ top: by, behavior: still() ? "auto" : "smooth" });
    };
    /* forward one state at a time, so the way there is seen; anything else is one move */
    function play(to) {
      stop();
      if (still() || to <= pos() + 1) { go(to, still()); return; }
      go(pos() + 1);
      timer = win.setInterval(() => {
        if (!w.isConnected) { stop(); return; }
        go(pos() + 1);
        if (pos() >= to) { stop(); tell(); }
      }, BEAT);
    }
    const seek = k => { step = k; play(at[k]); mark(false); };
    const ctl = {
      next() { if (step < last) { if (timer) { stop(); go(at[step], true); } step++; play(at[step]); mark(true); } },
      end() { stop(); step = last; go(at[last], true); mark(true); },
      step: () => step,
      /** the player drew state i: moved by its own controls, the working follows */
      frame(i) {
        quiet();
        if (mine) return;
        stop();
        step = stepAt(at, i);
        mark(false);
      }
    };
    o.steps().forEach((li, k) => {
      const b = w.ownerDocument.createElement("button");
      b.type = "button"; b.className = "nh-step-go nh-no-print"; b.setAttribute("aria-label", "Show step " + (k + 1) + " in the picture");
      b.addEventListener("click", () => seek(k));
      li.prepend(b);
      li.addEventListener("click", e => { if (!e.target.closest("button, a, summary, input") && !String(win.getSelection && win.getSelection())) seek(k); });
    });
    /* paper gets the end of the story */
    let was = null;
    const before = () => { if (!w.isConnected) return off(); was = pos(); stop(); go(at[last], true); }, after = () => { if (was !== null) go(was, true); was = null; };
    const off = () => { win.removeEventListener("beforeprint", before); win.removeEventListener("afterprint", after); };
    win.addEventListener("beforeprint", before); win.addEventListener("afterprint", after);
    quiet();
    if (o.ready) o.ready(ctl);
    if (memo.seen) o.show(step);
    else { memo.seen = true; play(at[0]); mark(false); }
    return ctl;
  }
  /** Draw it in `el` and tie it to the card (steps, show and link of surfaces/_qcard.js). Rejects when there is no picture to trust, and the card goes on without it. */
  async function mount(app, q, el, memo, card, put, pen) {
    const [pic] = await Promise.all([open(app, q, pen), app.files(["_motion", "_blocks"])]);
    if (!pic) throw new Error("no picture");
    if (!el.isConnected) return;
    let tied = null;
    put(el, [pic.block], memo, true, i => { if (tied) tied.frame(i); });
    tied = link({ player: el.firstElementChild, at: pic.at, memo, steps: card.steps, show: card.show, ready: card.link });
  }
  return { kernel, kernels, add, items, model, open, link, mount, stepAt, BEAT };
});
