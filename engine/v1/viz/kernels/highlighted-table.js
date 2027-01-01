/* A table from the question, with the cells each step reads lit up and the ones it works out filled in.
 *
 *   input, one of                                                                          ask
 *   {table: {rows, cols, cells}, down: "Actual"}   counts by class; down: what a row is     "true positives of 1", "accuracy", "precision of 1", "recall of 0", "specificity of 1", "highest recall", "macro"
 *   {actual: [...], predicted: [...]}              the same from two lists of classes       the same, "F1 of 1", or "matrix" (with labels: the order of the classes)
 *       or score: [...] and threshold, or x: {Age: [...]}, beta: [b0, b1] and threshold     (predicted 1 from the threshold up; positive: that class, when it is not 1)
 *   {actual: [...], predicted: [...]} of numbers   the errors                               "mean absolute error", "mean squared error", "max error", "R2"
 *   {table, test: "independence"}                  two-way counts                           "expected of City A, Brand B", "chi-square", "degrees of freedom", "decision" (with critical)
 *   {observed: {Mon: 7, ...}, fit: "uniform"}     one row of counts                        "expected", "chi-square", "degrees of freedom"
 *   {anova: {"Regression SS": 60, ...}, predictors: [...]}   what a regression prints     any other cell or figure: "Residual df", "F", "R Square", "Adjusted R Square", "t Stat" ...
 *   {p: {"Model-1": 0.02}, confidence: 95}         one p-value for each model               "significant"
 *   {coefficients: {Red: 1.5}, levels: {Colour: ["Blue", "Red"]}}  a level with none is 0   "weight of Colour", "gain from Blue to Red"
 *   {peers: {"DMU 1": [400, 6]}   , measures: [...], duals: [...], efficiency: 0.8}         "Sales" (without efficiency the weights are used as they are)
 *   {units: {1: [50, 20]}, called: "DMU", measures: ["Cost", "Profit"]}   what goes in, what comes out   "most efficient", "least efficient"
 *       inputs: [two] with one output, or outputs: [two] with one input, in place of measures                 "frontier", "reference of 2"
 *   {x: [1, 2, 5], p: ["1/5", "a", "b"], mean: 2}   chances, some written with letters       "a", "x_3", or with line: "5X+1" for Y "SD of Y", "Cov(X,Y)"
 *   {table, pmf: "joint"}                          chances in two ways                      "a", "P(X + Y ≥ 1)"
 *   {prior: {0.5: 0.7}, sample: [1, 0, 0]}         what a sample of ones and zeros does     "P(0.5 | S)"
 *   {pairs: {Hours: [...], Score: [...]}, rows: [...]}                                      "correlation"
 * Asks for a share end in " %" when the answer is wanted in percent. Numbers may be written as the question has them: "4,000", "35%", "~700". */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("highlighted-table", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const num = x => { const n = +String(x).replace(/[,%~\s]/g, ""); if (!isFinite(n) || String(x).trim() === "") throw new Error('"' + x + '" is not a number'); return n; };
  /* d places, without zeros nobody needs */
  const fix = (n, d) => String(+n.toFixed(d === undefined ? 4 : d)), sum = l => l.reduce((a, b) => a + b, 0), r9 = n => +n.toFixed(9);
  const words = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
  const plus = l => l.map((x, i) => (i && +x < 0 ? "(" + x + ")" : x)).join(" + "), range = n => Array.from({ length: n }, (_, i) => i);
  const about = (n, d) => (Math.abs(+n.toFixed(d) - n) < 1e-9 ? " = " : " ≈ ") + fix(n, d);

  function run(input, ask) {
    const states = [], sheets = [], out = { asked: ask, input }, pct = / %$/.test(ask), what = ask.replace(/ %$/, "");
    const no = () => { throw new Error('cannot answer "' + ask + '" from this table'); };
    let answer, title;
    /* a sheet keeps its shape; a state says what is written in it by then, and what is lit */
    const sheet = (id, corner, rows, cols, cells, o) => { const s = Object.assign({ id, corner, rows, cols, cells: cells.map(r => r.map(c => (c === null ? "" : String(c)))) }, o); sheets.push(s); return s; };
    const add = (say, lit, o) => states.push(Object.assign({ say, lit: lit || {}, cells: Object.fromEntries(sheets.map(s => [s.id, s.cells.map(r => r.slice())])), tel: [] }, o));
    const mark = (id, list, c) => Object.fromEntries(list.map(([r, k]) => [id + "|" + r + "|" + k, c || "accent"]));
    /** a share, as the question wants it */
    const share = (name, a, b, lit) => { answer = r9((a / b) * (pct ? 100 : 1)); add(name + " = " + a + " / " + b + about(a / b, 4) + (pct ? ", which is " + fix((a / b) * 100, 2) + "%" : "") + ".", lit, { done: true, sum: a + " / " + b + about(a / b, 4) }); };

    const gather = l => l.reduce((a, b) => { Object.entries(b.t).forEach(([k, v]) => { a.t[k] = r9((a.t[k] || 0) + v); }); return { n: r9(a.n + b.n), t: a.t }; }, { n: 0, t: {} });
    const termed = e => Object.entries(e.t).filter(x => x[1]).map(([k, v]) => (v === 1 ? "" : fix(v, 4)) + k).concat(e.n ? [fix(e.n, 4)] : []).join(" + ");

    const T = input.table;
    if (T && (T.cells.length !== T.rows.length || T.cells.some(r => r.length !== T.cols.length))) throw new Error("the table is not whole");

    if (T && input.down) classes();
    else if (T && input.test) twoWay();
    else if (T && input.pmf) joint();
    else if (input.p && input.x) chances();
    else if (input.prior) posterior();
    else if (input.pairs) correlation();
    else if (input.actual) (/error|R2/.test(what) ? errors : lists)();
    else if (input.observed) oneWay();
    else if (input.anova) anova();
    else if (input.p) significant();
    else if (input.coefficients) partWorths();
    else if (input.peers) composite();
    else if (input.units) (input.measures ? ratios : frontier)();
    else throw new Error("no table to draw");

    function classes() {
      title = "Read the confusion matrix";
      const M = T.cells.map(r => r.map(num)), byActual = /^(?:act|true)/i.test(input.down), n = T.rows.length;
      const short = s => String(s).replace(/^(?:actual|predict\w*|true)\s+/i, ""), names = T.rows.map(short), across = T.cols.map(short);
      if (across.length !== n || names.some(x => !across.includes(x))) throw new Error("the classes are not the same both ways");
      /* the cell of what is actually a and predicted p */
      const cell = (a, p) => (byActual ? [names.indexOf(a), across.indexOf(p)] : [names.indexOf(p), across.indexOf(a)]), at = (a, p) => M[cell(a, p)[0]][cell(a, p)[1]];
      const bare = names.join("|") === T.rows.join("|") && across.join("|") === T.cols.join("|"), sides = byActual ? ["Actual", "Predicted"] : ["Predicted", "Actual"];
      sheet("t", bare ? sides[0] : "", T.rows, T.cols, T.cells, bare ? { over: sides[1] } : {});
      add("Each row is " + (byActual ? "an actual" : "a predicted") + " class and each column " + (byActual ? "a predicted" : "an actual") + " class.");
      const m = /^(true|false) (positives|negatives) of (.+)$/.exec(what), k = /^(precision|recall|specificity) of (.+)$/.exec(what), all = names.flatMap(a => names.map(p => [a, p]));
      const line = (list, c) => mark("t", list.map(x => cell(x[0], x[1])), c), got = list => list.map(x => at(x[0], x[1]));
      const c = (m && m[3]) || (k && k[2]);
      if (c && !names.includes(c)) throw new Error("no class " + c);
      const rest = names.filter(x => x !== c), of = (word, axis) => (axis === byActual ? "Row " : "Column ") + word;
      if (m) {
        const pos = m[2] === "positives", right = m[1] === "true", list = right ? (pos ? [[c, c]] : rest.flatMap(a => rest.map(p => [a, p]))) : pos ? rest.map(a => [a, c]) : rest.map(p => [c, p]), v = got(list);
        answer = sum(v);
        const kind = right ? (pos ? "actually " + c + " and predicted " + c : "neither actually nor predicted " + c) : pos ? "predicted " + c + " but actually " + (n > 2 ? "something else" : rest[0]) : "actually " + c + " but predicted " + (n > 2 ? "something else" : rest[0]);
        add("Each " + m[1] + " " + m[2].slice(0, -1) + " is " + kind + ".", line(list));
        add((v.length > 1 ? "Add those cells: " + plus(v) + " = " + answer : "That cell holds " + answer) + ".", line(list, "example"), { done: true, sum: (v.length > 1 ? plus(v) + " = " : "") + answer });
      } else if (what === "accuracy") {
        const good = names.map(a => [a, a]), v = got(good), tot = sum(got(all));
        add("The diagonal holds what is predicted right: " + plus(v) + " = " + sum(v) + ".", line(good), { sum: plus(v) + " = " + sum(v) });
        add("All the cells add to " + tot + ".", Object.assign(line(all, "muted"), line(good)), { sum: "Total " + tot });
        share("Accuracy", sum(v), tot, line(good, "example"));
      } else if (k) {
        const name = k[1][0].toUpperCase() + k[1].slice(1) + " of " + c;
        if (k[1] === "specificity") {
          const base = rest.flatMap(a => names.map(p => [a, p])), hit = rest.flatMap(a => rest.map(p => [a, p])), v = got(base);
          add("What is not actually " + c + ": " + plus(v) + " = " + sum(v) + ".", line(base), { sum: plus(v) + " = " + sum(v) });
          add("Of those, " + sum(got(hit)) + " are not predicted " + c + ".", Object.assign(line(base), line(hit, "example")), { sum: String(sum(got(hit))) });
          share(name, sum(got(hit)), sum(v), line(hit, "example"));
        } else {
          const rec = k[1] === "recall", base = names.map(x => (rec ? [c, x] : [x, c])), v = got(base);
          add(of(c, rec) + " holds what is " + (rec ? "actually " : "predicted ") + c + ": " + plus(v) + " = " + sum(v) + ".", line(base), { sum: plus(v) + " = " + sum(v) });
          add("Of those, " + at(c, c) + " are " + (rec ? "predicted " : "actually ") + c + ".", Object.assign(line(base), line([[c, c]], "example")), { sum: String(at(c, c)) });
          share(name, at(c, c), sum(v), line([[c, c]], "example"));
        }
      } else if (/^highest (recall|precision)$/.test(what)) {
        const rec = what === "highest recall", l = names.map(x => { const v = got(names.map(y => (rec ? [x, y] : [y, x]))), tot = sum(v); add((rec ? "Recall" : "Precision") + " of " + x + " = " + at(x, x) + " / " + tot + about(at(x, x) / tot, 3) + ".", Object.assign(line(names.map(y => (rec ? [x, y] : [y, x]))), line([[x, x]], "example")), { sum: at(x, x) + " / " + tot + about(at(x, x) / tot, 3) }); return at(x, x) / tot; }), top = Math.max(...l);
        if (l.filter(x => Math.abs(x - top) < 1e-9).length > 1) no();
        answer = names[l.indexOf(top)]; add("The largest is the one of " + answer + ".", line([[answer, answer]], "example"), { done: true });
      } else if (what === "macro") {
        const part = rec => names.map(x => { const v = got(names.map(y => (rec ? [x, y] : [y, x]))); return [at(x, x), sum(v)]; });
        const tell = (rec) => { const l = part(rec), v = sum(l.map(x => x[0] / x[1])) / n; add((rec ? "Recall" : "Precision") + " reads each " + (rec === byActual ? "row" : "column") + ": " + words(l.map(x => x[0] + "/" + x[1])) + ". The mean is " + fix(v, 3) + ".", line(names.map(a => [a, a])), { sum: "(" + l.map(x => x[0] + "/" + x[1]).join(" + ") + ") / " + n + about(v, 3) }); return v; };
        const p = tell(false), rc = tell(true), v = got(names.map(a => [a, a])), tot = sum(got(all));
        add("Accuracy = " + sum(v) + " / " + tot + about(sum(v) / tot, 3) + ".", line(names.map(a => [a, a]), "example"), { done: true, sum: sum(v) + " / " + tot + about(sum(v) / tot, 3) });
        out.parts = { precision: p, recall: rc, accuracy: sum(v) / tot };
        answer = [p, rc, sum(v) / tot].map(x => fix(x, 3)).join(", ");
      } else no();
    }

    function lists() {
      const A = input.actual.map(String), n = A.length, some = () => (flip ? "column" : "row"), rowsOf = l => (flip ? "Column" : "Row") + (l.length > 1 ? "s " : " ") + words(l.map(i => i + 1)), are = l => (l.length > 1 ? " are " : " is ");
      const flip = input.predicted && n > 8 && A.concat(input.predicted).every(x => String(x).length === 1);
      if (n > (flip ? 20 : 14)) throw new Error(n + " rows cannot be drawn");
      let P, yes, not;
      title = "Compare each prediction with the truth";
      if (input.predicted) {
        P = input.predicted.map(String);
        if (flip) for (let i = 0; i < n; i += 10) sheet("l" + i / 10, "", ["Actual", "Predicted"], range(n).slice(i, i + 10).map(j => String(j + 1)), [A.slice(i, i + 10), P.slice(i, i + 10)]);
        else sheet("l", "", range(n).map(i => String(i + 1)), ["Actual", "Predicted"], range(n).map(i => [A[i], P[i]]), { tight: n > 7 });
        add("Each " + (flip ? "column" : "row") + " has the actual class and the predicted one.");
      } else {
        const t = num(input.threshold);
        yes = input.positive || "1"; not = [...new Set(A)].find(x => x !== yes);
        if (!A.includes(yes) || not === undefined) throw new Error("both classes are needed");
        if (input.score) {
          const S = input.score.map(num); P = S.map(x => (x >= t ? yes : not));
          const s = sheet("l", "", range(n).map(i => String(i + 1)), ["Probability", "Actual", "Predicted"], range(n).map(i => [S[i], A[i], null]), { tight: n > 7 });
          add("Predict " + yes + " when the probability is at least " + t + ".");
          for (const c of [yes, not]) {
            const l = range(n).filter(i => P[i] === c); if (!l.length) continue;
            l.forEach(i => { s.cells[i][2] = c; });
            add(rowsOf(l) + are(l) + (c === yes ? "at least " : "below ") + t + ": predicted " + c + ".", mark("l", l.flatMap(i => [[i, 0], [i, 2]])));
          }
        } else {
          const X = Object.entries(input.x), b = input.beta.map(num); if (b.length !== X.length + 1) throw new Error("each column needs a coefficient");
          const s = sheet("l", "", range(n).map(i => String(i + 1)), X.map(x => x[0]).concat("p", "Actual", "Predicted"), range(n).map(i => X.map(x => x[1][i]).concat(null, A[i], null)), { tight: n > 7 });
          P = [];
          const signed = (v, first) => (first ? (v < 0 ? "-" : "") : v < 0 ? " - " : " + ") + fix(Math.abs(v), 6);
          add("The model is z = " + signed(b[0], true) + X.map((x, j) => signed(b[j + 1]) + " × " + x[0]).join("") + ", and p = 1 / (1 + e^(-z)). Predict " + yes + " when p is at least " + t + ".");
          for (const i of range(n)) {
            const z = r9(b[0] + sum(X.map((x, j) => b[j + 1] * num(x[1][i])))), p = 1 / (1 + Math.exp(-z)); if (Math.abs(p - t) < 5e-4 && Math.abs(p - t) > 1e-9) throw new Error("a probability is too close to the threshold");
            P.push(p >= t - 1e-9 ? yes : not);
            s.cells[i][X.length] = p.toFixed(3); s.cells[i][X.length + 2] = P[i];
            add("Row " + (i + 1) + ": z = " + signed(b[0], true) + X.map((x, j) => signed(r9(b[j + 1] * num(x[1][i])))).join("") + " = " + fix(z, 4) + ", so p" + about(p, 3) + ". Predict " + P[i] + ".", mark("l", X.map((x, j) => [i, j]).concat([[i, X.length], [i, X.length + 2]])), { sum: "z = " + fix(z, 4) + ", p" + about(p, 3) });
          }
        }
      }
      if (P.length !== n) throw new Error("the lists are not the same length");
      const head = flip ? sheets[0].rows : sheets[0].cols, aCol = head.indexOf("Actual"), pCol = head.indexOf("Predicted"), names = input.labels || [...new Set(A.concat(P))], lit = (l, c, cols) => (flip ? Object.assign({}, ...l.map(i => mark("l" + Math.floor(i / 10), (cols || [aCol, pCol]).map(k => [k, i % 10]), c))) : mark("l", l.flatMap(i => (cols || [aCol, pCol]).map(k => [i, k])), c));
      const m = /^(true|false) (positives|negatives) of (.+)$/.exec(what), k = /^(precision|recall|specificity|F1) of (.+)$/.exec(what), c = (m && m[3]) || (k && k[2]);
      if (c && !names.includes(c)) throw new Error("no class " + c);
      if (k && k[1] === "F1") {
        const part = (say, test, colour) => { const l = range(n).filter(test); add((l.length ? rowsOf(l) + are(l) : "No " + some() + " is ") + say + ": " + l.length + ".", lit(l, colour), { sum: String(l.length) }); return l.length; };
        const tp = part("predicted " + c + " and right", i => P[i] === c && A[i] === c, "example"), fp = part("predicted " + c + " but not actually " + c, i => P[i] === c && A[i] !== c, "trap"), fn = part("actually " + c + " but not predicted " + c, i => P[i] !== c && A[i] === c, "trap"), d = 2 * tp + fp + fn, e = "2 × " + tp + " / (2 × " + tp + " + " + fp + " + " + fn + ")";
        answer = r9((2 * tp) / d); add("F1 = " + e + " = " + 2 * tp + " / " + d + about(answer, 4) + ".", {}, { done: true, sum: e + about(answer, 4) });
      } else if (what === "matrix") {
        const M = names.map(() => names.map(() => null)), s2 = sheet("m", "Actual", names, names, M, { over: "Predicted" });
        const N = names.map((a, i) => names.map((p, j) => { const l = range(n).filter(x => A[x] === a && P[x] === p); s2.cells[i][j] = String(l.length); add((l.length ? rowsOf(l) + are(l) : "No " + some() + " is ") + "actually " + a + " and predicted " + p + ": " + l.length + ".", Object.assign(lit(l), mark("m", [[i, j]], "example"))); return l.length; }));
        answer = "[" + N.map(r => "[" + r.join(", ") + "]").join(", ") + "]";
        add("With the actual classes down the side, the matrix is " + answer + ".", mark("m", names.flatMap((_, i) => names.map((_, j) => [i, j])), "example"), { done: true });
      } else if (m) {
        const pos = m[2] === "positives", right = m[1] === "true", l = range(n).filter(i => (P[i] === c) === pos && (A[i] === P[i]) === right);
        answer = l.length;
        add("Each " + m[1] + " " + m[2].slice(0, -1) + " is predicted " + (pos ? c : "something other than " + c) + (right ? ", and that is right" : ", and that is wrong") + ".", {});
        add((l.length ? rowsOf(l) + are(l) + "like that" : "No " + some() + " is like that") + ": " + l.length + ".", lit(l, right ? "example" : "trap"), { done: true, sum: String(l.length) });
      } else if (what === "accuracy") {
        const l = range(n).filter(i => A[i] === P[i]);
        add("The two agree in " + some() + (l.length > 1 ? "s " : " ") + words(l.map(i => i + 1)) + ": " + l.length + " of " + n + ".", lit(l, "example"), { sum: l.length + " of " + n });
        share("Accuracy", l.length, n, lit(l, "example"));
      } else if (k) {
        const spec = k[1] === "specificity", prec = k[1] === "precision", base = range(n).filter(i => (spec ? A[i] !== c : (prec ? P : A)[i] === c)), hit = base.filter(i => (spec ? P[i] !== c : A[i] === P[i])), col = prec ? pCol : aCol;
        add(rowsOf(base) + are(base) + (spec ? "not actually " : prec ? "predicted " : "actually ") + c + ": " + base.length + ".", lit(base, "accent", [col]), { sum: String(base.length) });
        add((hit.length ? "Of those, " + some() + (hit.length > 1 ? "s " : " ") + words(hit.map(i => i + 1)) + are(hit) : "None of those is ") + (spec ? "not predicted " : prec ? "actually " : "predicted ") + c + (hit.length ? " too" : "") + ": " + hit.length + ".", Object.assign(lit(base, "accent", [col]), lit(hit, "example")), { sum: hit.length + " of " + base.length });
        share(k[1][0].toUpperCase() + k[1].slice(1) + " of " + c, hit.length, base.length, lit(hit, "example"));
      } else no();
    }

    function errors() {
      title = "Line up the true and predicted values";
      const A = input.actual.map(num), P = input.predicted.map(num), n = A.length; if (P.length !== n || n > 12) throw new Error("the lists cannot be drawn");
      const sq = /squared|R2/.test(what), r2 = what === "R2", E = A.map((a, i) => r9(Math.abs(a - P[i]))), cols = ["True", r2 ? "Pred." : "Predicted", "Error"].concat(sq ? ["Error²"] : [], r2 ? ["Gap", "Gap²"] : []);
      const s = sheet("l", "", range(n).map(i => String(i + 1)), cols, range(n).map(i => cols.map((_, j) => (j ? (j === 1 ? input.predicted[i] : null) : input.actual[i])))), col = (j, c) => mark("l", range(n).map(i => [i, j]), c), fill = (j, l) => l.forEach((x, i) => { s.cells[i][j] = fix(x, 4); });
      add("Pair each true value with its prediction.", Object.assign(col(0), col(1)));
      fill(2, E); add("The errors without their signs are " + words(E.map(x => fix(x, 4))) + ".", col(2));
      if (what === "max error") { answer = Math.max(...E); add("The largest is " + answer + ".", mark("l", range(n).filter(i => E[i] === answer).map(i => [i, 2]), "example"), { done: true, sum: String(answer) }); return; }
      let tot = r9(sum(E));
      if (sq) { const Q = E.map(x => r9(x * x)); tot = r9(sum(Q)); fill(3, Q); add("Their squares are " + words(Q.map(x => fix(x, 4))) + ", which add to " + fix(tot, 4) + ".", col(3), { sum: plus(Q.map(x => fix(x, 4))) + " = " + fix(tot, 4) }); }
      else add("They add to " + fix(tot, 4) + ".", col(2), { sum: plus(E.map(x => fix(x, 4))) + " = " + fix(tot, 4) });
      if (!r2) { answer = r9(tot / n); add("Divide by the " + n + " rows: " + fix(tot, 4) + " / " + n + about(answer, 4) + ".", col(sq ? 3 : 2, "example"), { done: true, sum: fix(tot, 4) + " / " + n + about(answer, 4) }); return; }
      const mean = sum(A) / n, D = A.map(a => r9(Math.abs(a - mean))), Q = D.map(x => r9(x * x)), all = r9(sum(Q));
      fill(4, D); add("The mean of the true values is " + fix(mean, 4) + ". The gaps to it are " + words(D.map(x => fix(x, 4))) + ".", Object.assign(col(0), col(4)));
      fill(5, Q); add("Those squares are " + words(Q.map(x => fix(x, 4))) + ", which add to " + fix(all, 4) + ".", col(5), { sum: plus(Q.map(x => fix(x, 4))) + " = " + fix(all, 4) });
      answer = r9(1 - tot / all); add("R² = 1 - " + fix(tot, 4) + " / " + fix(all, 4) + about(answer, 4) + ".", Object.assign(col(3, "example"), col(5, "example")), { done: true, sum: "1 - " + fix(tot, 4) + " / " + fix(all, 4) + about(answer, 4) });
    }

    function twoWay() {
      title = "Compare the counts with what independence expects";
      const O = T.cells.map(r => r.map(num)), R = O.length, C = O[0].length, rt = O.map(sum), ct = range(C).map(j => sum(O.map(r => r[j]))), N = sum(rt);
      if (what === "degrees of freedom") {
        sheet("t", "", T.rows, T.cols, T.cells);
        add("There are " + R + " rows and " + C + " columns.", mark("t", range(R).flatMap(i => range(C).map(j => [i, j])), "muted"));
        answer = (R - 1) * (C - 1); add("Degrees of freedom = (" + R + " - 1) × (" + C + " - 1) = " + answer + ".", mark("t", range(R - 1).flatMap(i => range(C - 1).map(j => [i, j])), "example"), { done: true, sum: "(" + R + " - 1) × (" + C + " - 1) = " + answer }); return;
      }
      const one = /^expected of (.+), (.+)$/.exec(what), s = sheet("t", "", T.rows.concat("Total"), T.cols.concat("Total"), T.cells.map(r => r.concat(null)).concat([range(C + 1).map(() => null)]), { foot: true });
      const E = O.map((r, i) => r.map((_, j) => (rt[i] * ct[j]) / N)), row = (i, c) => mark("t", range(C).map(j => [i, j]), c), down = (j, c) => mark("t", range(R).map(i => [i, j]), c);
      if (one) {
        const i = T.rows.map(String).indexOf(one[1]), j = T.cols.map(String).indexOf(one[2]); if (i < 0 || j < 0) no();
        s.cells[i][C] = String(rt[i]); add("Row " + one[1] + " adds to " + plus(O[i]) + " = " + rt[i] + ".", Object.assign(row(i), mark("t", [[i, C]])), { sum: plus(O[i]) + " = " + rt[i] });
        s.cells[R][j] = String(ct[j]); add("Column " + one[2] + " adds to " + plus(O.map(r => r[j])) + " = " + ct[j] + ".", Object.assign(down(j), mark("t", [[R, j]])), { sum: plus(O.map(r => r[j])) + " = " + ct[j] });
        rt.forEach((x, k) => { s.cells[k][C] = String(x); }); s.cells[R][C] = String(N); add("The rows add to " + words(rt.map(String)) + ", so the grand total is " + N + ".", mark("t", range(R + 1).map(k => [k, C])), { sum: plus(rt) + " = " + N });
        answer = r9(E[i][j]); add("Expected = " + rt[i] + " × " + ct[j] + " / " + N + about(answer, 2) + ".", mark("t", [[i, j], [i, C], [R, j], [R, C]], "example"), { done: true, sum: rt[i] + " × " + ct[j] + " / " + N + about(answer, 2) }); return;
      }
      if (what !== "chi-square" && what !== "decision") no();
      add("If the two are independent, a cell expects its row total times its column total, over the grand total.");
      rt.forEach((x, k) => { s.cells[k][C] = String(x); }); add("The rows add to " + words(rt.map(String)) + ".", mark("t", range(R).map(k => [k, C])));
      ct.forEach((x, k) => { s.cells[R][k] = String(x); }); s.cells[R][C] = String(N); add("The columns add to " + words(ct.map(String)) + ". The grand total is " + N + ".", mark("t", range(C + 1).map(k => [R, k])));
      const e = sheet("e", "", T.rows, T.cols, O.map(r => r.map(() => null)), { over: "Expected" }), parts = O.map((r, i) => sum(r.map((o, j) => (o - E[i][j]) ** 2 / E[i][j])));
      states.forEach(x => { x.cells.e = e.cells.map(r => r.slice()); });
      O.forEach((_, i) => { E[i].forEach((x, j) => { e.cells[i][j] = fix(x, 2); }); add(T.rows[i] + " expects " + words(E[i].map(x => fix(x, 2))) + ".", Object.assign(mark("t", [[i, C]].concat(range(C + 1).map(j => [R, j]))), mark("e", range(C).map(j => [i, j]), "example"))); });
      O.forEach((r, i) => add(T.rows[i] + ": (observed - expected)² / expected adds to about " + fix(parts[i], 3) + ".", Object.assign(row(i), mark("e", range(C).map(j => [i, j]))), { sum: r.map((o, j) => fix((o - E[i][j]) ** 2 / E[i][j], 2)).join(" + ") + " ≈ " + fix(parts[i], 3) }));
      const chi = sum(parts); out.chi = chi;
      add("Add the rows: chi-square is about " + fix(chi, 2) + ".", {}, { done: what === "chi-square", sum: parts.map(x => fix(x, 3)).join(" + ") + " ≈ " + fix(chi, 2) });
      answer = r9(chi);
      if (what === "decision") { const t = num(input.critical), rej = chi > t; if (Math.abs(chi - t) < 0.05) no(); out.reject = rej; answer = rej ? "reject" : "do not reject"; add(fix(chi, 2) + " is " + (rej ? "more" : "less") + " than " + t + ", so " + (rej ? "reject the null hypothesis: the two are not independent." : "do not reject the null hypothesis: they may be independent."), {}, { done: true, sum: fix(chi, 2) + (rej ? " > " : " < ") + t }); }
    }

    function oneWay() {
      title = "Compare each count with an even share";
      const K = Object.keys(input.observed), O = K.map(k => num(input.observed[k])), n = K.length, N = sum(O), e = N / n, chi = what === "chi-square";
      const s = sheet("t", "", K, ["Observed"].concat("Expected", chi ? ["Part"] : []), O.map(o => [o, null].concat(chi ? [null] : []))), col = (j, c) => mark("t", range(n).map(i => [i, j]), c);
      if (what === "degrees of freedom") { add("There are " + n + " groups, and nothing is estimated from the data.", col(0)); answer = n - 1; add("Degrees of freedom = " + n + " - 1 = " + answer + ".", col(0, "example"), { done: true, sum: n + " - 1 = " + answer }); return; }
      if (what !== "expected" && !chi) no();
      add("The counts add to " + plus(O) + " = " + N + ".", col(0), { sum: plus(O) + " = " + N });
      K.forEach((_, i) => { s.cells[i][1] = fix(e, 2); });
      answer = r9(e); add("An even share over " + n + " groups is " + N + " / " + n + about(e, 2) + ".", col(1, "example"), { done: !chi, sum: N + " / " + n + about(e, 2) });
      if (!chi) return;
      const Q = O.map(o => (o - e) ** 2 / e); K.forEach((_, i) => { s.cells[i][2] = fix(Q[i], 3); });
      add("(observed - expected)² / expected gives " + words(Q.map(x => fix(x, 3))) + ".", col(2));
      answer = r9(sum(Q)); add("They add to about " + fix(answer, 2) + ".", col(2, "example"), { done: true, sum: Q.map(x => fix(x, 3)).join(" + ") + " ≈ " + fix(answer, 2) });
    }

    function anova() {
      title = "Fill in what the regression output leaves out";
      const G = {}, F0 = Object.keys(input.anova), used = new Set(), k = input.predictors;
      F0.forEach(x => { G[x] = num(input.anova[x]); });
      if (k) G.predictors = k.length;
      const RD = "Regression df", ED = "Residual df", TD = "Total df", RS = "Regression SS", ES = "Residual SS", TS = "Total SS", RM = "Regression MS", EM = "Residual MS", SE = "Standard Error", N = "Observations", R2 = "R Square", MR = "Multiple R";
      /* [what it gives, what it needs, the value, the sentence with the numbers in] */
      const RULES = [
        [N, [TD], a => a + 1, a => a + " + 1"], [TD, [N], a => a - 1, a => a + " - 1"],
        [RD, ["predictors"], a => a, a => "the number of predictors"], [ED, [TD, RD], (a, b) => a - b, (a, b) => a + " - " + b], [ED, [N, "predictors"], (a, b) => a - b - 1, (a, b) => a + " - " + b + " - 1"], [TD, [RD, ED], (a, b) => a + b, (a, b) => a + " + " + b],
        [TS, [RS, ES], (a, b) => a + b, (a, b) => a + " + " + b], [RS, [TS, ES], (a, b) => a - b, (a, b) => a + " - " + b], [ES, [TS, RS], (a, b) => a - b, (a, b) => a + " - " + b],
        [R2, [RS, TS], (a, b) => a / b, (a, b) => a + " / " + b], [R2, [MR], a => a * a, a => a + "²"], [RS, [R2, TS], (a, b) => a * b, (a, b) => a + " × " + b],
        [RM, [RS, RD], (a, b) => a / b, (a, b) => a + " / " + b], [EM, [ES, ED], (a, b) => a / b, (a, b) => a + " / " + b], [EM, [SE], a => a * a, a => a + "²"], [ES, [EM, ED], (a, b) => a * b, (a, b) => a + " × " + b], [RS, [RM, RD], (a, b) => a * b, (a, b) => a + " × " + b],
        ["F", [RM, EM], (a, b) => a / b, (a, b) => a + " / " + b], ["F", [R2, RD, ED], (a, b, c) => a / b / ((1 - a) / c), (a, b, c) => "(" + a + " / " + b + ") / ((1 - " + a + ") / " + c + ")"],
        ["Adjusted R Square", [R2, TD, ED], (a, b, c) => 1 - ((1 - a) * b) / c, (a, b, c) => "1 - (1 - " + a + ") × " + b + " / " + c], ["t Stat", ["Coefficient", SE], (a, b) => a / b, (a, b) => a + " / " + b]
      ];
      /* the shortest way from what is given */
      const way = (goal, seen) => {
        if (goal in G) return [];
        let best = null;
        for (const r of RULES) if (r[0] === goal && r[1].every(x => !seen.includes(x))) {
          const steps = []; let ok = true;
          for (const x of r[1]) { const w = way(x, seen.concat(goal)); if (!w) { ok = false; break; } for (const s of w) if (!steps.includes(s)) steps.push(s); }
          if (ok && (!best || steps.length + 1 < best.length)) best = steps.concat([r]);
        }
        return best;
      };
      if (what in G) throw new Error(what + " is given");
      const plan = way(what, []); if (!plan) no();
      plan.forEach(r => r[1].forEach(x => used.add(x)));
      const idle = Object.keys(G).filter(x => !used.has(x)); if (idle.length) throw new Error(idle.join(", ") + " is not needed");
      const cell = { [RD]: [0, 0], [ED]: [1, 0], [TD]: [2, 0], [RS]: [0, 1], [ES]: [1, 1], [TS]: [2, 1], [RM]: [0, 2], [EM]: [1, 2], F: [0, 3] }, touched = [...used].concat(what);
      const grid = touched.some(x => cell[x]), side = touched.filter(x => !cell[x] && x !== "predictors"), show = x => (String(x).length > 9 ? fix(x, Math.abs(x) >= 1000 ? 1 : 4) : String(x));
      if (grid) sheet("a", "", ["Regression", "Residual", "Total"], ["df", "SS", "MS", "F"], [[null, null, null, null], [null, null, null, null], [null, null, null, null]], { gaps: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1]] });
      if (side.length) sheet("s", "", side, ["Value"], side.map(() => [null]), { gaps: side.map((_, i) => [i, 0]) });
      const spot = x => (cell[x] ? ["a"].concat(cell[x]) : side.includes(x) ? ["s", side.indexOf(x), 0] : null), light = (l, c) => Object.assign({}, ...l.map(spot).filter(Boolean).map(([id, r, q]) => mark(id, [[r, q]], c)));
      const write = x => { const p = spot(x); if (p) sheets.find(s => s.id === p[0]).cells[p[1]][p[2]] = show(G[x]); };
      Object.keys(G).forEach(write);
      add("Given: " + words(F0.map(x => x + " " + input.anova[x])) + (k ? (F0.length ? ", with " : "") + k.length + (k.length > 1 ? " predictors" : " predictor") + " (" + words(k) + ")" : "") + ".", light(F0));
      plan.forEach((r, i) => {
        const v = r[1].map(x => G[x]), last = i === plan.length - 1;
        G[r[0]] = r9(r[2](...v)); write(r[0]);
        const d = Math.abs(G[r[0]]) >= 100 ? 2 : 4, text = r[3](...v.map(x => (Math.abs(x) >= 100 ? fix(x, 5) : fix(x, 9)))), tail = r[0] === RD && r[1][0] === "predictors" ? " = " + G[r[0]] : about(G[r[0]], d);
        const pc = last && pct ? ", which is " + fix(G[r[0]] * 100, 2) + "%" : "";
        add(r[0] + " = " + (r[1][0] === "predictors" && r[1].length === 1 ? text + " = " + G[r[0]] : text + tail) + pc + ".", Object.assign(light(r[1]), light([r[0]], "example")), { done: last, sum: r[1][0] === "predictors" && r[1].length === 1 ? undefined : text + tail });
        /* the next line goes on from what this one shows */
        if (!last) G[r[0]] = +fix(G[r[0]], d);
      });
      answer = r9(G[what] * (pct ? 100 : 1));
    }

    function significant() {
      title = "Hold each p-value against the limit";
      const K = Object.keys(input.p), a = r9(1 - num(input.confidence) / 100), good = [], s = sheet("t", "", K, ["p-value", "Significant"], K.map(x => [input.p[x], null]));
      add("At " + input.confidence + "% confidence the limit is 1 - " + fix(num(input.confidence) / 100, 4) + " = " + a + ".", {});
      K.forEach((x, i) => { const p = num(input.p[x]), ok = p < a; if (ok) good.push(x); s.cells[i][1] = ok ? "Yes" : "No"; add(x + ": " + input.p[x] + " is " + (ok ? "below " : "not below ") + a + ", so it is " + (ok ? "" : "not ") + "significant.", mark("t", [[i, 0], [i, 1]], ok ? "example" : "trap"), { sum: input.p[x] + (ok ? " < " : " > ") + a }); });
      answer = good.join(", ") || "none"; out.good = good;
      add("Significant: " + (good.length ? words(good) : "none") + ".", mark("t", good.map(x => [K.indexOf(x), 1]), "example"), { done: true });
    }

    function partWorths() {
      title = "Read what each level is worth";
      const L = Object.entries(input.levels), C = input.coefficients, flat = L.flatMap(([a, l]) => l.map(x => [a, x])), val = x => (x in C ? num(C[x]) : 0);
      const lost = Object.keys(C).filter(x => !flat.some(f => f[1] === x)); if (lost.length) throw new Error(lost.join(", ") + " belongs to no attribute");
      if (L.some(([, l]) => l.filter(x => !(x in C)).length !== 1)) throw new Error("each attribute has one base level");
      const s = sheet("t", "", flat.map(f => f[1]), ["Attribute", "Part-worth"], flat.map(f => [f[0], f[1] in C ? C[f[1]] : null])), at = x => flat.findIndex(f => f[1] === x), base = flat.filter(f => !(f[1] in C)).map(f => f[1]);
      const m = /^weight of (.+)$/.exec(what), g = /^gain from (.+) to (.+)$/.exec(what);
      const zero = l => { l.forEach(x => { s.cells[at(x)][1] = "0"; }); add(words(l) + (l.length > 1 ? " have no coefficient: they are the base levels, worth 0." : " has no coefficient: it is the base level, worth 0."), mark("t", l.map(x => [at(x), 1]))); };
      if (g) {
        if (at(g[1]) < 0 || at(g[2]) < 0) no();
        zero(base.filter(x => x === g[1] || x === g[2]));
        add(g[2] + " is worth " + val(g[2]) + ".", mark("t", [[at(g[2]), 1]]));
        answer = r9(val(g[2]) - val(g[1])); add("The gain is " + val(g[2]) + " - " + val(g[1]) + " = " + answer + ".", mark("t", [[at(g[1]), 1], [at(g[2]), 1]], "example"), { done: true, sum: val(g[2]) + " - " + val(g[1]) + " = " + answer }); return;
      }
      if (!m || !input.levels[m[1]]) no();
      zero(base);
      const span = L.map(([a, l]) => { const v = l.map(val), hi = Math.max(...v), lo = Math.min(...v), d = r9(hi - lo); add(a + " runs from " + lo + " to " + hi + ", a range of " + d + ".", mark("t", l.map(x => [at(x), 1]))); return [a, d]; }), tot = r9(sum(span.map(x => x[1])));
      add("The ranges add to " + plus(span.map(x => x[1])) + " = " + tot + ".", mark("t", flat.map((_, i) => [i, 1]), "muted"), { sum: plus(span.map(x => x[1])) + " = " + tot });
      share("The weight of " + m[1], span.find(x => x[0] === m[1])[1], tot, mark("t", input.levels[m[1]].map(x => [at(x), 1]), "example"));
    }

    function composite() {
      title = "Mix the peers by their weights";
      const K = Object.keys(input.peers), W = input.duals.map(num), j = input.measures.indexOf(what); if (j < 0 || W.length !== K.length) no();
      sheet("t", "", K, ["Weight"].concat(input.measures), K.map((x, i) => [W[i]].concat(input.peers[x])));
      add("The peers are " + words(K) + ", with weights " + words(W.map(String)) + ".", mark("t", K.map((_, i) => [i, 0])));
      const V = K.map(x => num(input.peers[x][j])), Q = V.map((v, i) => r9(v * W[i]));
      K.forEach((x, i) => add(x + " gives " + W[i] + " × " + V[i] + " = " + Q[i] + ".", mark("t", [[i, 0], [i, j + 1]]), { sum: W[i] + " × " + V[i] + " = " + Q[i] }));
      const tot = r9(sum(Q)), e = input.efficiency;
      answer = tot; add("The mix has " + plus(Q) + " = " + tot + ".", mark("t", K.map((_, i) => [i, j + 1]), "example"), { done: e === undefined, sum: plus(Q) + " = " + tot });
      if (e !== undefined) { answer = r9(tot / num(e)); add("That is at " + e + " of the input. At the full input it is " + tot + " / " + e + about(answer, 4) + ".", mark("t", K.map((_, i) => [i, j + 1]), "example"), { done: true, sum: tot + " / " + e + about(answer, 4) }); }
    }

    /** the units as rows of a sheet: {rows, values, sheet} */
    function unitRows(extra) {
      const K = Object.keys(input.units), name = x => input.called + " " + x;
      return { K, name, U: K.map(x => input.units[x].map(num)), s: sheet("t", "", K.map(name), (input.measures || input.inputs || input.outputs).concat(extra), K.map(x => input.units[x].concat(null))) };
    }
    function ratios() {
      title = "What each unit gets out of what it puts in";
      const [cost, gain] = input.measures, best = what === "most efficient"; if (!best && what !== "least efficient") no();
      const { K, name, U, s } = unitRows("Ratio"), R = U.map(u => u[1] / u[0]);
      add("Efficiency is what comes out over what goes in: " + gain + " / " + cost + ".", {});
      K.forEach((x, i) => { s.cells[i][2] = fix(R[i], 3); add(name(x) + ": " + U[i][1] + " / " + U[i][0] + about(R[i], 3) + ".", mark("t", [[i, 0], [i, 1], [i, 2]]), { sum: U[i][1] + " / " + U[i][0] + about(R[i], 3) }); });
      const i = R.indexOf(best ? Math.max(...R) : Math.min(...R)); answer = K[i]; if (R.filter(r => Math.abs(r - R[i]) < 5e-4).length > 1) no();
      add(name(K[i]) + " has the " + (best ? "largest" : "smallest") + " ratio, so it is the " + what + ".", mark("t", [[i, 2]], best ? "example" : "trap"), { done: true });
    }

    function frontier() {
      const M = input.inputs || input.outputs, less = !!input.inputs, sg = less ? 1 : -1, ref = /^reference of (.+)$/.exec(what), best = [], lit = (l, c) => mark("t", l.flatMap(i => [[i, 0], [i, 1]]), c);
      if (M.length !== 2 || (!ref && what !== "frontier")) no();
      title = "Which units can nothing beat?";
      const { K, name, U, s } = unitRows("Frontier"), beats = (u, v) => sg * (v[0] - u[0]) >= 0 && sg * (v[1] - u[1]) >= 0 && (u[0] !== v[0] || u[1] !== v[1]);
      add(less ? "The output is the same for all, so less of both inputs is better." : "The input is the same for all, so more of both outputs is better.", {});
      K.forEach((x, i) => {
        const b = U.findIndex(u => beats(u, U[i])), top = [0, 1].filter(d => U.every(u => sg * (u[d] - U[i][d]) >= 0));
        let mix = null;
        for (let a = 0; a < U.length && !mix; a++) for (let c = 0; c < U.length && !mix; c++) { const p = U[a], q = U[c]; if (p[0] < U[i][0] && q[0] > U[i][0] && sg * (U[i][1] - (p[1] + ((q[1] - p[1]) * (U[i][0] - p[0])) / (q[0] - p[0]))) > 0) mix = [a, c].sort((m, k) => m - k); }
        const good = b < 0 && !mix; if (good) best.push(i);
        s.cells[i][2] = good ? "Yes" : "No";
        add(name(x) + (good ? (top.length ? " has the " + (less ? "least " : "most ") + M[top[0]] : " is beaten by no unit and no mix of two") + ": on the frontier." : b >= 0 ? " is worse than " + name(K[b]) + " on both: not on the frontier." : " is beaten by a mix of " + words(mix.map(m => name(K[m]))) + ": not on the frontier."),
          Object.assign(mark("t", [[i, 0], [i, 1], [i, 2]], good ? "example" : "trap"), good ? {} : lit(b >= 0 ? [b] : mix)));
      });
      const on = l => mark("t", l.map(i => [i, 2]), "example");
      out.good = best.map(i => K[i]);
      add("The frontier is " + words(best.map(i => name(K[i]))) + ".", on(best), { done: !ref });
      answer = out.good.join(", ");
      if (!ref) return;
      const me = K.indexOf(ref[1]); if (me < 0 || best.includes(me)) no();
      /* the way from the origin to a unit, as one number of a size that reads well */
      const turn = U.every(u => u[1] / u[0] < 0.5), way = u => (turn ? u[0] / u[1] : u[1] / u[0]), d = Math.max(...U.map(way)) > 100 ? 0 : 2, by = best.slice().sort((a, b) => way(U[a]) - way(U[b])), k = by.findIndex(i => way(U[i]) > way(U[me]));
      if (k < 1) no();
      add((turn ? M[0] + " / " + M[1] : M[1] + " / " + M[0]) + " is " + fix(way(U[me]), d) + " for " + name(K[me]) + ".", lit([me]));
      add("On the frontier it is " + words(by.map(i => fix(way(U[i]), d) + " for " + name(K[i]))) + ".", lit(best));
      const two = [by[k - 1], by[k]].sort((a, b) => a - b); out.good = two.map(i => K[i]); answer = out.good.join(", ");
      add(name(K[me]) + " lies between " + words(two.map(i => name(K[i]))) + ", so those are its reference units.", lit(two, "example"), { done: true });
    }

    /** "2a", "1/4", "0.05" as {n: the number, t: {a: 2}} */
    function part(s) {
      const m = /^(-?[\d.]*)([a-z](?:_\d)?)$/.exec(String(s)), q = /^(-?\d+)\/(\d+)$/.exec(String(s));
      return m ? { n: 0, t: { [m[2]]: m[1] === "" ? 1 : m[1] === "-" ? -1 : +m[1] } } : { n: q ? q[1] / q[2] : num(s), t: {} };
    }

    function joint() {
      title = "All the chances add to 1";
      const E = T.cells.map(r => r.map(part)), all = gather(E.flat()), k = Object.keys(all.t), cells = E.flatMap((r, i) => r.map((_, j) => [i, j])), s = sheet("t", "X \\ Y".replace("\\", "/"), T.rows, T.cols, T.cells);
      if (k.length !== 1) no();
      const a = k[0], v = r9((1 - all.n) / all.t[a]), lettered = cells.filter(([i, j]) => a in E[i][j].t);
      add("The cells with " + a + " add to " + fix(all.t[a], 4) + a + ".", mark("t", lettered), { sum: lettered.map(([i, j]) => T.cells[i][j]).join(" + ") + " = " + fix(all.t[a], 4) + a });
      add("The other cells add to " + fix(all.n, 4) + ".", mark("t", cells.filter(([i, j]) => !(a in E[i][j].t))));
      E.forEach((r, i) => r.forEach((c, j) => { s.cells[i][j] = fix(c.n + (c.t[a] || 0) * v, 4); }));
      answer = v; add("Everything adds to 1: " + termed(all) + " = 1, so " + a + " = " + fix(v, 4) + ".", mark("t", lettered, "example"), { done: what === a, sum: termed(all) + " = 1" });
      if (what === a) return;
      const m = /^P\(X \+ Y ≥ (\d+)\)$/.exec(what); if (!m) no();
      const hit = cells.filter(([i, j]) => num(T.rows[i]) + num(T.cols[j]) >= +m[1]), W = hit.map(([i, j]) => +s.cells[i][j]);
      add("X + Y is at least " + m[1] + " in " + hit.length + " cells: " + words(hit.map(([i, j]) => "(" + T.rows[i] + ", " + T.cols[j] + ")")) + ".", mark("t", hit));
      answer = r9(sum(W)); add("They add to " + plus(W) + " = " + fix(answer, 4) + ".", mark("t", hit, "example"), { done: true, sum: plus(W) + " = " + fix(answer, 4) });
    }

    function chances() {
      const X = input.x.map(String), P = input.p.map(part), n = X.length, lit = (r, l, c) => mark("t", (l || range(n)).map(j => [r, j]), c);
      if (P.length !== n || n > 7) no();
      if (input.line) {
        title = "Weigh each value by its chance";
        const s = sheet("t", "x", ["P", "x × P", "x² × P"], X, [input.p, range(n).map(() => null), range(n).map(() => null)]), x = X.map(num), p = P.map(q => q.n), m = /^(-?\d+)X/.exec(input.line), k = m && +m[1]; if (!m || P.some(q => Object.keys(q.t).length)) no();
        const one = x.map((v, i) => r9(v * p[i])), two = x.map((v, i) => r9(v * v * p[i])), mu = r9(sum(one)), sq = r9(sum(two)), va = r9(sq - mu * mu);
        one.forEach((v, i) => { s.cells[1][i] = fix(v, 4); }); add("E(X) = " + plus(one.map(v => fix(v, 4))) + " = " + fix(mu, 4) + ".", lit(1), { sum: plus(one.map(v => fix(v, 4))) + " = " + fix(mu, 4) });
        two.forEach((v, i) => { s.cells[2][i] = fix(v, 4); }); add("E(X²) = " + plus(two.map(v => fix(v, 4))) + " = " + fix(sq, 4) + ".", lit(2), { sum: plus(two.map(v => fix(v, 4))) + " = " + fix(sq, 4) });
        add("Var(X) = " + fix(sq, 4) + " - " + fix(mu, 4) + "² = " + fix(va, 4) + ".", Object.assign(lit(1, null, "muted"), lit(2, null, "muted")), { sum: fix(sq, 4) + " - " + fix(mu, 4) + "² = " + fix(va, 4) });
        if (what === "SD of Y") { answer = r9(Math.abs(k) * Math.sqrt(va)); add("Y = " + input.line + " stretches X by " + Math.abs(k) + ", so its standard deviation is " + Math.abs(k) + " × √" + fix(va, 4) + about(answer, 4) + ".", {}, { done: true, sum: Math.abs(k) + " × √" + fix(va, 4) + about(answer, 4) }); }
        else if (what === "Cov(X,Y)") { answer = r9(k * va); add("Y = " + input.line + ", so Cov(X,Y) = " + k + " × Var(X) = " + fix(answer, 4) + ".", {}, { done: true, sum: k + " × " + fix(va, 4) + " = " + fix(answer, 4) }); }
        else no();
        return;
      }
      title = "Two facts pin down the letters";
      const s = sheet("t", "x", ["P", "x × P"], X, [input.p, range(n).map(() => null)]), all = gather(P), mean = num(input.mean), xs = X.map(part), openX = xs.findIndex(q => Object.keys(q.t).length), L = Object.keys(all.t);
      const show = (e, r) => termed(e) + " = " + fix(r, 4), times = (q, v) => ({ n: r9(q.n * v), t: Object.fromEntries(Object.entries(q.t).map(([k, c]) => [k, r9(c * v)]).filter(c => c[1])) }), cell = e => termed(e) || "0";
      if (openX >= 0) {
        if (L.length !== 1 || what !== X[openX]) no();
        const v = r9((1 - all.n) / all.t[L[0]]), p = P.map(q => r9(q.n + (q.t[L[0]] || 0) * v)), rest = range(n).filter(i => i !== openX), M = rest.map(i => r9(num(X[i]) * p[i]));
        p.forEach((q, i) => { s.cells[0][i] = fix(q, 4); }); add("The chances add to 1: " + show(all, 1) + ", so " + L[0] + " = " + fix(v, 4) + ".", lit(0), { sum: show(all, 1) });
        rest.forEach((i, j) => { s.cells[1][i] = fix(M[j], 4); }); add("The known values give " + plus(M.map(q => fix(q, 4))) + " = " + fix(sum(M), 4) + " of the mean.", lit(1, rest), { sum: plus(M.map(q => fix(q, 4))) + " = " + fix(sum(M), 4) });
        s.cells[1][openX] = fix(p[openX], 4) + X[openX];
        answer = r9((mean - sum(M)) / p[openX]); add("The mean is " + mean + ": " + fix(sum(M), 4) + " + " + fix(p[openX], 4) + X[openX] + " = " + mean + ", so " + X[openX] + " = " + fix(answer, 4) + ".", lit(1, [openX], "example"), { done: true, sum: fix(sum(M), 4) + " + " + fix(p[openX], 4) + X[openX] + " = " + mean }); return;
      }
      const Q = P.map((q, i) => times(q, num(X[i]))), E = gather(Q), inMean = Object.keys(E.t).filter(k => E.t[k]); if (!L.includes(what)) no();
      if (inMean.length > 1) { if (L.length !== 2) no(); add("The chances add to 1: " + show(all, 1) + ".", lit(0), { sum: show(all, 1) }); }
      Q.forEach((q, i) => { s.cells[1][i] = cell(q); });
      add("The mean is " + mean + ": " + show(E, mean) + ".", lit(1), { sum: show(E, mean) });
      const at = range(n).filter(i => what in P[i].t);
      if (inMean.length === 1 && inMean[0] === what) { answer = r9((mean - E.n) / E.t[what]); add("So " + what + " = (" + mean + " - " + fix(E.n, 4) + ") / " + fix(E.t[what], 4) + " = " + fix(answer, 4) + ".", lit(0, at, "example"), { done: true, sum: "(" + mean + " - " + fix(E.n, 4) + ") / " + fix(E.t[what], 4) + " = " + fix(answer, 4) }); return; }
      const o = L.find(k => k !== what), f = r9(E.t[o] / all.t[o]), c = r9(E.t[what] - f * all.t[what]), d = r9(mean - E.n - f * (1 - all.n)); if (!c || !f) no();
      add("Take " + fix(f, 4) + " times the first line from the second: " + (c === 1 ? "" : fix(c, 4)) + what + " = " + fix(d, 4) + ".", Object.assign(lit(0, null, "muted"), lit(1)), { sum: (c === 1 ? "" : fix(c, 4)) + what + " = " + fix(d, 4) });
      answer = r9(d / c); add("So " + what + " = " + fix(answer, 4) + ".", lit(0, at, "example"), { done: true });
    }

    function posterior() {
      title = "Weigh each value by how well it fits the sample";
      const K = Object.keys(input.prior), one = input.sample.filter(x => x === 1).length, zero = input.sample.length - one, m = /^P\((.+) \| S\)$/.exec(what), t = m ? K.indexOf(m[1]) : -1; if (t < 0 || one + zero < 1 || input.sample.some(x => x !== 0 && x !== 1)) no();
      const s = sheet("t", "p", ["Prior", "Fit", "Prior × fit"], K, [K.map(k => input.prior[k]), K.map(() => null), K.map(() => null)]), F = K.map(k => r9(k ** one * (1 - k) ** zero)), J = K.map((k, i) => r9(F[i] * num(input.prior[k])));
      add("The sample has " + one + " ones and " + zero + (zero === 1 ? " zero" : " zeros") + ".", {});
      K.forEach((k, i) => { s.cells[1][i] = fix(F[i], 6); s.cells[2][i] = fix(J[i], 6); add("For p = " + k + " the fit is " + k + "^" + one + " × " + fix(1 - k, 4) + "^" + zero + " = " + fix(F[i], 6) + ". Times the prior " + input.prior[k] + " that is " + fix(J[i], 6) + ".", mark("t", [[0, i], [1, i], [2, i]]), { sum: fix(F[i], 6) + " × " + input.prior[k] + " = " + fix(J[i], 6) }); });
      const tot = r9(sum(J)); add("Together they make " + plus(J.map(x => fix(x, 6))) + " = " + fix(tot, 6) + ".", mark("t", K.map((_, i) => [2, i])), { sum: plus(J.map(x => fix(x, 6))) + " = " + fix(tot, 6) });
      answer = r9(J[t] / tot); add("The share of p = " + K[t] + " is " + fix(J[t], 6) + " / " + fix(tot, 6) + about(answer, 4) + ".", mark("t", [[2, t]], "example"), { done: true, sum: fix(J[t], 6) + " / " + fix(tot, 6) + about(answer, 4) });
    }

    function correlation() {
      title = "Do the two columns move together?";
      const N = Object.keys(input.pairs), [A, B] = N.map(k => input.pairs[k].map(num)), n = A.length; if (what !== "correlation" || N.length !== 2 || B.length !== n || n > 9) no();
      const s = sheet("t", "", input.rows, N.concat("Gap 1", "Gap 2", "Product"), range(n).map(i => [A[i], B[i], null, null, null])), col = (l, c) => mark("t", range(n).flatMap(i => l.map(j => [i, j])), c), ma = sum(A) / n, mb = sum(B) / n, da = A.map(x => r9(x - ma)), db = B.map(x => r9(x - mb)), p = da.map((x, i) => r9(x * db[i])), sq = l => r9(sum(l.map(x => x * x)));
      add("The means are " + fix(ma, 4) + " and " + fix(mb, 4) + ".", col([0, 1]));
      da.forEach((x, i) => { s.cells[i][2] = fix(x, 4); s.cells[i][3] = fix(db[i], 4); }); add("The gaps to the mean are " + words(da.map(x => fix(x, 4))) + " in the first, and " + words(db.map(x => fix(x, 4))) + " in the second.", col([2, 3]));
      p.forEach((x, i) => { s.cells[i][4] = fix(x, 4); }); add("The products of the gaps add to " + fix(sum(p), 4) + ".", col([4]), { sum: plus(p.map(x => fix(x, 4))) + " = " + fix(sum(p), 4) });
      add("The squared gaps add to " + fix(sq(da), 4) + " and " + fix(sq(db), 4) + ".", col([2, 3]));
      answer = r9(sum(p) / Math.sqrt(sq(da) * sq(db))); add("r = " + fix(sum(p), 4) + " / √(" + fix(sq(da), 4) + " × " + fix(sq(db), 4) + ")" + about(answer, 2) + ".", col([4], "example"), { done: true, sum: fix(sum(p), 4) + " / √(" + fix(sq(da), 4) + " × " + fix(sq(db), 4) + ")" + about(answer, 2) });
    }

    /* the layout is the same in every state */
    const W0 = 356, wide = (t, z) => 0.6 * z * String(t).length;   /* the page draws in one fixed-width font */
    const split = (t, w, z) => {   /* one line, or two broken at the space nearest the middle */
      t = String(t);
      if (wide(t, z) <= w) return [t];
      const cuts = [...t].map((c, i) => (c === " " || c === "-" ? i : -1)).filter(i => i > 0).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2));
      for (const c of cuts) { const l = [t.slice(0, t[c] === "-" ? c + 1 : c), t.slice(c + 1)]; if (l.every(x => wide(x, z) <= w)) return l; }
      throw new Error('"' + t + '" does not fit the table');
    };
    let y = 4;
    for (const s of sheets) {
      const nc = s.cols.length, longest = Math.max(...s.rows.map(r => wide(r, 13)), s.corner ? wide(s.corner, 13) : 0, 18), w0 = Math.min(longest + 10, nc > 5 ? 74 : nc > 3 ? 104 : 140), cw = Math.min((W0 - w0) / nc, 96);
      s.x = 180 - (w0 + cw * nc) / 2; s.w0 = w0; s.cw = cw;
      const room = s.cols.some(c => String(c).split(/[ -]/).some(t => wide(t, 12) > cw - 4)) ? cw : cw - 4;   /* one long word may use its whole column */
      s.heads = s.cols.map(c => split(c, room, 12)); s.names = s.rows.map(r => split(r, w0 - 6, 12));
      const h2 = s.heads.some(h => h.length > 1);
      s.y = y + (s.over ? 18 : 0); s.hh = h2 ? 32 : 20; s.rh = s.tight ? 18 : s.names.some(l => l.length > 1) ? 32 : 26;
      const all = states.flatMap(q => (q.cells[s.id] || []).flat()).filter(Boolean); s.z = all.every(c => wide(c, 13) <= cw - 6) ? 13 : 12;
      all.forEach(c => { if (wide(c, 12) > cw - 2) throw new Error('"' + c + '" does not fit the table'); });
      y = s.y + s.hh + s.rh * s.rows.length + 12;
    }
    /* the sum under the tables: in two lines, broken before a sign, where one does not hold it */
    const sumLines = t => {
      if (wide(t, 12) <= 348) return [t];
      const cuts = [...t.matchAll(/ (?=[≈=+/×−-] )/g)].map(m => m.index).filter(i => wide(t.slice(0, i), 12) <= 348 && wide(t.slice(i + 1), 12) <= 348);
      return cuts.length ? [t.slice(0, cuts[cuts.length - 1]), t.slice(cuts[cuts.length - 1] + 1)] : null;
    };
    states.forEach(s => { if (s.sum && !sumLines(s.sum)) delete s.sum; });
    const last = states.length - 1, foot = Math.max(0, ...states.map(s => (s.sum ? sumLines(s.sum).length : 0))), H = y + (foot ? 8 + foot * 16 : 0);
    states.forEach((s, i) => { s.i = i; if (i < last) s.ask = states[i + 1].sum ? "Which numbers come next, and what do they make?" : "Which cells does the next step read?"; });
    const f = n => +n.toFixed(1);
    /* p_1 and 0.5^2 as they are written by hand */
    const small = t => String(t).replace(/([a-z])_(\d)/g, (_, a, d) => a + "₀₁₂₃₄₅₆₇₈₉"[d]).replace(/\^(\d)/g, (_, d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
    function draw(s, pen) {
      const { box, key } = pen, label = (x, yy, t, ...more) => pen.label(x, yy, small(t), ...more);
      let h = "";
      for (const t of sheets) {
        const now = s.cells[t.id], two = (l, x, yy, c, z, side) => (l.length > 1 ? label(f(x), f(yy - 7), l[0], c, z, side) + label(f(x), f(yy + 7), l[1], c, z, side) : label(f(x), f(yy), l[0], c, z, side));
        if (t.over) h += label(f(t.x + t.w0 + (t.cw * t.cols.length) / 2), f(t.y - 8), t.over, "accent", 12);
        if (t.corner) h += label(f(t.x + 2), f(t.y + t.hh / 2), t.corner, "accent", 12, "start");
        t.heads.forEach((l, j) => { h += two(l, t.x + t.w0 + t.cw * (j + 0.5), t.y + t.hh / 2, "muted", 12); });
        t.names.forEach((l, i) => {
          const yy = t.y + t.hh + t.rh * i;
          h += two(l, t.x + 2, yy + t.rh / 2, "muted", 12, "start");
          t.cols.forEach((_, j) => {
            const v = now ? now[i][j] : "", c = s.lit[t.id + "|" + i + "|" + j], total = t.foot && (i === t.rows.length - 1 || j === t.cols.length - 1);
            if (!v && t.gaps && !t.gaps.some(g => g[0] === i && g[1] === j)) return;
            const x = t.x + t.w0 + t.cw * j, strong = c && c !== "muted";
            h += key(t.id + i + "_" + j, box(f(x + 1), f(yy + 1), f(t.cw - 2), t.rh - 2, strong ? c + "-wash" : total ? "none" : "card", strong ? c : c ? "muted" : total && !v ? "none" : "line-2", 3) + (v ? label(f(x + t.cw / 2), f(yy + t.rh / 2), v, strong ? c : "ink", t.z) : ""));
          });
        });
      }
      if (s.sum) sumLines(s.sum).forEach((t, i, l) => { h += label(180, f(H - 14 - (l.length - 1 - i) * 16), t, "ink", wide(t, 13) > 346 ? 12 : 13); });
      return h;
    }
    if (answer === undefined) no();
    return Object.assign(out, { title, height: Math.ceil(H), states, draw, answer, sheets });
  }
  return { version: 1, run, num };
});
