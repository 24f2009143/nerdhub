"use strict";
/* Labels that leave a drawing or the box they stand in. Drawings use one fixed-width font, 0.6 of its size a character, so no browser is needed.
 *   misfits(svg) → ["Made so far: ...", ...]   svg: one state of a picture, as the player writes it, 360 wide */
const attr = (tag, name) => Number((new RegExp(" " + name + '="([^"]*)"').exec(tag) || [])[1]);
const plain = t => t.replace(/&(?:amp|lt|gt|quot|#\d+|#x[\da-f]+);/gi, "x");
function misfits(svg, width = 360) {
  const boxes = [...svg.matchAll(/<rect [^>]*>/g)].map(m => ({ x: attr(m[0], "x"), y: attr(m[0], "y"), w: attr(m[0], "width"), h: attr(m[0], "height") })), out = [];
  for (const [, tag, text] of svg.matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)) {
    const x = attr(tag, "x"), y = attr(tag, "y"), wide = 0.6 * attr(tag, "font-size") * [...plain(text)].length, side = /text-anchor="(\w+)"/.exec(tag)[1];
    const from = side === "start" ? x : side === "end" ? x - wide : x - wide / 2;
    const own = boxes.filter(b => x >= b.x && x <= b.x + b.w && y > b.y && y < b.y + b.h).sort((a, b) => a.w - b.w)[0] || { x: 0, w: width };
    if (from < own.x - 0.5 || from + wide > own.x + own.w + 0.5 || from < -0.5 || from + wide > width + 0.5) out.push(plain(text));
  }
  return out;
}
module.exports = { misfits };
