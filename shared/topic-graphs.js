/* Prerequisite edges for End Term courses whose manifests have no hand-placed conceptMap coordinates.
 * Loaded on demand by #home (engine/v1/boot.js app.graphs()). Layout coordinates are computed deterministically
 * by engine/v1/core/topicmap.js autoLayout() — never hand-placed pixels. Keeping these here leaves every
 * emitted manifest.js and private pack untouched.
 *
 * Format: { <subject-id>: [[fromTopicId, toTopicId, shortLabel?], ...] }
 */
(function (root, factory) {
  "use strict";
  const g = factory();
  if (typeof module === "object" && module.exports) module.exports = g;
  else root.NHGraphs = g;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  return {
    ba: [
      ["ba-dashboards", "ba-eda", "frames questions"],
      ["ba-eda", "ba-assoc", "pairs & tables"],
      ["ba-eda", "ba-hypothesis", "test ideas"],
      ["ba-assoc", "ba-hypothesis", "chi-square"],
      ["ba-hypothesis", "ba-reg-basics", "slope tests"],
      ["ba-reg-basics", "ba-reg-diag", "check fit"],
      ["ba-reg-diag", "ba-logreg", "binary target"],
      ["ba-reg-basics", "ba-timeseries", "ordered data"],
      ["ba-reg-diag", "ba-conjoint", "dummy coding"],
      ["ba-lp", "ba-dea", "efficiency LP"]
    ],
    bdm: [
      ["bd-econ", "bd-data", "business context"],
      ["bd-data", "bd-excel", "clean & pivot"],
      ["bd-excel", "bd-acct", "ledger tables"],
      ["bd-acct", "bd-credit", "working capital"],
      ["bd-data", "bd-ops", "capacity metrics"],
      ["bd-ops", "bd-inv", "stock reorder"],
      ["bd-excel", "bd-sales", "funnel numbers"],
      ["bd-sales", "bd-exp", "A/B lift"],
      ["bd-ops", "bd-hr", "staffing"]
    ],
    ct: [
      ["ct-loops", "ct-filtering", "iterate rows"],
      ["ct-filtering", "ct-procedures", "name steps"],
      ["ct-procedures", "ct-nested", "loop inside loop"],
      ["ct-loops", "ct-lists", "store items"],
      ["ct-lists", "ct-dictionaries", "key lookup"],
      ["ct-dictionaries", "ct-graphs", "adjacency maps"],
      ["ct-nested", "ct-graphs", "pairs & paths"],
      ["ct-procedures", "ct-recursion", "self calls"],
      ["ct-graphs", "ct-recursion", "tree/DFS walk"]
    ],
    dbms: [
      ["db-model", "db-algebra", "relations"],
      ["db-algebra", "db-sql-lang", "queries"],
      ["db-model", "db-er", "schema design"],
      ["db-er", "db-fd", "dependencies"],
      ["db-fd", "db-normal", "BCNF / 3NF"],
      ["db-model", "db-storage", "pages & rows"],
      ["db-storage", "db-index", "B+ trees"],
      ["db-sql-lang", "db-query", "cost plans"],
      ["db-index", "db-query", "index scans"],
      ["db-txn", "db-locks", "isolation"],
      ["db-txn", "db-recovery", "WAL logs"]
    ],
    english1: [
      ["e1-phonetics", "e1-stress", "syllable beat"],
      ["e1-stress", "e1-speaking", "intonation"],
      ["e1-pos", "e1-grammar", "word roles"],
      ["e1-grammar", "e1-syntax", "clause shape"],
      ["e1-vocab", "e1-idioms", "figurative use"],
      ["e1-syntax", "e1-reading", "long sentences"],
      ["e1-vocab", "e1-reading", "meaning in context"],
      ["e1-syntax", "e1-writing", "clear drafts"],
      ["e1-idioms", "e1-speaking", "natural tone"]
    ],
    english2: [
      ["e2-sentences", "e2-grammar", "clause structure"],
      ["e2-sentences", "e2-punctuation", "boundaries"],
      ["e2-grammar", "e2-writing", "correct drafts"],
      ["e2-punctuation", "e2-writing", "flow & clarity"],
      ["e2-vocab", "e2-idioms", "register"],
      ["e2-vocab", "e2-reading", "inference"],
      ["e2-idioms", "e2-speaking", "nuance"],
      ["e2-speaking", "e2-social", "workplace tone"],
      ["e2-reading", "e2-writing", "evidence"]
    ],
    java: [
      ["jv-objects", "jv-dispatch", "references"],
      ["jv-dispatch", "jv-abstract", "interfaces"],
      ["jv-abstract", "jv-nested", "inner classes"],
      ["jv-dispatch", "jv-generics", "type bounds"],
      ["jv-generics", "jv-collections", "List / Map / Set"],
      ["jv-collections", "jv-streams", "pipelines"],
      ["jv-abstract", "jv-streams", "lambdas"],
      ["jv-dispatch", "jv-exceptions", "try / catch"],
      ["jv-objects", "jv-cloning", "deep copy"],
      ["jv-exceptions", "jv-io", "checked IO"],
      ["jv-io", "jv-threads", "runnables"],
      ["jv-threads", "jv-sync", "locks & wait"],
      ["jv-nested", "jv-events", "listeners"]
    ],
    mad1: [
      ["md-web", "md-perf", "HTTP flow"],
      ["md-web", "md-frontend", "HTML & CSS"],
      ["md-python", "md-flask", "routes & views"],
      ["md-frontend", "md-template", "Jinja HTML"],
      ["md-flask", "md-template", "render context"],
      ["md-flask", "md-rest", "JSON APIs"],
      ["md-flask", "md-db", "SQLAlchemy"],
      ["md-rest", "md-security", "auth & CSRF"],
      ["md-db", "md-security", "SQL injection"],
      ["md-flask", "md-testing", "test client"]
    ],
    mad2: [
      ["md2-js-basics", "md2-js-adv", "closures & this"],
      ["md2-js-adv", "md2-async", "Promises"],
      ["md2-js-basics", "md2-dom-web", "events & DOM"],
      ["md2-dom-web", "md2-vue-core", "reactivity"],
      ["md2-async", "md2-vue-api", "fetch lifecycle"],
      ["md2-vue-core", "md2-vue-api", "components"],
      ["md2-vue-api", "md2-vue-adv", "router & slots"],
      ["md2-vue-adv", "md2-vuex", "shared state"],
      ["md2-async", "md2-auth-api", "tokens"],
      ["md2-auth-api", "md2-jobs-perf", "caching & queues"]
    ],
    math1: [
      ["m1-sets", "m1-functions", "maps"],
      ["m1-functions", "m1-lines", "linear rate"],
      ["m1-lines", "m1-quadratics", "parabolas"],
      ["m1-quadratics", "m1-polynomials", "roots"],
      ["m1-functions", "m1-logarithms", "inverses"],
      ["m1-functions", "m1-sequences", "limits"],
      ["m1-polynomials", "m1-calculus", "derivatives"],
      ["m1-logarithms", "m1-calculus", "growth rates"],
      ["m1-calculus", "m1-optimisation", "extrema"],
      ["m1-calculus", "m1-integration", "area"],
      ["m1-sets", "m1-graphs", "relations"]
    ],
    math2: [
      ["m2-systems", "m2-matrices", "row ops"],
      ["m2-matrices", "m2-spaces", "rank & nullity"],
      ["m2-spaces", "m2-transformations", "basis"],
      ["m2-transformations", "m2-affine", "shifts"],
      ["m2-spaces", "m2-orthogonality", "projections"],
      ["m2-limits", "m2-gradients", "partials"],
      ["m2-gradients", "m2-hessians", "curvature"]
    ],
    mlp: [
      ["mp-data", "mp-prep", "clean columns"],
      ["mp-prep", "mp-linear", "pipelines"],
      ["mp-linear", "mp-eval", "CV & loss"],
      ["mp-eval", "mp-tune", "grid search"],
      ["mp-linear", "mp-linclass", "logistic & SVM"],
      ["mp-linclass", "mp-metrics", "ROC & F1"],
      ["mp-prep", "mp-knn", "scaling matters"],
      ["mp-eval", "mp-trees", "overfitting"],
      ["mp-trees", "mp-ensembles", "bag & boost"],
      ["mp-linclass", "mp-neural", "MLP layers"],
      ["mp-prep", "mp-cluster", "distances"],
      ["mp-prep", "mp-text", "TF-IDF"]
    ],
    pdsa: [
      ["pd-analysis", "pd-sorting", "cost bounds"],
      ["pd-analysis", "pd-linear", "arrays & lists"],
      ["pd-linear", "pd-graphs", "adj lists"],
      ["pd-graphs", "pd-paths", "BFS / Dijkstra"],
      ["pd-graphs", "pd-mst", "union-find"],
      ["pd-linear", "pd-heaps", "priority queue"],
      ["pd-heaps", "pd-paths", "fast Dijkstra"],
      ["pd-heaps", "pd-mst", "Prim"],
      ["pd-linear", "pd-trees", "BST / AVL"],
      ["pd-sorting", "pd-divide", "recurrences"],
      ["pd-heaps", "pd-greedy", "exchange"],
      ["pd-divide", "pd-dp", "memoise"],
      ["pd-linear", "pd-strings", "pattern match"],
      ["pd-paths", "pd-flows", "augmenting"]
    ],
    python: [
      ["py-values", "py-flow", "booleans"],
      ["py-flow", "py-strings", "loops"],
      ["py-strings", "py-lists", "sequences"],
      ["py-lists", "py-dicts", "hash lookup"],
      ["py-flow", "py-functions", "scope"],
      ["py-functions", "py-recursion", "base case"],
      ["py-functions", "py-errors", "exceptions"],
      ["py-strings", "py-files", "read/write"],
      ["py-errors", "py-files", "safe open"],
      ["py-dicts", "py-oop", "state & methods"]
    ],
    sc: [
      ["sc-files", "sc-env", "PATH & vars"],
      ["sc-files", "sc-pipes", "stdin/stdout"],
      ["sc-files", "sc-find", "walk trees"],
      ["sc-env", "sc-procs", "jobs & signals"],
      ["sc-pipes", "sc-regex", "grep patterns"],
      ["sc-regex", "sc-sed", "substitutions"],
      ["sc-regex", "sc-awk", "field rules"],
      ["sc-pipes", "sc-scripting", "automation"],
      ["sc-sed", "sc-scripting", "text transforms"],
      ["sc-awk", "sc-scripting", "reports"],
      ["sc-env", "sc-tools", "dev utilities"]
    ],
    stats1: [
      ["s1-scales", "s1-descriptive", "centre & spread"],
      ["s1-descriptive", "s1-graphs", "box & hist"],
      ["s1-descriptive", "s1-association", "correlation"],
      ["s1-counting", "s1-probability", "sample space"],
      ["s1-probability", "s1-distributions", "RV & PMF"]
    ],
    stats2: [
      ["s2-joint", "s2-densities", "continuous"],
      ["s2-densities", "s2-joint-continuous", "2D PDF"],
      ["s2-joint", "s2-expectation", "linearity"],
      ["s2-joint-continuous", "s2-expectation", "moments"],
      ["s2-expectation", "s2-limits", "LLN & CLT"],
      ["s2-limits", "s2-estimation", "MLE & CI"],
      ["s2-joint", "s2-bayes", "posterior"],
      ["s2-estimation", "s2-testing", "p-values"]
    ],
    tds: [
      ["td-dev", "td-deploy", "containers & git"],
      ["td-dev", "td-source", "APIs & scrape"],
      ["td-source", "td-prep", "clean tables"],
      ["td-prep", "td-analysis", "stats & SQL"],
      ["td-prep", "td-llm", "embeddings"],
      ["td-analysis", "td-geo", "spatial layers"],
      ["td-analysis", "td-visual", "charts"]
    ]
  };
});
