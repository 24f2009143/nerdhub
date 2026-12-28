"use strict";
/* How the browser suites wait, and how much of the size and theme grid they walk. */

const FAST = process.env.NH_SWEEP === "fast";

/* in the page: true once nothing has changed for `quiet` ms and no script or stylesheet is loading, or after `most` ms */
const REST = `(quiet, most) => new Promise(done => {
  const start = performance.now(), loading = new Set(); let last = start;
  const touch = () => { last = performance.now(); };
  const watch = n => { if (n.nodeType === 1 && (n.tagName === "SCRIPT" ? n.src : n.tagName === "LINK" && n.rel === "stylesheet")) { loading.add(n); for (const e of ["load", "error"]) n.addEventListener(e, () => { loading.delete(n); touch(); }); } };
  const seen = new MutationObserver(list => { touch(); for (const m of list) m.addedNodes.forEach(watch); });
  seen.observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  (function look() {
    const now = performance.now();
    if (now - start < most && (loading.size || document.readyState !== "complete" || now - last < quiet)) return setTimeout(look, 10);
    seen.disconnect(); done(true);
  })();
})`;

/** settle(ms): instead of sleep(ms) after a click or a change of address. It never waits longer than ms, and usually far less.
 * A test that something does NOT happen, or that times an animation, still needs its own fixed wait. */
const pacer = (ev, quiet = 60) => most => ev(`(${REST})(${quiet},${most})`);

/** two drawn frames: a page that builds itself in one go, and marks what it still fetches, is there after them */
const frames = ev => () => ev("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))");

/** every size and every theme once ([w1, light], [w2, dark]); each with each under `verify-nerdhub.sh --full` or when a suite is run by hand */
const sweep = (sizes, themes) => sizes.flatMap((s, i) => themes.filter((_, j) => !FAST || j === i % themes.length).map(t => [s, t]));

/** the same, inside a loop over the sizes: the themes that go with this one */
const themesAt = (size, sizes, themes) => sweep(sizes, themes).filter(x => x[0] === size).map(x => x[1]);

/** the part of a list that round i of n takes: every item gets a turn in one round. All of it in each round outside fast mode */
const turn = (list, i, n) => (FAST ? list.filter((_, j) => j % n === i % n) : list);

/* A faster clock for a page that is full of transitions. Every clock the page reads (performance.now, Date.now, timers, animation
 * frames, CSS animations) runs `rate` times faster together, so a 280 ms transition still takes 280 ms as the page and the checks
 * measure it. Computing does not speed up, so it counts `rate` times over: never use it on a page whose checks time a response.
 * NH_CLOCK=1 runs in real time. Call before the first navigation. */
const RATE = Number(process.env.NH_CLOCK) || 3;
const CLOCK = `rate => {
  const now = performance.now.bind(performance), day = Date.now.bind(Date), t0 = now(), d0 = day();
  const later = window.setTimeout.bind(window), every = window.setInterval.bind(window), frame = window.requestAnimationFrame.bind(window);
  const scaled = t => t0 + (t - t0) * rate;
  performance.now = () => scaled(now());
  Date.now = () => Math.floor(d0 + (day() - d0) * rate);
  window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / rate, ...a);
  window.setInterval = (f, ms, ...a) => every(f, (ms || 0) / rate, ...a);
  window.requestAnimationFrame = f => frame(t => f(scaled(t)));
}`;
async function fastClock(send, rate = RATE) {
  if (rate === 1) return;
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `(${CLOCK})(${rate})` });
  await send("Animation.enable");
  await send("Animation.setPlaybackRate", { playbackRate: rate });
}

module.exports = { FAST, fastClock, frames, pacer, sweep, themesAt, turn };
