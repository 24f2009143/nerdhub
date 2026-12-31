/* Trusted drawing primitives for computed players. Labels go through the engine escaper.
 * The model holds small snapshots. Only the visible frame materializes SVG. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(require("../core/render"), n => require("./_" + n));
  else root.NHEngine.ink = factory(root.NHEngine.render, n => root.NHEngine[n]);
})(typeof self !== "undefined" ? self : this, function (render, moduleFor) {
  "use strict";
  const { esc } = render;
  const fmt = n => String(+n.toFixed(2));
  /* every tone has a "-wash" but the accent, whose pale tint the theme calls soft */
  const color = c => c === "none" ? c : "var(--nh-" + (c === "accent-wash" ? "accent-soft" : c) + ")";
  const key = (id, content) => '<g data-viz-id="' + esc(id) + '">' + content + '</g>';
  const label = (x, y, s, c = "ink", size = 16, anchor = "middle") =>
    `<text x="${x}" y="${y}" fill="${color(c)}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="central">${esc(String(s))}</text>`;
  const box = (x, y, w, h, fill, stroke = "none", r = 6) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color(fill)}" stroke="${color(stroke)}" stroke-width="1.6"/>`;
  const dot = (x, y, r, fill, stroke = "none", width = 2) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color(fill)}" stroke="${color(stroke)}" stroke-width="${width}"/>`;
  const path = (d, c, w = 2, dash = "") =>
    `<path d="${d}" fill="none" stroke="${color(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash || "none"}"/>`;
  const line = (x, y, u, v, ...args) => path(`M${x} ${y}L${u} ${v}`, ...args);
  const row = (list, fn) => Array.from(list, fn).join("");
  const frame = (caption, draw, tel = [], ask, height = 208) => ({
    caption, tel, ask, canvas: { kind: "svg", viewBox: "0 0 360 " + height, get svg() { return draw(); } }
  });
  const pen = { fmt, key, label, box, dot, path, line, row, frame };
  const MODULES = ["matching", "geometry", "systems", "arrays", "graphs", "ml", "linalg", "stats", "relational", "business", "traces"];
  function player(model) {
    const draw = MODULES.map(n => { try { return moduleFor(n)?.[model.kind]; } catch { return null; } }).find(Boolean);
    return { t: "player", exact: model.kind, ...draw(model, pen) };
  }
  return { player, pen };
});
