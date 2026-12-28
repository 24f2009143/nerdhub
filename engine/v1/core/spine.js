/* One course, several exam pages. Each page keeps its own progress under its own key; this file lets a page start from what the student
 * has already shown on the others. A lesson that two pages share is listed once in tools/spines/<subject>.json, and the build turns that
 * into the page's own manifest.spine:
 *   { views: [{ exam: "q2", keys: ["nerdhub:<slug>:v1"], owner: "nerdhub:<slug>:sync-uid",
 *               links: [{ from: ["pca:s1"], to: ["et-pca:covariance-matrix"], learnt: ["pca:covariance"], teaches: ["et-pca:covariance"] }] }] }
 * from/to are lesson read keys, learnt/teaches are concept keys, both as core/store.js saves them.
 *
 * Other pages' stores are only read. What is taken is written into this page's own store in the ordinary shape, so practice (adapt.js),
 * merging (merge.js) and sync see nothing new. Rules:
 *  - a lesson read there counts as read here once every lesson it stands for was read; a lesson read here is never changed
 *  - a concept with evidence of its own here is never changed; one without takes the other page's knowledge, marked `via`, until the
 *    student answers here (adapt.update writes a fresh record, without the mark)
 *  - past answers are never copied: a past question belongs to one exam
 *  - after "Erase progress" only what is learnt later is taken (prefs.spineFrom)
 *  - progress of another account on a shared computer is never taken */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("./" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.spine = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);

  /** a saved state in the engine's shape. One older page files lessons under topics[<id>].read, with no time of reading */
  function shape(state) {
    const s = obj(state);
    if (s.read || !s.topics) return { read: obj(s.read), bkt: obj(s.bkt), savedAt: num(s.savedAt) };
    const read = {};
    Object.keys(obj(s.topics)).forEach(t => Object.keys(obj(obj(s.topics[t]).read)).forEach(k => { if (s.topics[t].read[k]) read[t + ":" + k] = 1; }));
    return { read, bkt: {}, savedAt: num(s.savedAt) };
  }

  /**
   * What another page's progress adds to this one. Pure.
   * @param {object} mine this page's state @param {object} theirs the other page's saved state @param {object} view one of manifest.spine.views
   * @param {number} [since] take nothing learnt before this time
   * @returns {?{read: Object<string, number>, bkt: Object<string, object>}} null when it adds nothing
   */
  function project(mine, theirs, view, since) {
    const S = shape(theirs), at = num(since), read = {}, bkt = {};
    const myRead = obj(obj(mine).read), myBkt = obj(obj(mine).bkt);
    /* the older pages save 1 for "read": the time of their last save stands in for it */
    const when = k => (num(S.read[k]) > 1 ? S.read[k] : S.savedAt || 1);
    obj(view).links.forEach(l => {
      if (l.from.length && l.from.every(k => own(S.read, k))) {
        const t = Math.max(...l.from.map(when));
        if (t >= at) l.to.forEach(k => { if (!own(myRead, k)) read[k] = Math.max(t, read[k] || 0); });
      }
      const seen = (l.learnt || []).map(k => S.bkt[k]).filter(r => r && typeof r.p === "number" && num(r.t) >= at && num(r.n) > 0);
      if (!seen.length) return;
      const n = seen.reduce((a, r) => a + r.n, 0);
      const rec = { p: seen.reduce((a, r) => a + r.p * r.n, 0) / n, h: Math.min(...seen.map(r => num(r.h) || 4)), t: Math.max(...seen.map(r => r.t)), n, streak: 0, miss: 0, via: view.exam };
      (l.teaches || []).forEach(k => {
        const have = myBkt[k];
        if (have && (!have.via || num(have.t) >= rec.t)) return;
        if (!bkt[k] || bkt[k].t < rec.t) bkt[k] = rec;
      });
    });
    return Object.keys(read).length || Object.keys(bkt).length ? { read, bkt } : null;
  }

  /** put one page's progress into the store; true when it added anything */
  function take(store, theirs, view) {
    const add = project(store.get(), theirs, view, obj(store.get().prefs).spineFrom);
    if (!add) return false;
    store.update(s => { Object.assign(s.read, add.read); Object.keys(add.bkt).forEach(k => { s.bkt[k] = Object.assign({}, add.bkt[k]); }); });
    return true;
  }

  /**
   * On opening a page: take what this device's other exam pages of the course hold.
   * @param {object} store @param {object} spine manifest.spine @param {{getItem: function, setItem: function}} storage @param {string} [ownerKey] who this page's progress belongs to
   */
  function pull(store, spine, storage, ownerKey) {
    const get = k => { try { return k ? storage.getItem(k) : null; } catch { return null; } };
    let got = false;
    (obj(spine).views || []).forEach(view => {
      const theirs = get(view.owner), mine = get(ownerKey);
      if (theirs && mine && theirs !== mine) return;
      const raw = (view.keys || []).map(get).find(Boolean);
      if (!raw) return;
      let state = null;
      try { state = JSON.parse(raw); } catch { return; }   /* damaged: that page mends its own */
      const empty = !["ans", "read", "bkt", "flash", "pins"].some(k => Object.keys(obj(store.get()[k])).length);
      if (!take(store, state, view)) return;
      got = true;
      /* everything here now came from that account's progress, so signing in as another one is asked about */
      if (empty && theirs && !mine && ownerKey) try { storage.setItem(ownerKey, theirs); } catch { /* blocked */ }
    });
    return got;
  }
  /** erase and start again: nothing learnt before now comes back from the other pages */
  function reset(store, now) { store.reset(); store.update(s => { s.prefs.spineFrom = now; }); }

  /* ---------- the cold check of a lesson met before ---------- */
  const PASS = 3;
  const recallKey = (topic, section) => "recall:" + topic + ":" + section;
  /**
   * Where a cold check stands. One miss is mended on the spot; a second one means the lesson is what is needed.
   * @param {boolean[]} marks each answer so far @param {number} [of] how many are asked
   * @returns {"ask"|"rescue"|"pass"|"learn"} the next thing to show
   */
  function recallState(marks, of) {
    const total = of || PASS, miss = marks.filter(x => !x).length;
    if (miss > 1 || (miss && total < 2)) return "learn";
    if (marks.length && !marks[marks.length - 1] && marks.length < total) return "rescue";
    return marks.length >= total ? "pass" : "ask";
  }
  /** the spacing is the flashcards' own (select.js), kept under one key a lesson, so it merges and syncs as they do */
  function recallSave(store, topic, section, ok, now) {
    const S = dep("select"), k = recallKey(topic, section);
    store.update(s => { s.flash[k] = { box: S.nextBox(s.flash[k], ok), t: now }; });
  }
  /** lessons whose cold check has come round again, longest waiting first: [{topic, section, title}] */
  function recallDue(state, toc, now) {
    const S = dep("select"), flash = obj(obj(state).flash), read = obj(obj(state).read), out = [];
    Object.keys(obj(toc)).forEach(t => (toc[t].sections || []).forEach(s => {
      if (!s.recall || !own(read, S.readKey(t, s.id))) return;
      const f = flash[recallKey(t, s.id)], since = f ? num(f.t) : num(read[S.readKey(t, s.id)]);
      if (f ? S.isDue(f, now) : now - since >= 864e5) out.push({ topic: t, section: s.id, title: s.title, since });
    }));
    return out.sort((a, b) => a.since - b.since);
  }

  return { project, take, pull, reset, shape, recallKey, recallState, recallSave, recallDue };
});
