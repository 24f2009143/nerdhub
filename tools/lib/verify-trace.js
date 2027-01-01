"use strict";
/* What a suite read. tools/verify.mjs loads this before the suite (node --require), in the suite and in every Node it starts:
 * each file it opens, serves to its browser or loads as code, each folder it lists and each name it finds missing, as it was at the
 * first look. tools/lib/verify-passes.js compares that with the next run. A suite that starts some other program (git, Python) may read
 * what cannot be seen from here: it is marked opaque, and runs every time. */
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), module_ = require("node:module"), child = require("node:child_process");
const { stateOf } = require("./verify-passes.js");

const OUT = process.env.NH_TRACE, ROOTS = JSON.parse(process.env.NH_TRACE_ROOTS || "{}"), BROWSER = process.env.NH_TRACE_BROWSER || "";
if (OUT) {
  const seen = {}, real = { ...fs };
  let opaque = "", busy = false;
  /* one folder, two names: /var/folders is /private/var/folders on macOS */
  const TRUE_TMP = fs.realpathSync(os.tmpdir()), HOME = os.homedir();
  /* and a suite may serve a folder of links into the build: what counts is the file behind the name, or, for a missing one, where it would be */
  const truly = at => {
    for (let dir = at, rest = []; ; rest.unshift(path.basename(dir)), dir = path.dirname(dir)) {
      try { return path.join(real.realpathSync(dir), ...rest); } catch { if (dir === path.dirname(dir)) return at; }
    }
  };
  const looked = new Set();
  for (const r of Object.keys(ROOTS)) ROOTS[r] = truly(ROOTS[r]);
  const note = file => {
    if (busy || file === null || file === undefined || typeof file === "number") return;
    busy = true;
    try {
      const given = path.resolve(file instanceof URL || /^file:/.test(String(file)) ? require("node:url").fileURLToPath(String(file)) : String(file));
      if (looked.has(given)) return;
      looked.add(given);
      const at = truly(given);
      const name = Object.keys(ROOTS).find(r => at === ROOTS[r] || at.startsWith(ROOTS[r] + path.sep));
      if (name) { const key = name + ":" + path.relative(ROOTS[name], at); if (!(key in seen)) seen[key] = stateOf(at, real); }
      /* of the person's own files outside the two repositories nothing is compared, so a suite that reads one runs every time */
      else if (at.startsWith(HOME + path.sep) && !at.startsWith(TRUE_TMP + path.sep) && at !== BROWSER && !/\/node_modules\/npm\//.test(at)) opaque ||= "reads ~" + at.slice(HOME.length);
    } catch (e) { opaque ||= "unreadable: " + e.message; } finally { busy = false; }
  };
  const wrap = (o, names, before) => { for (const n of names) if (typeof o[n] === "function") { const f = o[n]; o[n] = Object.assign(function (...a) { before(a[0], n, a); return f.apply(this, a); }, f); } };
  const READS = ["readFile", "open", "stat", "lstat", "access", "readdir", "copyFile", "readlink", "realpath", "opendir"];
  wrap(fs, [...READS.flatMap(n => [n, n + "Sync"]), "existsSync", "exists", "createReadStream"], note);
  wrap(fs.promises, READS, note);
  /* a whole tree at once: not followed */
  const whole = (_, n) => { opaque ||= "fs." + n; };
  wrap(fs, ["cp", "cpSync", "glob", "globSync"], whole); wrap(fs.promises, ["cp", "glob"], whole);
  wrap(child, ["spawn", "spawnSync", "execFile", "execFileSync", "fork", "exec", "execSync"], (command, n) => {
    const known = n === "fork" || command === process.execPath || command === "node" || (BROWSER && command === BROWSER);
    if (!known) opaque ||= "starts " + path.basename(String(command).split(" ")[0]);
  });
  module_.syncBuiltinESMExports();
  module_.registerHooks({ load(url, context, next) { if (url.startsWith("file:")) note(url); return next(url, context); } });
  process.on("exit", () => { busy = true; real.writeFileSync(path.join(OUT, process.pid + "-" + Date.now() + ".json"), JSON.stringify({ seen, opaque })); });
}
