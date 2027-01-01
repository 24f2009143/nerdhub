'use strict';
// Reads questions and worked steps about a table for engine/v1/viz/kernels/highlighted-table.js.
// readings() lists every input this family can read off a question, each whole; an entry has to be one of them, and to ask what the question asks.
const { claimLines } = require('../lib/lines');
const { plain } = require('../lib/viz-text');

const clean = (s) => s.replace(/\*\*|\*|`/g, '').replace(/\\_/g, '_').trim();
/* a plain number is a number; "4,000", "35%" and "~700" stay as they are written */
const value = (s) => (String(+s) === s ? +s : s);
const numeric = (v) => typeof v === 'number' || /^~?-?[\d,]*\.?\d+%?$/.test(v);
/** every table in the text: {corner, cols, rows, cells, at} */
function tablesIn(hay) {
  const out = [], lines = hay.split('\n');
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) continue;
    const cut = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(clean), head = cut(lines[i]), body = [];
    let j = i + 2;
    for (; j < lines.length && /^\s*\|/.test(lines[j]); j++) body.push(cut(lines[j]));
    out.push({ corner: head[0], cols: head.slice(1), rows: body.map((r) => r[0]), cells: body.map((r) => r.slice(1).map(value)), at: i, before: lines.slice(0, i).join('\n') });
    i = j - 1;
  }
  const seen = new Set();
  return out.filter((t) => { const k = JSON.stringify([t.corner, t.cols, t.rows, t.cells]); return !seen.has(k) && seen.add(k); });
}
const column = (t, re) => { if (re.test(t.corner)) return t.rows.map(value); const j = t.cols.findIndex((c) => re.test(c)); return j < 0 ? null : t.cells.map((r) => r[j]); };
const named = (l, k) => Object.fromEntries(l.map((x, i) => [x, k[i]]));
const whole = (t) => t.cells.every((r) => r.every((v) => typeof v === 'number'));
/** a list in the code: y_true = [...] */
const codeList = (hay, re) => { const m = new RegExp('(?<![\\w])' + re + "\\s*=\\s*(?:np\\.array\\()?\\[([^\\]]*)\\]", 'i').exec(hay); return m ? m[1].split(',').map((x) => value(x.trim().replace(/^['"]|['"]$/g, ''))).filter((x) => x !== '') : null; };
const text = (l) => l.map(String);

const STATS = ['Multiple R', 'R Square', 'Adjusted R Square', 'Standard Error', 'Observations'];
/** what a regression printout says: one entry a model, {name, facts, blanks: {X4: 'F'}, inputs: [names of its predictors]} */
function models(hay, tables) {
  const marks = [...hay.matchAll(/(?:^|\n)\**\s*(?:Picture-\d: [^\n]*?)?(Model-\d)\b[^\n]*/g)].map((m) => ({ name: m[1], from: m.index, line: m[0] }));
  const heads = marks.length ? marks : [{ name: '', from: 0, line: '' }], list = {};
  heads.forEach((h, i) => {
    const part = hay.slice(h.from, i + 1 < heads.length ? heads[i + 1].from : undefined), m = (list[h.name] = list[h.name] || { name: h.name, facts: {}, blanks: {}, inputs: null });
    for (const s of STATS) { const x = new RegExp(`(?<!Adjusted |\\w)${s} = (-?[\\d.]+)(?=,|\\s|$)`).exec(part); if (x) m.facts[s] = +x[1]; }
    const vs = /Model-\d:\s*([\w ]+?) vs ([\w ]+?)\**\s*(?:\n|$)/i.exec(h.line); if (vs) m.inputs = [vs[2].trim()];
    const of = /Regression of “([^”]+)”(.*)$/.exec(h.line.trim()); if (of) m.inputs = [...of[2].matchAll(/“([^”]+)”/g)].map((y) => y[1]);
    for (const t of tablesIn(part)) {
      if (t.rows.includes('Residual')) t.rows.forEach((r, a) => t.cols.forEach((c, b) => { const v = t.cells[a][b], k = c === 'F' ? 'F' : r + ' ' + c; if (c === 'Significance F') { if (numeric(v)) m.p = v; } else if (typeof v === 'number') m.facts[k] = v; else if (/^[A-Z]\d\b/.test(v)) m.blanks[v.slice(0, 2)] = k; }));
      if (t.corner === 'Metric') t.rows.forEach((r, a) => { if (STATS.includes(r) && typeof t.cells[a][0] === 'number') m.facts[r] = t.cells[a][0]; });
      if (t.cols.includes('t Stat')) t.rows.forEach((r, a) => { const g = (c) => t.cells[a][t.cols.indexOf(c)]; if (/^[A-Z]\d$/.test(g('t Stat'))) { m.blanks[g('t Stat')] = 't Stat'; m.row = { Coefficient: g('Coefficients'), 'Standard Error': g('Standard Error') }; } });
    }
    const sf = /Regression Significance F = ([\d.]+)/.exec(part); if (sf) m.p = +sf[1];
  });
  return Object.values(list);
}
const SHARED = ['Total SS', 'Total df', 'Observations'];
/** the facts a question about one model may use: its own, and what models on the same data share */
function factsFor(hay, tables, label, stem) {
  const all = models(hay, tables), one = /Model-\d/.exec(stem), m = (label && all.find((x) => label in x.blanks)) || (one && all.find((x) => x.name === one[0])) || (all.length === 1 && all[0]);
  const same = /same (?:collected )?data/.test(hay);
  return { m, all, same };
}
const ASKED = [[/total linear variability/, 'R Square'], [/Adjusted R-Square/, 'Adjusted R Square'], [/Sum of Squares - Residuals/, 'Residual SS'], [/F-statistic/, 'F'], [/total sample size/, 'Observations']];

/** the class a metric is about, as the table names it */
function classOf(said, names) {
  const neg = names.find((x) => /^(?:not\b|non|un|0$|negative|fail)/i.test(x)), pos = names.length === 2 ? names.find((x) => x !== neg) : undefined, low = (x) => x.toLowerCase();
  const hit = names.find((x) => low(x) === low(said)) || names.find((x) => low(x) === 'class ' + low(said));
  return hit || (/^(?:1|positive|)$/i.test(said) ? pos : /^(?:0|negative)$/i.test(said) ? neg : undefined);
}
/** what the question wants to know about classes called `names` */
function classAsks(stem, hay, names) {
  const s = stem.replace(/\((?:note|hint)[\s\S]*$/i, '').replace(/\b(?:note|hint):[\s\S]*$/i, ''), c = (x) => classOf(x, names), out = [], put = (k, x) => { if (x) out.push(k + ' of ' + x); };
  const tail = /(?:class|label \(class\))[\s-]*[“"]?(\w+)\b/i.exec(s.replace(/positive class|negative class/gi, '').replace(/class label/gi, '')), near = /(?:predict(?:ing)?|for)(?: the| a| an)? [“"]?(\w+?)(?:[’']s)?[”"]?(?= ?[?(]| ?$| \()/i.exec(s.trim()), sign = /(positive|negative)[”"]? class|[“"](positive|negative) class/i.exec(s), verb = /will (pass|fail) the course/i.exec(s);
  const who = (sign && c(sign[1] || sign[2])) || (verb && c(verb[1])) || (tail && c(tail[1])) || (near && c(near[1])) || undefined;
  const count = /(True|False) (Positive|Negative)s?/i.exec(s);
  if (count) { put((count[1] + ' ' + count[2] + 's').toLowerCase(), tail || names.length > 2 ? who : c('1')); return out; }
  if (/highest value of (Recall|Precision)/i.test(s)) return ['highest ' + /highest value of (Recall|Precision)/i.exec(s)[1].toLowerCase()];
  if (/precision, Recall, and accuracy/i.test(s)) return ['macro'];
  if (/sensitivity/i.test(s)) put('recall', c('1'));
  else if (/specificity/i.test(s)) put('specificity', c('1'));
  else if (/f1_score/.test(s)) put('F1', who || c('1'));
  else if (/recall/i.test(s)) put('recall', who || c('1'));
  else if (/precision/i.test(s)) put('precision', who || c('1'));
  else if (/accuracy/i.test(s)) out.push('accuracy');
  else if (/confusion[ _]matrix/.test(s)) out.push('matrix');
  return out;
}

/** every [input, asks] this question gives */
function readings(q, hay) {
  const stem = plain(q.stem), tables = tablesIn(hay), out = [], put = (input, asks) => { for (const a of [].concat(asks)) if (a) out.push([input, a]); };
  const both = (l) => l.flatMap((a) => (/^(?:true|false) |matrix|macro|highest/.test(a) ? [a] : [a, a + ' %']));
  const code = [codeList(hay, 'y_(?:true|test)'), codeList(hay, 'y_pred')];
  for (const t of tables) {
    /* counts by class */
    const first = /^(Actual|Predict\w*|True)/i.exec(t.corner) || (t.rows.every((r) => /^(?:Actual|Predict\w*) /.test(r)) && /^\w+/.exec(t.rows[0]));
    if (first && whole(t) && t.rows.length === t.cols.length && t.rows.length > 1) {
      const names = t.rows.map((r) => r.replace(/^(?:Actual|Predict\w*|True)\s+/i, ''));
      put({ table: { rows: t.rows, cols: t.cols, cells: t.cells }, down: first[1] || first[0] }, both(classAsks(stem, hay, names)));
    }
    /* counts in two ways */
    if (!first && whole(t) && /contingency|categorical variables|[Cc]hi-[Ss]quare/.test(hay) && t.rows.length > 1 && t.cols.length > 1 && t.rows.every((r) => !/^\d/.test(r))) {
      const input = { table: { rows: t.rows, cols: t.cols, cells: t.cells }, test: (/independen(?:ce|t)/.exec(hay) || /chi-square/i.exec(hay) || ['two-way'])[0] }, low = stem.toLowerCase().replace(/[“”"]/g, ''), has = (x) => low.replace(/-/g, ' ').includes(x.toLowerCase().replace(/-/g, ' '));
      if (/expected frequency/.test(low)) { const r = /did not/.test(low) ? t.rows.find((x) => /^No /.test(x)) : t.rows.filter(has)[0], c = t.cols.filter(has)[0]; if (r && c) put(input, `expected of ${r}, ${c}`); }
      if (/(?:calculated|computed)[^.?]*chi-square|chi-square test statistic/.test(low)) put(input, 'chi-square');
      if (/degrees of freedom/.test(low)) put(input, 'degrees of freedom');
      const crit = /tabular value is ([\d.]+\d)/.exec(low); if (crit) put({ ...input, critical: +crit[1] }, 'decision');
    }
    /* one row of counts against an even share */
    if (t.cols.length === 1 && whole(t) && /uniform/.test(hay) && /^Term$/.test(t.corner)) put({ observed: named(t.rows, t.cells.map((r) => r[0])), fit: 'uniform' }, /degrees of freedom/.test(stem) ? 'degrees of freedom' : /how many participants will you expect/.test(stem) ? 'expected' : /test statistic/.test(stem) ? 'chi-square' : '');
    /* two columns of classes, or a probability, or a model to work out */
    const actual = column(t, /^(?:y_act\w*|Actual\b.*)$/i), predicted = column(t, /^y_pred$/i), score = column(t, /^Probability/), lone = tables.find((x) => x !== t && /^y_act$/i.test(x.corner));
    if (!first && actual && predicted) put({ actual: text(actual), predicted: text(predicted) }, both(classAsks(stem, hay, [...new Set(text(actual))])));
    const names = actual && [...new Set(text(actual))], positive = names && classOf('1', names), limit = /threshold of ([\d.]+\d)/.exec(stem);
    if (actual && score && limit) put({ score, threshold: +limit[1], actual: text(actual), positive }, both(classAsks(stem, hay, names)));
    if (/^Cust_id$/.test(t.corner)) {
      const act = actual || (lone && lone.rows.map(value)), x = t.cols.filter((c) => !/^y_act$/i.test(c)), par = tables.filter((p) => p !== t && p.cols.length === 1).map((p) => named([p.corner, ...p.rows], [value(p.cols[0]), ...p.cells.map((r) => r[0])])).find((p) => 'Threshold' in p);
      if (act && par && whole({ cells: t.cells })) put({ x: Object.fromEntries(x.map((c) => [c.replace(/ \(.*/, ''), t.cells.map((r) => r[t.cols.indexOf(c)])])), beta: Object.entries(par).filter(([k]) => /^(?:\\?beta|β|b)_?\d$/i.test(k)).map((e) => e[1]), threshold: par.Threshold, actual: text(act) }, both(classAsks(stem, hay, [...new Set(text(act))])));
    }
    /* units of a data envelopment analysis, from the points of a plot */
    if (t.corner === 'Point' && t.cols.length === 2) {
      const cols = t.cols.map((c) => c.replace(/ \(.*/, '')), units = Object.fromEntries(t.rows.map((r, i) => [r, t.cells[i].map((v) => String(v).replace(/ \(.*/, '')).map(value)])), called = /DMU/.test(hay) ? 'DMU' : 'unit', say = called === 'unit' ? 'Unit' : called;
      const two = /(?:2|two) inputs|Input 1/i.test(hay) ? 'inputs' : /(?:2|two) outputs/i.test(hay) ? 'outputs' : null, want = /reference units for DMU (\d)/.exec(stem);
      if (two && /one constant|Input 1/.test(hay)) put({ units, called: say, [two]: cols }, want ? 'reference of ' + want[1] : /economic frontier|efficient business units|which DMUs are (?:the )?(?:most )?efficient/i.test(stem) && !/inefficient/.test(stem) ? 'frontier' : '');
      const io = /output of interest is (\w+) and the input as ([\w ]+?):/.exec(hay); if (io) { const g = cols.findIndex((c) => c.toLowerCase() === io[1]), k = cols.findIndex((c) => c.toLowerCase() === io[2]); if (g >= 0 && k >= 0) put({ units: Object.fromEntries(Object.entries(units).map(([u, v]) => [u, [v[k], v[g]]])), called: say, measures: [cols[k], cols[g]] }, /most inefficient/.test(stem) ? 'least efficient' : /most efficient/.test(stem) ? 'most efficient' : ''); }
    }
    /* units told as the rows of a table, one input the same for all */
    if (/^(?:Manager|DMU)$/.test(t.corner) && t.cols.length === 2 && /same budget/.test(hay) && /are the outputs/.test(hay)) { const want = /reference units for DMU (\d)/.exec(stem); put({ units: named(t.rows, t.cells), called: 'DMU', outputs: t.cols }, want ? 'reference of ' + want[1] : /economic frontier/.test(stem) ? 'frontier' : ''); }
    /* the composite of a unit and its peers */
    if (t.rows.length === 2 && t.rows.every((r) => /^(?:DMU|BU|Unit|Business unit) \d$/.test(r))) {
      const nos = t.rows.map((r) => r.slice(-1)), e = /efficiency (?:is|to be) (0\.\d+)/.exec(hay), d = new RegExp(`units ${nos[0]} and ${nos[1]} are (0\\.\\d+) and (0\\.\\d+)`).exec(hay);
      const measures = t.cols.map((c) => c.replace(/ \(.*/, '')), m = measures.find((c) => stem.replace(/[\s\S]*(?=What is the |How much )/, '').toLowerCase().split('?')[0].includes(c.toLowerCase()));
      if (e && d && m) put({ peers: named(t.rows, t.cells), measures, duals: [+d[1], +d[2]], efficiency: +e[1] }, m);
    }
  }
  /* chances, one row under the values */
  for (const t of tables) {
    const e = (v) => String(v).replace(/^\\d?frac(\d)(\d)$/, '$1/$2'), mean = /E\(X\) ?= ?(-?[\d.]*\d)/.exec(stem), y = /Y ?= ?(-?\d+X ?[+-] ?\d+)/.exec(hay), want = /[Ff]ind the value of (\w+)/.exec(stem);
    if (/^x$/i.test(t.corner) && t.rows.length === 1 && /^(?:P\(X ?= ?x\)|f(?:_X)?\(x\))$/.test(t.rows[0])) {
      const input = { x: t.cols.map(value), p: t.cells[0].map(e) };
      if (mean && want) put({ ...input, mean: +mean[1] }, want[1]);
      if (y) put({ ...input, line: y[1] }, /standard deviation of Y/.test(stem) ? 'SD of Y' : /Cov\}?\(X, ?Y\)/.test(stem) ? 'Cov(X,Y)' : '');
    }
    if (/^X ?\\backslash ?Y$/.test(t.corner)) { const more = /P\(X ?\+ ?Y ?\\geq? ?(\d)\)/.exec(stem), one = /value of ([a-z])\b/.exec(stem); put({ table: { rows: t.rows, cols: t.cols, cells: t.cells }, pmf: 'joint' }, more ? `P(X + Y ≥ ${more[1]})` : one ? one[1] : ''); }
    if (t.corner === 'p' && t.rows.length === 1) { const seen = [...hay.matchAll(/X_\d ?= ?([01])(?!\d)/g)].map((m) => +m[1]), at = /P ?= ?([\d.]+) ?\\mid/.exec(stem); if (seen.length && at) put({ prior: named(t.cols, t.cells[0]), sample: seen }, `P(${at[1]} | S)`); }
    if (t.cols.length === 2 && whole(t) && /correlation/.test(hay + (q.options || []).map((o) => plain(typeof o === 'string' ? o : o.text)).join(' '))) put({ pairs: Object.fromEntries(t.cols.map((c, j) => [c, t.cells.map((r) => r[j])])), rows: t.rows }, 'correlation');
  }
  /* peers told in words, each with its two inputs */
  const told = [...hay.matchAll(/inputs of DMU (\d) are \(([\d,]+) and ([\d,]+)\)/g)], w = /dual variables for DMU (\d) is (0\.\d+) and DMU (\d) is (0\.\d+)/.exec(hay), level = /required level of (input \d)/.exec(stem);
  if (told.length === 2 && w && level && w[1] === told[0][1] && w[3] === told[1][1]) put({ peers: Object.fromEntries(told.map((m) => ['DMU ' + m[1], [value(m[+level[1].slice(-1) + 1])]])), measures: [level[1]], duals: [+w[2], +w[4]] }, level[1]);
  /* two lists in the code */
  if (code[0] && code[1]) {
    const [a, p] = code, fn = /mean_absolute_error\(|Mean Absolute Error/.test(hay) ? 'mean absolute error' : /mean_squared_error\(/.test(hay) ? 'mean squared error' : /max_error\(/.test(hay) ? 'max error' : /r2_score\(/.test(hay) ? 'R2' : null;
    if (fn) put({ actual: a, predicted: p }, fn);
    else if (!tables.length || /identify the correct confusion matrix/i.test(hay)) {
      const labels = /labels=\[([^\]]*)\]/.exec(hay), names = [...new Set(text(a.concat(p)))], l = labels ? labels[1].split(',').map((x) => x.trim().replace(/^['"]|['"]$/g, '')) : names.slice().sort();
      for (const k of classAsks(stem, hay, names)) put({ actual: text(a), predicted: text(p), ...(k === 'matrix' ? { labels: l } : {}) }, both([k]));
    }
  }
  /* a p-value a model, and the confidence wanted */
  if (/Which regression model\(s\)/.test(stem)) { const l = models(hay, tables).filter((m) => m.p !== undefined), c = /(\d+)% Confidence level/.exec(hay); if (l.length > 1 && c) put({ p: named(l.map((m) => m.name), l.map((m) => m.p)), confidence: +c[1] }, 'significant'); }
  return out;
}

/* a regression printout has more in it than one answer takes: each number given must be where the entry says, and the simulator refuses one it does not use */
function anovaIssues(input, hay, run, q) {
  const stem = plain(q.stem), label = (/value (?:of|for) [“"]?([A-Z]\d)/.exec(stem) || [])[1], relabel = /refers to ([A-Z]\d)/.exec(stem), { m, all, same } = factsFor(hay, null, (relabel || [])[1] || label, stem), bad = [], goal = run.asked.replace(/ %$/, '');
  const plainAsk = ASKED.find(([re]) => re.test(stem));
  const model = m || (plainAsk && plainAsk[1] === 'Observations' ? { facts: {}, blanks: {} } : null);
  if (!model) return ['the question names no model'];
  if (goal !== (label ? model.blanks[(relabel || [])[1] || label] : plainAsk && plainAsk[1])) bad.push(`the question does not ask for the ${goal}`);
  for (const [k, v] of Object.entries(input.anova)) if ((model.row && goal === 't Stat' ? model.row : model.facts)[k] !== v && !(same && SHARED.includes(k) && all.some((x) => x.facts[k] === v))) bad.push(`the printout does not give ${k} as ${v}`);
  if (input.predictors && JSON.stringify(input.predictors) !== JSON.stringify(model.inputs)) bad.push('the model does not have those predictors');
  return bad;
}
/* what each level is worth: the numbers of the printout, and levels the question sorts under their attribute */
function worthIssues(input, hay) {
  const t = tablesIn(hay).find((x) => x.cols.includes('Coefficients')), bad = [];
  const given = t && Object.fromEntries(t.rows.map((r, i) => [r, t.cells[i][t.cols.indexOf('Coefficients')]]).filter(([r]) => r !== 'Intercept'));
  if (JSON.stringify(given) !== JSON.stringify(input.coefficients)) bad.push("the coefficients are not the question's");
  /* the level left out first, then the others as the printout lists them, each once */
  const low = hay.toLowerCase(), flat = Object.values(input.levels).flatMap((l) => l.slice(1));
  if (JSON.stringify(flat) !== JSON.stringify(Object.keys(input.coefficients))) bad.push('the levels are not in the order of the printout');
  for (const [name, l] of Object.entries(input.levels)) {
    if (l[0] in input.coefficients || Object.keys(input.coefficients).some((c) => c.includes(l[0]))) bad.push(`${l[0]} has a coefficient`);
    for (const x of [name, l[0]]) if (!low.includes(x.toLowerCase())) bad.push(`"${x}" is not in the question`);
  }
  if (new Set(Object.values(input.levels).map((l) => l[0])).size !== Object.keys(input.levels).length) bad.push('a base level is there twice');
  return bad;
}
function source(input, hay, run, inOrder, { q }) {
  if (input.anova) return anovaIssues(input, hay, run, q);
  if (input.coefficients) return worthIssues(input, hay);
  const mine = JSON.stringify(input), all = readings(q, hay);
  return all.some(([i, a]) => JSON.stringify(i) === mine && a === run.asked) ? [] : [all.some(([i]) => JSON.stringify(i) === mine) ? `the question does not ask for "${run.asked}"` : 'the table is not the one in the question'];
}

const digits = (s) => (String(s).match(/\d+/g) || []).join();
function judge(option, run, ask) {
  const o = plain(option).replace(/\s+/g, ' ').trim();
  if (ask === 'decision') { const rejects = /^reject/i.test(o), apart = /not ?independent/i.test(o.replace(/^.*conclude/, '')); return rejects === run.reject && apart === run.reject && !/^(?:reject|accept) the alternative/i.test(o); }
  if (ask === 'correlation') {
    const r = run.answer, n = /(-?\d\.\d+)/.exec(o); if (n && Math.abs(+n[1] - r) > 0.0051) return false;
    if (/strong/.test(o)) return Math.abs(r) > 0.7 && (/negative/.test(o) ? r < 0 : r > 0);
    if (/weak/.test(o)) return Math.abs(r) < 0.3;
    if (/less tend to score higher/.test(o)) return r < 0;
    if (!n) throw new Error(`cannot read the statement "${o}"`);
    return true;
  }
  if (ask === 'significant') return run.good.includes(o);
  if (ask === 'matrix') return digits(o.replace(/^.*?\\Pred \| \d+(?: \d+)+/, '').replace(/⏎? ?\d+ \|/g, ' ')) === digits(run.answer);
  if (ask === 'macro') { const g = (k) => +(new RegExp(k + ': ([\\d.]+)', 'i').exec(o) || [])[1]; return ['precision', 'recall', 'accuracy'].every((k) => Math.abs(g(k) - run.parts[k]) < 6e-4); }
  if (/^(?:frontier|reference)/.test(ask)) return digits(o).split(',').sort().join() === run.good.slice().sort().join();
  if (/efficient$/.test(ask)) return /^\(?\d\)? only$/i.test(o) && digits(o) === String(run.answer);
  const f = /^\\d?frac(?:(\d)(\d)|\{(\d+)\}\{(\d+)\})$/.exec(o); if (f) return Math.abs((f[1] || f[3]) / (f[2] || f[4]) - run.answer) < 1e-6;
  if (typeof run.answer === 'number') { const m = /^(-?\d+(?:\.(\d+))?)$/.exec(o); return !!m && Math.abs(+m[1] - run.answer) <= (m[2] ? 0.5 * 10 ** -m[2].length : 0) + 1e-9 || (!!m && !!m[2] && Math.trunc(run.answer * 10 ** m[2].length + 1e-7) === Math.round(m[1] * 10 ** m[2].length)); }
  return o.toLowerCase() === String(run.answer).toLowerCase();
}

/* every state says one thing, whole */
const lines = () => (s) => [s.say];
const claims = (run, step) => { claimLines(run, step, lines(run)); };
/* a class called by one letter is a value too */
const values = (run) => new RegExp(`(?<![\\w])(?:${((run.input.table || {}).rows || []).filter((x) => /^[A-Z]$/.test(x)).map((x) => x + '(?!\\w)').concat('\\d+(?:\\.\\d+)?(?!\\d)').join('|')})`, 'g');
module.exports = { source, judge, claims, lines, values, readings, tablesIn, models, factsFor, ASKED, SHARED };
