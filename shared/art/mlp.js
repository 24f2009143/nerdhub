/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["mlp", ({ n, P, pts, L, O, B, T, G, A, shadeBall, ball, shadeBox, block, stars, sheet, cloud, crosses, axes, heapPlaces, branches }) => ({
  figures: {
    /* a table with two rows picked out, and the two rows on their own */
    mpData() {
      let out = "";
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) out += B(40 + c * 26, 22 + r * 18, 26, 18, r === 0 || r === 2 || r === 4 ? "s i" : "f i", 1);
      out += A(154, 67, 186, 67, "k", 8);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out += B(198 + c * 28, 40 + r * 18, 28, 18, r === 0 ? "s i" : "f i", 1);
      return out + P("M36 120h250", "h");
    },
    /* bars of very different heights go through the same gate and come out on one scale */
    mpPrep() {
      let out = P("M40 112h84M196 112h84", "i") + P("M196 70h84", "i d");
      [84, 14, 52, 28].forEach((h, i) => { out += B(46 + i * 19, 112 - h, 13, h, i === 0 ? "s i" : "f i", 1); });
      out += B(140, 40, 36, 60, "b", 5) + B(140, 40, 36, 60, "f i", 5) + P("M150 78l8-18 8 18M153 72h10", "l") + A(126, 70, 138, 70, "l", 5) + A(178, 70, 192, 70, "l", 5);
      [38, -30, 14, -16].forEach((h, i) => { out += B(202 + i * 19, h > 0 ? 70 - h : 70, 13, Math.abs(h), i === 0 ? "s i" : "f i", 1); });
      return out;
    },
    /* a wild curve through every point, and the calm line a penalty leaves */
    mpLinear() {
      const p = [[72, 92], [100, 60], [130, 84], [162, 48], [194, 66], [226, 34], [254, 50]];
      return axes(56, 114, 218, 98) + P("M72 92C82 40 92 40 100 60S120 110 130 84S150 26 162 48S184 92 194 66S214 14 226 34S246 72 254 50", "i d") + G(L(62, 90, 266, 36, "k"), "m") + p.map((q, i) => ball(q[0], q[1], 5, i % 3 ? "f i" : "s i", 2)).join("");
    },
    /* five folds: each takes one turn as the test */
    mpEval() {
      let out = "";
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) out += B(56 + c * 32, 18 + r * 20, 29, 15, r === c ? "s i" : "f i", 2);
      out += [0, 1, 2, 3, 4].map(r => A(218, 25.5 + r * 20, 236, 25.5 + r * 20, "l", 5) + B(242, 18 + r * 20, 22 + [18, 10, 24, 14, 20][r], 15, "f i", 2)).join("");
      return out;
    },
    /* steps in a row inside one frame, and the grid of settings tried on it */
    mpTune() {
      let out = B(34, 40, 154, 54, "i d", 8);
      out += [0, 1, 2].map(i => block(46 + i * 48, 56, 26, 26, 8, i === 2 ? "s i" : "f i")).join("") + A(82, 69, 92, 69, "l", 4) + A(130, 69, 140, 69, "l", 4) + A(190, 67, 208, 67, "k", 7);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out += O(226 + c * 18, 40 + r * 18, r === 1 && c === 2 ? 7 : 4, r === 1 && c === 2 ? "s i" : "f i");
      return out;
    },
    /* two groups, the line between them and the street on both sides */
    mpLinclass() {
      const a = [[84, 40], [104, 62], [70, 72], [122, 34], [92, 96], [62, 50]], b = [[214, 92], [196, 66], [238, 70], [222, 42], [250, 100], [246, 34]];
      return P("M104 114L176 18M150 114L222 18", "i d") + G(L(127, 114, 199, 18, "k"), "m") + a.map(p => ball(p[0], p[1], 5.5)).join("") + crosses(b, 5, "l") + O(122, 34, 0.1, "h") + P("M48 122h226", "h");
    },
    /* two by two: what was said against what was true; the diagonal is right */
    mpMetrics() {
      let out = "";
      [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 1]].forEach(([c, r, good]) => { out += B(70 + c * 46, 22 + r * 46, 44, 44, good ? "s i" : "f i", 3) + (good ? "" : shadeBox(70 + c * 46, 22 + r * 46, 44, 44, 7)); });
      out += axes(192, 112, 88, 90) + P("M192 112L280 22", "i d") + G(P("M192 112C194 56 214 30 280 22", "k"), "m");
      return out;
    },
    /* the new point asks its three nearest, and two of them agree */
    mpKnn() {
      const all = [[78, 36], [104, 98], [70, 80], [240, 30], [262, 88], [228, 104], [120, 28], [214, 66]];
      let out = all.slice(0, 3).map(p => ball(p[0], p[1], 6)).join("") + all.slice(3, 6).map(p => ball(p[0], p[1], 6, "s i")).join("") + ball(120, 28, 6) + ball(248, 58, 6, "s i");
      out += O(162, 66, 42, "f h") + O(162, 66, 42, "i d");
      const near = [[142, 44, "s i"], [188, 58, "s i"], [156, 96, "f i"]];
      out += near.map(p => L(162, 66, p[0], p[1], "l")).join("") + near.map(p => ball(p[0], p[1], 6.5, p[2])).join("");
      return out + G(B(154, 58, 16, 16, "b", 2) + B(154, 58, 16, 16, "k", 2), "m");
    },
    /* questions that send each sample left or right, down to a leaf */
    mpTrees() {
      const at = [[160, 24], [104, 62], [216, 62], [72, 102], [136, 102]];
      let out = L(160, 24, 104, 62, "k") + L(160, 24, 216, 62, "i") + L(104, 62, 72, 102, "i") + L(104, 62, 136, 102, "k");
      out += [0, 1].map(i => P("M" + (at[i][0] - 20) + " " + at[i][1] + "l20-13 20 13-20 13z", "b") + P("M" + (at[i][0] - 20) + " " + at[i][1] + "l20-13 20 13-20 13z", "f i")).join("");
      out += B(200, 53, 32, 18, "b", 4) + B(200, 53, 32, 18, "f i", 4) + B(56, 93, 32, 18, "b", 4) + B(56, 93, 32, 18, "f i", 4) + G(B(120, 93, 32, 18, "b", 4) + B(120, 93, 32, 18, "s i", 4), "m");
      return out + P("M40 122h240", "h");
    },
    /* three small trees, one vote */
    mpEnsembles() {
      let out = "";
      for (let t = 0; t < 3; t++) { const at = heapPlaces(3, 36 + t * 56, 30, 46, 52); out += branches(at, "i") + at.map((p, i) => ball(p[0], p[1], i ? 3.6 : 5, i === 3 + t ? "s i" : "f i", 2)).join("") + L(59 + t * 56, 92, 59 + t * 56, 104, "l"); }
      out += P("M59 104H214V70", "l") + A(200, 66, 226, 66, "k", 8);
      return out + G(B(234, 44, 48, 44, "b", 6) + B(234, 44, 48, 44, "s i", 6) + P("M246 66l8 9", "b g") + P("M254 75l16-19", "b g"), "m");
    },
    /* three inputs, two hidden layers, one answer, and every weight between them */
    mpNeural() {
      const layer = (x, k) => Array.from({ length: k }, (_, i) => [x, 66 + (i - (k - 1) / 2) * 25]), l = [layer(72, 3), layer(134, 4), layer(196, 3), layer(252, 1)];
      let out = ""; for (let i = 0; i < 3; i++) for (const p of l[i]) for (const q of l[i + 1]) out += L(p[0], p[1], q[0], q[1], i === 1 ? "l" : "h");
      return out + l.map((c, i) => c.map(p => ball(p[0], p[1], i === 3 ? 10 : 8, i === 3 ? "s i" : "f i")).join("")).join("") + A(264, 66, 284, 66, "k", 6);
    },
    /* three groups, each with its own centre */
    mpCluster() {
      const g = [[92, 46, 11], [214, 42, 5], [158, 96, 23]];
      return g.map(([x, y, s], i) => O(x, y, i === 1 ? 46 : 40, "f h", 28) + O(x, y, i === 1 ? 46 : 40, "i d", 28) + cloud(x, y, 34, 21, 0, 9, s).map(p => ball(p[0], p[1], 3.6, "f i", 2)).join("")).join("") + G(g.map(([x, y]) => P("M" + (x - 6) + " " + y + "h12M" + x + " " + (y - 6) + "v12", "k")).join(""), "m");
    },
    /* a page becomes counts, two arrows are compared by angle, and a series goes on */
    mpText() {
      let out = sheet(34, 34, 48, 62) + P("M43 52h24M43 62h30M43 72h20M43 82h28", "i") + P("M94 96h40", "i");
      [30, 12, 44].forEach((h, i) => { out += B(97 + i * 13, 96 - h, 9, h, i === 2 ? "s i" : "f i", 1); });
      out += G(A(156, 96, 206, 74, "k", 7) + A(156, 96, 178, 44, "k", 7), "m") + P("M182 85A28 28 0 0 0 167 70", "l");
      return out + axes(224, 96, 66, 60) + P("M228 82l9-16 9 10 9-22 9 10 9-20", "l") + P("M273 44l8 8 8-14", "l d") + P("M34 114h256", "h");
    }
  },
  /* the rows go along a belt through the steps, and the answer comes out at the end */
  scene: {
    say: "Rows go in at one end. Each step learns from the training rows only, and the last one gives the answer.",
    draw() {
      let out = stars(20, 31, 70);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) out += B(28 + c * 24, 70 + r * 20, 24, 20, r === 0 ? "s i" : c === 2 && r === 3 ? "b" : "f i", 1);
      out += P("M80 134l8 12M88 134l-8 12", "l") + T(76, 58, "X", 15);
      out += P("M20 232H540M20 256H540M20 232a12 12 0 0 0 0 24M540 232a12 12 0 0 1 0 24", "i") + shadeBox(24, 245, 512, 10, 6) + [40, 100, 160, 220, 280, 340, 400, 460, 520].map(x => O(x, 244, 7, "f i") + O(x, 244, 2, "s")).join("");
      out += A(130, 130, 156, 130, "k", 9);
      out += block(166, 92, 82, 104, 22, "f i") + B(178, 106, 58, 40, "f4 i", 3) + P("M186 126h12M206 126h12M226 126h4", "l") + G(O(202, 126, 5, "s i"), "m") + O(190, 170, 8, "f2 i") + shadeBall(190, 170, 8, 2) + P("M206 170h30", "i") + T(207, 218, "fill", 13);
      out += A(276, 130, 290, 130, "k", 7);
      out += block(298, 92, 82, 104, 22, "f2 i") + B(310, 106, 58, 40, "f4 i", 3) + P("M316 138C328 138 330 112 339 112S350 138 362 138", "k") + P("M339 108v34", "l d") + O(322, 170, 8, "s i") + P("M338 170h30", "i") + T(339, 218, "scale", 13);
      out += A(408, 130, 422, 130, "k", 7);
      out += block(430, 76, 88, 120, 22, "f3 i") + B(442, 92, 64, 58, "f4 i", 3) + P("M446 146L502 96", "k") + [[456, 108], [468, 118], [454, 126]].map(p => ball(p[0], p[1], 4.5, "f i", 2)).join("") + crosses([[494, 122], [482, 138], [498, 138]], 4, "l") + B(452, 162, 44, 18, "s i", 4) + T(474, 218, "model", 13);
      out += P("M60 256v42M500 256v42", "i") + G(A(500, 70, 500, 34, "k", 9), "m") + T(526, 40, "y", 15);
      return out + P("M20 298H540", "i") + P([...Array(26).keys()].map(i => "M" + (26 + i * 20) + " 300l-6 9").join(""), "h");
    }
  }
})]);
