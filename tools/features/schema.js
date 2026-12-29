"use strict";
// Strict JSON plus the vocabulary used by schema.json. Deliberately refuse unknown schema keywords.
function parse(text) {
  const tokens = text.match(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g) || [];
  const stack = [];
  for (const [i, t] of tokens.entries()) {
    if (t === "{" || t === "[") stack.push(new Set());
    else if (t === "}" || t === "]") stack.pop();
    else if (tokens[i + 1] === ":") {
      const key = JSON.parse(t), keys = stack.at(-1);
      if (!keys || keys.has(key)) throw Error("duplicate JSON key " + key);
      keys.add(key);
    }
  }
  return JSON.parse(text);
}
const date = s => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
function validate(value, schema, location = "manifest", root = schema) {
  const check = (v, s, at = location) => validate(v, s, at, root);
  const errors = [], fail = why => errors.push(location + ": " + why);
  for (const [k, rule] of Object.entries(schema)) {
    switch (k) {
      case "$schema": case "$defs": case "properties": break;
      case "$ref": return check(value, root.$defs[rule.split("/").pop()]);
      case "type":
        if (!(rule === "object" ? value && typeof value === "object" && !Array.isArray(value) : rule === "array" ? Array.isArray(value) : typeof value === rule)) return [location + ": expected " + rule];
        break;
      case "additionalProperties":
        for (const [id, child] of Object.entries(value)) {
          if (Object.hasOwn(schema.properties || {}, id)) continue;
          if (rule === false) fail("unknown " + id);
          else errors.push(...check(child, rule, location + "." + id));
        }
        break;
      case "required": for (const id of rule) if (!Object.hasOwn(value, id)) fail("missing " + id); break;
      case "propertyNames": for (const id of Object.keys(value)) errors.push(...check(id, rule, location + "." + id)); break;
      case "minProperties": if (Object.keys(value).length < rule) fail("empty map"); break;
      case "enum": if (!rule.includes(value)) fail("expected " + rule.join(" | ")); break;
      case "const": if (value !== rule) fail("expected " + rule); break;
      case "pattern": if (!new RegExp(rule, "u").test(value)) fail("invalid format"); break;
      case "minLength": if ([...value].length < rule) fail("too short"); break;
      case "maxLength": if ([...value].length > rule) fail("too long"); break;
      case "uniqueItems": if (new Set(value).size !== value.length) fail("duplicate item"); break;
      case "items": for (const item of value) errors.push(...check(item, rule)); break;
      case "format": if (rule !== "date" || !date(value)) fail("invalid calendar date"); break;
      case "oneOf": if (rule.filter(s => !check(value, s).length).length !== 1) fail("invalid decision fields or surface"); break;
      case "anyOf": if (!rule.some(s => !check(value, s).length)) fail("missing alternative"); break;
      case "not": if (!check(value, rule).length) fail("forbidden field"); break;
      default: throw Error("unsupported schema keyword " + k);
    }
  }
  for (const [id, sub] of Object.entries(schema.properties || {})) if (Object.hasOwn(value, id)) errors.push(...check(value[id], sub, location + "." + id));
  return errors;
}
module.exports = { parse, validate };
