(self.NHArtWait = self.NHArtWait || []).push(["bdm", ({ B, P, O, stars, shadeBox }) => {
  const axes = P("M60 17v94h210","i");
  const bars = hs => axes + hs.map((h,i) => B(78+i*45,110-h,30,h,i===2?"s i":"f i",2)).join("");
  return {
    figures: {
      "bd-econ": () => axes + P("M72 24l172 74M72 98l172-74","i") + O(158,61,6,"s i"),
      "bd-data": () => bars([80,56,29,13]) + P("M93 74l45-32 45-17 45-9","l"),
      "bd-excel": () => B(65,20,190,90,"f i",3) + B(126,50,65,30,"s i",1) + P("M65 50h190M65 80h190M126 20v90m65-90v90","i"),
      "bd-acct": () => bars([75,45,30,75]) + P("M63 35h202","l d"),
      "bd-credit": () => B(77,20,166,94,"f i",8) + B(77,40,166,17,"s i",1) + P("M94 86h52m50 0h30","i"),
      "bd-ops": () => bars([90,80,67,62]),
      "bd-inv": () => axes + P("M72 22l58 77V22l58 77V22l58 77","i") + P("M60 78h210","l d"),
      "bd-sales": () => bars([26,45,39,71]) + P("M90 68l45-25 45 8 45-35","l"),
      "bd-exp": () => P("M75 65h50l55-34h56M125 65l55 34h56","i") + O(75,65,13,"f i") + O(236,31,17,"s i") + O(236,99,12,"f i"),
      "bd-hr": () => [180,126,80,42].map((w,i) => B(160-w/2,17+i*26,w,20,i===3?"s i":"f i",3)).join("")
    },
    scene: {
      say: "A ledger beside a rising sales chart connects individual entries to a monthly total.",
      draw: () => stars(20,8,60) + shadeBox(68,276,424,16,4) + B(68,62,424,214,"f i",6) + P("M280 62v214M90 110h166M90 146h166M90 182h166M90 218h166M196 80v174","i") + [58,112,93,146].map((h,i) => B(302+43*i,248-h,31,h,i===3?"s i":"f i",3)).join("")
    }
  };
}]);
