'use strict';
// Reads questions and worked steps about one algorithm on one graph for engine/v1/viz/kernels/graph-walk.js.
const { claimLines } = require('../lib/lines');
const { edge, kids } = require('../../../engine/v1/viz/kernels/graph-walk.js');

/* the ways a question lists its edges. Three or more in a row, all in one way, are a list */
const N = '(?:[A-Za-z](?:_?\\d)?|\\d+)(?![\\w])', W = '(?: -?\\d+)?', OR = '(?:, and |,\\s*|;\\s*| and )';
const LISTS = [
  [`${N} to ${N}${W}`, OR], [`${N} and ${N}${W}`, ';\\s*'], [`${N} ?[-–→] ?${N}(?: (?:weight )?-?\\d+)?`, OR],
  [`\\(${N}, ?${N}(?:, ?-?\\d+)?\\)`, OR], ['[A-Za-z]\\d?[A-Za-z]\\d? \\d+', OR], ['\\w has (?:children )?\\w(?:, \\w)*(?: and \\w)?', '(?:;|\\.)\\s*'],
].map(([item, sep]) => [new RegExp(`(?<![\\w-])${item}(?:${sep}${item}){2,}(?![\\w])`, 'g'), new RegExp(item, 'g')]);
const matrixOf = (hay) => {
  const tex = /\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/.exec(hay), py = /=\s*\[\s*(\[[\d,\s]*\](?:\s*,\s*\[[\d,\s]*\])+)\s*\]/.exec(hay);
  if (tex) return tex[1].split('\\').map((r) => r.split('&').map((x) => +x)).filter((r) => r.length > 1);
  return py ? JSON.parse('[' + py[1] + ']') : null;
};
/** every list of edges the text gives, each as written */
function listsIn(hay) {
  return LISTS.flatMap(([re, item]) => [...hay.matchAll(re)].map((m) => m[0].match(item)));
}
const sorted = (l, directed) => l.map(([a, b, w]) => [directed || a < b ? a + '>' + b : b + '>' + a, w].join(':')).sort().join(' ');
const read = (l, tree) => (tree ? l.flatMap(kids) : l.map(edge));

/** where the question's own picture puts each vertex */
function placesIn(q, names) {
  for (const f of [].concat(q.figure || [], (q.parent || {}).figure || [])) {
    const spots = [...(f.svg || '').matchAll(/<(?:circle|ellipse) cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]), words = [...f.svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)</g)], place = {};
    for (const [x, y] of spots) { const t = words.filter((w) => Math.abs(+w[1] - x) < 2.5 && Math.abs(+w[2] - 4.5 - y) < 4); if (t.length === 1) place[t[0][3]] = [Math.round(x), Math.round(y)]; }
    if (names.every((n) => place[n]) && Object.keys(place).length === names.length) return Object.fromEntries(names.map((n) => [n, place[n]]));
  }
  return null;
}

function source(input, hay, run, inOrder, { all, tight, q }) {
  const bad = [], directed = input.graph === 'directed', tree = input.graph === 'tree';
  /* which way the edges go */
  const both = /\bundirected\b/i.test(hay), one = /(?<!un)\bdirected\b|\bDAG\b|topological/i.test(hay);
  if (tree ? !/tree rooted at/i.test(hay) : directed ? !one || both : input.graph === 'undirected' ? one || !both : one || both) bad.push(`the question's graph is not ${input.graph}`);
  if (input.matrix) {
    if (JSON.stringify(matrixOf(hay)) !== JSON.stringify(input.matrix)) bad.push('the matrix is not the question\'s');
    if (input.names && !inOrder(input.names, hay)) bad.push('the vertices are not in the question\'s order');
  } else {
    const given = listsIn(hay).filter((l) => tree === /has/.test(l[0]));
    if (!given.some((l) => l.join('|') === input.edges.join('|'))) bad.push('the edges are not a whole list in the question');
    for (const l of given) if (sorted(read(l, tree), directed || tree) !== sorted(read(input.edges, tree), directed || tree)) bad.push('the question lists other edges too');
  }
  if (input.place) {
    if (JSON.stringify(placesIn(q, run.V)) !== JSON.stringify(input.place)) bad.push('the vertices are not where the question\'s picture has them');
  }
  const w = input.walk, from = input.from;
  if (from !== undefined && !new RegExp(`(?:(?:start|run|begin|root)\\w*(?: DFS| BFS| the tree)?(?: from| at| with)?|source|\\bfrom|\\bwith)(?: the)?(?: source)?(?: vertex| node)? ?['"’‘]?${from}\\b(?:['"]? as (?:the )?source)?|\\w\\[${from}\\] = -1`).test(hay)) bad.push(`the question does not start at ${from}`);
  if (from !== undefined) for (const m of hay.matchAll(/(?:source|start\w* (?:from|at|with))(?: vertex| node)? ['"]?([A-Z]|\d+|[a-z](?!\w))(?!\w)/g)) if (m[1] !== String(from)) bad.push(`the question starts at ${m[1]}`);
  if (input.pick !== undefined && !(input.pick === 'largest' ? /\*{0,2}largest\*{0,2} label is picked first/ : /foreach j in columns\(graph\)|smallest\*{0,2} label is picked first|alphabetically (?:first|earlier)|alphabetical order|numerically smaller/).test(hay)) bad.push('the question does not pick the next vertex that way');
  if (/^(?:BFS|breadth|DFS|depth|search|explore)/i.test(w) && !/^BFS tree/.test(w) && !input.pick && !input.orders && !/^level/.test(run.asked)) bad.push('the question does not say which vertex is picked first');
  if (run.orders && run.asked === 'order' && run.orders.length > 1 && !/alphabetically|smaller/.test(hay)) bad.push('the question does not say what a tie does');
  if (input.orders && JSON.stringify(input.orders) !== JSON.stringify(choices(q).filter((o) => !/^None/.test(o)))) bad.push('the choices tried are not the question\'s');
  if (input.order && !inOrder(input.order, hay)) bad.push('the vertices are not taken in the question\'s order');
  if (input.passes && !new RegExp(`exactly ${input.passes} passes`).test(hay)) bad.push('the question does not make that many passes');
  if (input.given) bad.push(...loops(input, hay, tight, run));
  return bad;
}
/* a test inside loops: every if in the procedure, what each result is called with, and where it starts */
function loops(input, hay, tight, run) {
  const bad = [], code = tight(hay), ifs = [...code.matchAll(/if\(([^{]*?)\)\{/g)].map((m) => m[1]), used = [].concat(input.walk).map(tight);
  const starts = input.start && tight(input.start), copy = /tempmat=a?m(?!at)/.test(code);
  if (ifs.filter((x) => x !== starts + '==1').join('&&') !== used.join('&&')) bad.push('the tests are not all the ones in the procedure');
  if (copy ? !/^tempmat\[i\]\[[jl]\]$/.test(starts || '') : ifs.some((x) => x === 'm[p][q]==1') !== (starts === 'm[p][q]')) bad.push('a result does not start there');
  if ((input.rounds === 2) !== /newmatrix2=updatematrix\(newmatrix1\)/.test(code)) bad.push('the procedure is not called that many times');
  if (copy && /tempmat\[i\]\[\w\]\+1/.test(code) !== (run.asked === 'add')) bad.push('the procedure does not add up that way');
  const calls = [...code.matchAll(/(?<![a-z])(\w\d?)=(?:\w+\(m,([\d,]+)\)|newmatrix\d?\[(\d)\]\[(\d)\])/g)].map((m) => [m[1], (m[2] ? m[2].split(',') : [m[3], m[4]]).join()]);
  const mine = Object.entries(input.given).map(([k, v]) => [k.toLowerCase(), Object.values(v).join()]);
  if (Object.values(input.given).some((v) => Object.keys(v).length) && JSON.stringify(calls) !== JSON.stringify(mine)) bad.push(`the question asks for ${JSON.stringify(calls)}`);
  return bad;
}
const { plain } = require('../lib/viz-text');
const choices = (q) => (q.options || []).map((o) => plain(typeof o === 'string' ? o : o.text));

const flat = (s) => String(s).toLowerCase().replace(/[\s_()[\]{}.→-]|\band\b|,/g, '');
function judge(option, run, ask, q) {
  const o = plain(option).replace(/^\w ?= ?(?=[[{])/, ''), asksNot = /\bnot\b[ *]*(?:be|a valid|an edge)|can ?not/i.test(plain(q.stem));
  if (run.tries.length) { const t = run.tries.find((x) => x.text === o); return !!t && t.good !== asksNot; }
  if (ask === 'statements') return says(o, run, q);
  if (/^level|edges left out|cross/.test(ask)) { const l = String(run.answer).split(/, (?=\(|\w)(?![^(]*\))/); const e = /^\(?(\w+), ?(\w+)\)?$/.exec(o.replace(/_/g, '')); return l.some((x) => { const y = x.replace(/_/g, ''); return flat(y) === flat(o) || (!run.directed && e && flat(y) === flat(e[2] + e[1])); }); }
  if (ask === 'possible orders') return run.orders.some((x) => flat(x) === flat(o));
  if (ask === 'edge kinds') return String(run.answer).split(', ').every((x) => new RegExp(x.replace('=', ' ?= ?') + '(?!\\d)').test(o));
  if (typeof run.answer === 'number') { const m = /^(?:The cost of the minimum spanning tree is )?(-?\d+)\.?$/.exec(o.trim()); return !!m && +m[1] === run.answer; }
  return flat(o) === flat(run.answer);
}
/* one statement about the trees of least weight */
function claim(s, run) {
  const e = /\((\w), ?(\w)\)/.exec(s), i = e ? run.at(e[1], e[2]) : -1, n = +(/(\d+)\.?$/.exec(s) || [])[1];
  if (/(?:weight|cost) of (?:an|every|the) (?:MST|minimum spanning tree) is \d+/.test(s)) return n === run.total;
  if (/number of distinct MSTs is \d+/.test(s)) return n === run.trees.length;
  if (/More than one minimum spanning tree/.test(s)) return run.trees.length > 1;
  if (i >= 0 && /is part of every MST/.test(s)) return run.has(i) === run.trees.length;
  if (i >= 0 && /(?:is not part of any MST|will not be part of the minimum spanning tree)/.test(s)) return run.has(i) === 0;
  throw new Error(`cannot read the statement "${s}"`);
}
function says(o, run, q) {
  const list = Object.fromEntries([...plain(q.stem).matchAll(/(?:^|\s)(I{1,3})\. (.*?)(?=\sI{1,3}\. |$)/gs)].map((m) => [m[1], claim(m[2].trim(), run)]));
  if (!Object.keys(list).length) return claim(o, run);
  const named = o.match(/\bI{1,3}\b/g) || [];
  return Object.keys(list).every((k) => list[k] === named.includes(k));
}

/* every state says one thing, whole */
const lines = () => (s) => [s.say];
const claims = (run, step) => { claimLines(run, step, lines(run)); };
/* a vertex is a value too */
const values = (run) => new RegExp(`(?<![\\w])(?:${run.V.filter((v) => !/^\d+$/.test(v)).map((v) => v.replace('_', '')).concat('\\d+(?:\\.\\d+)?').join('|')})(?![\\w])`, 'g');
const drawn = ['place'];
module.exports = { source, drawn, judge, claims, lines, values, listsIn, placesIn, matrixOf, choices };
