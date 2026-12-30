/* An original five-stop graph. SVG ink below native buttons keeps keyboard and touch identical. */
document.documentElement.classList.add("js");
const panel = document.querySelector(".instrument");
const map = panel.querySelector(".graph-map");
const output = panel.querySelector("output");
const nodes = { A:[38,105], B:[151,39], C:[185,168], D:[318,49], E:[420,143] };
const edges = [["A","B",4],["A","C",2],["B","C",1],["B","D",3],["C","D",6],["C","E",8],["D","E",2]];
const distance = { A:0 }, parent = {}, pending = new Set(Object.keys(nodes));
while (pending.size) {
  const u = [...pending].sort((a,b) => (distance[a] ?? Infinity) - (distance[b] ?? Infinity))[0];
  pending.delete(u);
  for (const [a,b,w] of edges) {
    const v = a === u ? b : b === u ? a : null;
    if (pending.has(v) && distance[u] + w < (distance[v] ?? Infinity)) {
      distance[v] = distance[u] + w;
      parent[v] = u;
    }
  }
}

const paths = edges.map(([a,b,w]) => {
  const [x,y] = nodes[a], [i,j] = nodes[b];
  return '<g><path d="M' + x + ' ' + y + ' L' + i + ' ' + j + '"/><text x="' + (x+i)/2 + '" y="' + ((y+j)/2+5) + '">' + w + '</text></g>';
});
map.innerHTML = '<svg viewBox="0 0 460 208" aria-hidden="true">' + paths.join("") + '</svg>';
const lines = map.querySelectorAll("g");
function trace(end) {
  const route = [end];
  while (parent[route[0]]) route.unshift(parent[route[0]]);
  edges.forEach(([a,b],i) => {
    const index = route.indexOf(a);
    lines[i].classList.toggle("traced", index >= 0 && Math.abs(index-route.indexOf(b)) === 1 && route.includes(b));
  });
  for (const pin of map.querySelectorAll("button")) {
    pin.setAttribute("aria-pressed", String(pin.textContent === end));
    pin.classList.toggle("visited", route.includes(pin.textContent));
  }
  output.textContent = route.join(" → ") + " · cost " + distance[end];
}
for (const [label,[x,y]] of Object.entries(nodes)) {
  const pin = document.createElement("button");
  pin.textContent = label;
  pin.style.left = x/460*100 + "%";
  pin.style.top = y/208*100 + "%";
  pin.setAttribute("aria-label","Shortest path from A to " + label);
  pin.addEventListener("click", () => trace(label));
  map.append(pin);
}
trace("E");
const phone = matchMedia("(max-width: 799px)");
function arrangeGraph() {
  // Returning readers have a primary Resume action just below the notebook.
  panel.open = !phone.matches || document.querySelector("#db-resume").hidden;
}
document.addEventListener("DOMContentLoaded", arrangeGraph, { once:true });
phone.addEventListener("change", arrangeGraph);
