"use strict";
/* The small parts the /iitm-bs/ guides are written with. */
const { SOURCES } = require("../degree/facts");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = html => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

/** a table that scrolls inside its own box on a phone; the first cell of each row is its heading */
function table(caption, head, rows) {
  return `<div class="dg-table" role="region" aria-label="${esc(plain(caption))}" tabindex="0"><table><caption>${caption}</caption><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>` +
    rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join("")}</tr>`).join("") + "</tbody></table></div>";
}
/** a link to the document a number was read from */
function src(key, text) {
  if (!SOURCES[key]) throw Error("degree pages: no source " + key);
  return `<a class="dg-src" data-source="${key}" href="${SOURCES[key][1]}" rel="noopener">${text || SOURCES[key][0]}</a>`;
}
const stats = list => `<dl class="dg-stats">${list.map(([v, l]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const note = html => `<p class="dg-note">${html}</p>`;
/** who is speaking. An office on the record, or students whose names and words we left out. The label is part of the text, so it survives without styles. */
const said = (kind, usual) => (html, label = usual) => `<div class="dg-said dg-${kind}"><p class="dg-who">${label}</p>${html}</div>`;
const official = said("official", "Official IITM statement"), students = said("students", "Student reports, names removed");
const go = (href, label) => `<p><a class="dg-go" href="${href}">${label} →</a></p>`;
module.exports = { esc, plain, table, src, stats, note, official, students, go };
