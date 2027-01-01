/* A pass may stand only while nothing that the suite read has changed. Each test runs a small suite under the tracer and then changes one thing. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process"), { passes } = require("../lib/verify-passes.js");
const TRACE = path.join(__dirname, "../lib/verify-trace.js");

function lab(t, files, suite) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nh-passes-")), put = (f, text) => { const at = path.join(dir, f); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); };
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [f, text] of Object.entries({ ...files, "suite.js": suite })) put("site/" + f, text);
  const roots = { site: path.join(dir, "site") }, store = path.join(dir, "passes.json");
  const run = (browser = "") => {
    const folder = fs.mkdtempSync(path.join(dir, "trace-"));
    const r = spawnSync(process.execPath, ["suite.js"], { cwd: roots.site, encoding: "utf8", env: { ...process.env, NH_TRACE: folder, NH_TRACE_ROOTS: JSON.stringify(roots), NH_TRACE_BROWSER: browser, NODE_OPTIONS: "--require=" + JSON.stringify(TRACE) } });
    assert.equal(r.status, 0, r.stderr);
    return passes(store, roots).keep("s", "c", folder);
  };
  return { put, run, roots, store, dir, changed: (conditions = "c", now) => passes(store, roots, now).changed("s", conditions) };
}
const READER = `const fs=require("fs"),http=require("http");require("./helper.js");fs.readFileSync("page.html");fs.readdirSync("topics");fs.existsSync("extra.js");
  const s=http.createServer((q,a)=>fs.createReadStream("served.js").pipe(a)).listen(0,async()=>{await(await fetch("http://127.0.0.1:"+s.address().port)).text();await import("./late.mjs");s.close()});`;
const FILES = { "helper.js": "1", "page.html": "a", "topics/a.js": "1", "served.js": "1", "late.mjs": "export default 1", "other.js": "1" };

test("a pass stands while all it read is the same, and a file it never read does not matter", t => {
  const l = lab(t, FILES, READER);
  assert.equal(l.run(), ""); assert.deepEqual(l.changed(), []);
  l.put("site/other.js", "2"); assert.deepEqual(l.changed(), []);
});

test("its own code, a helper, an import, a page, a served file, a new name in a folder, a missing file that appears: each ends the pass", t => {
  const l = lab(t, FILES, READER);
  for (const [file, text] of [["suite.js", READER + "//"], ["helper.js", "2"], ["late.mjs", "export default 2"], ["page.html", "b"], ["served.js", "2"], ["topics/b.js", "1"], ["extra.js", "1"]]) {
    assert.equal(l.run(), "", file); l.put("site/" + file, text);
    assert.equal(l.changed().length, 1, file + ": " + l.changed());
  }
});

test("other conditions, a day gone by, a failure: no pass", t => {
  const l = lab(t, FILES, READER);
  l.run();
  assert.equal(l.changed("another browser"), null); assert.equal(l.changed("c", Date.now() + 25 * 3600e3), null);
  passes(l.store, l.roots).forget("s"); assert.equal(l.changed(), null);
});

test("what cannot be followed is never kept: another program, a file that changes meanwhile, a file of the person's own, no trace at all", t => {
  const why = (suite, files = FILES) => { const l = lab(t, files, suite); const said = l.run(); assert.equal(l.changed(), null); return said; };
  assert.match(why(`require("child_process").execFileSync("git",["--version"])`), /starts git/);
  assert.match(why(`const fs=require("fs");fs.readFileSync("page.html");fs.writeFileSync("page.html","b")`), /changed during the run/);
  assert.match(why(`require("fs").existsSync(require("os").homedir()+"/.nerdhub-no-such-file")`), /reads ~/);
  const l = lab(t, FILES, READER), empty = path.join(l.dir, "empty"); fs.mkdirSync(empty);
  assert.equal(passes(l.store, l.roots).keep("s", "c", empty), "no trace");
});

test("a Node that the suite starts is followed too", t => {
  const l = lab(t, { ...FILES, "kid.js": `require("fs").readFileSync("page.html")` }, `require("child_process").execFileSync(process.execPath,["kid.js"])`);
  assert.equal(l.run(), ""); l.put("site/page.html", "b"); assert.deepEqual(l.changed(), ["site:page.html"]);
});

test("a folder of links into the build is followed to the files behind it, also to one that is missing", t => {
  const l = lab(t, { ...FILES, "topics/b.html": "1" }, `const fs=require("fs"),p=require("path"),d=fs.mkdtempSync(p.join(require("os").tmpdir(),"nh-links-"));
    fs.symlinkSync(p.resolve("topics"),p.join(d,"t"));fs.readFileSync(p.join(d,"t/b.html"));fs.existsSync(p.join(d,"t/none.js"));fs.rmSync(d,{recursive:true})`);
  for (const f of ["topics/b.html", "topics/none.js"]) { assert.equal(l.run(), ""); l.put("site/" + f, "2"); assert.deepEqual(l.changed(), ["site:" + f]); }
});

test("a browser suite whose trace holds no page is not kept", t => {
  const l = lab(t, FILES, `require("fs").readFileSync("served.js")`), folder = path.join(l.dir, "trace");
  fs.mkdirSync(folder); fs.writeFileSync(path.join(folder, "1.json"), JSON.stringify({ seen: { "site:served.js": require("../lib/verify-passes.js").stateOf(path.join(l.roots.site, "served.js")) }, opaque: "" }));
  assert.equal(passes(l.store, l.roots).keep("s", "c", folder, true), "no page in its trace");
  assert.equal(passes(l.store, l.roots).keep("s", "c", folder, false), "");
});
