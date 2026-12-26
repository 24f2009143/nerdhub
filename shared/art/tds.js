/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["tds", ({ n, P, pts, L, O, B, T, G, A, shadeBall, ball, shadeBox, block, stars, sheet, drum, cloud, axes }) => ({
  figures: {
    /* a prompt on the left; on the right the history leaves the main line and comes back to it */
    tdDev() {
      let out = B(40, 30, 92, 72, "b", 5) + B(40, 30, 92, 72, "f i", 5) + P("M40 45h92", "i") + O(48, 38, 2.4, "s") + O(57, 38, 2.4, "f i") + P("M52 58l9 7-9 7", "k") + P("M68 74h24M52 88h56", "i");
      out += P("M150 88h132", "k") + P("M170 88c18 0 14-42 36-42h26c22 0 18 42 36 42", "l");
      out += [156, 190, 222, 254, 282].map(x => ball(x, 88, 6)).join("") + G(ball(206, 46, 7, "s i") + ball(232, 46, 7, "s i"), "m");
      return out + P("M40 112h252", "h");
    },
    /* a packed box is carried across to the machine that will run it */
    tdDeploy() {
      let out = block(48, 52, 62, 46, 16);
      for (let i = 1; i < 6; i++) out += P("M" + (48 + i * 10) + " 55v40", "h");
      out += G(A(138, 66, 188, 66, "k", 9), "m") + drum(232, 34, 30, 62, 3);
      return out + P("M270 44c16 6 16 34 0 42M278 36c24 10 24 48 0 58", "l") + ball(232, 34, 5, "s i") + P("M40 112h252", "h");
    },
    /* a question goes in; the likeliest next piece is the tallest bar */
    tdLlm() {
      let out = sheet(36, 36, 56, 64) + P("M46 52h30M46 62h36M46 72h24M46 82h32", "i") + A(98, 68, 120, 68, "l", 6);
      const a = [[136, 40], [136, 68], [136, 96]], b = [[172, 54], [172, 82]];
      out += a.map(p => b.map(q => L(p[0], p[1], q[0], q[1], "h")).join("")).join("") + a.map(p => ball(p[0], p[1], 6)).join("") + G(b.map(p => ball(p[0], p[1], 7, "s i")).join(""), "m");
      out += A(186, 68, 208, 68, "l", 6) + P("M218 104h72", "i");
      [20, 66, 34, 12].forEach((h, i) => { out += B(222 + i * 17, 104 - h, 12, h, i === 1 ? "s i" : "f i", 1); });
      return out + P("M36 116h254", "h");
    },
    /* a page of tags; what is wanted is lifted out into rows */
    tdSource() {
      let out = B(38, 22, 104, 90, "b", 5) + B(38, 22, 104, 90, "f i", 5) + P("M38 37h104", "i") + O(46, 30, 2.4, "s") + O(55, 30, 2.4, "f i");
      out += P("M56 50l-7 6 7 6M70 50l7 6-7 6", "k") + P("M86 56h42M50 76h78M62 86h56M50 98h66", "i") + B(60, 71, 46, 10, "s i", 2);
      out += P("M110 76C150 76 150 66 184 66", "l d") + A(176, 66, 190, 66, "l", 6);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) out += B(196 + c * 30, 34 + r * 17, 30, 17, r === 0 ? "s i" : "f i", 1);
      return out + G(B(226, 68, 30, 17, "s i", 1), "m") + P("M38 122h248", "h");
    },
    /* odd shapes go into the funnel and come out alike */
    tdPrep() {
      let out = ball(52, 30, 9) + B(70, 18, 18, 18, "f i", 1) + P("M100 40l12-22 12 22z", "f i") + ball(80, 56, 5, "s i") + B(46, 54, 22, 10, "f i", 1) + P("M106 60l10-8 10 8-10 8z", "f i");
      out += P("M46 76h90l-32 24v20H78v-20z", "b") + P("M46 76h90l-32 24v20H78v-20z", "f i") + shadeBox(80, 100, 22, 18, 4) + G(A(116, 110, 160, 98, "k", 8), "m");
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out += B(172 + c * 28, 36 + r * 26, 20, 20, c === 0 ? "s i" : "f i", 3);
      return out + P("M168 114h112", "i");
    },
    /* points, the line through them, and a glass held over the one that does not fit */
    tdAnalysis() {
      const p = [[70, 98], [88, 90], [104, 92], [122, 76], [140, 74], [158, 62], [176, 60], [196, 46], [214, 42]];
      let out = axes(56, 114, 190, 96) + G(L(62, 102, 232, 34, "k"), "m") + p.map((q, i) => ball(q[0], q[1], 4.6, i % 3 ? "f i" : "s i", 2)).join("");
      out += ball(112, 34, 5, "s i", 2) + O(112, 34, 17, "i") + P("M124 46l18 18", "k");
      [28, 46, 70].forEach((h, i) => { out += B(256 + i * 16, 114 - h, 11, h, i === 2 ? "s i" : "f i", 1); });
      return out + P("M252 114h52", "i");
    },
    /* the short way over a round earth, and places joined to each other */
    tdGeo() {
      let out = ball(96, 66, 50, "f i", 5) + O(96, 66, 20, "i d", 50) + O(96, 66, 50, "i d", 18) + G(P("M66 80Q94 22 128 52", "k"), "m");
      out += [[66, 80], [128, 52]].map(p => P("M" + p[0] + " " + p[1] + "c-9-12-9-22 0-22s9 10 0 22z", "b") + O(p[0], p[1] - 16, 3, "s i")).join("");
      const q = [[196, 40], [236, 26], [278, 48], [214, 84], [262, 98]];
      out += [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [1, 3]].map(([a, b]) => L(q[a][0], q[a][1], q[b][0], q[b][1], "l")).join("");
      return out + q.map((p, i) => ball(p[0], p[1], i === 3 ? 11 : 7, i === 3 ? "s i" : "f i")).join("") + P("M40 126h248", "h");
    },
    /* one bar is picked out and said in words */
    tdVisual() {
      let out = axes(56, 114, 150, 94);
      [30, 44, 38, 76, 52].forEach((h, i) => { const x = 68 + i * 27; out += i === 3 ? G(B(x, 114 - h, 18, h, "s i", 1), "m") : B(x, 114 - h, 18, h, "f i", 1) + shadeBox(x, 114 - h, 18, h, 6); });
      out += P("M218 24h70v46h-44l-14 12 2-12h-14z", "b") + P("M218 24h70v46h-44l-14 12 2-12h-14z", "f i") + P("M228 36h50M228 46h38M228 56h44", "i");
      return out + P("M212 60C194 56 184 44 172 40", "l d") + A(178, 41, 166, 39, "l", 5);
    }
  },
  scene: {
    say: "Loose pages go in at one end; a clean table and a chart you can explain come out of the other.",
    draw() {
      let out = stars(18, 41, 60);
      out += sheet(34, 176, 56, 68) + sheet(52, 158, 56, 68) + sheet(72, 186, 56, 68) + P("M84 202h30M84 212h22M84 222h32M84 232h18", "i") + P("M64 172h28M64 182h18", "h");
      out += P("M118 150C140 92 168 84 196 96", "l d") + P("M188 87l10 10-13 3", "l");
      out += P("M170 108h112l-40 40v38h-32v-38z", "b") + P("M170 108h112l-40 40v38h-32v-38z", "f i") + shadeBox(212, 150, 28, 34, 5) + O(226, 108, 56, "f2 i", 10);
      out += [[198, 70, 8], [228, 52, 6], [252, 76, 9]].map(([x, y, r], i) => ball(x, y, r, i === 1 ? "s i" : "f i")).join("") + B(214, 74, 12, 12, "f3 i", 2) + P("M262 46l10 17h-20z", "f4 i");
      out += G(P("M226 192v24", "k d"), "m");
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out += B(178 + c * 26, 220 + r * 16, 26, 16, r === 0 ? "s i" : "f i", 1);
      out += A(292, 250, 336, 230, "k", 10);
      out += B(344, 54, 180, 150, "b", 5) + B(344, 54, 180, 150, "f i", 5) + P("M364 182h142M364 76v106", "i");
      [34, 58, 46, 92, 70].forEach((h, i) => { const x = 376 + i * 26; out += i === 3 ? G(B(x, 182 - h, 16, h, "s i", 1), "m") : B(x, 182 - h, 16, h, "f3 i", 1) + shadeBox(x, 182 - h, 16, h, 5); });
      out += P("M372 140l26-22 26 10 26-44 26 14", "k") + P("M394 204l-30 86M474 204l30 86M434 204v70", "i");
      out += G(O(520, 56, 16, "b") + O(520, 56, 16, "f i") + P("M520 47v9l7 5", "k"), "m");
      return out + P("M20 298H548", "i") + P([...Array(26).keys()].map(i => "M" + (26 + i * 20) + " 300l-6 9").join(""), "h");
    }
  }
})]);
