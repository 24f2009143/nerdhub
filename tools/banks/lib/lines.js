'use strict';
// Reading worked steps by the sentence. A family says every sentence that is true of each state, with that state's own numbers in it. A step
// that writes one is tied to the state; one with any other number in it matches nothing, so its numbers are left over and the step is refused.
const { plain } = require('./viz-text');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* spaces never matter, and a sentence may go on: only its closing full stop is dropped */
const pattern = (s) => esc(plain(s).trim().replace(/\.$/, '')).replace(/\s+/g, '\\s*').replace(/,(?!\\)/g, ',\\s*').replace(/(\\[+*]|[=/≈×<>]|(?<=\d)-(?=\d))/g, '\\s*$1\\s*');
const EDGE = '(?![\\w]|[.,]?\\d|\\s*[+×*/=≈^])';

/** @param {function(object, number): string[]} linesOf the sentences of a state: line(state, its index) */
function claimLines(run, { from, to, claim }, linesOf) {
  const last = run.states.length - 1, all = [];
  run.states.forEach((s, i) => { for (const l of linesOf(s, i) || []) if (l) all.push([l, i]); });
  const at = new Map();
  for (const [l, i] of all) at.set(l, (at.get(l) || []).concat(i));
  for (const [l, where] of [...at].sort((a, b) => b[0].length - a[0].length)) {
    /* true of the state the step ends on or of one it passes; a sentence about the start holds for the first step */
    const here = where.some((i) => (i > from && i <= to) || i === to || (i === 0 && from <= 0));
    let uses = 0;
    /* said twice where it is true once: the second is about something else */
    if (here) claim(new RegExp(`(?<![\\w.])${pattern(l)}${EDGE}`), () => (where.every((i) => i === 0) ? null : ++uses <= where.length));
  }
  return last;
}
module.exports = { claimLines };
