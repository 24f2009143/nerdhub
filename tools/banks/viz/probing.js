'use strict';
// Reads questions and worked steps about linear probing for engine/v1/viz/kernels/probing.js.
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const set = (a) => [...a].sort((x, y) => x - y), sameSet = (a, b) => eq(set(a), set(b));
const nums = (s) => (s.match(/\d+/g) || []).map(Number);
const NL = String.raw`\d+(?:(?:\s*,\s*(?:and |or )?|\s+and\s+|\s+or\s+)\d+)*`;
const near = (a, b, digits) => Math.abs(a - b) <= 0.5 * 10 ** -digits + 1e-9;

function source(input, hay, run, inOrder, { tight }) {
  const bad = [];
  if (!tight(hay).includes(tight(input.hash))) bad.push(`the hash ${input.hash} is not the question's`);
  if (input.keys && !inOrder(input.keys, hay)) bad.push('the keys are not a whole list in the question');
  if (input.table) {
    const rows = [...hay.matchAll(/^\s*\|\s*(\d+)\s*\|\s*(\d*)\s*\|/gm)], full = Object.fromEntries(rows.filter((r) => r[2]).map((r) => [r[1], Number(r[2])]));
    if (rows.length !== run.size) bad.push(`the question's table has ${rows.length} slots, the hash ${run.size}`);
    if (JSON.stringify(full) !== JSON.stringify(input.table)) bad.push(`the question's table is ${JSON.stringify(full)}`);
  }
  return bad;
}
/** a choice is an order of insertion: right when it gives the table */
function judge(option, run, ask) {
  if (ask !== 'orders') return ask === 'table' ? eq(option.match(/None|\d+/g) || [], run.answer.split(', ')) : /^\s*-?\d+(?:\.\d+)?\s*$/.test(option) && near(+option, run.answer, (option.split('.')[1] || '').trim().length || 9);
  const o = run.orders.find((x) => eq(x.seq, nums(option)));
  if (!o) throw new Error(`the order ${option} is a choice, and the inputs do not try it`);
  return o.good;
}

function claims(run, { text, from, to, state, range, claim }) {
  const { states, home, size, orders } = run, last = states.length - 1;
  const placed = {}, slotOf = {}, hashes = !!(state.hits || state.misses);
  states.forEach((s, i) => { if (s.placed) { placed[s.key] = i; slotOf[s.key] = s.at; } });
  const now = (k) => placed[k] > from && placed[k] <= to, seen = (k) => range.some((s) => s.key === k), table = state.slots;
  /* whose turn a sentence is about: the key it names, or the one before when it says "it" */
  const SUBJECT = /(\d+)(?= mod\b| has home| goes| is stored|\s*→)|(?:so|insert) (\d+)/g;
  const sentence = (i) => { const a = Math.max(text.lastIndexOf('. ', i - 1) + 1, 0), b = text.indexOf('. ', i); return [a, b < 0 ? text.length : b]; };
  const subject = (i) => {
    const [a, b] = sentence(i), here = [...text.slice(a, b).matchAll(SUBJECT)].map((m) => +(m[1] || m[2])).filter((k) => placed[k] !== undefined);
    if (here.length) { const till = [...text.slice(a, i).matchAll(SUBJECT)].map((m) => +(m[1] || m[2])).filter((k) => placed[k] !== undefined); return till.length ? till[till.length - 1] : here[0]; }
    return /\bit\b/i.test(text.slice(a, b)) ? earlier(a) : null;
  };
  const earlier = (i) => { const all = [...text.slice(0, i).matchAll(SUBJECT)].map((m) => +(m[1] || m[2])).filter((k) => placed[k] !== undefined); return all.length ? all[all.length - 1] : null; };
  const tableFor = (i) => { const k = subject(i); return k === null || placed[k] > to ? table : states[placed[k] - 1].slots; };

  claim(/(?:k|key|\(\d*k(?:\+\d+)?\)) mod \d+/, (m) => m[0].replace('key', 'k') === run.hash);
  claim(/(\d+) mod (\d+)\s*=\s*(\d+)/, (m) => +m[2] === size && +m[1] % size === +m[3] && home(+m[1]) === +m[3] && seen(+m[1]));

  /* ---------- the finished table, worked backwards ---------- */
  if (orders.length) {
    const table0 = states[0].slots, keys = table0.filter((k) => k !== null), at = (k) => table0.indexOf(k), away = keys.filter((k) => home(k) !== at(k));
    const why = Object.fromEntries(states.filter((s) => s.needs).map((s) => [s.key, s])), shown = (k) => range.some((s) => s.needs && s.key === k) || states.slice(0, to + 1).some((s) => s.needs && s.key === k);
    const homes = states.slice(0, to + 1).some((s) => s.homes), first = states.findIndex((s) => s.order), tried = (o) => first + orders.indexOf(o) <= to;
    const n = keys.length, chunk = (s) => { const l = nums(s), out = []; for (let i = 0; i < l.length; i += n) out.push(orders.find((o) => eq(o.seq, l.slice(i, i + n)))); return l.length % n ? null : out; };
    const good = orders.filter((o) => o.good), LONG = String.raw`\d+(?:(?:\s*,\s*(?:and )?|\s+and\s+)\d+){${n - 1},}`, before = (o, a, b) => o.seq.includes(a) && o.seq.includes(b) && o.seq.indexOf(a) < o.seq.indexOf(b);
    const each = (s, f) => { const l = chunk(s); return l === null ? undefined : l.every((o) => o && tried(o) && f(o)); };
    claim(new RegExp(`(?:In )?(${LONG}),? (?:puts )?(\\d+) (?:comes )?before (\\d+)`), (m) => each(m[1], (o) => !o.good && before(o, +m[2], +m[3]) && (why[m[2]] ? why[m[2]].needs.includes(+m[3]) : false)));
    claim(new RegExp(`(${LONG}) puts (\\d+) first`), (m) => each(m[1], (o) => !o.good && o.seq[0] === +m[2] && !!why[m[2]]));
    claim(new RegExp(`Order (${LONG}): ((?:\\d+\\s*→\\s*\\d+(?:, )?)+)\\. This matches the table`), (m) => each(m[1], (o) => o.good && first + orders.indexOf(o) > from && nums(m[2]).every((v, i, l) => i % 2 || o.land[v] === l[i + 1]) && nums(m[2]).length === 2 * n));
    claim(new RegExp(LONG), (m) => { const l = chunk(m[0]); return l === null ? undefined : l.every(Boolean) && tried(l[l.length - 1]) && good.every(tried) && l.length === good.length && l.every((o) => o.good); });
    claim(new RegExp(`\\b(${WORDS.join('|')}) (?:possible )?orders`), (m) => WORDS.indexOf(m[1]) === good.length);
    claim(new RegExp(`\\b(${WORDS.join('|')}) keys`), (m) => WORDS.indexOf(m[1]) === n);
    claim(/(\d+)\s*→\s*(\d+)/, (m) => homes && home(+m[1]) === +m[2]);
    claim(new RegExp(`(?:Only |Displaced: )(\\d+ \\(at \\d+\\)(?:(?:, | and )\\d+ \\(at \\d+\\))*)`), (m) => { const l = nums(m[1]), ks = l.filter((_, i) => !(i % 2)); return homes && sameSet(ks, away) && ks.every((k, i) => at(k) === l[2 * i + 1]); });
    claim(new RegExp(`Only (${NL}) (?:are|is) away from home`), (m) => homes && sameSet(nums(m[1]), away));
    claim(new RegExp(`(${NL}) (?:are|is) at home`), (m) => homes && sameSet(nums(m[1]), keys.filter((k) => !away.includes(k))));
    let key = null;   /* the key whose place this step explains */
    claim(/(\d+) is at (\d+)/, (m) => { key = +m[1]; return at(key) === +m[2] && shown(key); });
    claim(/(\d+) (?:starts at|goes from) (\d+) (?:and ends at|to) (\d+)/, (m) => { key = +m[1]; return home(key) === +m[2] && at(key) === +m[3] && shown(key); });
    const about = (i) => { const l = [...text.slice(0, i).matchAll(/(\d+) (?:is at|starts at|goes from)/g)]; return l.length ? +l[l.length - 1][1] : key; };
    claim(/slots (\d+) to (\d+) were (?:all )?full/, (m) => { const s = why[about(m.index)]; return !!s && s.past[0] === +m[1] && s.past.length > +m[2] - +m[1] && s.past[+m[2] - +m[1]] === +m[2]; });
    claim(new RegExp(`slots? (${NL}) (?:was|were) (?:all )?full`), (m) => { const s = why[about(m.index)]; return !!s && sameSet(nums(m[1]), s.past); });
    claim(new RegExp(`(${NL}) (?:must )?(?:all )?(?:comes?|be inserted) before (\\d+)`), (m) => { const s = why[m[2]]; return !!s && shown(+m[2]) && sameSet(nums(m[1]), s.needs); });
    claim(/(\d+) can go anywhere before (\d+)/, (m) => home(+m[1]) === at(+m[1]) && !!why[m[2]] && why[m[2]].needs.includes(+m[1]));
    claim(/(\d+) before (\d+) \(both start at (\d+), and (\d+) sits first\)/, (m) => { const s = why[m[2]]; return !!s && shown(+m[2]) && eq(s.needs, [+m[1]]) && home(+m[1]) === +m[3] && home(+m[2]) === +m[3] && m[4] === m[1]; });
    claim(/(\d+) before (\d+)/, (m) => { const s = why[m[2]]; return !!s && shown(+m[2]) && eq(s.needs, [+m[1]]); });
    claim(new RegExp(`(${NL}),? in that order`), (m) => { const l = nums(m[1]); return l.every((k, i) => at(k) >= 0 && (!i || (shown(k) && eq(why[k].needs, l.slice(0, i))))); });
    return;
  }

  /* ---------- the chance of a slot ---------- */
  if (hashes) {
    const target = state.aim, ends = (h) => { let i = h; while (table[i] !== null) i = (i + 1) % size; return i; };
    const reached = (l) => l.every((h) => (ends(h) === target ? (state.hits || []) : (state.misses || [])).includes(h)) && l.some((h) => range.some((s) => s.home === h || (s.misses || []).includes(h)));
    const all = Array.from({ length: size }, (_, h) => h).filter((h) => ends(h) === target);
    claim(/remainder (\d+) goes (?:straight )?to (?:index|slot) (\d+)(, which is free)?/i, (m) => ends(+m[1]) === +m[2] && reached([+m[1]]) && (!m[3] || table[+m[2]] === null));
    claim(new RegExp(`Remainders (${NL}) hit full slots`), (m) => sameSet(nums(m[1]), all.filter((h) => table[h] !== null)) && reached(nums(m[1])) && nums(m[1]).every((h) => state.hits.includes(h)));
    claim(/(\d+) of the (\d+) remainders fill (?:index|slot) (\d+)/, (m) => to === last && +m[1] === all.length && +m[2] === size && +m[3] === target);
    claim(/wrap from (\d+) to (\d+)/, (m) => +m[1] === size - 1 && +m[2] === 0);
    claim(/(?:stop at|never reaches|fill) (?:index|slot) (\d+)/, (m) => +m[1] === target);
    claim(new RegExp(`lands in slot (\\d+) if its hash is (${NL})`), (m) => +m[1] === target && sameSet(nums(m[2]), all) && sameSet(state.hits, all));
    claim(/of the (\d+) remainders/, (m) => +m[1] === size);
    claim(/(\d+)\/(\d+)\s*(?:=|≈)\s*0\.(\d+)/, (m) => to === last && +m[1] === all.length && +m[2] === size && near(+('0.' + m[3]), run.answer, m[3].length));
    claim(/[Gg]oing back from (\d+)/, (m) => +m[1] === target);
  }

  /* ---------- keys going in ---------- */
  claim(/(?:None|\d+)(?:, (?:None|\d+)){3,}/, (m) => { const l = m[0].split(', '); return l.length !== size ? undefined : eq(l, table.map((k) => (k === null ? 'None' : String(k)))); });
  claim(/from index (\d+) to (\d+)/i, (m) => +m[1] === 0 && +m[2] === size - 1);
  claim(/(\d+)\s*→\s*(\d+)/, (m) => home(+m[1]) === +m[2] && seen(+m[1]));
  claim(/(\d+) has home (\d+)(, which is full)?/, (m) => home(+m[1]) === +m[2] && seen(+m[1]) && (!m[3] || states[placed[m[1]] - 1].slots[+m[2]] !== null));
  claim(/(\d+) (?:goes |is stored )?(?:to|at)(?: slot| index)? (\d+)/, (m) => (placed[m[1]] === undefined ? undefined : slotOf[m[1]] === +m[2] && now(+m[1])));
  claim(/\bit goes to(?: slot| index)? (\d+)/i, (m) => { const k = subject(m.index); return k !== null && slotOf[k] === +m[1] && now(k); });
  claim(new RegExp(`(?:these keys|they) go to(?: slots)? (${NL})`, 'i'), (m) => { const l = nums(m[1]), ks = [...text.slice(0, m.index).matchAll(SUBJECT)].map((x) => +(x[1] || x[2])).slice(-l.length); return ks.length === l.length && ks.every((k, i) => slotOf[k] === l[i] && now(k)); });
  claim(/first free slot is (\d+)/, (m) => { const k = subject(m.index); return k !== null && slotOf[k] === +m[1]; });
  claim(/slot (\d+) (?:now )?holds (\d+)/i, (m) => tableFor(m.index)[+m[1]] === +m[2]);
  claim(new RegExp(`slots (${NL}) hold (${NL})`, 'i'), (m) => eq(nums(m[1]).map((i) => tableFor(m.index)[i]), nums(m[2])));
  const FULL = '(full|taken|free|empty)', distinct = (l) => new Set(l).size === l.length;
  /* one slot said to be free is the one its key goes to: another free slot is true and beside the point */
  const near1 = (m, l) => { const k = subject(m.index), s = k === null || l.length > 1 ? null : states[placed[k]]; return !s || s.home === l[0] || s.at === l[0] || s.past.includes(l[0]); };
  const are = (m, l, word) => distinct(l) && near1(m, l) && l.every((i) => i < size && (tableFor(m.index)[i] === null) === /free|empty/.test(word));
  claim(new RegExp(`indices (${NL}) are ${FULL} and (${NL}) are ${FULL}`), (m) => are(m, nums(m[1]), m[2]) && are(m, nums(m[3]), m[4]) && nums(m[1]).length + nums(m[3]).length === size);
  claim(new RegExp(`slots? (${NL}) (?:is|are) (?:now )?(?:all )?${FULL}`, 'i'), (m) => are(m, nums(m[1]), m[2]) && (!/now/.test(m[0]) || nums(m[1]).length === table.filter((k) => k !== null).length));
}
module.exports = { source, judge, claims };
