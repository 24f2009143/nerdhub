/* Stacks and queues, worked by the lines of code the question prints.
 *
 *   input: {start: {S: [], Q: ["A", "B"]}, ops: [...]}     a list is front to rear, or bottom to top
 *   an op is a line of the question ("S.push(Q.dequeue())", "x = S.Pop()"), or
 *     {times: 4, do: [lines]}                               a counted loop; {each: [values], do: [lines]} reads one value a turn as L[i]
 *     {recurse: [before, after], until: "Q"}                one line before the call and one after it, until Q is empty
 *   ask: "top of S", "front of Q", "rear of Q", "Q[3]", "Q", "Q and R", "removed" (everything taken out, in order), or a variable
 * push and enqueue put in; pop takes the newest, dequeue the oldest. The names decide which is a stack and which a queue. */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("sequence", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const PUT = { push: "stack", enqueue: "queue" }, TAKE = { pop: "stack", dequeue: "queue" };
  const LINE = /^(?:(\w+)\s*=\s*)?(.+?);?$/, CALL = /^(?:(\w+)\.)?(push|enqueue|pop|dequeue)\s*(?:\(\s*(.*?)\s*\))?$/i, MAX = 60;

  function run(input, ask) {
    const names = Object.keys(input.start), kind = {}, box = {}, states = [], calls = [], vars = {}, out = [];
    let id = 0, line = "", depth = false;
    const item = v => ({ v: String(v), id: "v" + id++ });
    names.forEach(n => { box[n] = input.start[n].map(item); });
    const nameOf = (n, k) => {
      const name = n || (names.length === 1 ? names[0] : null);
      if (!box[name]) throw new Error('no container for "' + line + '"');
      if (kind[name] && kind[name] !== k) throw new Error(name + " is used as a stack and as a queue");
      kind[name] = k;
      return name;
    };
    /* what one state did: taken and put are [{v, from}] and [{v, to}] */
    let did;
    const snap = say => {
      if (states.length > MAX) throw new Error("more than " + MAX + " states");
      const copy = {};
      names.forEach(n => { copy[n] = box[n].slice(); });
      states.push({ line, say, did, box: copy, calls: calls.slice(), vars: Object.assign({}, vars), out: out.slice(), tel: [] });
      did = { taken: [], put: [] };
    };
    function take(m) {
      const how = m[2].toLowerCase(), n = nameOf(m[1], TAKE[how]);
      if (!box[n].length) throw new Error('"' + line + '" takes from an empty ' + kind[n]);
      const x = TAKE[how] === "stack" ? box[n].pop() : box[n].shift();
      did.taken.push({ v: x.v, from: n });
      did.words = x.v + " leaves " + (TAKE[how] === "stack" ? "the top of " : "the front of ") + n;
      return x;
    }
    const isTake = m => m && TAKE[m[2].toLowerCase()];
    function exec(text, turn) {
      line = text;
      const s = LINE.exec(text.trim()), m = CALL.exec(s[2]);
      if (!m) throw new Error('cannot run "' + text + '"');
      const how = m[2].toLowerCase();
      if (isTake(m)) {
        const x = take(m);
        if (depth) calls.push(x);
        else if (s[1]) vars[s[1]] = x;
        else out.push(x);
        snap(did.words + (depth ? ". This call keeps it and calls again." : s[1] ? " and is kept in " + s[1] + "." : "."));
        return;
      }
      const n = nameOf(m[1], PUT[how]), arg = m[3] || "", inner = CALL.exec(arg);
      let x, from = "";
      if (isTake(inner)) { x = take(inner); from = did.words + " and "; }
      else if (depth) { x = calls.pop(); from = "This call returns, and "; }
      else if (/^\w+\s*\[\s*\w+\s*\]$/.test(arg) && turn !== undefined) x = item(turn);
      else if (Object.prototype.hasOwnProperty.call(vars, arg)) { x = vars[arg]; delete vars[arg]; }
      else if (arg) x = item(arg.replace(/^(['"])(.*)\1$/, "$2"));
      if (!x) throw new Error('"' + text + '" puts nothing in');
      box[n].push(x);
      did.put.push({ v: x.v, to: n });
      snap((from ? from + (depth ? x.v + " " : "") : x.v + " ") + (PUT[how] === "stack" ? "goes on top of " : "joins the rear of ") + n + ".");
    }

    did = { taken: [], put: [] };
    snap("The start.");
    for (const op of input.ops) {
      if (typeof op === "string") exec(op);
      else if (op.recurse) {
        depth = true;
        while (box[op.until].length) exec(op.recurse[0]);
        line = op.until + " is empty";
        snap(op.until + " is empty, so this call does nothing. The calls now return, the newest first.");
        while (calls.length) exec(op.recurse[1]);
        depth = false;
      } else for (const turn of op.each || Array.from({ length: op.times })) for (const l of op.do) exec(l, turn);
    }
    const text = s => "[" + s.map(x => x.v).join(", ") + "]";
    function read(s, what) {
      let m;
      if ((m = /^(top|front|rear) of (\w+)$/.exec(what))) { const b = s.box[m[2]]; return b.length ? b[m[1] === "front" ? 0 : b.length - 1] : null; }
      if ((m = /^(\w+)\[(\d+)\]$/.exec(what))) return s.box[m[1]][+m[2]] || null;
      return s.vars[what] || null;
    }
    const value = (s, what) => {
      if (what === "removed") return s.out.map(x => x.v).join(", ");
      if (/^\w+ and \w+$/.test(what)) return what.split(" and ").map(n => n + " = " + text(s.box[n])).join(" and ");
      if (s.box[what]) return text(s.box[what]);
      const x = read(s, what);
      return x ? x.v : "";
    };
    const single = ask !== "removed" && !box[ask] && !/ and /.test(ask), rows = names.slice();
    const loose = states.some(s => s.calls.length) ? "calls" : states.some(s => s.out.length) ? "out" : states.some(s => Object.keys(s.vars).length) ? "vars" : "";
    if (loose) rows.push(loose);
    const widest = Math.max(1, ...states.map(s => Math.max(...names.map(n => s.box[n].length), s.calls.length, s.out.length)));
    const cw = Math.min(40, 328 / widest), total = states.length - 1;
    states.forEach((s, i) => {
      s.i = i;
      s.tel = single ? [[ask[0].toUpperCase() + ask.slice(1), value(s, ask) || "–"], ["Line", i + " / " + total]] : [["Line", i + " / " + total]];
      if (i < total) s.ask = "What does each row hold after the next line?";
    });
    states[0].say = names.map(n => n + (states[0].box[n].length ? " holds " + states[0].box[n].map(x => x.v).join(", ") + (kind[n] === "queue" ? ", front to rear" : ", bottom to top") : " is empty")).join(". ") + ".";
    const LABEL = { calls: "Waiting calls, newest on the right", out: "Taken out, in order", vars: "In hand" };
    function draw(s, { key, label, box: rect, row }) {
      const goal = s.i === total && single ? read(s, ask) : null;
      const cells = r => (r === "calls" ? s.calls : r === "out" ? s.out : r === "vars" ? Object.keys(s.vars).map(k => s.vars[k]) : s.box[r]);
      return label(16, 14, s.i ? s.line : "Start", "accent", 14, "start") + row(rows, (r, j) => {
        const y = 40 + j * 66, list = cells(r), stack = kind[r] !== "queue";
        const head = LABEL[r] ? (r === "vars" && list.length ? Object.keys(s.vars).join(", ") : LABEL[r]) : r + (stack ? " · stack, top on the right" : " · queue, front on the left");
        return label(16, y, head, "muted", 12, "start") + rect(14, y + 10, Math.max(cw, widest * cw) + 4, 36, "none", "line-2", 6)
          + row(list, (x, i) => {
            const c = x === goal ? "example" : x.id === s.moved ? "accent" : "";
            return key(x.id, rect(17 + i * cw, y + 13, cw - 2, 30, c ? c + "-wash" : "card", c || "line-2", 5)
              + label(16 + i * cw + cw / 2, y + 28, x.v, c || "ink", cw < 26 ? 12 : 15));
          });
      });
    }
    /* the one item each state moved: the last put in, else the last taken out */
    for (let i = 1; i < states.length; i++) {
      const s = states[i], n = s.did.put.length ? s.did.put[0].to : null, held = Object.keys(s.vars).map(k => s.vars[k]);
      const from = n ? s.box[n] : s.did.taken.length ? (s.calls.length ? s.calls : held.length ? held : s.out) : [];
      s.moved = from.length ? from[from.length - 1].id : null;
    }
    const title = names.map(n => (kind[n] === "queue" ? "Queue " : "Stack ") + n).join(" and ") + ", line by line";
    return { title, height: 40 + rows.length * 66 - 8, states, draw, answer: value(states[total], ask), kind, names, value: (s, what) => value(s, what) };
  }
  return { version: 1, run };
});
