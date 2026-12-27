import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { lockState, packsRemote, releaseState } from "../packs-lock.mjs";

/* a "pushed" packs repository (main, one side branch) and a local clone of it */
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nh-lock-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const origin = path.join(dir, "origin"), local = path.join(dir, "local");
  const git = (at, ...a) => execFileSync("git", ["-C", at, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", stdio: "pipe" }).trim();
  const commit = (at, file) => { fs.writeFileSync(path.join(at, file), file); git(at, "add", file); git(at, "commit", "-qm", file); return git(at, "rev-parse", "HEAD"); };
  fs.mkdirSync(origin);
  git(origin, "init", "-q", "-b", "main");
  git(origin, "config", "uploadpack.allowFilter", "true");
  const first = commit(origin, "a");
  execFileSync("git", ["clone", "-q", origin, local]);
  return { origin, local, first, git, commit, remote: packsRemote(local, { PATH: process.env.PATH }) };
}

test("a release passes when the pin is what is pushed, also under a merge commit that changes no file", t => {
  const f = fixture(t);
  assert.equal(releaseState(f.remote, f.first).ok, true);
  f.git(f.origin, "commit", "-q", "--allow-empty", "-m", "merge");
  assert.equal(releaseState(f.remote, f.first).ok, true);
});

test("a release fails on a stale pin", t => {
  const f = fixture(t);
  f.commit(f.origin, "b");
  const s = releaseState(f.remote, f.first);
  assert.equal(s.ok, false);
  assert.match(s.say, /stale/);
});

test("a release fails on a pin that was never pushed, is only on a side branch, or is not a commit id", t => {
  const f = fixture(t);
  const unpushed = f.commit(f.local, "c");
  assert.match(releaseState(f.remote, unpushed).say, /not on the pushed packs main/);
  f.git(f.local, "push", "-q", "origin", "HEAD:side");
  assert.match(releaseState(f.remote, unpushed).say, /not on the pushed packs main/);
  for (const bad of ["", "latest", "abc123"]) assert.equal(releaseState(f.remote, bad).ok, false, bad);
});

test("a release fails when the remote cannot be read", t => {
  const f = fixture(t);
  assert.match(releaseState({ url: f.origin + "-gone", env: f.remote.env }, f.first).say, /could not read/);
  assert.match(releaseState(packsRemote(null, {}), f.first).say, /no packs remote/);
});

test("the token goes to git in a header, never in the URL or the child's own variable", () => {
  const r = packsRemote(null, { NERDHUB_PACKS_REPO: "o/r", NERDHUB_PACKS_TOKEN: "secret-token" });
  assert.equal(r.url, "https://github.com/o/r.git");
  assert.equal(r.env.NERDHUB_PACKS_TOKEN, undefined);
  assert.match(r.env.GIT_CONFIG_VALUE_0, /^Authorization: Basic /);
});

test("while working: behind, unknown and uncommitted are told apart", t => {
  const f = fixture(t);
  assert.equal(lockState(f.local, f.first).ok, true);
  f.commit(f.local, "d");
  assert.match(lockState(f.local, f.first).say, /is behind/);
  assert.match(lockState(f.local, "0".repeat(40)).say, /does not have/);
  fs.writeFileSync(path.join(f.local, "e"), "e");
  assert.match(lockState(f.local, f.first).say, /1 change to commit/);
});
