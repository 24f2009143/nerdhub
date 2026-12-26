'use strict';

const letterOf = (index) => String.fromCharCode(65 + index);

// Code is never typeset as maths: a fenced block, or a run of backticks closed by the next run of the same length (so
// ``a ` inside`` works). A run left open hides nothing, and a span does not cross a blank line.
const CODE_BLOCK = /^[ \t]*```[ \t]*[\w+-]*[ \t]*$[\s\S]*?^[ \t]*```[ \t]*$/gm;
const CODE_SPAN = /(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g;

// Outside code, `\$` is a literal dollar. Display math uses `$$` pairs, inline math uses single `$` pairs; both must come in pairs.
function dollarsBalanced(text) {
  // a space stands in for the code, so the dollars on its two sides do not run together into `$$`
  const t = text.replace(CODE_BLOCK, ' ').replace(CODE_SPAN, ' ').replace(/\\\$/g, '');
  const display = (t.match(/\$\$/g) || []).length;
  const inline = (t.replace(/\$\$/g, '').match(/\$/g) || []).length;
  return display % 2 === 0 && inline % 2 === 0;
}

// A bank writes a minus sign that opens a table cell as `\-`, so Markdown does not read a list. The engine's small Markdown has
// no such escape, so the backslash would show. Code and maths keep every backslash they were written with.
const unescapeMinus = (text) => String(text).split(/(```[\s\S]*?```|`[^`]*`|\$\$[\s\S]+?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$)/)
  .map((part, i) => (i % 2 ? part : part.replace(/\\-/g, '-'))).join('');

module.exports = { letterOf, dollarsBalanced, unescapeMinus };
