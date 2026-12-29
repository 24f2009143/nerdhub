import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const bank = JSON.parse(readFileSync(new URL("../bank.json", import.meta.url)));

test("OPPE bank contains only original problems with valid schema and unique checks", () => {
  assert.ok(bank.length >= 3);
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
  for (const q of bank) {
    assert.equal(q.source, "original:nerdhub-oss", q.id);
    assert.equal(new Set([q.sample_input, q.extra[0], q.check[0]]).size, 3, q.id);
    for (const s of [
      q.title,
      q.statement,
      q.pattern,
      q.topic,
      q.hint,
      q.input_format,
      q.output_format,
      q.sample_input,
      q.sample_output,
      ...q.extra,
      ...q.check,
    ]) {
      assert.ok(typeof s === "string" && s.trim(), q.id);
    }
  }
});

import { example } from "../examples.js";
import { completePapers } from "../extensions.js";

test("starter problems cannot inherit a reference from the same set and number", () => {
  for (const q of bank) {
    assert.equal(example({ ...q, id: "unrelated" }), null);
    assert.equal(example(q), null, q.id + " needs a reviewed ID binding before offering code");
  }
});

test("only a complete, unambiguous six-question paper can be offered", () => {
  const full = Array.from({ length: 6 }, (_, i) => ({ set: 7, id: "a" + i, number: i + 1 }));
  assert.equal(completePapers([]).size, 0);
  assert.equal(completePapers(bank).size, 0);
  assert.deepEqual(completePapers([...bank, ...full.slice().reverse()]).get(7), full);
  for (const last of [{ number: 1 }, { number: 7 }, { id: "a1" }]) {
    assert.equal(completePapers([...full.slice(0, 5), { ...full[5], ...last }]).size, 0);
  }
});

test("starter navigation and stale mock links offer only available practice", async (t) => {
  const nodes = {}, events = {};
  const find = key => nodes[key] ??= { focus() {} };
  globalThis.document = { querySelector: find, documentElement: { classList: { toggle() {} } } };
  globalThis.window = { addEventListener(name, fn) { events[name] = fn; }, scrollTo() {} };
  globalThis.location = { hash: "" };
  globalThis.localStorage = { getItem: () => JSON.stringify({ dark: false, mock: { set: 1, current: 1, answers: {}, deadline: 1 } }) };
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => bank }));
  await import("../app.js");
  await new Promise(resolve => setImmediate(resolve));
  for (const hash of ["#home", "#sets", "#paper/1", "#brief/1", "#brief/15", "#mocks", "#mock/1", "#report", "#plus"]) {
    location.hash = hash;
    events.hashchange();
    assert.doesNotMatch(find("#app").innerHTML, /href="#(?:plus|sets|mocks?|report)|Start timer|\/100/);
    assert.match(find("#body").innerHTML, /Question bank/);
    for (const q of bank) assert.ok(find("#results").innerHTML.includes("#solve/" + q.id));
  }
});
