(self.NHArtWait = self.NHArtWait || []).push(["ba", ({ B, P, O, stars }) => {
  const axes = P("M54 14v96h215", "i");
  const points = [[75,92],[94,74],[114,90],[142,48],[168,65],[188,39],[205,51],[248,23]];
  const dots = points.map(([x,y]) => O(x,y,4,"s i")).join("");
  const fit = P("M60 100L258 21", "l k");
  return {
    figures: {
      "ba-dashboards": () => axes + [24,68,43,83,51].map((h,i) => B(70+i*39,110-h,25,h,i===3?"s i":"f i")).join(""),
      "ba-eda": () => P("M61 66h200M61 52v28M261 52v28","i") + B(107,36,91,60,"f i") + P("M138 36v60","k l"),
      "ba-assoc": () => [3,1,2,1,4,3,2,3,1].map((r,i) => O(96+i%3*64,26+Math.floor(i/3)*40,4*r,"f i")).join(""),
      "ba-hypothesis": () => axes + P("M55 109C120 109 120 19 160 19S200 109 265 109","i") + P("M214 78v32h51Q230 109 214 78","s"),
      "ba-reg-basics": () => axes + fit + dots,
      "ba-reg-diag": () => axes + fit + points.map(([x,y]) => P("M"+x+" "+y+"V"+(124-.4*x),"i d")).join("") + dots,
      "ba-logreg": () => axes + P("M56 101C212 101 108 21 264 21","l k") + P("M54 61h106v49","i d"),
      "ba-timeseries": () => axes + P("M60 95l28-40 20 31 28-45 20 35 28-49 20 35 28-47 20 30","l k"),
      "ba-dea": () => axes + P("M62 76L116 31 175 20 240 45 267 94","i") + O(116,31,6,"s i") + O(175,20,6,"s i") + O(157,65,6,"f i"),
      "ba-lp": () => axes + P("M54 110V55L147 26 223 110Z","f i") + P("M54 55L188 13M137 15l86 95","i") + O(147,26,6,"s i"),
      "ba-conjoint": () => P("M160 13v106","i") + B(90,20,70,21,"f i") + B(160,54,94,21,"s i") + B(160,88,45,21,"f i"),
      "aq1-chart": () => axes + [38,72,54].map((h,i) => B(66+i*30,110-h,21,h,i===1?"s i":"f i")).join("") + O(214,62,36,"f i") + P("M214 62V26A36 36 0 0 1 245 80Z","s i"),
      "aq1-dist": () => axes + P("M58 109C76 109 84 24 112 24S168 104 262 108","l k") + P("M112 24V110","i") + P("M150 62V110","i d"),
      "aq1-prob": () => axes + [14,38,70,88,66,34,12].map((h,i) => B(64+i*28,110-h,20,h,i>3?"s i":"f i")).join(""),
      "aq1-chi": () => [0,1,2,3,4,5].map(i => B(84+i%3*36,26+Math.floor(i/3)*40,32,36,i===4?"s i":"f i")).join("") + P("M204 34v64M196 34h16M196 98h16","i") + O(226,66,8,"s i"),
      "aq1-demand": () => axes + P("M66 24L244 102","l k") + P("M54 62H153V110","i d") + O(153,62,6,"s i"),
      "aq2-curve": () => axes + P("M66 20C84 78 140 98 258 102","l k") + [[72,38],[92,66],[124,84],[172,95],[226,100]].map(([x,y]) => O(x,y,4,"s i")).join(""),
      "aq2-price": () => axes + P("M60 108Q150-62 240 108","l k") + P("M150 23V110","i d") + O(150,23,6,"s i"),
      "aq2-reg": () => axes + fit + points.map(([x,y]) => P("M"+x+" "+y+"V"+(124-.4*x),"i d")).join("") + dots,
      "aq2-logit": () => axes + P("M56 103C170 103 142 22 264 22","l k") + [70,92,112].map(x => O(x,106,4,"f i")).join("") + [200,222,246].map(x => O(x,19,4,"s i")).join(""),
      "aq2-lp": () => axes + P("M54 110V48L136 30 204 110Z","f i") + P("M54 48L220 11M122 12L214 122","i") + O(136,30,6,"s i"),
      "aq2-prob": () => P("M76 66L146 34M76 66L146 98M158 34L226 18M158 34L226 50M158 98L226 82M158 98L226 114","i") + O(70,66,7,"s i") + [[152,34],[152,98],[232,18],[232,50],[232,82],[232,114]].map(([x,y],i) => O(x,y,6,i===2?"s i":"f i")).join("")
    },
    scene: {
      say: "Each dot is one observation. Vertical gaps show how far the fitted line misses.",
      draw: () => stars(20,8,60) + P("M70 32v248h426M80 250L480 50","i") + points.map(([x,y]) => {
        const a = 2*x-30, b = 2*y+25;
        return P("M"+a+" "+b+"V"+(290-a/2),"l d") + O(a,b,9,"s i");
      }).join("")
    }
  };
}]);
