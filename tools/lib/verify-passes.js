"use strict";
/* The passes that still stand. A suite that passed is not run again while everything it read is as it was: its own code, the helpers, the
 * built pages and packs it was served, the folders it listed, the files it looked for and did not find, the browser, Node and the options.
 * One byte of difference in any of these and it runs. So a run that was stopped goes on where it was, and after a fix only what the fix
 * reaches runs again. --again and --full never look here, and a pass is forgotten after a day, since pages show dates. */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");

const DAY = 24 * 3600 * 1000, hash = data => crypto.createHash("sha256").update(data).digest("hex").slice(0, 24);

/** a file's content, a folder's list of names, or that there is nothing */
function stateOf(file, io = fs) {
  let s;
  try { s = io.statSync(file); } catch { return "none"; }
  return s.isDirectory() ? "dir " + hash(io.readdirSync(file).sort().join("\0")) : s.isFile() ? hash(io.readFileSync(file)) : "other";
}

/** @param {string} file where the passes are kept  @param {Record<string,string>} roots the folders that the names stand for */
function passes(file, roots, now = Date.now()) {
  let kept = {};
  try { kept = JSON.parse(fs.readFileSync(file, "utf8")); } catch { /* the first run */ }
  const known = new Map();
  const at = key => { const i = key.indexOf(":"); return roots[key.slice(0, i)] && path.join(roots[key.slice(0, i)], key.slice(i + 1)); };
  const state = key => { if (!known.has(key)) known.set(key, at(key) ? stateOf(at(key)) : "no such root"); return known.get(key); };
  const write = () => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + ".new", JSON.stringify(kept)); fs.renameSync(file + ".new", file); };
  return {
    /** the files that differ since this suite passed under these conditions; null when it has no pass to compare with */
    changed(name, conditions) {
      const p = kept[name];
      if (!p || p.conditions !== conditions || now - p.at > DAY || p.at > now) return null;
      return Object.keys(p.seen).filter(k => p.seen[k] !== state(k));
    },
    /** after a pass: what its traces saw. @returns why it cannot be kept, or "" */
    keep(name, conditions, folder, browser = false) {
      delete kept[name];
      const seen = {};
      let why = "";
      for (const f of fs.existsSync(folder) ? fs.readdirSync(folder) : []) {
        const t = JSON.parse(fs.readFileSync(path.join(folder, f), "utf8"));
        why ||= t.opaque;
        for (const [k, v] of Object.entries(t.seen)) { if (k in seen && seen[k] !== v) why ||= k + " changed during the run"; seen[k] = v; }
      }
      if (!Object.keys(seen).length) why ||= "no trace";
      /* a browser that was shown no page of ours was shown one that the trace missed */
      if (browser && !Object.entries(seen).some(([k, v]) => k.endsWith(".html") && v !== "none")) why ||= "no page in its trace";
      /* a file that changed while the suite ran: nobody knows which one it was tested with */
      for (const k of Object.keys(seen)) if (!why && (!at(k) || stateOf(at(k)) !== seen[k])) why = k + " changed during the run";
      if (!why) kept[name] = { at: Date.now(), conditions, seen };
      write();
      return why;
    },
    /** a failure takes an older pass away */
    forget(name) { if (kept[name]) { delete kept[name]; write(); } }
  };
}

module.exports = { passes, stateOf, hash };
