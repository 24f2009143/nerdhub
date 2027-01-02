/* Optional UI. The study engine supplies counts (answered, right, right on a second go), never questions or account data.
 * No follow verification. Timing stays in this dialog and only changes the joke. The words that react to a session are in life.js,
 * the cat with all its lines is cat.js, and every address is in support.js, which has to be on the page first. */
(function () {
  "use strict";
  if (window.nhStudio) return;
  if (!document.querySelector('link[href="/shared/studio.css"]')) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/shared/studio.css";
    document.head.appendChild(css);
  }
  const firstRun = "https://krishnbhagat.dev/first-run/";
  const { config, ASK, doors, publicUrl } = window.nhSupport;
  let dialog, parting;   /* parting: which line the cat leaves with if this dialog is closed unanswered */
  window.addEventListener("hashchange", () => { parting = null; if (dialog?.open) dialog.close(); });

  /* the cat is a file of its own, fetched the first time a studio dialog wants it. Without it every dialog still works. */
  let arriving;
  const fetchCat = () => arriving ||= new Promise(resolve => {
    if (window.nhCat) return resolve(window.nhCat);
    const script = document.createElement("script");
    script.src = "/shared/cat.js";
    script.onload = () => resolve(window.nhCat);
    script.onerror = () => { arriving = null; script.remove(); resolve(null); };
    document.head.append(script);
  });
  /* seats a cat in the open dialog's gap. The dialog may have moved on by the time it arrives. */
  async function seat(options) {
    const gap = dialog.querySelector("[data-cat]"), nhCat = await fetchCat();
    if (!nhCat || !gap?.isConnected) return null;
    dialog.querySelectorAll("[data-mark]").forEach(el => { el.innerHTML = nhCat.MARKS[el.dataset.mark]; });
    return nhCat.mount(gap, options);
  }
  /* every line the cat says is in shared/cat.js, drawn at random and not repeated until its pool is spent */
  const line = (pool, value) => window.nhCat.next(pool, window.nhCat.TALK[pool], value);
  const GAP = '<div class="studio-cat" data-cat></div>';

  const button = (action, label) => '<button type="button" data-step="' + action + '">' + label + '</button>';
  const link = (url, label) => '<a href="' + url + '" rel="noopener noreferrer" target="_blank">' + label + ' ↗</a>';
  function sheet(title, body, handle) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "studio-sheet ph-no-capture";
      dialog.setAttribute("aria-labelledby","studio-title");
      document.body.append(dialog);
      dialog.addEventListener("close", () => {
        if (parting) window.nhCat?.drop(line(parting));
        parting = null;
        refresh();
      });
    }
    parting = null;
    dialog.onchange = dialog.oninput = null;
    dialog.classList.remove("studio-gate");
    dialog.innerHTML = '<header>KB—001 · NerdHub' + button("close", "Close") + '</header><h2 tabindex="-1" id="studio-title"></h2>' + body;
    const heading = dialog.querySelector("h2");
    heading.textContent = title;
    dialog.onclick = event => {
      const action = event.target.closest("button, a");
      if (!action) {   /* the milestone came unasked, so a tap outside it is enough to send it away */
        const box = dialog.getBoundingClientRect();
        if (event.target === dialog && dialog.classList.contains("studio-gate") && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
        return;
      }
      if (action.dataset.step === "close") dialog.close();
      else handle?.(action.dataset.step || "link", action);
    };
    if (!dialog.open) dialog.showModal();
    heading.focus({preventScroll:true});
    dialog.scrollTop = 0;
    refresh();
  }
  // Deliberately local keepsakes. These confer no privileges and never update the ledger.
  const read = key => { try { return localStorage.getItem("nh:studio:" + key); } catch { return null; } };
  function keep(key, value) {
    try { localStorage.setItem("nh:studio:" + key, value); } catch { /* Private browsing. */ }
  }
  const remember = key => keep(key, "1");
  let backed = false;
  if (location.pathname === "/" && new URLSearchParams(location.search).get("backed") === "1") {
    backed = true;
    remember("backer");
    const clean = new URL(location.href);
    /* only the payment page's own additions go; a campaign tag stays */
    for (const name of [...clean.searchParams.keys()]) if (name === "backed" || name.startsWith("razorpay_")) clean.searchParams.delete(name);
    history.replaceState(history.state, "", clean.pathname + clean.search + clean.hash);
  }
  if (location.pathname === "/" && /^#seal-(first|backer)$/.test(location.hash)) {
    backed = location.hash === "#seal-backer";
    remember(location.hash.slice(6));
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  if (backed) {
    keep("backed-at", Date.now());
    const mark = document.querySelector("[data-maker]");
    if (mark) mark.textContent = "KB—001 ✓";
  }

  const wing = '<svg class="studio-wing" viewBox="0 0 300 118" fill="none" stroke="currentColor" aria-hidden="true">' +
    '<circle cx="150" cy="58" r="51" stroke="var(--nh-trap)"/><circle cx="150" cy="58" r="44" stroke-dasharray="1 4"/>' +
    [1,-1].map(sign => '<g transform="translate(150 70) scale(' + sign + ' 1)"><path d="M3 0 118-61 133-24 109 1 75 13 36 11Z M8 1 133-24 93-44 109 1 60-30 75 13 8 1 118-61 109 1 36 11 60-30 118-61"/><path stroke-dasharray="2 3" d="M0 0H148M75-60V36"/><g fill="var(--nh-canvas)"><circle cx="60" cy="-30" r="3"/><circle cx="109" cy="1" r="3"/><circle cx="75" cy="13" r="3"/><circle cx="93" cy="-44" r="3"/></g></g>').join("") +
    '<circle cx="150" cy="61" r="4"/><path d="M150 65v23l-6 23m6-23 6 23M138 68l12 6 12-6"/></svg>';

  function maker() {
    let taps = 0;
    sheet("I’m Krishn.", '<button type="button" class="studio-mark" data-step="confess" aria-label="Maker’s mark. Tap it again and again.">' + wing + '</button><p class="studio-confess" role="status"></p><p>I opened my 8GB Mac to revise for an exam. Several thousand worked solutions later, I’m still on the same chapter.</p>' +
      '<p>NerdHub is the first thing out of my studio. The next one might have wings.</p><div class="studio-sign">Krishn Bhagat <small>MAKER &nbsp; / &nbsp; 01</small></div><footer>' +
      link("https://krishnbhagat.dev/", "Visit the lab") + link(firstRun, "First Run") + link(config.social.Reddit, "r/NerdHubTech") + '</footer>', action => {
      if (action === "confess") dialog.querySelector(".studio-confess").textContent = window.nhLife?.confession(taps++) || "";
    });
  }
  /* Leaving through a link and coming back is timed for the joke that greets you. It cannot tell who follows whom. */
  function errand(done) {
    let start, away = false, elapsed;
    const leave = () => { if (start !== undefined) away = true; };
    const back = () => { if (away && !document.hidden && elapsed === undefined) done?.(elapsed = performance.now() - start); };
    const visibility = () => document.hidden ? leave() : back();
    function cleanup() {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", visibility);
    }
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", visibility);
    dialog.addEventListener("close", cleanup, {once:true});
    return { go() { start = performance.now(); elapsed = undefined; away = false; }, took: () => (start === undefined ? null : elapsed ?? 0), cleanup };
  }
  function follow() {
    const chip = (site, handle) => link(config.social[site], '<i data-mark="' + site.toLowerCase() + '"></i><small>' + site + '</small>' + handle);
    let trip;
    sheet("One last question.", GAP + '<p>I can explain Dijkstra’s algorithm. Asking you to follow me took six drafts.</p><nav>' +
      chip("Instagram","@krishnbhagat") + chip("X","@KrishnBhagat01") + chip("GitHub","krishnbhagat") + chip("Reddit","r/NerdHubTech") + '</nav><aside>' +
      link(firstRun, "First Run · get the next build by email") + '</aside><footer>' + button("yes","I follow you") + button("skip","Skip") + '</footer>', (action, el) => {
      if (action === "link") {
        if (el.closest("nav")) trip.go();
        return;
      }
      trip.cleanup();
      remember("answered");
      if (action === "skip") return why();
      const took = trip.took(), seconds = (took/1000).toFixed(1);
      const quip = !window.nhCat ? "I’ll take that as a yes." : took === null ? line("followed0") : took < 2000 ? line("followed1", seconds) :
        line(took < 45000 ? "followed2" : "followed3", Math.round(took/1000));
      sheet("I’ll take your word.", GAP + '<p class="studio-line">' + quip + '</p><div class="studio-sign">Thank you. <small>KB / HONOUR SYSTEM</small></div><footer>' + button("close","Done") + '</footer>');
      seat({ mood: took !== null && took >= 2000 ? "happy" : "side", crop: "bust", speech: false }).then(cat => cat?.react(took >= 2000 ? "hop" : "nod"));
    });
    trip = errand();
    parting = "skipped";
    seat({ crop: "bust" }).then(cat => cat?.say(line("follow")).react("nod"));
  }
  function why() {
    sheet("Why though?", GAP + '<p>You can skip the follow. Want the closing argument?</p><footer>' + button("sure","Sure") + button("close","Just close") + '</footer>', action => {
      if (action !== "sure") return;
      dialog.close();
      window.nhCat?.drop(line("onread"));
    });
    seat({ mood: "flat", crop: "bust" }).then(cat => cat?.say(line("skipped")).react("shake"));
  }
  function community() {
    let cat;
    sheet("r/NerdHubTech", GAP + '<p>Wrong official keys, better proofs, feature requests and small victories. It’s new and tiny, so your post will actually be read.</p><footer>' +
      link(config.social.Reddit, "Open the subreddit") + button("close","Not today") + '</footer>', action => { if (action === "link") { parting = null; trip.go(); remember("community"); } });
    parting = "unjoined";
    const trip = errand(() => cat?.mood("curious").say(line("posted")).react("hop"));
    seat({ mood: "side" }).then(c => { cat = c; cat?.say(line("community")).react("nod"); });
  }

  const goals = [["Exam servers",3500],["Retire the 8GB Mac",15000],["Drop 02 design lab",25000],["Founder date fund",2000]];
  const budget = goals.reduce((sum,[,value]) => sum+value,0);
  const rupees = n => "₹" + n.toLocaleString("en-IN",{maximumFractionDigits:2});
  const serial = i => String(i+1).padStart(2,"0");
  /* ---------- the Backer Club ----------
   * Two steps: aim the money, then the hosted payment page, where the backer types any amount. The split is a wish. It goes to the
   * studio's own counter as five numbers with nobody's name on them, and never to the payment page, whose words stay plain. */
  const wish = () => {
    const kept = String(read("split") || "").split("-").map(Number), nhCat = window.nhCat;
    return kept.length === 5 && kept.every(n => n >= 0 && n % 5 === 0) && kept.reduce((a,b) => a+b, 0) === 100 ? kept : [...nhCat.EVEN];
  };
  const slip = split => '<div class="studio-slip" role="img" aria-label="Your split: ' + window.nhCat.BUCKETS.map((b,i) => b.name + " " + split[i] + "%").join(", ") + '">' +
    split.map((n,i) => n ? '<i style="flex-grow:' + n + '" data-bucket="' + i + '"></i>' : "").join("") + '</div><p class="studio-slip-words">' +
    window.nhCat.BUCKETS.map((b,i) => [b.name,split[i]]).filter(([,n]) => n).sort((a,b) => b[1]-a[1]).map(([name,n]) => "<span>" + n + "% " + name + "</span>").join(" ") + "</p>";

  async function club() {
    if (!await fetchCat()) return till(null);
    const { BUCKETS, EVEN, MONEY, reading, rebalance, next } = window.nhCat;
    let split = wish(), cat, said = "";
    sheet("Split the treasury.", '<p>NerdHub stays free either way. If you back the studio, tell it where to aim.</p>' + GAP +
      '<div class="studio-buckets" role="group" aria-label="Where your backing should go">' + BUCKETS.map((b,i) =>
        '<div><button type="button" data-step="all" data-bucket="' + i + '" aria-label="Everything into ' + b.name + '">' + b.name + '</button><input type="range" min="0" max="100" step="5" data-bucket="' + i + '" aria-label="' + b.name + '"><output></output></div>').join("") +
      '</div><small>Drag, or tap a name to go all in.</small><footer>' + button("till","Make it official →") + button("even","Even it out") + '</footer>', (action, el) => {
      if (action === "till") return till(split);
      if (action === "even") { split = [...EVEN]; show(true); }
      if (action === "all") { split = rebalance(split, Number(el.dataset.bucket), 100); show(true); }
    });
    function show(settled) {
      dialog.querySelectorAll(".studio-buckets > div").forEach((row,i) => {
        const range = row.querySelector("input");
        range.value = split[i];
        range.style.setProperty("--at", split[i] + "%");
        range.setAttribute("aria-valuetext", split[i] + " percent");
        row.querySelector("output").textContent = split[i] + "%";
        row.toggleAttribute("data-all", split[i] === 100);
      });
      keep("split", split.join("-"));
      const { key, mood } = reading(split);
      if (!cat || (key === said && !settled)) return;
      const entered = key !== said, wild = mood === "frenzy";
      said = key;
      cat.mood(mood).say(next(key, MONEY[key], split[4]));
      if (entered || settled) cat.react(wild ? "riot" : mood === "flat" ? "shake" : mood === "smitten" ? "hop" : "nod");
      if (wild && !window.nhCat.calm()) try { navigator.vibrate?.([40,60,40,60,120]); } catch { /* No motor. */ }
    }
    dialog.oninput = event => {
      if (event.target.type !== "range") return;
      split = rebalance(split, Number(event.target.dataset.bucket), Number(event.target.value));
      show(false);
    };
    dialog.onchange = event => { if (event.target.type === "range") show(true); };
    parting = "leftclub";
    show(false);
    cat = await seat();
    show(true);
  }

  /* One link for each way to pay that is open (support.js). The first is the solid one. */
  const ways = () => doors().map(door => '<a data-back="' + door.id + '" href="' + door.url + '" rel="noopener noreferrer" target="_blank"><span><b>' + door.title + '</b><small>' + door.note.replace(ASK.abroad, '<span>$&</span>') + '</small></span>↗</a>').join("");
  const PAID = '<button type="button" data-step="paid">I’ve already backed</button>';
  const TERMS = '<a href="/terms.html#backing" target="_blank">Terms</a> · <a href="/refunds.html" target="_blank">Refunds</a>';
  /* What follows a tap on one of them, in whichever dialog it stands. cat() is the cat in that dialog, once it has arrived.
   * Only Razorpay sends the student back, in another tab that leaves a time here (?backed=1). For the others there is a button to say so. */
  function checkout(cat, split) {
    let went = 0;
    const trip = errand(() => setTimeout(() => {
      if (!dialog.open || !went) return;
      if (Number(read("backed-at")) >= went) thanks();
      else cat()?.mood("side").say(line("unpaid")).react("shake");
    }, 600));
    return way => {
      parting = null;
      went = Date.now();
      trip.go();
      dialog.querySelector(":scope > [role=status]").textContent = way === "india" ? "Paid already? The stamp arrives when Razorpay sends you back. If it didn’t, write to support@nerdhub.tech." :
        "That page doesn’t send you back here. Once it’s done, press “I’ve already backed” and I’ll stop asking.";
      cat()?.mood("happy").say(line("checkout")).react("nod");
      if (split && endpoint) try { navigator.sendBeacon(new URL("/wish", endpoint), split.join("-")); } catch { /* The wish is optional. */ }
    };
  }
  /* on their word, like a follow */
  function alreadyBacked() { remember("backer"); thanks(); }

  function till(split) {
    const open = doors().length > 0;
    let cat;
    sheet("Make it official.", (split ? GAP + slip(split) : "") + '<p>' + (open ? '<b>' + ASK.rupees + '</b> is what I’d suggest, <b>' + ASK.floor + '</b> is the least the page takes. You type the amount there.' : 'Backing opens soon. Keep your change.') + '</p>' +
      '<nav class="studio-ways">' + ways() + '</nav><p role="status"></p><footer>' + (split ? button("split","← Split") : button("close","Maybe later")) + PAID + '</footer>' +
      '<small>UPI and card are one payment, no autopay. GitHub Sponsors can be monthly, and you stop it on GitHub. It buys a digital supporter membership: a backer stamp on your study receipts and a certificate to download. It unlocks nothing, because nothing is locked. The payment keeps NerdHub hosted and maintained. The split is a wish, not a contract. ' + TERMS + '</small>' +
      '<section class="studio-total" aria-label="Backer Club"><strong data-goal></strong><span data-total></span><div class="studio-track"><i></i></div><small data-stage aria-live="polite"></small></section>' +
      '<details><summary>Where the money goes</summary><small data-legend></small><ol class="studio-ledger">' +
      goals.map(([title,target],i) => '<li><span>' + title + '</span><span>' + rupees(target) + '</span><b data-percent="' + i + '"></b></li>').join("") +
      '</ol><small>The bar fills in this order and extra goes to upkeep. ' + (endpoint ? 'When you open a payment page, your split is added to an anonymous total that I read as advice.' : 'Your split stays in this browser.') + '</small></details>', (action, el) => {
      if (action === "split") return club();
      if (action === "paid") return alreadyBacked();
      if (el.dataset.back) pay(el.dataset.back);
    });
    const pay = checkout(() => cat, split);
    if (open) parting = "lefttill";
    if (split) seat({ crop:"bust", mood: open ? "side" : "flat" }).then(c => { cat = c; cat?.say(line(open ? "till" : "closed")).react("nod"); });
  }

  /* ---------- the milestone ----------
   * shared/nudge.js opens this after a paper, or after twelve to fifteen past questions. The student's own numbers, the ways to back, a follow
   * in place of money, and the way back to studying, which is also the × , Escape and a tap outside. A backer sees no money in it at all. */
  function gate({ stop, facts, count, follow = [], followed }) {
    const backed = !!read("backer"), paying = !backed && doors().length > 0;
    let cat;
    sheet(stop === "paper" ? "That’s a paper." : count + " past questions.", GAP +
      '<dl class="studio-facts">' + facts.map(([name,value]) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>').join("") + '</dl>' +
      (paying ? '<p>It stays free whatever you press. <b>' + ASK.rupees + '</b> is the suggestion, <b>' + ASK.floor + '</b> the least. You type it on the next page.</p><nav class="studio-ways">' + ways() + '</nav><p role="status"></p>' : "") +
      (follow.length ? '<section class="studio-instead"><p>' + (paying ? "Not today? A follow is free and helps too." : "One more thing that costs nothing.") + '</p><nav>' +
        follow.map(site => '<a data-follow="' + site + '" href="' + config.social[site] + '" rel="noopener noreferrer" target="_blank"><i data-mark="' + site.toLowerCase() + '"></i>' + (site === "X" ? "Follow on X" : site) + '</a>').join("") + '</nav></section>' : "") +
      '<footer>' + button("close","Back to studying") + '</footer>' +
      (paying ? '<small>Backing buys a digital supporter membership: a stamp on your receipts and a certificate. It unlocks nothing, because nothing is locked. ' + TERMS + ' · ' + PAID + '</small>' : ""), (action, el) => {
      if (action === "paid") return alreadyBacked();
      if (el.dataset.back) return pay(el.dataset.back);
      if (!el.dataset.follow) return;
      parting = null;
      followed?.(el.dataset.follow);
      cat?.mood("smitten").say(line("gatefollow")).react("hop");
    });
    dialog.classList.add("studio-gate");
    const pay = checkout(() => cat);
    parting = paying ? "gateno" : null;
    seat({ crop:"bust", mood: backed ? "happy" : "curious" }).then(c => { cat = c; cat?.say(line(backed ? "gatebacked" : stop === "paper" ? "gatepaper" : "gatepyqs", count)).react("nod"); });
  }

  /* ---------- the Backer Edition ----------
   * Back from the payment page (?backed=1, or #seal-backer from the studio's Worker). The address is not proof of anything and nothing
   * depends on it, so this thanks without claiming to have seen the money: the receipt comes from the payment company. */
  function thanks() {
    sheet("You did that on purpose.", GAP + '<p>Thank you. Your study receipts now carry the backer stamp, and there’s a signed certificate to go with it. The payment receipt comes to your email from the payment company.</p><footer>' +
      button("certificate","See the certificate") + button("close","Back to studying") + '</footer>', action => {
      if (action === "certificate") certificate();
    });
    seat({ mood:"frenzy" }).then(cat => {
      if (!cat) return;
      cat.say(line("thanks")).react("riot");
      setTimeout(() => { if (cat.stage.isConnected) cat.react("riot"); }, 1700);
      try { navigator.vibrate?.([40,60,40,60,120]); } catch { /* No motor. */ }
    });
  }
  async function certificate() {
    const nhCat = await fetchCat();
    if (!nhCat) return;
    const split = wish(), today = new Date().toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric", timeZone:"Asia/Kolkata" });
    sheet("It’s official.", '<canvas class="studio-paper" width="1080" height="1350" role="img"></canvas><p>Your receipts now carry the backer stamp. This one is for your wall, or the family group.</p><footer>' +
      button("save","Download PNG") + button("print","Print") + button("share","Share") + '</footer><p role="status"></p>', action => {
      if (action === "print") return window.print();
      if (action === "save" || action === "share") hand(canvas, "nerdhub-backer-edition.png", action === "share");
    });
    const canvas = dialog.querySelector("canvas"), ctx = canvas.getContext("2d");
    const top = nhCat.BUCKETS.map((b,i) => [b.name,split[i]]).filter(([,n]) => n).sort((a,b) => b[1]-a[1]).slice(0,3);
    canvas.setAttribute("aria-label", "Backer Edition certificate. The bearer paid for a free thing, on purpose. " + top.map(([name,n]) => n + "% " + name).join(", ") + ". " + today + ". Krishn Bhagat, KB—001.");
    const text = (words, x, y, font, colour = "#191919", align = "center") => { ctx.fillStyle = colour; ctx.font = font; ctx.textAlign = align; ctx.fillText(words, x, y, 920); };
    ctx.fillStyle = "#faf9f6"; ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle = "#191919"; ctx.lineWidth = 3; ctx.strokeRect(40,40,1000,1270);
    ctx.lineWidth = 1; ctx.setLineDash([3,7]); ctx.strokeRect(54,54,972,1242); ctx.setLineDash([]);
    text("KB—001  ·  NERDHUB  ·  BACKER EDITION", 540, 112, "500 26px monospace", "#666");
    text("The bearer paid", 540, 846, "500 76px Georgia");
    text("for a free thing, on purpose.", 540, 926, "italic 500 62px Georgia");
    text(top.map(([name,n]) => n + "% " + name).join("   ·   "), 540, 1000, "26px monospace", "#01645a");
    ctx.fillStyle = "#666"; for (let x=110; x<970; x+=24) ctx.fillRect(x,1050,12,3);
    text("Krishn Bhagat", 110, 1140, "italic 46px Georgia", "#191919", "left");
    text("MAKER / 01", 110, 1180, "22px monospace", "#666", "left");
    text(today, 970, 1140, "30px Georgia", "#191919", "right");
    text("nerdhub.tech", 970, 1180, "22px monospace", "#666", "right");
    text("Witnessed by the cat. Unlocks nothing, because nothing is locked.", 540, 1262, "italic 27px Georgia", "#666");
    const image = new Image(), source = URL.createObjectURL(new Blob([nhCat.markup("frenzy","full",true)], {type:"image/svg+xml"}));
    image.onload = () => { ctx.drawImage(image, 230, 140, 620, 608); URL.revokeObjectURL(source); canvas.dataset.ready = "1"; };
    image.src = source;
  }

  // Public snapshots only. Newer revisions can correct totals downward.
  /* the real ledger answers the real site only, so a local or preview copy does not ask it */
  const ledger = publicUrl(config.liveBarEndpoint.replace(/^wss:/, "https:")), endpoint = ledger?.host.endsWith("nerdhub.tech") && location.host !== "nerdhub.tech" ? null : ledger;
  let snapshot, stopFeed, connected = false;
  // A closed tab or failed request must never make a previous amount look live.
  function disconnected() {
    connected = false;
    renderTotal();
  }
  function renderTotal() {
    let rest = snapshot?.paise ?? 0;
    const levels = goals.map(([,target]) => {
      const amount = Math.min(rest, target*100);
      rest -= amount;
      return amount/100;
    });
    const index = levels.findIndex((n,i) => n < goals[i][1]);
    const current = index < 0 ? goals.length-1 : index;
    const [title,target] = goals[current], raised = levels[current];
    const completed = index < 0 ? goals.length : current;
    const progress = i => Math.floor(levels[i] * 100 / goals[i][1]) + "%";
    const words = snapshot ? (connected ? "" : "Last seen · ") + rupees(raised) + " / " + rupees(target) : "Goal " + rupees(target);
    document.querySelectorAll(".studio-strip,.studio-total").forEach(el => {
      el.querySelector("[data-goal]").textContent = title;
      el.querySelector("[data-total]").textContent = words;
      const track = el.querySelector(".studio-track");
      track.firstElementChild.style.transform = "scaleX(" + raised/target + ")";
      track.dataset.completed = completed;
      if (snapshot) {
        track.setAttribute("role","meter");
        track.setAttribute("aria-label",title);
        track.setAttribute("aria-valuenow",raised);
        track.setAttribute("aria-valuemax",target);
        track.setAttribute("aria-valuetext",progress(current) + " funded");
      }
    });
    const stage = dialog?.querySelector("[data-stage]");
    if (!stage) return;
    stage.textContent = index < 0 ? "All four funded · " + rupees(rest/100) + " for upkeep" :
      (completed ? serial(current-1) + " ✓ 100%   /   " : "") + "GOAL " + serial(current) + " / 04   ·   " + (snapshot ? progress(current) + " funded" : endpoint ? "Awaiting ledger" : "Studio plan");
    dialog.querySelector("[data-legend]").textContent = snapshot ? "Target  /  Funded" : "Target  /  Share of the " + rupees(budget) + " plan";
    dialog.querySelectorAll("[data-percent]").forEach((el,i) => {
      el.textContent = snapshot ? progress(i) : (goals[i][1]*100/budget).toFixed(1) + "%";
    });
  }
  function refresh() {
    const visible = !document.hidden && (document.querySelector(".studio-strip") || dialog?.open && dialog.querySelector("[data-total]"));
    if (!visible) {
      stopFeed?.();
      return;
    }
    renderTotal();
    if (!endpoint || stopFeed) return;
    let stopped = false, socket, retry, timer, controller;
    const streaming = () => socket?.readyState === 1;
    function accept(data) {
      if (stopped || !data || data.currency !== "INR" ||
          ![data.version,data.paise].every(n => Number.isSafeInteger(n) && n >= 0) ||
          (snapshot && (snapshot.version > data.version || (snapshot.version === data.version && snapshot.paise !== data.paise)))) return false;
      snapshot = {paise:data.paise, version:data.version};
      connected = true;
      renderTotal();
      return true;
    }
    async function poll() {
      timer = null;
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const result = await fetch(endpoint, {credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal});
        if (!result.ok) throw new Error("Unavailable");
        if (!accept(await result.json()) && !stopped && !streaming()) disconnected();
      } catch { if (!stopped && !streaming()) disconnected(); }
      finally {
        clearTimeout(timeout);
        if (!stopped) timer = setTimeout(poll, streaming() ? 60000 : 10000);
      }
    }
    function reconnect() {
      if (stopped) return;
      disconnected();
      retry = setTimeout(connect, 30000);
      if (timer) { clearTimeout(timer); timer = null; poll(); }
    }
    function connect() {
      try { socket = new WebSocket(endpoint.href.replace(/^https:/, "wss:")); }
      catch { reconnect(); return; }
      socket.onmessage = event => {
        try { accept(JSON.parse(event.data)); } catch { /* Ignore malformed frames. */ }
      };
      socket.onclose = reconnect;
    }
    stopFeed = () => {
      stopped = true;
      connected = false;
      clearTimeout(retry);
      clearTimeout(timer);
      controller?.abort();
      socket?.close();
      stopFeed = null;
    };
    poll();
    if (window.WebSocket) connect();
  }
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pagehide", () => stopFeed?.());
  window.addEventListener("pageshow", refresh);
  refresh();

  /* a picture made here, handed over as a file. Nothing is uploaded. */
  async function hand(canvas, name, share) {
    const status = dialog.querySelector("[role=status]:not(.kbcat-says)");
    const file = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!file) { status.textContent = "Couldn’t create the image. You can still print it."; return; }
    if (share) {
      const data = {files:[new File([file],name,{type:"image/png"})]};
      try {
        if (navigator.canShare?.(data)) { await navigator.share(data); return; }
      } catch (error) { if (error.name === "AbortError") return; }
      status.textContent = "Saved a copy to share instead.";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function receipt(source) {
    const kind = source.dataset.receipt, count = Number(source.dataset.answered);
    if (!["Practice","Sprint","Mock"].includes(kind) || !Number.isSafeInteger(count) || count <= 0) return;
    const offer = !read("answered") && !read("first") && !read("backer") && !window.nhLife?.calm(Date.now());
    const facts = { count, right: Number(source.dataset.right ?? NaN), recovered: Number(source.dataset.recovered || 0) };
    let others = 0;
    sheet("Study receipt", '<canvas class="studio-paper" width="960" height="960" role="img"></canvas>' +
      '<label><input type="checkbox"> Hide details for sharing</label><footer>' +
      button("save","Download PNG") + button("print","Print") + button("share","Share safely") + '</footer><p role="status"></p>' +
      (offer ? '<aside>' + button("follow","Follow Krishn · get the next drop ↗") + '</aside>' : ''), action => {
      if (action === "follow") return follow();
      if (action === "print") return window.print();
      if (action === "share") { privacy.checked = true; draw(); }
      if (action === "save" || action === "share") hand(canvas, privacy.checked ? "nerdhub-public.png" : "nerdhub-receipt.png", action === "share");
    });
    const canvas = dialog.querySelector("canvas"), privacy = dialog.querySelector("input");
    function draw() {
      const ctx = canvas.getContext("2d");
      const detail = privacy.checked ? "Study session complete" : kind + " · " + count + " answered";
      /* the share-safe copy is the same picture whatever happened in the session */
      const reaction = privacy.checked ? null : window.nhLife?.verdict({ ...facts, now: Date.now() });
      const seen = privacy.checked ? "" : window.nhLife?.witness(others, Date.now()) || "";
      const lines = ["nerdhub",detail,"Amount due: ₹0.00",...(reaction?.lines || ["You did the work.","I just made the buttons."]),"— Krishn Bhagat","nerdhub.tech   /   KB—001"];
      canvas.setAttribute("aria-label", [...lines, reaction?.stamp, seen].filter(Boolean).join(". "));
      ctx.fillStyle = "#faf9f6";
      ctx.fillRect(0,0,960,960);
      [242,500,791].forEach(y => {
        ctx.fillStyle = "#666";
        for (let x=64; x<896; x+=24) ctx.fillRect(x,y,12,3);
      });
      lines.forEach((line,i) => {
        ctx.fillStyle = i === 2 ? "#01645a" : "#191919";
        ctx.font = ["bold 114px Georgia","44px system-ui","bold 58px system-ui","54px Georgia","54px Georgia","italic 44px Georgia","38px monospace"][i];
        ctx.fillText(line, 64, [163,340,439,603,670,740,888][i], 830);
      });
      if (seen) {
        ctx.fillStyle = "#666";
        ctx.font = "italic 30px Georgia";
        ctx.fillText(seen, 64, 838, 830);
      }
      if (reaction) {
        ctx.save();
        ctx.translate(696,728);
        ctx.rotate(-0.09);
        ctx.strokeStyle = ctx.fillStyle = "#974121";
        ctx.textAlign = "center";
        ctx.font = "bold 36px monospace";
        const wide = Math.min(330, ctx.measureText(reaction.stamp).width + 48);
        ctx.lineWidth = 4;
        ctx.strokeRect(-wide/2,-34,wide,68);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-wide/2+7,-27,wide-14,54);
        ctx.fillText(reaction.stamp,0,12,wide-24);
        ctx.restore();
      }
      const stamp = read("backer") ? "BACKER" : read("first") ? "FIRST RUN" : "";
      if (!privacy.checked && stamp) {
        canvas.setAttribute("aria-label", canvas.getAttribute("aria-label") + ". " + stamp);
        ctx.save();
        ctx.translate(778,368);
        ctx.rotate(-0.16);
        ctx.strokeStyle = ctx.fillStyle = "#974121";
        ctx.lineWidth = 4;
        for (const r of [99,109]) { ctx.beginPath(); ctx.arc(0,0,r,0,2*Math.PI); ctx.stroke(); }
        ctx.textAlign = "center";
        ctx.font = "bold 31px monospace";
        ctx.fillText(stamp,0,10);
        ctx.font = "23px monospace";
        ctx.fillText("KB—001",0,-37);
        ctx.fillText("✳",0,58);
        ctx.restore();
      }
    }
    privacy.onchange = draw;
    draw();
    window.nhLife?.others().then(n => { others = n; if (canvas.isConnected) draw(); });
  }

  document.addEventListener("click", event => {
    const el = event.target.closest("[data-maker],[data-studio],[data-community],[data-receipt]");
    if (!el || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(el);
  });
  function show(el) {
    if (el.hasAttribute("data-maker")) maker();
    else if (el.hasAttribute("data-studio")) club();
    else if (el.hasAttribute("data-community")) community();
    else receipt(el);
  }
  window.nhStudio = { show, club, gate };
  if (backed) thanks();

  /* On the home page the cat looks over the edge of the Backer Club strip: asleep after midnight, awake when you come near. */
  const strip = document.querySelector(".studio-strip");
  if (strip && window.IntersectionObserver && !window.nhLife?.calm(Date.now())) {
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const nhCat = await fetchCat();
      if (!nhCat || !strip.isConnected) return;
      const ledge = document.createElement("span"), rest = new Date(Date.now() + 19800000).getUTCHours() < 5 ? "asleep" : "regal";
      ledge.className = "studio-peek";
      ledge.setAttribute("aria-hidden","true");
      strip.prepend(ledge);
      const cat = nhCat.mount(ledge, { mood: rest, crop: "peek", speech: false, poke: false });
      strip.onpointerenter = strip.onfocus = () => cat.mood("curious").react("nod");
      strip.onpointerleave = strip.onblur = () => cat.mood(rest);
    }, { rootMargin: "300px" });
    near.observe(strip);
  }
})();
