"use strict";
const { createHash } = require("node:crypto");
const hash = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const duplicate = ids => new Set(ids).size !== ids.length;
// Unit keys and bindings stay in memory. Only aggregate digests and fractions may leave this process.
function measure(route, target) {
  const cells = {};
  function units(feature, items, test, binding = x => x.id, invalid = []) {
    if (cells[feature]) throw Error("duplicate probe " + feature);
    const eligible = items.map(x => String(x.id)), hits = items.filter(test);
    const covered = hits.map(x => String(x.id));
    if (duplicate(eligible)) invalid.push("duplicate unit");
    const artifacts = hits.map(x => hash([String(x.id), binding(x)])).sort();
    cells[feature] = { route, target, feature, eligible, covered, invalid, visible: !!covered.length,
      limited: covered.length > 0 && covered.length < eligible.length, artifacts };
  }
  const flag = (key, present, binding = key) => units(key, [{ id: route }], () => !!present, () => binding);
  return { cells, units, flag };
}
function digest(cell) {
  return hash([[...cell.eligible].sort(), [...cell.covered].sort(), cell.artifacts, cell.visible, cell.limited]);
}
function assess(cell, decision, expected) {
  if (!cell) return "unknown evidence";
  const { eligible, covered, invalid, visible, limited } = cell, all = new Set(eligible);
  if (invalid.length) return invalid[0];
  if (duplicate(eligible) || duplicate(covered) || covered.some(id => !all.has(id))) return "invalid unit set";
  if (decision.state === "live") {
    if (!visible || limited || !eligible.length || covered.length !== eligible.length) return "incomplete or hidden";
  } else if (decision.surface === "limited") {
    if (!visible || !limited || !covered.length || covered.length >= eligible.length) return "expected partial coverage";
  } else if (visible || covered.length) return "hidden capability offered";
  if (expected !== digest(cell)) return "unit, quality or binding changed";
  return "";
}
module.exports = { hash, duplicate, measure, digest, assess };
