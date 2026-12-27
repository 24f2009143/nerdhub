(self.NHArtWait = self.NHArtWait || []).push(["sc", ({ B, O, P, A, stars, shadeBox }) => {
  const pane = B(54, 15, 212, 102, "f i", 6) + P("M54 36h212", "i") + [68, 80, 92].map(x => O(x, 26, 3, "s")).join("");
  const node = x => B(x, 60, 36, 24, "s i", 3);
  return {
    figures: {
      "sc-files": () => pane + P("M91 52h36l9 10h80v38H91z", "s i"),
      "sc-env": () => pane + P("M80 52h33m-33 20h33m-33 20h33M126 49h12m-12 6h12m-12 14h12m-12 6h12m-12 14h12m-12 6h12", "i") + P("M150 52h75m-75 20h35m-35 20h88", "l"),
      "sc-pipes": () => pane + [72,142,212].map(node).join("") + A(108,72,140,72,"i",6) + A(178,72,210,72,"i",6),
      "sc-find": () => pane + O(148,68,23,"s i") + P("M165 85l23 21M135 68h26", "i"),
      "sc-procs": () => pane + O(160,76,31,"s i") + P("M160 52v24l16 9", "i"),
      "sc-regex": () => pane + P("M96 52H84v42h12m128 0h12V52h-12M152 53v40m-18-30 36 20m0-20-36 20", "i"),
      "sc-sed": () => pane + P("M80 56h138M80 74h55m40 0h60M80 92h110", "i") + B(136,66,38,16,"s i",2),
      "sc-awk": () => pane + B(117,44,44,64,"s i",2) + P("M74 62h172M74 87h172M201 44v64", "i"),
      "sc-scripting": () => pane + P("M116 72a40 26 0 1 1 12 19M116 72l-7-14m7 14 15-8", "i"),
      "sc-tools": () => pane + P("M80 88h160M120 88q12-34 38-34h40q26 0 30 34","i") + [80,120,228].map(x => O(x,88,6,"s i")).join("") + O(185,54,6,"s i")
    },
    scene: {
      say: "A terminal passes three streams of text through a filter into one result.",
      draw: () => stars(20, 8, 60) + shadeBox(92,268,376,16,5) + B(92,56,376,212,"f i",9) + P("M92 94h376M120 125l18 13-18 13m30 0h46M122 182h116m-116 24h90m-90 24h110","i") + P("M264 128h108l-45 56v40h-18v-40z","s i") + A(346,212,425,212,"i",9)
    }
  };
}]);
