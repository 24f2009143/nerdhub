/* A question's own Python, run line by line.
 *
 *   input: {code: "the program as the question prints it", given: {L: "[3, 1, 2]"}, call: "f(L)"}
 *     given: values the question states beside the code, each as it is written there; call: what the question calls, once the code has run
 *   ask: "output" (everything printed), "value" (what the call gives), or an expression read when the program has ended ("len(S)")
 *
 * It runs the part of Python that first courses use. Anything else throws, so a program it cannot follow gets no picture.
 * A long run is told more coarsely: whole turns of the inner loops, then of the outer ones, until it fits in MOST states. */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("code-run", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const MOST = 40, WORK = 60000;
  const fail = m => { throw new Error(m); };

  /* ---------- reading ---------- */
  const TOKEN = /\s*(?:(#.*)|([fr]?)("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\d+\.\d*(?:e-?\d+)?|\.\d+|\d+)|([A-Za-z_]\w*)|(\*\*=|\/\/=|\*\*|\/\/|[-+*/%&|^<>=!]=|->|<<|>>|[-+*/%<>=()[\]{},.:&|^~@;]))/y;
  const ESC = { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"' };
  function tokens(src) {
    const out = [];
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < src.length) {
      const at = TOKEN.lastIndex, m = TOKEN.exec(src);
      if (!m) { if (!src.slice(at).trim()) break; fail('cannot read "' + src.slice(at).trim().slice(0, 20) + '"'); }
      if (m[1]) continue;
      if (m[3]) { const q = /^("""|''')/.test(m[3]) ? 3 : 1, s = m[3].slice(q, -q); out.push({ t: m[2] === "f" ? "fstr" : "str", v: m[2] === "r" ? s : s.replace(/\\(.)/g, (a, c) => (c in ESC ? ESC[c] : a)) }); }
      else if (m[4]) out.push({ t: "num", v: m[4] });
      else if (m[5]) out.push({ t: "name", v: m[5] });
      else out.push({ t: "op", v: m[6] });
    }
    return out;
  }
  const WORD = new Set("and or not in is if else for while def return lambda None True False break continue pass class global nonlocal del elif import from try except raise with yield assert".split(" "));
  const LEVEL = [["or"], ["and"], null, ["<", ">", "<=", ">=", "==", "!=", "in", "is", "not"], ["|"], ["^"], ["&"], ["<<", ">>"], ["+", "-"], ["*", "/", "//", "%"]];
  function parser(toks) {
    let i = 0;
    const peek = v => i < toks.length && toks[i].v === v && toks[i].t !== "str" && toks[i].t !== "fstr" && toks[i].t !== "num";
    const eat = v => (peek(v) ? (i++, true) : false), need = v => eat(v) || fail('"' + v + '" is missing');
    const name = () => { const t = toks[i++]; return t && t.t === "name" && !WORD.has(t.v) ? t.v : fail("a name is missing"); };
    function expr() {
      if (eat("lambda")) { const ps = params(":"); need(":"); return { k: "lambda", ps, body: expr() }; }
      const a = binary(0);
      if (eat("if")) { const c = binary(0); need("else"); return { k: "cond", c, a, b: expr() }; }
      return a;
    }
    function binary(l) {
      if (l === LEVEL.length) return unary();
      if (LEVEL[l] === null) return eat("not") ? { k: "not", a: binary(l) } : binary(l + 1);
      let a = binary(l + 1);
      if (l === 3) {
        const rest = [];
        for (;;) {
          const op = LEVEL[3].find(peek);
          if (!op || (op === "not" && !(toks[i + 1] && toks[i + 1].v === "in"))) break;
          i++;
          const full = op === "not" ? (need("in"), "not in") : op === "is" && eat("not") ? "is not" : op;
          rest.push([full, binary(l + 1)]);
        }
        return rest.length ? { k: "cmp", a, rest } : a;
      }
      for (let op; (op = LEVEL[l].find(peek));) { i++; const b = binary(l + 1); a = l < 2 ? { k: op, a, b } : { k: "bin", op, a, b }; }
      return a;
    }
    function unary() {
      if (eat("-")) return { k: "neg", a: unary() };
      if (eat("+")) return unary();
      const a = postfix();
      return eat("**") ? { k: "bin", op: "**", a, b: unary() } : a;
    }
    function postfix() {
      let a = atom();
      for (;;) {
        if (eat(".")) a = { k: "attr", a, n: name() };
        else if (eat("(")) {
          const args = [], kw = {};
          while (!eat(")")) {
            if (toks[i].t === "name" && toks[i + 1] && toks[i + 1].v === "=" && toks[i + 1].t === "op") { const n = name(); i++; kw[n] = expr(); }
            else if (eat("*")) args.push({ k: "star", a: expr() });
            else { const e = expr(); args.push(peek("for") ? comp("list", e) : e); }
            if (!eat(",") && !peek(")")) fail('")" is missing');
          }
          a = { k: "call", f: a, args, kw };
        } else if (eat("[")) {
          const part = () => (peek(":") || peek("]") ? null : expr());
          let s = part();
          if (peek(":")) { const p = [s]; while (eat(":")) p.push(part()); s = { k: "slice", p }; }
          else if (peek(",")) { const l = [s]; while (eat(",")) l.push(expr()); s = { k: "tuple", l }; }
          need("]");
          a = { k: "sub", a, s };
        } else return a;
      }
    }
    function comp(kind, e, v) {
      const fors = [];
      while (eat("for")) { const to = targets(); need("in"); const f = { to, of: binary(0), ifs: [] }; while (eat("if")) f.ifs.push(binary(0)); fors.push(f); }
      return { k: "comp", kind, e, v, fors };
    }
    function targets() {
      const one = () => { if (eat("(")) { const t = targets(); need(")"); return t; } return postfix(); };
      const l = [one()];
      let many = false;
      while (eat(",")) { many = true; if (peek("in") || peek("=")) break; l.push(one()); }
      return many ? { k: "tuple", l } : l[0];
    }
    function items(end) {
      const l = [];
      while (!eat(end)) { l.push(expr()); if (peek("for")) { const c = comp("list", l[0]); need(end); return c; } if (!eat(",") && !peek(end)) fail('"' + end + '" is missing'); }
      return l;
    }
    function atom() {
      const t = toks[i++] || fail("the line ends too soon");
      if (t.t === "num") return { k: "val", v: /[.e]/.test(t.v) ? new F(+t.v) : +t.v };
      if (t.t === "str" || t.t === "fstr") {
        let a = t.t === "str" ? { k: "val", v: t.v } : { k: "fstr", p: t.v.split(/\{([^{}]*)\}/).map((s, j) => { if (!(j % 2)) return s; const m = /^(.*?)(?::([^:\]]*))?$/.exec(s); return { e: parser(tokens(m[1])).whole(), f: m[2] }; }) };
        while (toks[i] && /str$/.test(toks[i].t)) a = { k: "bin", op: "+", a, b: atom() };
        return a;
      }
      if (t.t === "name") {
        if (t.v === "None") return { k: "val", v: null };
        if (t.v === "True" || t.v === "False") return { k: "val", v: t.v === "True" };
        return WORD.has(t.v) ? fail('"' + t.v + '" is out of place') : { k: "name", n: t.v };
      }
      if (t.v === "(") {
        if (eat(")")) return { k: "tuple", l: [] };
        const e = expr();
        if (peek("for")) { const c = comp("list", e); need(")"); return c; }
        if (eat(")")) return e;
        need(",");
        return { k: "tuple", l: [e].concat(items(")")) };
      }
      if (t.v === "[") { const l = items("]"); return Array.isArray(l) ? { k: "list", l } : l; }
      if (t.v === "{") {
        if (eat("}")) return { k: "dict", l: [] };
        const e = expr();
        if (eat(":")) {
          const v = expr(), l = [[e, v]];
          if (peek("for")) { const c = comp("dict", e, v); need("}"); return c; }
          while (eat(",") && !peek("}")) { const a = expr(); need(":"); l.push([a, expr()]); }
          need("}");
          return { k: "dict", l };
        }
        if (peek("for")) { const c = comp("set", e); need("}"); return c; }
        const l = [e];
        while (eat(",") && !peek("}")) l.push(expr());
        need("}");
        return { k: "set", l };
      }
      return fail('"' + t.v + '" is out of place');
    }
    function params(end) {
      const l = [];
      while (!peek(end)) { const n = name(); if (end === ")" && eat(":")) expr(); l.push({ n, d: eat("=") ? expr() : null }); if (!eat(",")) break; }
      return l;
    }
    function list() { const l = [expr()]; let many = false; while (eat(",")) { many = true; if (i >= toks.length || peek("=")) break; l.push(expr()); } return many ? { k: "tuple", l } : l[0]; }
    return { peek, eat, need, name, expr, list, params, targets, end: () => i >= toks.length, whole() { const e = list(); return i < toks.length ? fail('"' + toks[i].v + '" is out of place') : e; } };
  }
  /** the program as nested statements. Lines inside open brackets are one line */
  function program(code) {
    const rows = [];
    let open = 0, held = null;
    code.replace(/\t/g, "    ").split("\n").forEach((text, n) => {
      const bare = text.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|#.*$/g, (m, s) => s || "");
      if (!held && !bare.trim()) return;
      if (held) held.text += " " + bare.trim(); else held = { n, in: /^ */.exec(bare)[0].length, text: bare.trim() };
      open = 0;
      for (const t of held.text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "")) open += "([{".includes(t) ? 1 : ")]}".includes(t) ? -1 : 0;
      if (open <= 0) { rows.push(held); held = null; }
    });
    if (held) fail("a bracket is not closed");
    let at = 0;
    function block(indent) {
      const list = [];
      while (at < rows.length && rows[at].in >= indent) {
        if (rows[at].in > indent) fail("line " + (rows[at].n + 1) + " is indented too far");
        list.push(statement(rows[at++]));
      }
      return list;
    }
    function body(p, row) {
      p.need(":");
      if (!p.end()) return [simple(p, row)];
      if (at >= rows.length || rows[at].in <= row.in) fail("line " + (row.n + 1) + " has no body");
      return block(rows[at].in);
    }
    function simple(p, row) {
      const s = { n: row.n, text: row.text };
      for (const w of ["break", "continue", "pass"]) if (p.eat(w)) return Object.assign(s, { k: w });
      if (p.eat("return")) return Object.assign(s, { k: "return", e: p.end() ? null : p.list() });
      if (p.eat("global") || p.eat("nonlocal")) { const l = [p.name()]; while (p.eat(",")) l.push(p.name()); return Object.assign(s, { k: "global", l }); }
      if (p.eat("del")) return Object.assign(s, { k: "del", e: p.expr() });
      if (p.peek("import") || p.peek("from")) return fail("imports are not run");
      const e = p.list();
      if (p.eat(";")) fail("one statement to a line");
      const op = ["+=", "-=", "*=", "/=", "//=", "%=", "**="].find(p.eat);
      if (op) return Object.assign(s, { k: "aug", to: e, op: op.slice(0, -1), e: p.list() });
      if (p.eat("=")) { const to = [e]; let v = p.list(); while (p.eat("=")) { to.push(v); v = p.list(); } return Object.assign(s, { k: "set", to, e: v }); }
      return Object.assign(s, { k: "do", e });
    }
    function statement(row) {
      const p = parser(tokens(row.text)), s = { n: row.n, text: row.text };
      const more = w => { const p2 = at < rows.length && rows[at].in === row.in ? parser(tokens(rows[at].text)) : null; return p2 && p2.eat(w) ? [p2, rows[at++]] : null; };
      if (p.eat("if")) {
        const c = p.list(), node = Object.assign(s, { k: "if", c, then: body(p, row), no: [] });
        const e = more("elif");
        if (e) { at--; rows[at] = Object.assign({}, rows[at], { text: rows[at].text.slice(2), was: rows[at].text }); node.no = [statement(rows[at++])]; }
        else { const l = more("else"); if (l) node.no = body(l[0], l[1]); }
        return node;
      }
      if (p.eat("while") || p.eat("for")) {
        const f = row.text.startsWith("for"), to = f ? p.targets() : null;
        if (f) p.need("in");
        const e = p.list(), node = Object.assign(s, { k: f ? "for" : "while", to, e, do: body(p, row), no: [] }), l = more("else");
        if (l) node.no = body(l[0], l[1]);
        return node;
      }
      if (p.eat("def")) { const name = p.name(); p.need("("); const ps = p.params(")"); p.need(")"); if (p.eat("->")) p.expr(); return Object.assign(s, { k: "def", name, ps, do: body(p, row) }); }
      if (p.eat("class")) { const name = p.name(); if (p.eat("(")) p.need(")"); return Object.assign(s, { k: "class", name, do: body(p, row) }); }
      const one = simple(p, row);
      return p.end() ? one : fail("cannot read line " + (row.n + 1) + ": " + row.text);
    }
    const all = block(rows.length ? rows[0].in : 0);
    return at < rows.length ? fail("line " + (rows[at].n + 1) + " is indented wrongly") : all;
  }

  /* ---------- values: whole numbers, strings, true, false and null are JavaScript's own ---------- */
  function F(n) { this.n = n; }
  const seq = (t, a) => ({ t, a }), isF = v => v instanceof F, isN = v => typeof v === "number" || typeof v === "boolean" || isF(v), N = v => (isF(v) ? v.n : +v);
  const id = v => (isN(v) ? "n" + N(v) : v === null ? "None" : typeof v === "string" ? "s" + v : v.t === "tuple" ? "(" + v.a.map(id).join() + ")" : fail("this cannot be a key"));
  function real(n) { if (!isFinite(n)) fail("not a number"); const s = String(n); return /^-?\d+$/.test(s) ? s + ".0" : s.replace(/e([+-])(\d)$/, "e$10$2"); }
  function repr(v) {
    if (v === null) return "None";
    if (v === true) return "True";
    if (v === false) return "False";
    if (typeof v === "number") return String(v);
    if (typeof v === "string") return v.includes("'") && !v.includes('"') ? '"' + v + '"' : "'" + v.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n") + "'";
    if (isF(v)) return real(v.n);
    if (v.t === "list" || v.t === "iter") return "[" + v.a.map(repr).join(", ") + "]";
    if (v.t === "tuple") return "(" + v.a.map(repr).join(", ") + (v.a.length === 1 ? ",)" : ")");
    if (v.t === "range") return v.a.length ? "range" : "range(0, 0)";
    if (v.t === "dict") return "{" + [...v.m.values()].map(p => repr(p[0]) + ": " + repr(p[1])).join(", ") + "}";
    if (v.t === "set") return v.m.size ? "{" + iterate(v).map(repr).join(", ") + "}" : "set()";
    if (v.t === "obj") return v.cls.name;
    return v.name || v.t;
  }
  const str = v => (typeof v === "string" ? v : repr(v));
  function iterate(v) {
    if (typeof v === "string") return [...v];
    if (v && v.a) return v.a;
    if (v && v.t === "dict") return [...v.m.values()].map(p => p[0]);
    if (v && v.t === "set") {
      const l = [...v.m.values()];
      /* the order of a set is Python's own business: only small whole numbers come out in a known one */
      return l.length < 2 ? l : l.every(x => typeof x === "number" && x >= 0) ? l.slice().sort((a, b) => a - b) : fail("the order of a set is not known");
    }
    return fail("this cannot be looped over");
  }
  const truth = v => (v === null || v === false || v === "" ? false : isN(v) ? N(v) !== 0 : v.a ? v.a.length > 0 : v.m ? v.m.size > 0 : true);
  function same(a, b) {
    if (isN(a) && isN(b)) return N(a) === N(b);
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
    if (a.t !== b.t) return false;
    if (a.a) return a.a.length === b.a.length && a.a.every((x, i) => same(x, b.a[i]));
    if (a.m) return a.m.size === b.m.size && [...a.m.keys()].every(k => b.m.has(k) && (a.t === "set" || same(a.m.get(k)[1], b.m.get(k)[1])));
    return a === b;
  }
  function less(a, b) {
    if (isN(a) && isN(b)) return N(a) < N(b);
    if (typeof a === "string" && typeof b === "string") return a < b;
    if (a && b && a.a && a.t === b.t) { for (let i = 0; i < a.a.length && i < b.a.length; i++) if (!same(a.a[i], b.a[i])) return less(a.a[i], b.a[i]); return a.a.length < b.a.length; }
    return fail("these cannot be compared");
  }
  const setOf = l => ({ t: "set", m: new Map(l.map(x => [id(x), x])) }), dictOf = l => ({ t: "dict", m: new Map(l.map(p => [id(p[0]), p])) });
  function binop(op, a, b) {
    if (isN(a) && isN(b)) {
      const x = N(a), y = N(b), f = isF(a) || isF(b), num = v => (f ? new F(v) : Math.abs(v) > 9e15 ? fail("too large") : v);
      switch (op) {
        case "+": return num(x + y); case "-": return num(x - y); case "*": return num(x * y);
        case "/": return y ? new F(x / y) : fail("division by zero");
        case "//": return y ? num(Math.floor(x / y)) : fail("division by zero");
        case "%": return y ? num(x - y * Math.floor(x / y)) : fail("division by zero");
        case "**": return y < 0 ? new F(x ** y) : num(x ** y);
        case "&": return x & y; case "|": return x | y; case "^": return x ^ y; case "<<": return x << y; case ">>": return x >> y;
      }
    }
    if (op === "+" && typeof a === "string" && typeof b === "string") return a + b;
    if (op === "+" && a && b && a.a && a.t === b.t) return seq(a.t, a.a.concat(b.a));
    if (op === "*" && isN(b) && (typeof a === "string" || (a && a.a))) { const n = Math.max(0, N(b)); if (n > 500) fail("too long"); return typeof a === "string" ? a.repeat(n) : seq(a.t, Array.from({ length: n }, () => a.a).flat()); }
    if (op === "*" && isN(a)) return binop("*", b, a);
    if (a && b && a.t === "set" && b.t === "set") { const l = [...a.m.values()], has = x => b.m.has(id(x)); if (op === "&") return setOf(l.filter(has)); if (op === "|") return setOf(l.concat([...b.m.values()])); if (op === "-") return setOf(l.filter(x => !has(x))); }
    return fail("cannot work out " + op + " here");
  }
  function compare(op, a, b) {
    switch (op) {
      case "==": return same(a, b); case "!=": return !same(a, b); case "<": return less(a, b); case ">": return less(b, a);
      case "<=": return less(a, b) || same(a, b); case ">=": return less(b, a) || same(a, b);
      case "is": return a === null || b === null || typeof a === "boolean" || typeof a === "object" ? a === b : fail('"is" depends on the machine here'); case "is not": return !compare("is", a, b);
      case "in": return typeof b === "string" ? b.includes(a) : b.m ? b.m.has(id(a)) : iterate(b).some(x => same(x, a)); default: return !compare("in", a, b);
    }
  }
  const at = (n, len) => { const i = N(n) + (N(n) < 0 ? len : 0); return i >= 0 && i < len ? i : fail("index out of range"); };
  function cut(l, p) {
    const n = l.length, step = p[2] == null ? 1 : N(p[2]), clip = (v, d) => (v == null ? d : Math.max(step < 0 ? -1 : 0, Math.min(step < 0 ? n - 1 : n, N(v) < 0 ? N(v) + n : N(v)))), out = [];
    for (let i = clip(p[0], step < 0 ? n - 1 : 0), e = p[1] == null ? (step < 0 ? -1 : n) : clip(p[1]); step < 0 ? i > e : i < e; i += step) out.push(l[i]);
    return out;
  }
  const sorted = (l, by, back) => { const k = l.map(x => [by ? by(x) : x, x]); k.sort((p, q) => (less(p[0], q[0]) ? -1 : less(q[0], p[0]) ? 1 : 0) * (back ? -1 : 1)); return k.map(p => p[1]); };
  const pick = (l, by, sign) => { if (!l.length) fail("an empty list has no largest or smallest"); return l.reduce((a, b) => { const x = by ? by(a) : a, y = by ? by(b) : b; return (sign > 0 ? less(x, y) : less(y, x)) ? b : a; }); };
  const whole = s => (/^\s*[-+]?\d+\s*$/.test(s) ? +s : fail("this text is not a whole number"));
  const METHODS = {
    str: {
      upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), strip: (s, c) => (c === undefined ? s.trim() : s.replace(new RegExp("^[" + c.replace(/[\]\\^-]/g, "\\$&") + "]+|[" + c.replace(/[\]\\^-]/g, "\\$&") + "]+$", "g"), "")),
      split: (s, c) => seq("list", c === undefined ? s.trim().split(/\s+/).filter(Boolean) : s.split(c)), join: (s, l) => iterate(l).map(x => (typeof x === "string" ? x : fail("join needs strings"))).join(s),
      replace: (s, a, b) => s.split(a).join(b), count: (s, a) => s.split(a).length - 1, find: (s, a) => s.indexOf(a), index: (s, a) => (s.includes(a) ? s.indexOf(a) : fail("not in the text")),
      startswith: (s, a) => s.startsWith(a), endswith: (s, a) => s.endsWith(a), isdigit: s => /^\d+$/.test(s), isalpha: s => /^[A-Za-z]+$/.test(s), isupper: s => /[A-Z]/.test(s) && !/[a-z]/.test(s), islower: s => /[a-z]/.test(s) && !/[A-Z]/.test(s),
      isalnum: s => /^[A-Za-z0-9]+$/.test(s), isspace: s => /^\s+$/.test(s), title: s => s.replace(/[A-Za-z]+/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()), capitalize: s => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase()
    },
    list: {
      append: (l, x) => { l.a.push(x); return null; }, extend: (l, x) => { l.a.push(...iterate(x)); return null; }, insert: (l, i, x) => { l.a.splice(N(i) < 0 ? Math.max(0, l.a.length + N(i)) : N(i), 0, x); return null; },
      pop: (l, i) => (l.a.length ? l.a.splice(at(i === undefined ? -1 : i, l.a.length), 1)[0] : fail("pop from an empty list")), remove: (l, x) => { const i = l.a.findIndex(y => same(x, y)); if (i < 0) fail("not in the list"); l.a.splice(i, 1); return null; },
      index: (l, x) => { const i = l.a.findIndex(y => same(x, y)); return i < 0 ? fail("not in the list") : i; }, count: (l, x) => l.a.filter(y => same(x, y)).length, reverse: l => { l.a.reverse(); return null; }, copy: l => seq("list", l.a.slice()), clear: l => { l.a.length = 0; return null; }
    },
    tuple: { index: (l, x) => METHODS.list.index(l, x), count: (l, x) => METHODS.list.count(l, x) },
    dict: {
      keys: d => seq("iter", iterate(d)), values: d => seq("iter", [...d.m.values()].map(p => p[1])), items: d => seq("iter", [...d.m.values()].map(p => seq("tuple", p.slice()))), get: (d, k, e) => (d.m.has(id(k)) ? d.m.get(id(k))[1] : e === undefined ? null : e),
      pop: (d, k, e) => { const p = d.m.get(id(k)); if (!p) return e === undefined ? fail("no such key") : e; d.m.delete(id(k)); return p[1]; }, copy: d => dictOf([...d.m.values()].map(p => p.slice())), clear: d => { d.m.clear(); return null; },
      update: (d, e) => { for (const p of e.m.values()) d.m.set(id(p[0]), p.slice()); return null; }, setdefault: (d, k, e) => { if (!d.m.has(id(k))) d.m.set(id(k), [k, e === undefined ? null : e]); return d.m.get(id(k))[1]; }
    },
    set: { add: (s, x) => { s.m.set(id(x), x); return null; }, remove: (s, x) => (s.m.delete(id(x)) ? null : fail("not in the set")), discard: (s, x) => { s.m.delete(id(x)); return null; }, union: (s, x) => binop("|", s, setOf(iterate(x))), intersection: (s, x) => binop("&", s, setOf(iterate(x))), difference: (s, x) => binop("-", s, setOf(iterate(x))), issubset: (s, x) => [...s.m.keys()].every(k => x.m.has(k)) }
  };
  const kindOf = v => (typeof v === "string" ? "str" : v && v.t);
  const BUILTIN = {
    len: v => (typeof v === "string" ? v.length : v.a ? v.a.length : v.m ? v.m.size : fail("no length")), abs: v => (isF(v) ? new F(Math.abs(v.n)) : Math.abs(v)), int: v => (typeof v === "string" ? whole(v) : Math.trunc(N(v))), float: v => new F(typeof v === "string" ? +v : N(v)), str: v => str(v), bool: v => truth(v), ord: v => v.charCodeAt(0), chr: v => String.fromCharCode(v),
    range: (...a) => { const [s, e, d] = a.length < 2 ? [0, a[0], 1] : [a[0], a[1], a[2] === undefined ? 1 : a[2]], l = []; if (!d) fail("a range with no step"); for (let i = N(s); d > 0 ? i < e : i > e; i += d) { l.push(i); if (l.length > WORK) fail("too long"); } return seq("range", l); },
    list: v => seq("list", v === undefined ? [] : iterate(v).slice()), tuple: v => seq("tuple", v === undefined ? [] : iterate(v).slice()), set: v => setOf(v === undefined ? [] : v.t === "set" ? [...v.m.values()] : iterate(v)), dict: v => (v === undefined ? dictOf([]) : v.t === "dict" ? METHODS.dict.copy(v) : dictOf(iterate(v).map(p => p.a.slice()))),
    sum: (v, s) => iterate(v).reduce((x, y) => binop("+", x, y), s === undefined ? 0 : s), reversed: v => seq("iter", iterate(v).slice().reverse()), enumerate: (v, s) => seq("iter", iterate(v).map((x, i) => seq("tuple", [i + (s || 0), x]))), zip: (...l) => { const p = l.map(iterate); return seq("iter", Array.from({ length: Math.min(...p.map(x => x.length)) }, (_, i) => seq("tuple", p.map(x => x[i])))); },
    any: v => iterate(v).some(truth), all: v => iterate(v).every(truth), round: (v, d) => { const x = N(v), k = 10 ** (d || 0), y = x * k, f = Math.floor(y), r = y - f === 0.5 ? f + (f % 2 ? 1 : 0) : Math.round(y); return d === undefined ? r : isF(v) ? new F(r / k) : r / k; }, pow: (a, b) => binop("**", a, b), divmod: (a, b) => seq("tuple", [binop("//", a, b), binop("%", a, b)]),
    type: v => ({ t: "type", name: "<class '" + (v === null ? "NoneType" : typeof v === "boolean" ? "bool" : typeof v === "number" ? "int" : isF(v) ? "float" : v.t === "obj" ? v.cls.name : kindOf(v)) + "'>" })
  };

  /* ---------- running ---------- */
  const BREAK = { b: 1 }, NEXT = { c: 1 };
  /** run it once. deep: how many loops and calls deep each line is told; watch(kind, detail) hears every value read, for the build */
  function execute(input, deep, watch) {
    const tree = program(input.code), top = new Map(), states = [];
    let work = 0, out = "", depth = 0, line = -1, now = "", touched = new Set();
    const frames = [{ vars: top, name: "", global: new Set() }], here = () => frames[frames.length - 1];
    const find = n => (here().vars.has(n) ? here().vars : frames.slice(0, -1).reverse().map(f => f.vars).find(v => v.has(n)));
    const tell = () => {
      const seen = new Map(top);
      if (frames.length > 1) for (const [k, v] of here().vars) seen.set(k, v);
      const vars = {};
      for (const [k, v] of seen) if (!(v && ["fn", "class"].includes(v.t)) && !/^__/.test(k)) vars[k] = show(v, 0);
      return { line, code: now, vars, touched: [...touched].filter(k => k in vars), out, in: here().name };
    };
    const snap = () => { if (states.length > 400) fail("too many states"); states.push(tell()); if (watch) watch("state", { at: states.length - 1, env: env() }); touched = new Set(); };
    const env = () => { const m = new Map(), f = here().vars; for (const [k, v] of top) m.set(k, v); for (const [k, v] of f) m.set(k, v); return m; };
    const tick = () => { if (++work > WORK) fail("it runs too long"); };
    const moment = () => { if (watch) watch("moment", { at: states.length, env: env() }); };

    function assign(to, v) {
      if (to.k === "name") {
        const w = here().global.has(to.n) ? frames.slice(0, -1).reverse().map(f => f.vars).find(x => x.has(to.n)) || top : here().vars;
        w.set(to.n, v); touched.add(to.n);
      } else if (to.k === "tuple" || to.k === "list") { const l = iterate(v); if (l.length !== to.l.length) fail("the two sides have different lengths"); to.l.forEach((t, i) => assign(t, l[i])); }
      else if (to.k === "sub") {
        const o = value(to.a); mark(to.a);
        if (o.t === "dict") { const k = value(to.s), p = o.m.get(id(k)); if (p) p[1] = v; else o.m.set(id(k), [k, v]); }
        else if (o.t === "list" && to.s.k === "slice") { const p = to.s.p.map(x => x && value(x)); if (p[2] != null) fail("a stepped slice cannot be set here"); const idx = cut(o.a.map((_, i) => i), p), s = idx.length ? idx[0] : Math.min(o.a.length, p[0] == null ? 0 : N(p[0])); o.a.splice(s, idx.length, ...iterate(v)); }
        else if (o.t === "list") o.a[at(value(to.s), o.a.length)] = v;
        else fail("this cannot be changed");
      } else if (to.k === "attr") { const o = value(to.a); mark(to.a); if (o.t !== "obj") fail("no such field"); o.at.set(to.n, v); }
      else fail("this cannot be assigned");
    }
    const mark = e => { while (e.k === "sub" || e.k === "attr") e = e.a; if (e.k === "name") touched.add(e.n); };
    function call(f, args, kw = {}) {
      if (typeof f === "function") return f(...args);
      if (f.t === "class") { const o = { t: "obj", cls: f, at: new Map() }, m = f.at.get("__init__"); if (m) call(m, [o].concat(args), kw); return o; }
      if (f.t !== "fn") fail("this cannot be called");
      const vars = new Map();
      if (args.length > f.ps.length) fail("too many arguments for " + f.name);
      f.ps.forEach((p, i) => vars.set(p.n, i < args.length ? args[i] : p.n in kw ? kw[p.n] : p.d ? value(p.d) : fail(f.name + " needs " + p.n)));
      if (f.e) { frames.push({ vars, name: here().name, global: new Set() }); try { return value(f.e); } finally { frames.pop(); } }
      if (frames.length > 60) fail("the calls go too deep");
      const was = [line, now];
      frames.push({ vars, name: f.name + "(" + args.filter(a => !(a && a.t === "obj")).map(a => brief(repr(a))).join(", ") + ")", global: new Set() });
      depth++;
      f.ps.forEach(p => touched.add(p.n));
      if (depth <= deep) { line = f.n; now = f.text; snap(); }
      moment();
      const r = block(f.do), v = r && r.r !== undefined ? r.r : null;
      depth--; frames.pop();
      [line, now] = was;
      if (watch) watch("return", { at: states.length, name: f.name, args, value: v, env: env() });
      return v;
    }
    function value(e) {
      switch (e.k) {
        case "val": return e.v;
        case "name": { const w = find(e.n); if (w) return w.get(e.n); return Object.prototype.hasOwnProperty.call(LAZY, e.n) ? LAZY[e.n] : Object.prototype.hasOwnProperty.call(BUILTIN, e.n) ? BUILTIN[e.n] : fail(e.n + " has no value"); }
        case "fstr": return e.p.map(p => { if (typeof p === "string") return p; const v = value(p.e), m = /^\.(\d+)f$/.exec(p.f || ""); return m ? N(v).toFixed(+m[1]) : p.f ? fail("this format is not run") : str(v); }).join("");
        case "neg": { const v = value(e.a); return isF(v) ? new F(-v.n) : isN(v) ? -v || 0 : fail("cannot negate this"); }
        case "not": return !truth(value(e.a));
        case "and": { const a = value(e.a); return truth(a) ? value(e.b) : a; }
        case "or": { const a = value(e.a); return truth(a) ? a : value(e.b); }
        case "cond": return truth(value(e.c)) ? value(e.a) : value(e.b);
        case "bin": { const a = value(e.a), b = value(e.b), v = binop(e.op, a, b); if (watch) watch("sum", { at: states.length, a, op: e.op, b, v }); return v; }
        case "cmp": { let a = value(e.a); for (const [op, r] of e.rest) { const b = value(r), v = compare(op, a, b); if (watch) watch("test", { at: states.length, a, op, b, v }); if (!v) return false; a = b; } return true; }
        case "list": case "tuple": return seq(e.k, e.l.map(value));
        case "set": return setOf(e.l.map(value));
        case "dict": return dictOf(e.l.map(p => [value(p[0]), value(p[1])]));
        case "lambda": return { t: "fn", name: "lambda", ps: e.ps, e: e.body };
        case "star": return fail("a starred list is not run here");
        case "comp": {
          const l = [], scope = { vars: new Map(here().vars), name: here().name, global: new Set() };
          frames.push(scope);
          const turn = i => { if (i === e.fors.length) { l.push(e.kind === "dict" ? [value(e.e), value(e.v)] : value(e.e)); tick(); moment(); return; } for (const x of iterate(value(e.fors[i].of))) { tick(); assign(e.fors[i].to, x); if (e.fors[i].ifs.every(c => truth(value(c)))) turn(i + 1); else moment(); } };
          const kept = new Set(touched);
          turn(0); frames.pop(); touched = kept;
          return e.kind === "list" ? seq("list", l) : e.kind === "set" ? setOf(l) : dictOf(l);
        }
        case "sub": {
          const o = value(e.a);
          if (e.s.k === "slice") { const p = e.s.p.map(x => x && value(x)); return typeof o === "string" ? cut([...o], p).join("") : o.a ? seq(o.t, cut(o.a, p)) : fail("this cannot be sliced"); }
          const i = value(e.s);
          if (o && o.t === "dict") { const p = o.m.get(id(i)); return p ? p[1] : fail("no such key"); }
          return typeof o === "string" ? o[at(i, o.length)] : o && o.a ? o.a[at(i, o.a.length)] : fail("this has no items");
        }
        case "attr": { const o = value(e.a); if (o && o.t === "obj") return o.at.has(e.n) ? o.at.get(e.n) : o.cls.at.has(e.n) ? o.cls.at.get(e.n) : fail("no field " + e.n); return fail("no field " + e.n); }
        case "call": {
          const args = e.args.flatMap(a => (a.k === "star" ? iterate(value(a.a)) : [value(a)])), kw = {};
          for (const k of Object.keys(e.kw)) kw[k] = value(e.kw[k]);
          if (e.f.k === "attr") {
            const o = value(e.f.a);
            if (o && o.t === "obj") { mark(e.f.a); const m = o.at.get(e.f.n) || o.cls.at.get(e.f.n) || fail("no method " + e.f.n); return call(m, o.at.has(e.f.n) ? args : [o].concat(args), kw); }
            if (o && o.t === "list" && e.f.n === "sort") { o.a = sorted(o.a, kw.key && (x => call(kw.key, [x])), kw.reverse && truth(kw.reverse)); mark(e.f.a); return null; }
            const m = (METHODS[kindOf(o)] || {})[e.f.n];
            if (!m || Object.keys(kw).length) fail("the method " + e.f.n + " is not run");
            if (o && o.t !== "tuple" && typeof o !== "string" && !["get", "keys", "values", "items", "copy", "count", "index"].includes(e.f.n)) mark(e.f.a);
            return m(o, ...args);
          }
          if (e.f.k === "name" && e.f.n === "print" && !find("print")) { out += args.map(str).join("sep" in kw ? kw.sep : " ") + ("end" in kw ? kw.end : "\n"); touched.add(" out"); return null; }
          return call(value(e.f), args, kw);
        }
      }
      return fail("cannot run " + e.k);
    }
    const LAZY = {
      sorted: (l, k) => seq("list", sorted(iterate(l), k)), map: (f, l) => seq("iter", iterate(l).map(x => call(f, [x]))), filter: (f, l) => seq("iter", iterate(l).filter(x => truth(f === null ? x : call(f, [x])))),
      max: (...a) => pick(a.length > 1 ? a : iterate(a[0]), null, 1), min: (...a) => pick(a.length > 1 ? a : iterate(a[0]), null, -1), input: () => fail("it reads what is typed in"), print: () => null
    };
    const keyed = { sorted: (l, kw) => seq("list", sorted(iterate(l), kw.key && (x => call(kw.key, [x])), kw.reverse && truth(kw.reverse))), max: (l, kw) => pick(iterate(l), x => call(kw.key, [x]), 1), min: (l, kw) => pick(iterate(l), x => call(kw.key, [x]), -1) };
    const plainCall = call;
    call = function (f, args, kw = {}) { if (typeof f === "function" && Object.keys(kw).length) { const n = Object.keys(LAZY).find(k => LAZY[k] === f); return keyed[n] ? keyed[n](args[0], kw) : f === BUILTIN.sum || f === BUILTIN.enumerate ? f(args[0], kw.start) : fail("this call is not run"); } return plainCall(f, args, kw); };

    function block(list) { for (const s of list) { const r = run1(s); if (r) return r; } return null; }
    const said = () => { if (depth <= deep) snap(); };
    function loop(s, body) {
      depth++;
      const r = body();
      depth--;
      return r;
    }
    function turnEnd() { if (depth === deep + 1 && touched.size) { snap(); states[states.length - 1].turn = true; } }
    function run1(s) {
      tick(); line = s.n; now = s.text;
      switch (s.k) {
        case "pass": return null;
        case "break": return BREAK;
        case "continue": return NEXT;
        case "return": { const v = s.e ? value(s.e) : null; line = s.n; now = s.text; if (depth <= deep) { touched.add(" ret"); snap(); states[states.length - 1].gives = show(v, 0); } return { r: v }; }
        case "global": s.l.forEach(n => here().global.add(n)); return null;
        case "def": here().vars.set(s.name, { t: "fn", name: s.name, ps: s.ps, do: s.do, n: s.n, text: s.text }); return null;
        case "class": { const c = { t: "class", name: s.name, at: new Map() }; for (const d of s.do) if (d.k === "def") c.at.set(d.name, { t: "fn", name: d.name, ps: d.ps, do: d.do, n: d.n, text: d.text }); else if (d.k !== "pass") fail("a class with more than methods"); here().vars.set(s.name, c); return null; }
        case "del": if (s.e.k !== "sub") fail("this cannot be deleted"); { const o = value(s.e.a); if (o.t === "dict") { if (!o.m.delete(id(value(s.e.s)))) fail("no such key"); } else o.a.splice(at(value(s.e.s), o.a.length), 1); mark(s.e.a); } said(); moment(); return null;
        case "set": { const v = value(s.e); s.to.forEach(t => assign(t, v)); line = s.n; now = s.text; moment(); said(); return null; }
        case "aug": { const a = value(s.to), b = value(s.e); if (a && a.t === "list" && s.op === "+") { a.a.push(...iterate(b)); mark(s.to); } else { const v = binop(s.op, a, b); if (watch) watch("sum", { at: states.length, a, op: s.op, b, v }); assign(s.to, v); } line = s.n; now = s.text; moment(); said(); return null; }
        case "do": { if (s.e.k === "val") return null; value(s.e); line = s.n; now = s.text; if (touched.size) { moment(); said(); } return null; }
        case "if": return block(truth(value(s.c)) ? s.then : s.no);
        case "while": case "for": return loop(s, () => {
          const walk = s.k === "for" ? value(s.e) : null, src = walk && walk.t === "list" ? walk.a : walk ? iterate(walk) : null;
          for (let i = 0; ; i++) {
            tick();
            if (src) { if (i >= src.length) break; line = s.n; now = s.text; assign(s.to, src[i]); moment(); said(); }
            else { line = s.n; now = s.text; if (!truth(value(s.e))) break; }
            if (watch) watch("turn", { at: states.length, n: i + 1, depth });
            const r = block(s.do);
            turnEnd();
            if (r === BREAK) return null;
            if (r && r !== NEXT) return r;
          }
          return s.no.length ? block(s.no) : null;
        });
      }
      return fail("cannot run " + s.k);
    }

    for (const n of Object.keys(input.given || {})) top.set(n, value(parser(tokens(input.given[n])).whole()));
    now = "Start"; touched = new Set(top.keys()); snap();
    block(tree);
    let result;
    if (input.call) { line = -1; now = input.call; result = value(parser(tokens(input.call)).whole()); }
    const last = { value: () => result, out: () => out.replace(/\n$/, ""), read: s => value(parser(tokens(s)).whole()), work: tree => value(tree) };
    return { states, last, top, frames };
  }
  /* a value as it is drawn: a row of cells for a list, else one text */
  const brief = s => (s.length > 26 ? s.slice(0, 25) + "…" : s);
  function show(v) {
    if (v && (v.t === "list" || v.t === "tuple" || v.t === "iter")) return { row: v.a.map(repr), t: v.t };
    if (v && v.t === "dict") return { row: [...v.m.values()].map(p => repr(p[0]) + ": " + repr(p[1])), t: "dict" };
    if (v && v.t === "obj") return { row: [...v.at].map(([k, x]) => k + ": " + brief(repr(x))), t: "dict" };
    if (v && v.t === "set") return { row: [...v.m.values()].map(repr), t: "set" };
    return { one: repr(v) };
  }

  const words = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
  const text = v => ("one" in v ? v.one : v.t === "tuple" ? "(" + v.row.join(", ") + ")" : v.t === "dict" || v.t === "set" ? "{" + v.row.join(", ") + "}" : "[" + v.row.join(", ") + "]");
  function run(input, ask) {
    let deep = 12, got = null;
    for (; deep >= 0; deep--) { try { got = execute(input, deep); } catch (e) { if (e.message !== "too many states" || !deep) throw e; continue; } if (got.states.length < MOST) break; }
    if (!got || got.states.length >= MOST) fail("more than " + MOST + " states");
    const { states, last } = got;
    const answer = ask === "output" ? last.out() : ask === "value" ? last.value() : last.read(ask), shown = ask === "output" ? answer : typeof answer === "string" ? answer : repr(answer);
    const lines = input.code.replace(/\t/g, "    ").split("\n"), end = { line: -1, code: "End", vars: states[states.length - 1].vars, touched: [], out: states[states.length - 1].out, in: "", done: true };
    states.push(end);
    const total = states.length - 1, single = shown.length <= 24 && !shown.includes("\n");
    states.forEach((s, i) => {
      s.i = i;
      const t = s.touched.map(k => k + " is " + brief(text(s.vars[k])));
      const printed = i && s.out !== states[i - 1].out ? s.out.slice(states[i - 1].out.length).replace(/\n$/, "") : "";
      s.new = printed;
      s.say = !i ? (s.touched.length ? "Before the program: " + words(t) + "." : "Before the first line.")
        : s.done ? (ask === "output" ? (answer ? "The program ends. It printed " + brief(answer.replace(/\n/g, " / ")) + "." : "The program ends. It printed nothing.") : (ask === "value" ? "The call gives " : ask + " is ") + brief(shown) + ".")
        : s.gives ? s.in + " returns " + brief(text(s.gives)) + "."
        : (s.turn ? "After this turn of the loop, " : "") + (words([].concat(t, printed ? ["the program prints " + brief(printed.replace(/\n/g, " / "))] : [])) || "nothing changes") + ".";
      s.say = s.say[0].toUpperCase() === s.say[0] || /^\w+ is |^\w+\(/.test(s.say) ? s.say : s.say[0].toUpperCase() + s.say.slice(1);
      s.tel = [["Line", s.line < 0 ? "–" : s.line + 1], [ask === "output" ? "Printed" : ask === "value" ? "Result" : ask, s.done && single ? shown || "nothing" : ask === "output" ? brief(s.out.trim().split("\n").pop() || "nothing yet") : "–"]];
      if (!s.done) s.ask = "What changes next?";
    });

    /* ---------- the picture: the lines around the one that ran, then a row for each name ---------- */
    const strip = Math.min(...lines.filter(l => l.trim()).map(l => /^ */.exec(l)[0].length)), WIN = Math.min(7, lines.length), CH = 6.6;
    const names = [...new Set(states.flatMap(s => Object.keys(s.vars)))];
    const cellW = r => Math.max(24, Math.min(110, 10 + CH * 1.15 * Math.max(1, ...r.map(c => c.length))));
    const per = {}, deepest = {};
    for (const n of names) {
      const rows = states.map(s => s.vars[n]).filter(v => v && v.row), w = Math.max(24, ...rows.map(v => cellW(v.row)));
      per[n] = Math.max(1, Math.floor(284 / w));
      deepest[n] = Math.max(1, ...rows.map(v => Math.ceil(v.row.length / per[n])));
    }
    const wide = names.filter(n => states.some(s => s.vars[n] && (s.vars[n].row || s.vars[n].one.length > 9))), small = names.filter(n => !wide.includes(n));
    const topY = 22 + WIN * 18 + 12, smallRows = Math.ceil(small.length / 4);
    let y = topY + smallRows * 44;
    const yOf = {};
    for (const n of wide) { yOf[n] = y; y += 22 + Math.min(4, deepest[n]) * 28; }
    const outY = y, prints = states.some(s => s.out);
    const height = Math.ceil(y + (prints ? 44 : 0) + 4);
    if (height > 560) fail("too much to draw at once");
    /* the page draws in one fixed-width font: 0.6 of its size for each character. A long line takes the smaller size before it is cut */
    const pads = lines.map(l => /^ */.exec(l.slice(strip))[0].length), size = lines.every((l, i) => 34 + pads[i] * 5 + l.trim().length * 7.8 <= 354) ? 13 : 12;
    const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
    function draw(s, { label, box, row, key }) {
      const at = s.line < 0 ? (s.done ? lines.length - 1 : 0) : s.line, from = Math.max(0, Math.min(at - Math.floor(WIN / 2), lines.length - WIN));
      const goal = s.done && ask !== "output" && ask !== "value" ? ask.replace(/^\w+\((\w+)\)$/, "$1") : "";
      const tone = n => (n === goal ? "example" : s.touched.includes(n) ? "accent" : "");
      let h = label(8, 9, s.in ? "Inside " + clip(s.in, 40) : s.done ? "The end" : "The program", "muted", 12, "start");
      h += row(Array.from({ length: WIN }), (_, k) => {
        const n = from + k, on = n === s.line, pad = pads[n], ly = 30 + k * 18;
        return (on ? box(4, ly - 9, 352, 18, "accent-wash", "none", 4) : "") + label(26, ly, n + 1, "muted", 12, "end") + label(34 + pad * 5, ly, clip(lines[n].trim(), Math.floor((320 - pad * 5) / (0.6 * size))), on ? "accent" : "ink", size, "start");
      });
      h += row(small, (n, j) => {
        const x = 8 + (j % 4) * 87, sy = topY + Math.floor(j / 4) * 44, v = s.vars[n], c = tone(n);
        return v ? label(x, sy, clip(n, 12), "muted", 12, "start") + key("n-" + n, box(x, sy + 9, 80, 24, c ? c + "-wash" : "card", c || "line-2", 5) + label(x + 40, sy + 21, clip(v.one, 11), c || "ink", 14)) : "";
      });
      h += row(wide, n => {
        const v = s.vars[n], c = tone(n), wy = yOf[n];
        if (!v) return "";
        const head = label(8, wy, clip(n, 40), c || "muted", 12, "start");
        if (!v.row) return head + box(8, wy + 9, 344, 24, c ? c + "-wash" : "card", c || "line-2", 5) + label(16, wy + 21, clip(v.one, 42), c || "ink", 13, "start");
        if (!v.row.length) return head + box(8, wy + 9, 60, 24, "none", "line-2", 5) + label(38, wy + 21, "empty", "muted", 12);
        const w = 284 / per[n], room = 4 * per[n], cells = v.row.length > room ? v.row.slice(0, room - 1).concat("+" + (v.row.length - room + 1)) : v.row;
        const before = states[Math.max(0, s.i - 1)].vars[n], old = before && before.row || [];
        return head + row(cells, (t, i) => {
          const cx = 8 + (i % per[n]) * (w + 60 / per[n]), cw = w + 60 / per[n] - 2, cy = wy + 9 + Math.floor(i / per[n]) * 28, hot = c && (old[i] !== t || c === "example");
          return box(cx, cy, cw, 24, hot ? c + "-wash" : "card", hot ? c : "line-2", 4) + label(cx + cw / 2, cy + 12, clip(t, Math.floor(cw / 7.8)), hot ? c : "ink", 13);
        });
      });
      if (prints) h += label(8, outY, "Printed so far", "muted", 12, "start") + box(8, outY + 9, 344, 26, s.new || s.done && ask === "output" ? "example-wash" : "card", s.new || s.done && ask === "output" ? "example" : "line-2", 5) + label(16, outY + 22, clip(s.out.trim().split("\n").join("  /  ") || "–", 42), "ink", 13, "start");
      return h;
    }
    /** the same run again, with every value on the way: for the reader of worked steps */
    const replay = () => { const heard = []; const g = execute(input, deep, (kind, d) => heard.push(Object.assign({ kind }, d, d.env ? { env: clone(d.env) } : {}))); return { heard, last: g.last, code: input.code }; };
    return { title: "The program, line by line", height, states, draw, answer: answer !== null && isN(answer) && typeof answer !== "boolean" ? N(answer) : shown, shown, replay };
  }
  function clone(env) {
    const done = new Map();
    const c = v => {
      if (!v || typeof v !== "object" || isF(v) || v.t === "fn" || v.t === "class" || v.t === "type") return v;
      if (done.has(v)) return done.get(v);
      const n = v.a ? { t: v.t, a: null } : v.m ? { t: v.t, m: new Map() } : { t: v.t, cls: v.cls, at: new Map() };
      done.set(v, n);
      if (v.a) n.a = v.a.map(c); else if (v.m) for (const [k, p] of v.m) n.m.set(k, v.t === "dict" ? p.map(c) : c(p)); else for (const [k, x] of v.at) n.at.set(k, c(x));
      return n;
    };
    return new Map([...env].map(([k, v]) => [k, c(v)]));
  }
  /** an expression, ready to be worked out with the names of any moment. One that calls something gets a copy, so nothing it does reaches the run */
  function expression(src) {
    const g = execute({ code: "" }, 0), tree = parser(tokens(src)).whole(), calls = /\(/.test(src);
    return env => { g.top.clear(); for (const [k, v] of calls ? clone(env) : env) g.top.set(k, v); return g.last.work(tree); };
  }
  return { version: 1, run, expression, repr, same: (a, b) => same(a, b), compare };
});
