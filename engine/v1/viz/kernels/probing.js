/* Open addressing with linear probing: h(k) = (a·k + b) mod m, then +1 until a slot is free.
 *
 *   input: {hash: "k mod 5" | "(3k+1) mod 7", keys: [...], then: [...]}    the keys in order, and any the question adds later
 *      or: {hash, table: {"4": 9, ...}, orders: ["9, 14, ...", ...]}      the finished table, and the orders to try
 *   ask: "slot of 14" | "table" | "chance of slot 1" (the next key is as likely to hash to each slot) | "orders" (which of them give the table) */
(function (root, factory) {
  "use strict";
  const def = factory();
  if (typeof module === "object" && module.exports) module.exports = def;
  else root.NHEngine.viz.kernel("probing", def);
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const HASH = /^(?:k|\((\d*)k(?:\+(\d+))?\)) mod (\d+)$/;
  const words = (list, and = "and") => (list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " " + and + " " + list[list.length - 1]);

  function run(input, ask) {
    const m = HASH.exec(input.hash);
    if (!m) throw new Error('cannot read the hash "' + input.hash + '"');
    const a = +(m[1] || 1), b = +(m[2] || 0), size = +m[3], home = k => (a * k + b) % size;
    if (size < 2 || size > 20) throw new Error("a table of " + size + " slots cannot be drawn");
    const sum = k => (m[1] === undefined ? k + " mod " + size : "(" + (a > 1 ? a + "·" : "") + k + (b ? "+" + b : "") + ") mod " + size) + " = " + home(k);
    /** where a hash lands on a table, and the full slots it passes */
    function probe(slots, h) {
      const past = [];
      let i = h;
      while (slots[i] !== null) { past.push(i); i = (i + 1) % size; if (past.length === size) throw new Error("the table is full"); }
      return { slot: i, past };
    }
    const states = [], empty = () => new Array(size).fill(null);
    /* a state: slots (the table now), key (the one this state is about), at/home/past (slots to colour), placed (true once it sits) */
    const add = (say, s) => states.push(Object.assign({ say, tel: [], past: [], head: "" }, s, { slots: s.slots.slice() }));
    let result = null, slots = empty();
    const orders = [];

    if (ask === "orders") {
      const table = empty(), at = {};
      for (const i of Object.keys(input.table)) { table[+i] = input.table[i]; at[input.table[i]] = +i; }
      if (table.length !== size) throw new Error("the table has a slot past " + (size - 1));
      const keys = table.filter(k => k !== null), moved = keys.filter(k => home(k) !== at[k]);
      const before = k => { const p = []; for (let i = home(k); i !== at[k]; i = (i + 1) % size) p.push(i); return p; };
      const tel = [["Keys", keys.length], ["Away from home", moved.length]];
      add("The finished table: " + keys.length + " keys in " + size + " slots. Which orders could have made it?", { slots: table, head: "The table given", tel });
      add("Work out every home. " + (moved.length ? words(moved) + (moved.length > 1 ? " are" : " is") + " not at home, so something was already there." : "Every key is at home."), { slots: table, homes: keys, head: "Home of each key", tel });
      for (const k of moved) {
        const past = before(k), first = past.map(i => table[i]);
        if (first.includes(null)) throw new Error("no order puts " + k + " in slot " + at[k]);
        add(k + " has home " + home(k) + " but sits in slot " + at[k] + ". Slot" + (past.length > 1 ? "s " : " ") + words(past) + (past.length > 1 ? " were" : " was") + " full, so " + words(first) + " came before " + k + ".",
          { slots: table, key: k, at: at[k], home: home(k), past, needs: first, head: "Why " + k + " moved on", tel: [["Home of " + k, home(k)], ["Sits in", at[k]]] });
      }
      for (const text of input.orders) {
        const seq = text.split(",").map(x => +x.trim()), t = empty(), land = {};
        for (const k of seq) { const p = probe(t, home(k)); t[p.slot] = k; land[k] = p.slot; }
        const wrong = seq.find(k => at[k] !== land[k]), good = wrong === undefined && seq.length === keys.length;
        orders.push({ text, seq, land, good });
        add(good ? "This order gives exactly the table, so it is possible." : wrong === undefined ? "This order leaves a key out, so it is not possible."
          : "This order puts " + wrong + " in slot " + land[wrong] + (at[wrong] === undefined ? ", and the table has no " + wrong : ", but the table has it in slot " + at[wrong]) + ". Not possible.",
        { slots: t, wrong: t.map((k, i) => k !== table[i]), order: seq, good, head: "Try the order", tel: [["Gives the table", good ? "yes" : "no"]] });
      }
      result = orders;
    } else {
      const keys = input.keys.concat(input.then || []);
      let filled = 0;
      add("An empty table with slots 0 to " + (size - 1) + ". Each key goes to its home, h(k) = " + input.hash + ", or to the next free slot.", { slots, head: "h(k) = " + input.hash, tel: [["Keys in", 0], ["Slots", size]] });
      for (const k of keys) {
        const h = home(k), p = probe(slots, h), tel = [["Home of " + k, h], ["Full slots passed", p.past.length]];
        const from = { key: k, home: h, past: p.past, head: "Insert " + k + ": " + sum(k) };
        if (p.past.length) add(sum(k) + ". Slot" + (p.past.length > 1 ? "s " : " ") + words(p.past) + (p.past.length > 1 ? " are" : " is") + " full. The next one, slot " + p.slot + ", is free.", Object.assign({ slots, aim: p.slot, tel, ask: "Where does " + k + " land?" }, from));
        slots[p.slot] = k;
        filled++;
        add(p.past.length ? k + " goes to slot " + p.slot + "." : sum(k) + ". Slot " + h + " is free, so " + k + " goes there.", Object.assign({ slots, at: p.slot, placed: true, tel: [["Slot of " + k, p.slot], ["Keys in", filled]] }, from));
      }
      let g;
      if ((g = /^slot of (\d+)$/.exec(ask))) result = slots.indexOf(+g[1]);
      else if (ask === "table") result = slots.map(k => (k === null ? "None" : k)).join(", ");
      else if ((g = /^chance of slot (\d+)$/.exec(ask))) {
        const t = +g[1], land = [], miss = [];
        if (slots[t] !== null) throw new Error("slot " + t + " is already full");
        /* from the slot itself back through the full ones before it: those are the hashes that end here */
        for (let i = t, k = 0; k < size; k++, i = (i + size - 1) % size) (probe(slots, i).slot === t ? land : miss).push(i);
        land.forEach((h, i) => {
          const p = probe(slots, h);
          add("A new key with hash " + h + (p.past.length ? " finds slot" + (p.past.length > 1 ? "s " : " ") + words(p.past) + " full and lands in slot " + t + "." : " goes straight to slot " + t + "."),
            { slots, home: h, past: p.past, aim: t, hits: land.slice(0, i + 1), head: "Next key, hash " + h, tel: [["Hashes that end in slot " + t, i + 1]] });
        });
        if (miss.length) add("A new key with hash " + words(miss, "or") + " meets a free slot before slot " + t + ", so it never gets there.", { slots, hits: land, misses: miss, aim: t, head: "The other hashes", tel: [["Hashes that end in slot " + t, land.length]] });
        add(land.length + " of the " + size + " hashes end in slot " + t + ", and each is equally likely: " + land.length + "/" + size + " = " + +(land.length / size).toFixed(2) + ".",
          { slots, hits: land, misses: miss, aim: t, head: "Count them", tel: [["Chance", land.length + "/" + size], ["Slot", t]] });
        result = land.length / size;
      } else throw new Error('cannot answer "' + ask + '"');
    }

    /* up to 12 slots in one row; a longer table wraps into two */
    const cols = size <= 12 ? size : Math.ceil(size / 2), rows = Math.ceil(size / cols), cw = Math.min(34, 336 / cols);
    const pos = i => [180 + (i % cols - (Math.min(cols, size - Math.floor(i / cols) * cols) - 1) / 2) * cw, 92 + Math.floor(i / cols) * 72];
    function draw(s, { key, label, box, path, row }) {
      const role = i => (s.wrong ? (s.slots[i] === null && !s.wrong[i] ? "" : s.wrong[i] ? "trap" : "example") : i === s.at ? "example" : i === s.home && s.key !== undefined ? "accent" : s.past.includes(i) ? "trap" : "");
      let h = label(16, 16, s.head, s.wrong ? (s.good ? "example" : "trap") : "accent", 14, "start");
      if (s.order) h += label(16, 42, s.order.join(", "), "ink", s.order.length > 7 ? 13 : 15, "start");
      const to = s.at !== undefined ? s.at : s.aim;
      if (s.home !== undefined && to !== undefined && to !== s.home) {
        const [x, y] = pos(s.home), [u, v] = pos(to);
        /* a walk past the last slot comes back in on the left */
        h += u > x && v === y ? path(`M${x} ${y - 19}Q${(x + u) / 2} ${y - 48} ${u} ${v - 19}`, "trap") : path(`M${x} ${y - 19}Q${x + 8} ${y - 40} ${Math.min(352, x + 34)} ${y - 40}`, "trap", 2, "4 4") + path(`M${Math.max(8, u - 34)} ${v - 40}Q${u - 8} ${v - 40} ${u} ${v - 19}`, "trap", 2, "4 4");
      }
      h += row(s.slots, (k, i) => {
        const [x, y] = pos(i), c = role(i), full = k !== null;
        const under = s.homes && full ? "h " + home(k) : s.hits && s.hits.includes(i) ? "yes" : s.misses && s.misses.includes(i) ? "no" : "";
        return box(x - cw / 2 + 1, y - 17, cw - 2, 34, c ? c + "-wash" : i === s.aim ? "example-wash" : full ? "pattern-wash" : "card", c || (i === s.aim ? "example" : "line-2"), 4)
          + (full ? key("k" + k, label(x, y, k, c || "ink", cw < 30 ? 13 : 15)) : "") + label(x, y + 27, i, "muted", 12)
          + (under ? label(x, y + 43, under, under === "yes" ? "example" : under === "no" ? "muted" : home(k) === i ? "muted" : "trap", 12) : "");
      });
      return h;
    }
    return { title: ask === "orders" ? "Linear probing, worked backwards" : "Linear probing, key by key", height: 92 + (rows - 1) * 72 + 52, states, draw, answer: result, hash: input.hash, size, home, orders };
  }
  return { version: 1, run };
});
