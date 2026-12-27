(self.NHArtWait = self.NHArtWait || []).push(["mad2", ({ B, O, P, A, T, stars, shadeBox }) => {
  const box = (x, y, w, h, c) => B(x, y, w, h, c || "f i", 5);
  const bars = (x, y, widths, step) => widths.map((w, i) => P("M" + x + " " + (y + i * step) + "h" + w, "i")).join("");
  const win = () => B(54, 15, 212, 102, "f i", 6) + P("M54 36h212", "i") + [68, 80, 92].map(x => O(x, 26, 3, "s")).join("");
  return {
    figures: {
      /* a row of values, some kept, joined into one */
      "md2-js-basics": () => [0, 1, 2, 3].map(i => box(30, 14 + i * 27, 44, 20, i % 2 ? "f i" : "s i")).join("") + A(84, 51, 118, 51, "i", 6) + [0, 1].map(i => box(126, 28 + i * 54, 44, 20, "s i")).join("") + A(180, 38, 220, 62, "i", 6) + A(180, 92, 220, 70, "i", 6) + O(250, 66, 24, "s i"),
      /* a chain of objects, each pointing to the one it inherits from */
      "md2-js-adv": () => [0, 1, 2].map(i => box(32 + i * 94, 74 - i * 28, 68, 40, i === 2 ? "s i" : "f i") + bars(42 + i * 94, 86 - i * 28, [40, 26], 12)).join("") + A(102, 82, 124, 70, "i", 6) + A(196, 54, 218, 42, "i", 6),
      /* a loop taking from a short queue before a long one */
      "md2-async": () => P("M82 30a36 36 0 1 1-1 0", "i") + P("M82 30l-9-7m9 7-9 8", "i") + [0, 1, 2].map(i => box(150 + i * 36, 30, 28, 22, "s i")).join("") + [0, 1, 2].map(i => box(150 + i * 36, 82, 28, 22, "f i")).join("") + A(146, 41, 124, 57, "i", 6) + A(146, 93, 124, 77, "i d", 6),
      /* a tree of elements in a window */
      "md2-dom-web": () => win() + box(142, 44, 36, 18, "s i") + [86, 142, 198].map(x => box(x, 90, 36, 18)).join("") + P("M160 62v28M160 76H104v14M160 76h56v14", "i"),
      /* data on one side and the view on the other, each moving the other */
      "md2-vue-core": () => box(30, 34, 92, 64) + bars(44, 50, [58, 40, 50], 16) + box(198, 34, 92, 64, "s i") + bars(212, 50, [62, 62], 16) + box(212, 76, 40, 12, "b i") + A(128, 52, 192, 52, "i", 7) + A(192, 80, 128, 80, "i", 7),
      /* a page asking a server, and the answer coming back */
      "md2-vue-api": () => box(30, 30, 80, 72) + bars(44, 48, [50, 36, 44], 18) + [0, 1, 2].map(i => box(214, 26 + i * 28, 72, 22, "s i") + O(228, 37 + i * 28, 3, "b i")).join("") + A(118, 50, 206, 50, "i", 7) + A(206, 82, 118, 82, "l", 7),
      /* a parent passing down and hearing back from its children */
      "md2-vue-adv": () => box(118, 12, 84, 34, "s i") + [44, 208].map(x => box(x, 86, 68, 32)).join("") + A(130, 48, 80, 82, "i", 7) + A(190, 48, 240, 82, "i", 7) + A(102, 84, 148, 50, "l d", 6) + A(218, 84, 172, 50, "l d", 6),
      /* one store, changed only through one door, read by many */
      "md2-vuex": () => O(160, 66, 34, "s i") + O(160, 66, 16, "b i") + [[44, 18], [44, 94], [232, 18], [232, 94]].map(p => box(p[0], p[1], 44, 22)).join("") + A(92, 34, 130, 54, "i", 6) + A(92, 102, 130, 80, "i", 6) + A(190, 54, 228, 34, "l", 6) + A(190, 80, 228, 100, "l", 6),
      /* a token in three parts, and the key that signs it */
      "md2-auth-api": () => [0, 1, 2].map(i => box(36 + i * 86, 24, 76, 36, i === 2 ? "s i" : "f i") + bars(48 + i * 86, 36, [50, 32], 12)).join("") + O(96, 98, 15, "f i") + O(96, 98, 5, "b i") + P("M111 98h72m-18 0v12m12-12v9", "i") + A(192, 94, 246, 66, "i", 7),
      /* work put in a queue and picked up by workers */
      "md2-jobs-perf": () => box(26, 46, 50, 40) + A(82, 66, 106, 66, "i", 6) + [0, 1, 2, 3].map(i => box(112 + i * 24, 52, 18, 28, "s i")).join("") + A(208, 58, 238, 32, "i", 6) + A(208, 74, 238, 100, "i", 6) + [30, 102].map(y => O(264, y, 18, "f i") + O(264, y, 6, "b i")).join("")
    },
    scene: {
      say: "A change to the data flows into the page, and the page sends events back to it.",
      draw: () => stars(20, 9, 60) + shadeBox(92, 268, 376, 16, 5) + B(70, 90, 150, 150, "f i", 9) + [128, 160, 192].map(y => P("M94 " + y + "h100", "i")).join("") + B(318, 66, 172, 190, "f i", 9) + P("M318 100h172", "i") + B(342, 124, 124, 36, "s i", 5) + B(342, 180, 124, 46, "s i", 5) + A(232, 128, 306, 128, "i", 10) + A(306, 204, 232, 204, "i", 10) + T(269, 116, "state", 14) + T(269, 228, "events", 14)
    }
  };
}]);
