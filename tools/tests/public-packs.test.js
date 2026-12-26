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

test("public build rejects the key ledger, sealed forecasts and pyqs folders anywhere", () => {
  const bad = [
    "key-ledger/entries.json", "a/key-ledger/entries.json",
    "course/endterm/forecast.json", "forecast.json",
    "course/et/pyqs/example.js", "course/et/data/pyqs/example.js", "course/pyqs/counts.js"
  ];
  const fine = ["key-ledger/index.html", "course/endterm/forecast.sha256", "course/entries.json", "course/et/study/pyqs-guide/index.html"];
  assert.deepEqual(privateBuildFiles([...bad, ...fine], () => STUBS["counts.js"]), bad);
});
