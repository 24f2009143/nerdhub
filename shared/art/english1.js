(self.NHArtWait = self.NHArtWait || []).push(["english1", ({ B, O, P, A, T, stars, shadeBox }) => {
  const pane = B(54, 15, 212, 102, "f i", 6);
  return {
    figures: {
      "e1-phonetics": () => pane + P("M84 66q22-30 44 0q-22 30-44 0zM84 66h44", "i") + T(178,73,"/p/ /b/",18) + P("M222 52q14 14 0 28m12-36q22 22 0 44", "l"),
      "e1-stress": () => pane + [90,134,178,222].map((x,i) => O(x, i === 1 ? 62 : 78, i === 1 ? 17 : 9, i === 1 ? "s i" : "f i")).join("") + P("M129 34l10-9", "i") + P("M80 100h156", "l"),
      "e1-pos": () => pane + [72,136,200].map(x => B(x,54,48,24,"s i",3)).join("") + T(96,70,"noun",11) + T(160,70,"verb",11) + T(224,70,"adj",11) + P("M96 86v12h128V86M160 86v12", "l"),
      "e1-grammar": () => pane + A(78,66,242,66,"i",7) + [104,160,216].map(x => O(x,66,6,"s i")).join("") + T(104,92,"was",11) + T(160,92,"is",11) + T(216,92,"will",11),
      "e1-syntax": () => pane + P("M78 74h48m68 0h48", "i") + B(134,60,52,24,"s i",3) + T(160,76,"of",13) + P("M160 34v18m-6-6l6 6 6-6", "l"),
      "e1-vocab": () => pane + B(84,48,66,26,"s i",3) + B(170,48,66,26,"f i",3) + P("M150 61h20", "l") + T(117,65,"make",12) + T(203,65,"a plan",12) + P("M96 94h128", "i"),
      "e1-idioms": () => pane + P("M82 44h92a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9h-62l-18 14v-14h-12a9 9 0 0 1-9-9V53a9 9 0 0 1 9-9z", "s i") + A(188,64,212,64,"i",6) + O(232,64,15,"f i") + P("M232 58v7m0 6h.1", "i"),
      "e1-speaking": () => pane + O(92,82,13,"s i") + O(228,82,13,"s i") + P("M106 44h58v24h-46l-12 10zM214 58h-38v26h26l12 10z", "f i"),
      "e1-reading": () => pane + P("M160 34q-34-12-70 0v66q36-12 70 0q34-12 70 0V34q-36-12-70 0v66", "i") + P("M104 52h40m-40 14h40m-40 14h28M176 52h40m-40 14h40m-40 14h28", "l"),
      "e1-writing": () => pane + B(100,30,120,74,"s i",4) + P("M100 40l60 32 60-32", "i") + P("M116 88h52m-52 8h34", "l")
    },
    scene: {
      say: "A spoken sentence breaks into sounds, stressed syllables and words.",
      draw: () => stars(20, 8, 60) + shadeBox(92,268,376,16,5) + B(92,56,376,212,"f i",9) + P("M92 94h376", "i") + T(280,82,"re \u00b7 CORD  /  RE \u00b7 cord",18) + [150,215,280,345,410].map((x,i) => O(x, i % 2 ? 146 : 164, i % 2 ? 24 : 13, "s i")).join("") + P("M122 208h316m-316 24h240", "i")
    }
  };
}]);
