'use strict';
// Reads questions and worked steps about a program for engine/v1/viz/kernels/code-run.js. A step says what an expression is, what a test found
// or what was printed: each is worked out again with the values the program held in the states the step covers.
const { expression, repr, same } = require('../../../engine/v1/viz/kernels/code-run.js');

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const code = (s) => s.replace(/×|\\cdot\b/g, '*').replace(/÷/g, '/').replace(/≤|\\leq?\b/g, '<=').replace(/≥|\\geq?\b/g, '>=').replace(/≠|\\neq?\b/g, '!=').replace(/\\text\{(.*?)\}/g, '$1').trim();
const squash = (s) => String(s).replace(/['"\s]/g, '');

/** the program is the question's, every line of it: nothing before, after or between its lines is left out */
function source(input, hay, run, inOrder, { tight }) {
  const bad = [], raw = (s) => s.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean), rows = raw(hay), said = rows.map(tight), mine = raw(input.code).map(tight);
  const from = said.findIndex((_, i) => mine.every((l, k) => said[i + k] === l));
  if (from < 0) bad.push('the program is not the question\'s, line for line');
  else {
    const program = /^(?:[\w.]+(?:\[[^\]]*\])?(?:\s*,\s*\w+)*\s*(?:[-+*/%]|\/\/|\*\*)?=(?!=)|for \w[\w, ()]* in .*:|while .*:|if .*:|elif .*:|else\s*:|def \w+\(|class \w+|return\b.*[\w)\]]$|print\s*\(|\w+(?:\.\w+)*\(.*\)$)/;
    const given = Object.entries(input.given || {}).map(([n, v]) => tight(n + '=' + v));
    for (const [i, word] of [[from - 1, 'starts sooner, at'], [from + mine.length, 'goes on, with']]) if (rows[i] && program.test(rows[i]) && !given.includes(said[i]) && tight(input.call || '') !== said[i]) bad.push(`the program ${word} "${rows[i]}"`);
  }
  /* a value given beside the code stands there with its name, or alone in brackets */
  for (const [n, v] of Object.entries(input.given || {})) if (!/^[[({'"]/.test(v) && !new RegExp(`(?<![\\w.])${n}\\s*=\\s*${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.])`).test(hay)) bad.push(`the question does not give ${n} = ${v}`);
  return bad;
}
/** a choice is right when it is what the program gives, whatever the quotes and spaces */
function judge(option, run) {
  const o = squash(option.replace(/^\s*```(?:python|text)?\s*$/gm, '').replace(/`/g, '')), a = squash(run.shown);
  return o === a || (/^\[.*\]$|^\(.*\)$/.test(a) && o === a.slice(1, -1)) || (/^-?\d+(\.\d+)?$/.test(o) && /^-?\d+(\.\d+)?$/.test(a) && +o === +a);
}

const nums = (s) => s.match(/-?\d+(?:\.\d+)?/g);
const NUM = String.raw`-?\d+(?:\.\d+)?`, TEXT = String.raw`'[^']*'|"[^"]*"`, LIST = String.raw`\[(?:[^[\]]|\[(?:[^[\]]|\[[^[\]]*\])*\])*\]|\((?:[^()]|\([^()]*\))*\)|\{[^{}]*\}`;
const VALUE = `(?:${NUM}(?![\\w]|\\.\\d)|${TEXT}|${LIST}|True\\b|False\\b|None\\b)`;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ---------- code inside a sentence: a run of "expression relation expression ..." read once, left to right ---------- */
const PIECE = /\s*(?:('[^']*'|"[^"]*")|(\d+(?:\.\d+)?)(?![\w])|([A-Za-z_]\w*)|(\*\*|\/\/|==|!=|<=|>=|\\(?:cdot|leq?|geq?|neq?)\b|[-+*/%×÷=<>≤≥≠→()[\]{},.:])|([^\s]))/y;
const REL = { '=': '=', '==': '==', '!=': '!=', '≠': '!=', '\\ne': '!=', '\\neq': '!=', '<': '<', '>': '>', '<=': '<=', '≤': '<=', '\\le': '<=', '\\leq': '<=', '>=': '>=', '≥': '>=', '\\ge': '>=', '\\geq': '>=', '→': '=' };
const VERB = new Set('is becomes gives equals stays returns holds has'.split(' ')), AFTER = new Set(['now', 'still', 'again', 'only', 'just']);
const MATH = new Set(['+', '-', '*', '/', '%', '**', '//', '×', '÷', '\\cdot']);
function relations(text, vars) {
  const t = [];
  PIECE.lastIndex = 0;
  for (let m; PIECE.lastIndex < text.length && (m = PIECE.exec(text));) { const v = m[1] || m[2] || m[3] || m[4] || m[5]; t.push({ v, k: m[1] ? 's' : m[2] ? 'n' : m[3] ? 'w' : m[4] ? 'o' : 'x', a: PIECE.lastIndex - v.length, b: PIECE.lastIndex }); }
  const tight = (i) => i > 0 && i < t.length && t[i].a === t[i - 1].b, close = { '(': ')', '[': ']', '{': '}' };
  const group = (i) => { const st = [close[t[i].v]]; let j = i + 1; for (; j < t.length && st.length; j++) { if (t[j].k !== 'o') continue; if (close[t[j].v]) st.push(close[t[j].v]); else if (t[j].v === st[st.length - 1]) st.pop(); else if (/[)\]}]/.test(t[j].v)) return -1; } return st.length ? -1 : j; };
  const term = (i) => {
    if (i < t.length && t[i].v === '-' && t[i].k === 'o') i++;
    if (i >= t.length) return -1;
    let j = /[snw]/.test(t[i].k) ? i + 1 : t[i].k === 'o' && close[t[i].v] ? group(i) : -1;
    if (j < 0) return -1;
    if (t[i].k !== 'n') for (;;) {
      if (j + 1 < t.length && t[j].v === '.' && tight(j) && t[j + 1].k === 'w' && tight(j + 1)) j += 2;
      else if (j < t.length && (t[j].v === '(' || t[j].v === '[') && t[j].k === 'o' && tight(j)) { const e = group(j); if (e < 0) return j; j = e; } else break;
    }
    return j;
  };
  const expr = (i) => { let j = term(i); while (j > 0 && j < t.length && t[j].k === 'o' && MATH.has(t[j].v)) { const e = term(j + 1); if (e < 0) break; j = e; } return j; };
  const out = [];
  for (let i = 0; i < t.length;) {
    let j = expr(i);
    if (j < 0) { i++; continue; }
    const parts = [text.slice(t[i].a, t[j - 1].b)], ops = [];
    for (;;) {
      let k = j, op = null;
      if (k < t.length && t[k].k === 'o' && REL[t[k].v]) { op = REL[t[k].v]; k++; } else if (k < t.length && t[k].k === 'w' && VERB.has(t[k].v)) { op = '='; k++; while (k < t.length && AFTER.has(t[k].v)) k++; if (k < t.length && t[k].k === 'w' && !vars.has(t[k].v) && !/^(?:True|False|None)$/.test(t[k].v) && !(k + 1 < t.length && t[k + 1].v === '(' && tight(k + 1))) op = null; }
      else if (k + 1 < t.length && t[k].v === 'not' && t[k + 1].v === 'in') { op = 'not in'; k += 2; } else if (k < t.length && t[k].v === 'in' && t[k].k === 'w') { op = 'in'; k++; }
      const e = op ? expr(k) : -1;
      if (e < 0) break;
      parts.push(text.slice(t[k].a, t[e - 1].b)); ops.push(op); j = e;
    }
    if (ops.length) { const said = !/[=→]/.test(text.slice(t[i].a, t[j - 1].b)), tail = /^(?: is(?: still| now| again)?|,? which is| was)? (true|false|True|False|fails|holds)\b/.exec(text.slice(t[j - 1].b)); out.push({ at: t[i].a, all: text.slice(t[i].a, t[j - 1].b) + (tail ? tail[0] : ''), parts, ops, said, tail: !!tail, want: !(tail && /alse|fails/.test(tail[1])), verb: /\b(?:returns|gives)\b/.test(text.slice(t[i].a, t[j - 1].b)) }); i = Math.max(i + 1, j - 1); if (t[j - 1].k !== 'w') i = j; } else i++;
  }
  return out;
}

const cache = new WeakMap();
function heard(run) { if (!cache.has(run)) cache.set(run, Object.assign(run.replay(), { memo: new Map() })); return cache.get(run); }
const isNum = (v) => typeof v === 'number' || (v && typeof v === 'object' && 'n' in v), numOf = (v) => (typeof v === 'number' ? v : v.n);
function numbers(v, into) {
  if (isNum(v)) into.add(numOf(v));
  else if (typeof v === 'string') { if (/^-?\d+(\.\d+)?$/.test(v)) into.add(+v); } else if (v && v.a) v.a.forEach((x) => numbers(x, into));
  else if (v && v.m) for (const p of v.m.values()) numbers(Array.isArray(p) ? { a: p } : p, into);
  else if (v && v.at) for (const x of v.at.values()) numbers(x, into);
  return into;
}

function claims(run, { text, from, to, claim }) {
  const all = heard(run).heard, last = run.states.length - 1, end = to === last, R = all.filter((h) => h.at > from && h.at <= to), held = all.filter((h) => h.env && h.at <= from).slice(-1).map((h) => ({ ...h, kind: 'state' })).concat(R.filter((h) => h.env)), /* what already stands when the step begins, then every moment of it */
    envs = held.map((h) => h.env), shownAt = held.map((h) => h.kind === 'state');
  const now = all.filter((h) => h.env && h.at <= to).slice(-1).map((h) => h.env)[0] || new Map();
  if (!envs.length) { envs.push(now); shownAt.push(true); }
  const vars = new Set(all.flatMap((h) => (h.env ? [...h.env.keys()] : [])));
  const tests = R.filter((h) => h.kind === 'test'), sums = R.filter((h) => h.kind === 'sum'), returns = R.filter((h) => h.kind === 'return'), turns = R.filter((h) => h.kind === 'turn');
  const known = new Set(), program = squash(heard(run).code);
  for (const e of envs) for (const [, v] of e) numbers(v, known);
  for (const h of [...tests, ...sums]) for (const v of [h.a, h.b, h.v]) numbers(v, known);
  for (const h of returns) { numbers(h.value, known); h.args.forEach((x) => numbers(x, known)); }
  /** what an expression is at each moment of the step; null when it is not one */
  const { memo } = heard(run);
  const worth = (raw) => {
    const s = code(raw);
    if (!memo.has(s)) {
      const names = (s.replace(/'[^']*'|"[^"]*"/g, '').match(/(?<![\w.])[A-Za-z_]\w*/g) || []), own = names.filter((n) => vars.has(n));
      let f = null;
      if (s && (!names.length || own.length || /^(?:True|False|None)$/.test(s) || /^(?:len|sum|abs|min|max|sorted|range|int|str|list|set)\(/.test(s))) try { f = expression(s); } catch { f = null; }
      memo.set(s, f && { f, fixed: !own.length, got: new Map() });
    }
    const x = memo.get(s);
    if (!x) return null;
    const r = envs.map((e) => { const k = x.fixed ? null : e; if (!x.got.has(k)) { let v = null; try { v = { v: x.f(e) }; } catch { v = null; } x.got.set(k, v && (typeof v.v === 'function' || (v.v && v.v.t === 'fn')) ? null : v); } return x.got.get(k); });
    if (r.every((v) => !v) && x.fixed) return null;
    r.fixed = x.fixed;
    return r;
  };
  const alike = (a, b) => same(a, b) || (a && b && a.a && b.a && a.a.length === b.a.length && a.a.every((x, i) => alike(x, b.a[i])));
  const literals = (s) => (code(s).match(/(?<![\w.])\d+(?:\.\d+)?/g) || []).map(Number);

  /* ---------- a place in a list ---------- */
  const halves = new Set([...sums.filter((h) => h.op === '//' && isNum(h.v)).map((h) => numOf(h.v)), ...[...heard(run).code.matchAll(/\[(\d+)\]/g)].map((m) => +m[1])]);
  claim(new RegExp(`[Ii]ndex (?:len\\(\\w+\\)//2 = |\\d+ ?// ?2 = )?(\\d+) (?:gives|holds|is|has) (${NUM})`), (m) => {
    /* the list the sentence has just written, else one the state shows */
    const said = text.slice(0, m.index).match(/\[[^\[\]]*\]/g), l = said && nums(said[said.length - 1]);
    return halves.has(+m[1]) && (l ? +l[+m[1]] === +m[2] : held.some((h) => h.kind === 'state' && [...h.env.values()].some((v) => v && v.a && isNum(v.a[+m[1]]) && numOf(v.a[+m[1]]) === +m[2])));
  });
  claim(/items? at index (\d+)/, (m) => halves.has(+m[1]));
  claim(/(?:has|have|is|of) length (\d+)|length is (\d+)/, (m) => held.some((h) => h.kind === 'state' && [...h.env.values()].some((v) => v && v.a && v.a.length === +(m[1] || m[2]))));

  /* ---------- the end ---------- */
  const shown = squash(run.shown).replace(/\.$/, ''), finish = (s) => end && [squash(s), squash(s).replace(/^\[|\]$/g, '')].some((x) => x === shown || (x && x === shown.replace(/^\[|\]$/g, '')));
  claim(new RegExp(`(?:[Tt]he )?(?:final |printed )?(?:output|answer|result|returned value|final value)(?: is|:| =)(?: again)? (${VALUE}|[\\w ]+?)(?=[.,;]|$)`), (m) => finish(m[1]) || (/\d/.test(m[1]) || end ? false : undefined));
  claim(new RegExp(`(?:prints?|printed|printing|outputs?)(?: only| just)? (${VALUE})(?!\\s*[-+*/×=]|\\w)(?: and (${VALUE}))?`), (m) => {
    const lines = run.states.slice(Math.max(1, from + 1), to + 1).flatMap((s) => (s.new ? [s.new, ...s.new.split('\n')] : [])).map(squash);
    return [m[1], m[2]].filter(Boolean).every((x) => lines.includes(squash(x)) || finish(x));
  });

  /* ---------- a = b = c, each part worked out at one and the same moment ---------- */
  const equal = (parts) => {
    const w = parts.map(worth);
    if (w.some((x) => !x)) return undefined;
    if (w.every((x) => x.fixed)) { const lit = parts.flatMap(literals); return lit.every((n) => known.has(n)) && w.every((x) => x[0] && alike(x[0].v, w[0][0].v)) ? true : w.every((x) => x[0] && alike(x[0].v, w[0][0].v)) ? undefined : false; }
    /* a name is said to hold a value where the picture shows it, not at a moment inside a turn told in one state */
    const plainly = parts.some((x) => /^[A-Za-z_]\w*$/.test(x.trim()) && vars.has(x.trim())), drawn = plainly && shownAt.some(Boolean) ? shownAt : null;
    return envs.some((_, i) => (!drawn || drawn[i]) && w.every((x) => x[i] && w[0][i] && alike(x[i].v, w[0][i].v)));
  };
  claim(new RegExp(`(\\w+) (?:from|goes from|changes from) (${NUM}) to (${NUM})`), (m) => (vars.has(m[1]) ? equal([m[1], m[2]]) && equal([m[1], m[3]]) : undefined));
  /* the values one name takes, in order */
  const run1 = (n) => { const l = []; for (const h of all) if (h.env && h.at > from && h.at <= to && h.env.has(n)) { const v = repr(h.env.get(n)); if (l[l.length - 1] !== v) l.push(v); } return l; };
  const NL = String.raw`${NUM}(?:(?:, then |, and |, | and then | and | then | → )${NUM})+`;
  /* said of the whole run, so it moves the picture nowhere: it is checked against every state all the same */
  const course = (n) => { const l = []; for (const h of all) if (h.env && h.env.has(n)) { const v = repr(h.env.get(n)); if (l[l.length - 1] !== v) l.push(v); } return l; };
  const within = (l, w) => l.some((_, i) => w.every((x, k) => l[i + k] === x));
  claim(new RegExp(`(?<![\\w.])(\\w+)(?: after (?:each|every)[^.:]{0,30})? (?:takes(?: on)?|goes(?: through)?|is|are|runs(?: over| through)?|becomes|gives|visits|counts|:)(?: is)?:?(?: the)?(?: values?)? (${NL})`), (m) => { if (!vars.has(m[1])) return undefined; const w = nums(m[2]); return within(run1(m[1]), w) ? true : within(course(m[1]), w) ? null : false; });
  claim(new RegExp(`(?<![\\w.])(\\w+) (?:starts|begins) (?:at|as|from|with) (?:the )?(${VALUE}|\\w+\\[\\d+\\])`), (m) => { if (!vars.has(m[1])) return undefined; const v = worth(m[2]), first = all.find((h) => h.env && h.env.has(m[1])); return v && v[0] ? alike(first.env.get(m[1]), v[0].v) || equal([m[1], m[2]]) ? null : false : undefined; });
  claim(new RegExp(`range\\([^()]*(?:\\([^()]*\\))?[^()]*\\) (?:gives|is|means|covers|runs)(?: the)?(?: integers| numbers| values)?(?: from)? (${NUM}) (?:to|up to|through) (${NUM})`), (m) => { const v = worth(m[0].slice(0, m[0].search(/\) (?:gives|is|means|covers|runs)/) + 1)); const x = v && v.find(Boolean); return x ? (x.v.a[0] === +m[1] && x.v.a[x.v.a.length - 1] === +m[2] ? null : false) : undefined; });

  /* ---------- a test, true or false, as the program made it ---------- */
  const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '==': '==', '!=': '!=' };
  const tested = (l, op, r, want) => {
    const a = worth(l), b = worth(r);
    if (!a || !b) return undefined;
    return envs.some((_, i) => a[i] && b[i] && tests.some((t) => t.v === want && ((t.op === op && alike(t.a, a[i].v) && alike(t.b, b[i].v)) || (FLIP[op] && t.op === FLIP[op] && alike(t.b, a[i].v) && alike(t.a, b[i].v)))));
  };
  for (const r of relations(text, vars)) claim(new RegExp(esc(r.all)), (m) => {
    if (m.index !== r.at) return undefined;
    if (r.verb && r.parts.length === 2) { const c = /^(\w+)\((.*)\)$/.exec(code(r.parts[0])), v = c && worth(r.parts[1]); if (v && v[0] && returns.some((h) => h.name === c[1] && squash(h.args.map(repr).join(',')) === squash(c[2]) && alike(h.value, v[0].v))) return true; }
    /* a piece of the program quoted as it stands says nothing about a moment */
    const quoted = r.all.length > 3 && program.includes(squash(r.all));
    if (r.ops.every((o) => o === '=')) { const v = equal(r.parts); return v === false && (quoted || (r.said && worth(r.parts[0])?.fixed && !/[-+*/%(]/.test(r.parts[0]))) ? (quoted ? null : undefined) : v; }
    if (quoted && !r.tail) { const v = tested(r.parts[0], r.ops[0], r.parts[1], true); return v ? true : null; }
    let ok = true;
    for (let i = 0; i < r.ops.length; i++) { const one = r.ops[i] === '=' ? equal([r.parts[i], r.parts[i + 1]]) : tested(r.parts[i], r.ops[i], r.parts[i + 1], r.want); if (one === undefined) return undefined; ok = ok && one; }
    return ok;
  });

  /* ---------- turns of a loop: the outermost one is the one a step counts ---------- */
  const shallow = Math.min(...all.filter((h) => h.kind === 'turn').map((h) => h.depth)), outer = turns.filter((t) => t.depth === shallow);
  claim(new RegExp(`(?:[Pp]ass|[Ii]teration|[Tt]urn|[Rr]ound) (\\d+)`), (m) => outer.some((t) => t.n === +m[1]));
  claim(new RegExp(`(?:the )?(${ORDINAL.slice(1).join('|')}) (?:pass|iteration|turn|round|press)`, 'i'), (m) => outer.some((t) => t.n === ORDINAL.indexOf(m[1].toLowerCase())));
  claim(new RegExp(`(?:loop |body )?(?:runs?|repeats?|makes?) (?:for )?(${ONES.slice(1).join('|')}|\\d+) (?:times|passes|turns|iterations)`), (m) => { const n = ONES.includes(m[1]) ? ONES.indexOf(m[1]) : +m[1]; const peaks = turns.filter((t, i) => !turns[i + 1] || turns.slice(i + 1).every((u) => u.n !== t.n + 1 || turns.slice(i + 1, turns.indexOf(u)).some((x) => x.n === 1))); return peaks.some((t) => t.n === n); });

  /* ---------- a value alone: something the program worked out here ---------- */
  claim(/(?<![\w.])[A-Za-z_][\w.]*(?:\((?:[^()]|\([^()]*\))*\)|\[[^\[\]]*\])+/, (m) => (/\d/.test(m[0]) && program.includes(squash(m[0])) ? null : undefined));
  claim(new RegExp(`(?<![\\w)\\]])(?:${LIST})`), (m) => {
    const w = worth(m[0]);
    if (!w || !w[0]) return undefined;
    const v = w[0].v;
    if (!v || !v.a) return undefined;
    const has = (x) => alike(x, v) || (x && x.a && x.a.some((y) => y && y.a && has(y)));
    return envs.some((e) => [...e.values()].some(has)) || returns.some((h) => alike(h.value, v)) || sums.some((h) => alike(h.v, v) || alike(h.a, v) || alike(h.b, v)) || (literals(m[0]).length ? false : undefined);
  });
  claim(new RegExp(`(?<![\\w.])(${NUM}) \\((?:index|position) (\\d+)\\)`), (m) => envs.some((e) => [...e.values()].some((v) => v && v.a && isNum(v.a[+m[2]]) && numOf(v.a[+m[2]]) === +m[1])));

  /* a list of numbers without brackets: a value one name holds, or takes in turn */
  claim(new RegExp(`(?<![\\w.\\[])${NUM}(?:(?:, and |, | and )${NUM}(?![\\w.]\\d)){2,}`), (m) => {
    const w = nums(m[0]).map(Number), is = (v) => v && v.a && v.a.length === w.length && v.a.every((x, i) => isNum(x) && numOf(x) === w[i]);
    if (envs.some((e) => [...e.values()].some(is))) return true;
    for (const n of vars) if (within(run1(n), w.map(String))) return true;
    return undefined;
  });
  const holds = (f) => envs.some((e) => [...e.values()].some((v) => v && v.a && f(v.a)));
  claim(new RegExp(`\\b(?:sums?|total)(?: of \\w+)? (?:is|to|=|gives) (${NUM})`), (m) => holds((a) => a.length && a.every(isNum) && a.reduce((x, y) => x + numOf(y), 0) === +m[1]) || undefined);
  claim(new RegExp(`\\b[Aa]dd(?:s|ing)? (${NUM})`), (m) => { const old = all.filter((h) => h.env && h.at <= from).slice(-1)[0]; return [...vars].some((n) => { const l = run1(n).map(Number), b = old && old.env.get(n), w = isNum(b) ? [numOf(b), ...l] : l; return w.every(Number.isFinite) && w.length > 1 && w[w.length - 1] - w[0] === +m[1]; }) || sums.some((h) => h.op === '+' && [h.a, h.b].some((v) => isNum(v) && numOf(v) === +m[1])) || undefined; });
  /* one number: what the last state of the step changed, printed or gave, and not merely lying about */
  const fresh = new Set(), S = run.states[to];
  for (const n of to > from ? S.touched : []) if (now.has(n)) { const v = now.get(n); if (isNum(v)) fresh.add(numOf(v)); }
  if (to > from) for (const x of (S.new || '').match(/-?\d+(?:\.\d+)?/g) || []) fresh.add(+x);
  if (to > from && S.gives && S.gives.one && /^-?\d/.test(S.gives.one)) fresh.add(+S.gives.one);
  claim(new RegExp(`(?<![\\w.])${NUM}(?!\\w|\\.\\d)`), (m) => (fresh.has(+m[0]) || (m[0][0] === '-' && fresh.has(-m[0]) && fresh.has(+m[0])) ? true : undefined));
}
module.exports = { source, judge, claims };
