/* Keep the scale fixed throughout each run. Round only the labels. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NHEngine.geometry = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function clusters({ points, centers, goal }, { frame, fmt, key, dot, box, line, row, label, path }) {
    const x = n => 24 + 312 * (n - points[0]) / (points.at(-1) - points[0]);
    const colors = ["example", "pattern", "trap"], frames = [];
    const groups = c => points.map(p => c.reduce((best, v, i) => Math.abs(p - v) < Math.abs(p - c[best]) ? i : best, 0));
    function step(c, owners, say, readings) {
      frames.push(frame(say, () => {
        const cuts = c.slice(1).map((v, i) => x((v + c[i]) / 2));
        return label(16, 19, "Centres", "muted", 15, "start")
          + row(cuts, (u, i) => key("cut" + i, line(u, 72, u, 165, "muted", 1.5, "4 5")))
          + line(18, 153, 342, 153, "line-2")
          + (owners ? row(points, (p, i) => key("link" + i, line(x(p), 153, x(c[owners[i]]), 78, colors[owners[i]], 1.6))) : "")
          + row(c, (v, i) => {
            const u = x(v), h = Math.max(36, Math.min(324, u));
            return key("center" + i, label(h, 47, fmt(v), colors[i], 17)
              + path(`M${u} 66 l10 10 -10 10 -10 -10 Z`, colors[i], 3)
              + dot(u, 76, 3, colors[i]));
          })
          + row(points, (v, i) => dot(x(v), 153, 7, owners ? colors[owners[i]] : "ink", "card")
            + label(x(v), 181, v, "ink", 16));
      }, readings, "Which points will switch sides?"));
    }
    step(centers, null, "Diamonds mark the starting centres. Each dashed boundary sits halfway between its neighbours.");
    for (let round = 1; round <= 20; round++) {
      const owners = groups(centers);
      step(centers, owners, "Assign each dot to the closest diamond. Each line joins one point to its centre.", [["Round", round]]);
      const next = centers.map((_, i) => {
        const group = points.filter((p, j) => owners[j] === i);
        return group.reduce((a, b) => a + b, 0) / group.length;
      });
      const loss = points.reduce((sum, v, i) => sum + (v - next[owners[i]]) ** 2, 0);
      step(next, owners, "Move each diamond to the mean of its group. The boundaries move with the centres.",
        next.map((v, i) => ["Mean " + (i + 1), fmt(v)]));
      if (goal === "means") break;
      if (groups(next).every((o, i) => o === owners[i])) {
        const sum = next.reduce((a, b) => a + b, 0);
        step(next, owners, "No point changes sides. " + (goal === "sum" ? "Add the final means before rounding."
          : "Square each horizontal distance to its centre and add the results."), [["Centre sum", fmt(sum)], ["Squared error", fmt(loss)]]);
        break;
      }
      centers = next;
    }
    return { title: "K-means · Assign and move", frames };
  }

  /* Clip each region by the perpendicular bisectors to the other means.
   * The difference of squared distances varies linearly along an edge. */
  function region(center, others) {
    let polygon = [[0, 0], [360, 0], [360, 220], [0, 220]];
    const distance = ([x, y], [u, v]) => (x - u) ** 2 + (y - v) ** 2;
    for (const other of others) {
      if (other === center) continue;
      const side = p => distance(p, center) - distance(p, other);
      polygon = polygon.flatMap((p, i) => {
        const q = polygon[(i + 1) % polygon.length], u = side(p), v = side(q);
        const keep = u <= 0 ? [p] : [];
        if ((u <= 0) !== (v <= 0)) keep.push(p.map((n, j) => n + (q[j] - n) * u / (u - v)));
        return keep;
      });
    }
    return polygon.map(p => p.join(",")).join(" ");
  }
  function nearest({ pairs, means, squared, point }, { frame, fmt, label, key, line, path, dot, row }) {
    const colors = ["example", "pattern", "trap"], points = pairs.flat();
    const bounds = i => {
      const values = points.map(p => p[i]), low = Math.min(...values), high = Math.max(...values);
      return { mid: (low + high) / 2, span: high - low };
    };
    const x = bounds(0), y = bounds(1), scale = Math.min(240 / x.span, 170 / y.span);
    const project = ([a, b]) => [180 + (a - x.mid) * scale, 110 - (b - y.mid) * scale];
    const centers = means.map(project), target = project(point), winner = squared.indexOf(Math.min(...squared));
    const cells = row(centers, (m, i) =>
      `<polygon points="${region(m, centers)}" fill="var(--nh-${colors[i]}-wash)" stroke="var(--nh-line-2)"/>`);
    const frames = [-1, 0, 1, 2, winner].map((k, index) => {
      const end = index === 4;
      const say = k < 0 ? "Each pair has a diamond at its midpoint. Compare the circled point with all three means."
        : end ? `The smallest squared distance is ${fmt(squared[k])}. The point belongs to C${k + 1}. Each region shows the nearest mean.`
          : `C${k + 1} has mean (${means[k].join(", ")}). Add the squared horizontal and vertical changes from (${point.join(", ")}).`;
      return frame(say, () => (end ? cells : "")
        + row(pairs, (pair, i) => line(...project(pair[0]), ...project(pair[1]), colors[i], 1.5, "3 4"))
        + (k < 0 ? "" : key("measure", line(...target, ...centers[k], "ink", 3)))
        + row(pairs, (pair, i) => row(pair, p => dot(...project(p), 5, colors[i])))
        + row(centers, ([u, v], i) => path(`M${u} ${v - 7}l7 7 -7 7 -7 -7 Z`, colors[i], 3)
          + label(u + (u < target[0] ? -44 : 44), v, "C" + (i + 1), colors[i], 17))
        + dot(...target, 11, "none", "ink"),
      squared.map((n, i) => ["C" + (i + 1) + " · d²", i < index ? fmt(n) : "—"]), "Which centre is closest?", 220);
    });
    return { title: "K-means · Nearest centre", frames };
  }

  function descent({ a, b, c, d, e, x, y, rate, count, factor }, { frame, fmt, label, key, line, path, dot, row }) {
    const value = (u, v) => a * u * u + b * u * v + c * v * v + d * u + e * v;
    const det = 4 * a * c - b * b, mx = (b * e - 2 * c * d) / det, my = (b * d - 2 * a * e) / det;
    const coords = (u, v) => "(" + fmt(u) + ", " + fmt(v) + ")";
    const points = [{ x, y }], frames = [];
    for (let i = 0; i < count; i++) {
      const gx = 2 * a * x + b * y + d, gy = b * x + 2 * c * y + e, eta = rate ?? 1 / (i + 1);
      x -= eta * gx;
      y -= eta * gy;
      points.push({ x, y, gx, gy, eta });
    }
    const xs = points.map(p => p.x).concat(mx), ys = points.map(p => p.y).concat(my);
    const mid = vs => (Math.min(...vs) + Math.max(...vs)) / 2;
    const unit = Math.min(84, 276 / (Math.max(...xs) - Math.min(...xs)), 150 / (Math.max(...ys) - Math.min(...ys)));
    const X = u => 180 + unit * (u - mid(xs)), Y = v => 106 - unit * (v - mid(ys));
    /* Complete the square: a(dx + b dy / 2a)² + det dy² / 4a = radius². */
    function contour(radius) {
      const pts = Array.from({ length: 97 }, (_, i) => {
        const t = i * Math.PI / 48, dy = radius * Math.sin(t) * Math.sqrt(4 * a / det);
        const dx = radius * Math.cos(t) / Math.sqrt(a) - b * dy / (2 * a);
        return (i ? "L" : "M") + fmt(X(mx + dx)) + " " + fmt(Y(my + dy));
      });
      return path(pts.join(""), "pattern", 1.3);
    }
    const rings = '<g opacity=".38">' + row([20, 41, 65, 93, 125, 163, 206, 254, 310], r => contour(r * Math.sqrt(a) / unit)) + '</g>';
    const segment = (p, q, preview) => line(X(p.x), Y(p.y), X(q.x), Y(q.y), preview ? "trap" : "example", 3, preview ? "5 5" : "");
    function step(i, preview, say) {
      const p = points[i], next = points[i + 1], u = X(p.x), v = Y(p.y);
      const readings = [["Point", coords(p.x, p.y)], ["f(x, y)", fmt(value(p.x, p.y))]];
      if (preview) readings.push(["Step size", fmt(next.eta)]);
      if (i === count && factor) readings.push([factor === 1 ? "x + y" : factor + "(x + y)", fmt(factor * (p.x + p.y))]);
      frames.push(frame(say, () => rings
        + line(X(mx), 0, X(mx), 212, "line-2", 1, "3 5") + line(0, Y(my), 360, Y(my), "line-2", 1, "3 5")
        + row(points.slice(0, i), (q, j) => segment(q, points[j + 1], false) + dot(X(q.x), Y(q.y), 4, "example"))
        + (preview ? segment(p, next, true) + dot(X(next.x), Y(next.y), 8, "none", "trap") : "")
        + path(`M${X(mx) - 6} ${Y(my)}h12 M${X(mx)} ${Y(my) - 6}v12`, "pattern", 3)
        + key("current", dot(u, v, 11, "none", "example") + dot(u, v, 6, "example", "card"))
        + label(12, 195, "min " + coords(mx, my), "pattern", 15, "start")
        + label(348, 195, "t = " + i, "muted", 15, "end"), readings, "Will the cost decrease?", 216));
    }
    step(0, false, "Each ellipse has constant cost. The cross marks the minimum. Start at the ringed dot.");
    for (let i = 1; i <= count; i++) {
      const q = points[i], p = points[i - 1];
      const stationary = !q.gx && !q.gy;
      step(i - 1, true, `The gradient is ${coords(q.gx, q.gy)}. ` + (stationary ? "Both components vanish." :
        `Subtract ${fmt(q.eta)} times this vector. The dashed line previews the step.`));
      step(i, false, stationary ? "The start is already the minimum. The update leaves the point in place."
        : `Land at ${coords(q.x, q.y)}. ` + (value(q.x, q.y) > value(p.x, p.y) ? "This step overshoots and increases the cost." : "Evaluate the cost again here."));
    }
    return { title: "Gradient descent · Cost contours", frames };
  }
  return { clusters, descent, nearest };
});
