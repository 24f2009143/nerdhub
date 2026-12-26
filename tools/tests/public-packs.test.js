"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { privateBuildFiles, STUBS } = require("../lib/packs.js");

test("public build checks page-relative data paths and only exact standalone stubs", () => {
  const data = "course/et/js/data/";
  const bad = [
    data + "pyqs/et/example.js", data + "pyqs/counts.js", data + "counts.js",
    "course/js/data/backtest.js", data + "manifest-packs.json", "js/data/pyqs/topic.js",
    "pyqs/topic.js", "counts.js", "mlt/js/data/backtest.js", "course/pyqs-overlay/topic.json"
  ];
  const stubs = {
    "a/js/data/backtest.js": STUBS["backtest.js"],
    "b/q1/js/data/counts.js": STUBS["counts.js"],
    "pdsa/js/data/backtest.js": STUBS["backtest.js"].replace("APP.backtest", "PDSA.backtest"),
    "mlf/js/data/backtest.js": STUBS["backtest.js"].replace("APP.backtest", "window.BACKTEST")
  };
  const files = [...bad, ...Object.keys(stubs), data + "topics/example.js", "assets/counts.js"];
  const read = f => stubs[f] ?? (f.endsWith("pyqs/counts.js") ? STUBS["counts.js"] : "extra");
  assert.deepEqual(privateBuildFiles(files, read), bad);
});
