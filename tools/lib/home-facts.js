"use strict";
/* The two numbers on the front page that come from private data: how the newest End Term papers matched earlier ones (each exam's
 * backtest.js, matched by hand) and how many official keys the Key Ledger disputes. They are written into the built front page only,
 * from the files that build publishes, so they cannot drift from the pages they describe. A build without the packs keeps the words
 * that index.html holds, which claim no number. */
const vm = require("node:vm");

const KINDS = { direct: "Same pattern, new numbers or names", twist: "Same core, one change", multi: "Two or more earlier patterns joined", new: "Not asked before" };

/** marks of the newest End Term papers by kind of match, or null when no exam has the data */
function matches(tree, exams) {
  const marks = { direct: 0, twist: 0, multi: 0, new: 0 };
  let questions = 0, subjects = 0;
  for (const e of exams.filter(e => e.exam === "et")) {
    const file = e.dir + "/js/data/backtest.js";
    if (!tree.exists(file)) continue;
    const APP = { data: {} };
    vm.runInNewContext(tree.read(file), { APP });
    const items = APP.backtest?.items;
    if (!items?.length) continue;
    subjects++;
    for (const item of items) {
      if (!(item.cat in marks) || !(item.marks >= 0)) throw Error(file + ": unknown kind of match or marks: " + item.cat + " " + item.marks);
      marks[item.cat] += item.marks;
      questions++;
    }
  }
  return questions ? { marks, questions, subjects } : null;
}

/** whole percentages that add to 100: the largest remainders take the spare points */
function shares(values) {
  const total = values.reduce((a, b) => a + b, 0), raw = values.map(v => 100 * v / total), out = raw.map(Math.floor);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - out.reduce((a, b) => a + b, 0)).forEach(([, i]) => out[i]++);
  return out;
}

function proofBlock({ marks, questions, subjects }) {
  const kinds = Object.keys(KINDS), values = kinds.map(k => marks[k]), pct = shares(values), seen = 100 - pct[kinds.indexOf("new")];
  return '<p class="proof__big"><b>' + seen + '<small>%</small></b> <span>of the marks had an earlier match.</span></p>\n' +
    '      <div class="proof__bar" aria-hidden="true">' + kinds.map((k, i) => '<i data-k="' + k + '" style="flex-grow:' + values[i] + '"></i>').join("") + "</div>\n" +
    '      <ul class="proof__key">\n' + kinds.map((k, i) => '        <li data-k="' + k + '"><b>' + pct[i] + "%</b> " + KINDS[k] + "</li>\n").join("") + "      </ul>\n" +
    '      <p class="proof__note">' + questions.toLocaleString("en-IN") + " questions in the newest End Term papers of " + subjects +
    " subjects, each matched by hand against the papers before it. Past weight is no promise about the next paper.</p>";
}

const ledgerWords = n => "We found <b>" + n.toLocaleString("en-IN") + "</b> past questions where the official key is wrong, or leaves out a right answer.";

/** replace what stands between <!-- build:name --> and its end; a page without the pair is a mistake, not a silent skip */
function fillBlock(html, name, body) {
  const a = "<!-- build:" + name + " -->", b = "<!-- end build:" + name + " -->", from = html.indexOf(a), to = html.indexOf(b);
  if (from < 0 || to < from) throw Error("index.html: no build:" + name + " block");
  return html.slice(0, from + a.length) + body + html.slice(to);
}

/** the front page with its built numbers; data that is not there leaves the page's own words */
function homeFacts(html, tree, exams) {
  const found = matches(tree, exams), keys = require("./key-ledger").readEntries(tree, exams).length;
  if (found) html = fillBlock(html, "proof", "\n      " + proofBlock(found) + "\n      ");
  if (keys) html = fillBlock(html, "ledger", ledgerWords(keys));
  return html;
}

module.exports = { homeFacts, matches, shares };
