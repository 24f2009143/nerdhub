/* Optional UI. The study engine supplies counts (answered, right, right on a second go), never questions or account data.
 * No follow verification. Timing stays in this dialog and only changes the joke. The words that react to a session are in life.js. */
(function () {
  "use strict";
  if (!document.querySelector('link[href="/shared/studio.css"]')) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/shared/studio.css";
    document.head.appendChild(css);
  }
  const firstRun = "https://krishnbhagat.dev/first-run/";
  // Generated from portfolio tools/studio.json
  const config = {
    "social": {
      "Instagram": "https://www.instagram.com/krishnbhagat/",
      "X": "https://x.com/KrishnBhagat01",
      "YouTube": "https://www.youtube.com/@krishnbhagat01",
      "GitHub": "https://github.com/krishnbhagat",
      "LinkedIn": "https://www.linkedin.com/in/krishnbhagat01/",
      "Twitch": "https://www.twitch.tv/krishnbhagat",
      "Discord": "https://discord.gg/TswJEzYHeZ"
    },
    "checkoutUrl": "",
    "liveBarEndpoint": ""
  };
  // End studio config
  let dialog, toast;
  window.addEventListener("hashchange", () => { toast?.remove(); if (dialog?.open) dialog.close(); });

  const button = (action, label) => '<button type="button" data-step="' + action + '">' + label + '</button>';
  const link = (url, label) => '<a href="' + url + '" rel="noopener noreferrer" target="_blank">' + label + ' ↗</a>';
  function sheet(title, body, handle) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "studio-sheet ph-no-capture";
      dialog.setAttribute("aria-labelledby","studio-title");
      document.body.append(dialog);
      dialog.addEventListener("close", refresh);
    }
    dialog.onchange = null;
    dialog.innerHTML = '<header>KB—001 · NerdHub' + button("close", "Close") + '</header><h2 tabindex="-1" id="studio-title"></h2>' + body;
    const heading = dialog.querySelector("h2");
    heading.textContent = title;
    dialog.onclick = event => {
      const action = event.target.closest("button, a");
      if (!action) return;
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
  function remember(key) {
    try { localStorage.setItem("nh:studio:" + key, "1"); } catch { /* Private browsing. */ }
  }
  if (location.pathname === "/" && /^#seal-(first|backer)$/.test(location.hash)) {
    remember(location.hash.slice(6));
    history.replaceState(history.state, "", location.pathname + location.search);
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
      link("https://krishnbhagat.dev/", "Visit the lab") + link(firstRun, "First Run") + '</footer>', action => {
      if (action === "confess") dialog.querySelector(".studio-confess").textContent = window.nhLife?.confession(taps++) || "";
    });
  }
  function follow() {
    let start, away = false, elapsed;
    const leave = () => { if (start !== undefined) away = true; };
    const back = () => { if (away && !document.hidden) elapsed ??= performance.now() - start; };
    const visibility = () => document.hidden ? leave() : back();
    function cleanup() {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", visibility);
    }
    const chip = (site, handle) => link(config.social[site], '<small>' + site + '</small>@' + handle);
    sheet("One last question.", '<p>I can explain Dijkstra’s algorithm. Asking you to follow me took six drafts.</p><nav>' +
      chip("Instagram","krishnbhagat") + chip("X","KrishnBhagat01") + '</nav><aside>' +
      link(firstRun, "First Run · get the next build by email") + '</aside><footer>' + button("yes","I follow you") + button("skip","Skip") + '</footer>', (action, el) => {
      if (action === "link") {
        if (!el.closest("nav")) return;
        start = performance.now(); elapsed = undefined; away = false;
        return;
      }
      cleanup();
      remember("answered");
      if (action === "skip") return why();
      const quip = start === undefined ? "No link clicked. Either you were here first or my lie detector is a button." :
        elapsed < 2000 ? (elapsed/1000).toFixed(1) + " seconds. Even the Wi-Fi wants to see the replay." :
        "You came back. Half my side projects never did.";
      sheet("I’ll take your word.", '<p class="studio-line">' + quip + '</p><div class="studio-sign">Thank you. <small>KB / HONOUR SYSTEM</small></div><footer>' + button("close","Done") + '</footer>');
    });
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", visibility);
    dialog.addEventListener("close", cleanup, {once:true});
  }
  function why() {
    sheet("Why though?", '<p>You can skip the follow. Want the closing argument?</p><footer>' + button("sure","Sure") + button("close","Just close") + '</footer>', () => {
      dialog.close();
      toast?.remove();
      const note = document.createElement("p");
      toast = note;
      note.className = "studio-toast";
      note.setAttribute("role","status");
      note.textContent = "I built a whole website to get left on read by my own button.";
      document.body.append(note);
      setTimeout(() => note.remove(), 6000);
    });
  }
  const goals = [["Exam servers",3500],["Retire the 8GB Mac",15000],["Drop 02 design lab",25000],["Founder date fund",2000]];
  const budget = goals.reduce((sum,[,value]) => sum+value,0);
  const rupees = n => "₹" + n.toLocaleString("en-IN",{maximumFractionDigits:2});
  const serial = i => String(i+1).padStart(2,"0");
  function club() {
    function choices(name, values, titles) {
      return '<div class="studio-choices" role="group" aria-label="' + name + '">' + values.map((value,i) =>
        '<label><input type="radio" name="' + name + '" value="' + value + '"' + (i ? "" : " checked") + '><span>' +
        (titles ? '<b>' + titles[i] + '</b>' : '') + value + '</span></label>').join("") + '</div>';
    }
    sheet("Keep It Weird", '<p>Every question stays free. Help me make the next thing.</p>' +
      '<section class="studio-total" aria-label="Backer Club"><strong data-goal></strong><span data-total></span><div class="studio-track"><i></i></div><small data-stage aria-live="polite"></small></section>' +
      '<details><summary>Where the money goes</summary><small data-legend></small><ol class="studio-ledger">' +
      goals.map(([title,amount],i) => '<li><span>' + title + '</span><span>' + rupees(amount) + '</span><b data-percent="' + i + '"></b></li>').join("") +
      '</ol><small>Each goal fills in order. Extra funds go to upkeep.</small></details>' +
      choices("region", ["India", "International"]) + '<div class="studio-amounts"></div>' +
      choices("frequency", ["Once", "Monthly"]) + '<small data-terms></small>' +
      '<footer><a data-back rel="noopener noreferrer" target="_blank"></a>' + button("close","Maybe later") + '</footer><p role="status"></p>');
    const back = dialog.querySelector("[data-back]");
    const selected = name => dialog.querySelector('input[name="' + name + '"]:checked').value;
    function update(event) {
      const india = selected("region") === "India";
      if (!event || event.target.name === "region") {
        dialog.querySelector(".studio-amounts").innerHTML = choices("amount", india ? ["₹99","₹249","₹499"] : ["$5","$10","$20"], ["Ink refill","Sketchbook","Desk lamp"]);
        dialog.querySelector('input[value="' + (india ? "Once" : "Monthly") + '"]').checked = true;
      }
      const monthly = selected("frequency") === "Monthly";
      dialog.querySelector("[data-terms]").textContent = monthly ? "Renews monthly until cancelled." : "One time. No autopay.";
      const url = publicUrl(config.checkoutUrl);
      if (!url) {
        back.hidden = true;
        dialog.querySelector("[role=status]").textContent = "Backing opens soon. Keep your change.";
        return;
      }
      const amount = selected("amount");
      url.searchParams.set("currency", india ? "INR" : "USD");
      url.searchParams.set("amount", amount.slice(1));
      url.searchParams.set("frequency", monthly ? "monthly" : "once");
      back.href = url.href;
      back.textContent = "Back " + amount + (monthly ? " monthly" : " once") + " ↗";
    }
    update();
    dialog.onchange = update;
  }

  function publicUrl(raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && !url.username && !url.password) return url;
    } catch { /* Unconfigured. */ }
    return null;
  }

  // Public snapshots only. Newer revisions can correct totals downward.
  const endpoint = publicUrl(config.liveBarEndpoint.replace(/^wss:/, "https:"));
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

  function receipt(source) {
    const kind = source.dataset.receipt, count = Number(source.dataset.answered);
    if (!["Practice","Sprint","Mock"].includes(kind) || !Number.isSafeInteger(count) || count <= 0) return;
    const offer = !read("answered") && !read("first") && !read("backer") && !window.nhLife?.calm(Date.now());
    const facts = { count, right: Number(source.dataset.right ?? NaN), recovered: Number(source.dataset.recovered || 0) };
    let others = 0;
    sheet("Study receipt", '<canvas class="studio-paper" width="960" height="960" role="img"></canvas>' +
      '<label><input type="checkbox"> Hide details for sharing</label><footer>' +
      button("save","Download PNG") + button("print","Print") + button("share","Share safely") + '</footer><p role="status"></p>' +
      (offer ? '<aside>' + button("follow","Follow Krishn · get the next drop ↗") + '</aside>' : ''), async action => {
      if (action === "follow") return follow();
      if (action === "print") return window.print();
      const status = dialog.querySelector("[role=status]");
      if (action === "share") { privacy.checked = true; draw(); }
      const file = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!file) { status.textContent = "Couldn’t create the image. You can still print it."; return; }
      const name = privacy.checked ? "nerdhub-public.png" : "nerdhub-receipt.png";
      if (action === "share") {
        const data = {files:[new File([file],name,{type:"image/png"})]};
        try {
          if (navigator.canShare?.(data)) { await navigator.share(data); return; }
        } catch (error) { if (error.name === "AbortError") return; }
        status.textContent = "Saved the share-safe copy instead.";
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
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
    const el = event.target.closest("[data-maker],[data-studio],[data-receipt]");
    if (!el || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(el);
  });
  function show(el) {
    if (el.hasAttribute("data-maker")) maker();
    else if (el.hasAttribute("data-studio")) club();
    else receipt(el);
  }
  const trigger = document.currentScript?.studioTrigger;
  if (trigger?.isConnected) show(trigger);
})();
