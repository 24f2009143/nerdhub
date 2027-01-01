'use strict';
/** a text as a reader reads it: the marks of Markdown and TeX gone, the words and numbers left as they are */
const plain = (t) => String(t == null ? '' : t).replace(/\\bmod\b/g, 'mod').replace(/\\to\b|\\rightarrow\b/g, '→').replace(/\\approx\b/g, '≈').replace(/\\times\b/g, '×').replace(/[$`]/g, '').replace(/\\[,;! ]/g, ' ').replace(/−/g, '-').replace(/[ \t]+/g, ' ');
module.exports = { plain };
