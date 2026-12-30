"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const M = require("../../core/topicmap.js"), ROOT = path.resolve(__dirname, "../../../..");

/* the hand-placed maps: no arrow may run through another topic's circle or words, and no two topics may touch */
function layouts() {
  const out = [];
  for (const e of ["mlt/endterm", "mlf/et", "mlf/q1", "mlt/q1"]) {
    const m = /"conceptMap": ?/.exec(fs.readFileSync(path.join(ROOT, e, "js/data/manifest.js"), "utf8"));
    assert.ok(m, e + " has a map");
    const box = { APP: { registerManifest(x) { this.manifest = x; }, register() {} } };
    box.window = box; vm.runInNewContext(fs.readFileSync(path.join(ROOT, e, "js/data/manifest.js"), "utf8"), box);
    out.push([e, (box.APP.manifest || box.APP).conceptMap]);
  }
  for (const [e, f] of [["pdsa", "pages1"], ["java", "pages-home"], ["mad1", "pages-home"], ["mlf", "pages-home"], ["mlt", "shell"]]) {
    const src = fs.readFileSync(path.join(ROOT, e, "js", f + ".js"), "utf8"), i = src.search(/(var|const) MAP ?=/);
    assert.ok(i > 0, e + " has a map");
    out.push([e, vm.runInNewContext("(" + src.slice(src.indexOf("{", i), src.indexOf("};", i) + 1) + ")"), e === "mlt"]);
  }
  return out;
}
function clearly(exam, map, keepAll, names) {
  for (const [kind, L, R] of [["wide", map.wide, 43], ["tall", map.tall, 33]]) {
    const ids = Object.keys(L.at), name = id => (names && names[id]) || (map.nodes && map.nodes[id] && map.nodes[id][1]) || id.replace(/^(et|q1)-/, "").replace(/-/g, " "), where = exam + " " + kind + ": ";
    const words = p => ({ x0: p[0] - 34, x1: p[0] + 34, y0: p[1] + R + 6, y1: p[1] + R + 36 });
    assert.deepEqual(ids.slice().sort(), Object.keys(map.wide.at).sort(), where + "the same topics");
    for (const a of ids) {
      const [x, y] = L.at[a];
      assert.ok(x >= R + 6 && x <= L.w - R - 6 && y >= R + 5 && y + M.reach(name(a), kind === "tall") <= L.h + 2, where + a + " is inside the drawing, words and all");
      for (const b of ids) if (a < b) assert.ok(Math.abs(x - L.at[b][0]) >= 2 * R + 20 || Math.abs(y - L.at[b][1]) >= R + M.reach(name(y < L.at[b][1] ? a : b), kind === "tall"), where + a + " and " + b + " have room for their words");
    }
    for (const [a, b] of keepAll ? map.edges : M.direct(map.edges)) {
      const p = L.at[a], q = L.at[b], n = 60;
      for (const c of ids) if (c !== a && c !== b) for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, w = words(L.at[c]);
        assert.ok(Math.hypot(x - L.at[c][0], y - L.at[c][1]) > R + 3, where + "the arrow " + a + " to " + b + " runs through " + c);
        assert.ok(!(x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1), where + "the arrow " + a + " to " + b + " runs through the name of " + c);
      }
    }
  }
}
for (const [exam, map, keepAll] of layouts()) test(exam + ": every topic has a clear place on the map, wide and on a phone", () => clearly(exam, map, keepAll));

/* the End Term maps drawn from the shared grid */
const shared = name => { const box = { module: { exports: {} } }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "shared", name + ".js"), "utf8"), box); return box.module.exports; };
const graphs = shared("topic-graphs"), grids = shared("topic-grids");
for (const e of require(path.join(ROOT, "tools/lib/catalog")).exams.filter(e => !e.legacy && e.exam === "et")) {
  const box = { APP: { registerManifest(x) { this.manifest = x; }, register() {} } };
  box.window = box; vm.runInNewContext(fs.readFileSync(path.join(ROOT, e.dir, "js/data/manifest.js"), "utf8"), box);
  const man = box.APP.manifest || box.APP, cm = man.conceptMap || {}, rows = grids[e.subject];
  if (!rows) { test(e.id + ": a course without a grid draws its own map", () => assert.ok(cm.wide && cm.wide.h <= 520 && cm.tall)); continue; }
  test(e.id + ": the whole course fits one screen, reads left to right and keeps every arrow", () => {
    const topics = man.topics.filter(t => t.status === "ready"), ids = Array.from(topics, t => t.id), layout = M.gridLayout(Array.from(rows));
    const words = Array.from(rows, r => r.split(" "));
    assert.ok(words.length <= 3 && words.every(r => r.length <= 5), "at most three rows and five columns");
    assert.deepEqual(words.flat().filter(w => w !== ".").sort(), ids.slice().sort(), "every topic once, and nothing else");
    assert.ok(layout.wide.h <= 520);
    const edges = Array.from(cm.edges && cm.edges.length ? cm.edges : graphs[e.subject], x => Array.from(x));
    for (const [a, b] of edges) {
      assert.ok(ids.includes(a) && ids.includes(b), a + " to " + b);
      assert.ok(layout.wide.at[a][0] <= layout.wide.at[b][0], "the arrow " + a + " to " + b + " points back");
    }
    const names = Object.fromEntries(topics.map(t => [t.id, (cm.nodes && cm.nodes[t.id] && cm.nodes[t.id][1]) || t.short]));
    clearly(e.id, { ...layout, edges }, false, names);
    const drawn = M.draw({ nodes: topics.map((t, i) => ({ id: t.id, num: i + 1, name: names[t.id], marks: 1, pct: 0, href: "#", color: "red" })), edges, wide: layout.wide, tall: layout.tall });
    for (const svg of drawn.split("</svg>").slice(0, 2)) assert.equal((svg.match(/<line /g) || []).length, M.direct(edges).length, "an arrow too short to draw");
    /* a few words on top of another arrow read as that arrow's */
    const wide = drawn.split("</svg>")[0], read = (tag, name) => Number(new RegExp(" " + name + "=\"([^\"]+)\"").exec(tag)[1]), who = tag => /data-from="[^"]+" data-to="[^"]+"/.exec(tag)[0];
    const arrows = wide.match(/<line [^>]+>/g);
    for (const [, tag, say] of wide.matchAll(/<text (data-from=[^>]+)>([^<]+)<\/text>/g)) {
      const x = read(" " + tag, "x"), y = read(" " + tag, "y"), long = say.length * 5.6, left = /"end"/.test(tag) ? x - long : /"start"/.test(tag) ? x : x - long / 2;
      for (const a of arrows) if (who(a) !== who(tag)) for (let i = 0; i <= 200; i++) {
        const px = read(a, "x1") + (read(a, "x2") - read(a, "x1")) * i / 200, py = read(a, "y1") + (read(a, "y2") - read(a, "y1")) * i / 200;
        assert.ok(!(px > left && px < left + long && py > y - 8 && py < y), "\"" + say + "\" sits on another arrow: " + who(a));
      }
    }
  });
}
