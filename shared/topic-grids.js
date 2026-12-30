/* Where each topic sits on the End Term maps. One string for each row, one word for each column: a topic id, or "." for a gap.
 * At most three rows and five columns, so the whole map fits one desktop screen; an arrow never points left or runs through a
 * topic (engine/v1/tests/subjects/topicmap_layouts.test.js). Loaded on demand by #home (engine/v1/boot.js app.graphs()), apart
 * from the arrows, so a course that has its own arrows downloads only this.
 *
 * Format: { <subject-id>: ["topic-a topic-b . topic-c", ...] }
 */
(function (root, factory) {
  "use strict";
  const g = factory();
  if (typeof module === "object" && module.exports) module.exports = g;
  else root.NHGrids = g;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  return {
    ba: [
      "ba-dashboards ba-eda . ba-conjoint",
      "ba-lp ba-assoc ba-reg-diag ba-logreg",
      "ba-dea ba-hypothesis ba-reg-basics ba-timeseries"
    ],
    bdm: [
      "bd-econ bd-data bd-ops bd-inv",
      ". bd-excel bd-sales bd-hr",
      ". bd-acct bd-credit bd-exp"
    ],
    ct: [
      "ct-loops ct-lists ct-dictionaries ct-graphs",
      "ct-filtering ct-procedures ct-nested ct-recursion"
    ],
    dbms: [
      "db-model db-storage db-index db-query",
      "db-er db-algebra db-sql-lang db-recovery",
      "db-fd db-normal db-txn db-locks"
    ],
    english1: [
      "e1-pos e1-writing e1-vocab .",
      "e1-grammar e1-syntax e1-reading e1-idioms",
      "e1-phonetics e1-stress . e1-speaking"
    ],
    english2: [
      ". e2-vocab e2-idioms e2-speaking",
      "e2-sentences e2-punctuation e2-reading e2-social",
      ". e2-grammar e2-writing ."
    ],
    java: [
      "jv-objects jv-dispatch jv-exceptions jv-io jv-threads",
      "jv-cloning jv-generics jv-abstract jv-nested jv-sync",
      ". jv-collections jv-streams . jv-events"
    ],
    mad1: [
      "md-web md-frontend md-template .",
      "md-perf md-flask md-rest md-security",
      "md-python md-testing md-db ."
    ],
    mad2: [
      "md2-js-basics md2-js-adv md2-async md2-auth-api",
      "md2-dom-web md2-vue-core md2-vue-api md2-jobs-perf",
      ". . md2-vue-adv md2-vuex"
    ],
    math1: [
      "m1-sets m1-graphs m1-quadratics .",
      "m1-functions m1-lines m1-polynomials m1-optimisation",
      "m1-sequences m1-logarithms m1-calculus m1-integration"
    ],
    math2: [
      "m2-limits m2-gradients m2-hessians .",
      "m2-systems m2-matrices m2-spaces m2-orthogonality",
      ". . m2-transformations m2-affine"
    ],
    mlf: [
      ". et-dimensionality et-calculus et-multivariable .",
      "et-learning et-eigen et-pca et-probability et-convexity",
      "et-supervised et-spaces et-projections et-distributions et-bounds"
    ],
    mlp: [
      ". mp-cluster mp-linear mp-linclass mp-metrics",
      "mp-data mp-prep mp-eval mp-tune mp-neural",
      ". mp-knn mp-text mp-trees mp-ensembles"
    ],
    pdsa: [
      "pd-analysis pd-strings pd-trees pd-greedy .",
      "pd-sorting pd-linear pd-heaps pd-paths pd-flows",
      "pd-divide pd-dp pd-graphs pd-mst ."
    ],
    python: [
      "py-values py-strings py-lists py-dicts",
      "py-flow py-errors py-files py-oop",
      "py-functions py-recursion . ."
    ],
    sc: [
      "sc-files sc-pipes sc-regex sc-sed",
      "sc-env sc-find sc-awk sc-scripting",
      "sc-procs sc-tools . ."
    ],
    stats1: [
      "s1-counting s1-probability s1-distributions .",
      "s1-scales s1-descriptive s1-graphs .",
      ". s1-association . ."
    ],
    stats2: [
      "s2-joint s2-bayes s2-expectation .",
      "s2-densities s2-joint-continuous s2-limits s2-estimation",
      ". . . s2-testing"
    ],
    tds: [
      "td-dev td-deploy . .",
      "td-source td-prep td-analysis td-geo",
      ". td-llm td-visual ."
    ]
  };
});
