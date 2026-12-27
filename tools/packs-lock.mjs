#!/usr/bin/env node
/* node tools/packs-lock.mjs          write packs.lock.json: the commit the private packs are at now
 * node tools/packs-lock.mjs check    say whether it is current (exit 1 when it is not)
 * node tools/packs-lock.mjs release  the check before a release, also run by CI: the pinned commit is on the pushed packs main and nothing
 *                                    there is newer (exit 1 otherwise, also when that cannot be read). The packs folder is not needed:
 *                                    NERDHUB_PACKS_REPO=owner/name and NERDHUB_PACKS_TOKEN (read access) say where to look.
 *
 * The production build takes exactly this packs commit (tools/assemble-build.mjs). So after a change to the packs: commit there, run this,
 * commit packs.lock.json here, then push the packs first and this repository second. Pushing this repository is what starts a deploy. */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FILE = path.join(ROOT, "packs.lock.json");

const pinned = () => (fs.existsSync(FILE) ? String(JSON.parse(fs.readFileSync(FILE, "utf8")).commit || "") : "");
const isCommit = s => /^[0-9a-f]{40}$/.test(s);
const run = (args, env) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env, timeout: 120000 }).trim();

/** @param {string} packs a packs folder @returns {{ok: boolean, say: string, head?: string}} */
export function lockState(packs, have = pinned()) {
  const git = (...a) => run(["-C", packs, ...a]);
  let head;
  try { head = git("rev-parse", "HEAD"); } catch { return { ok: true, say: "the packs folder is not a git repository" }; }
  const open = git("status", "--porcelain").split("\n").filter(Boolean).length;
  if (open) return { ok: false, head, say: "the packs have " + open + " change" + (open === 1 ? "" : "s") + " to commit, then run node tools/packs-lock.mjs" };
  if (have === head) return { ok: true, head, say: "packs " + head.slice(0, 7) };
  try { git("cat-file", "-e", have + "^{commit}"); } catch {
    return { ok: false, head, say: "packs.lock.json names " + (have.slice(0, 7) || "no commit") + ", which the packs folder does not have: fetch there, or run node tools/packs-lock.mjs" };
  }
  return { ok: false, head, say: "packs.lock.json is behind the packs (" + head.slice(0, 7) + "): run node tools/packs-lock.mjs" };
}

/** where the pushed packs are, and the git environment that may read them */
export function packsRemote(packs, env = process.env) {
  const repo = (env.NERDHUB_PACKS_REPO || "").trim(), token = (env.NERDHUB_PACKS_TOKEN || "").trim();
  const git = { ...env, GIT_TERMINAL_PROMPT: "0" };
  delete git.NERDHUB_PACKS_TOKEN;
  if (token) {   /* a header, so the token is never in a URL or a message */
    Object.assign(git, { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "http.https://github.com/.extraheader",
      GIT_CONFIG_VALUE_0: "Authorization: Basic " + Buffer.from("x-access-token:" + token).toString("base64") });
  }
  if (env.NERDHUB_PACKS_URL) return { url: env.NERDHUB_PACKS_URL, env: git };
  if (repo && (token || !packs)) return { url: "https://github.com/" + repo + ".git", env: git };
  if (!packs) return { url: "", env: git };
  try { return { url: run(["-C", packs, "remote", "get-url", "origin"]), env: git }; } catch { return { url: "", env: git }; }
}

/** what a release needs of the pin, read from the remote itself and never from a local copy of it.
 * @returns {{ok: boolean, say: string}} */
export function releaseState({ url, env }, have = pinned()) {
  const no = say => ({ ok: false, say });
  if (!isCommit(have)) return no("packs.lock.json has no 40-digit commit");
  if (!url) return no("no packs remote to check: set NERDHUB_PACKS_REPO and NERDHUB_PACKS_TOKEN");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nh-pin-"));
  try {
    const git = (...a) => run(["-C", tmp, ...a], env);
    git("init", "-q", "--bare");
    git("remote", "add", "packs", url);   /* a named remote: git takes a partial fetch from nothing else */
    try { git("fetch", "-q", "--no-tags", "--filter=blob:none", "packs", "refs/heads/main"); }
    catch { return no("could not read the packs main branch (network, access, or NERDHUB_PACKS_TOKEN)"); }
    try { git("merge-base", "--is-ancestor", have, "FETCH_HEAD"); }
    catch { return no("pinned " + have.slice(0, 7) + " is not on the pushed packs main: push and merge the packs first"); }
    /* a merge commit on top of the pin changes no file, so the files are compared, not the commits */
    if (git("rev-parse", have + "^{tree}") !== git("rev-parse", "FETCH_HEAD^{tree}")) {
      return no("pin is stale: packs main has changes that " + have.slice(0, 7) + " does not, run node tools/packs-lock.mjs on an up to date packs main");
    }
    return { ok: true, say: "pinned " + have.slice(0, 7) + " matches the pushed packs main" };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const packs = createRequire(import.meta.url)("./lib/packs.js").packsDir();
  if (process.argv[2] === "release") {
    const local = packs ? lockState(packs) : { ok: true }, s = local.ok ? releaseState(packsRemote(packs)) : local;
    console.log("packs-lock: " + s.say);
    process.exit(s.ok ? 0 : 1);
  }
  if (!packs) { console.error("packs-lock: the private packs are not here"); process.exit(2); }
  const s = lockState(packs);
  if (process.argv[2] === "check") { console.log("packs-lock: " + s.say); process.exit(s.ok ? 0 : 1); }
  if (/ to commit, /.test(s.say)) { console.error("packs-lock: " + s.say); process.exit(1); }
  fs.writeFileSync(FILE, JSON.stringify({ _: "Written by node tools/packs-lock.mjs. The packs commit the production build uses.", commit: s.head }, null, 2) + "\n");
  console.log("packs-lock: " + s.head);
}
