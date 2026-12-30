/* Optional UI. The study engine supplies counts, never questions, grades or account data.
 * No follow verification. Timing stays in this dialog and only changes the joke. */
(function () {
  "use strict";
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/shared/studio.css";
  document.head.appendChild(css);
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
  window.addEventListener("hashchange", () => { if (dialog?.open) dialog.close(); });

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
      else handle?.(action.dataset.step || "link");
    };
    if (!dialog.open) dialog.showModal();
    heading.focus({preventScroll:true});
    dialog.scrollTop = 0;
    refresh();
  }
  function maker() {
    sheet("I’m Krishn.", '<p>I make software you can play with. I opened an 8GB Mac to study for an exam and accidentally built this entire website.</p><p>NerdHub is Drop 01. The next one might have absolutely nothing to do with exams.</p><footer>' +
      link("https://krishnbhagat.dev/", "Visit my lab") + link(firstRun, "Get the next drop") + '</footer>');
  }
  function follow() {
    let start = performance.now(), elapsed;
    let opened = false, returned = false;
    const visible = () => { if (opened && !returned && !document.hidden) { returned = true; elapsed = performance.now() - start; } };
    function cleanup() {
      window.removeEventListener("focus", visible);
      document.removeEventListener("visibilitychange", visible);
    }
    sheet("One wildly selfish request.", '<p>I wrote 9,057 solutions and still had to Google how to ask for a follow. Anyway.</p><nav>' +
      link(config.social.Instagram, "Instagram") + link(config.social.X, "X") + '</nav><footer>' + button("yes","Yes, I followed") + button("skip","Skip") + '</footer>', action => {
      if (action === "link") { opened = true; returned = false; elapsed = undefined; start = performance.now(); return; }
      cleanup();
      if (action === "skip") return why(false);
      const seconds = (elapsed ?? (performance.now() - start)) / 1000;
      if (seconds < 2 && (!opened || returned)) return club(seconds.toFixed(1) + " seconds. Either you already follow me or you’re lying to a guy on an 8GB Mac.");
      if (!opened) return club("You didn’t even click a link. Already following? Fine. If you don’t want to, you just have to say so.");
      club(returned ? "You came back. That’s more commitment than half my side projects get." : "I’ll take your word for it. My lie detector is a JavaScript variable.");
    });
    window.addEventListener("focus", visible);
    document.addEventListener("visibilitychange", visible);
    dialog.addEventListener("close", cleanup, {once:true});
  }
  let turn = Math.floor(Math.random()*2);
  function why(last) {
    const lines = last ? ["Fair. Enjoy 9,057 free solutions on an 8GB Mac, freeloader.", "₹0.00. Absolutely ruthless negotiation."] :
      ["I wrote a whole website to get left on read by a button.", "9,057 free solutions. Still couldn’t solve my engagement problem."];
    sheet("Why though?", "<p>Sure you want to skip?</p><footer>" + button("sure","Sure") + button("close","Just close") + "</footer>", action => {
      const line = lines[turn++ % lines.length];
      if (!last) return club(line);
      dialog.close();
      toast?.remove();
      const note = document.createElement("p");
      toast = note;
      note.className = "studio-toast";
      note.setAttribute("role","status");
      note.textContent = line;
      document.body.append(note);
      setTimeout(() => note.remove(), 4200);
    });
  }
  function club(line) {
    const choices = (name, values) => '<div class="studio-choices">' + values.map((value, i) =>
      '<label><input type="radio" name="' + name + '" value="' + value + '"' + (i ? "" : " checked") + '><span>' + value + '</span></label>').join("") + '</div>';
    sheet("Keep It Weird", '<p class="studio-line"></p>' +
      '<section class="studio-total" aria-label="Backer Club"><strong>Backer Club</strong> <span data-total></span><div class="studio-track"><i></i></div></section>' +
      '<p>No paywall. Just a bar I refresh an unhealthy amount.</p>' +
      '<details><summary>Where the money goes</summary>' +
      '<div class="studio-budget" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<p>20% · Servers. All 9,057 solutions stay free.<br>45% · Pay designers and maintainers.<br>25% · Tools and an escape plan for the 8GB M1.<br>10% · I go on a date. Assuming I get one.</p></details>' +
      choices("region", ["India", "International"]) + '<div class="studio-amounts"></div>' +
      choices("frequency", ["Once", "Monthly"]) + '<small data-terms></small>' +
      '<footer><a data-back rel="noopener noreferrer" target="_blank">Back it ↗</a>' + button("skip","Skip") + '</footer>' +
      '<p role="status"></p>', action => {
      if (action === "skip") why(true);
    });
    dialog.querySelector(".studio-line").textContent = line;
    const back = dialog.querySelector("[data-back]");
    const selected = name => dialog.querySelector('input[name="' + name + '"]:checked').value;
    function update(event) {
      const india = selected("region") === "India";
      if (!event || event.target.name === "region") {
        dialog.querySelector(".studio-amounts").innerHTML = choices("amount", india ? ["₹100","₹250","₹500"] : ["$5","$10","$20"]);
      }
      const monthly = selected("frequency") === "Monthly";
      dialog.querySelector("[data-terms]").textContent = monthly ? "Monthly autopay. Cancel anytime via your billing portal." : "One time. No automatic renewal.";
      const url = publicUrl(config.checkoutUrl);
      if (!url) {
        back.setAttribute("aria-disabled","true");
        dialog.querySelector("[role=status]").textContent = "Backing isn’t open yet. The study tools are.";
        return;
      }
      url.searchParams.set("currency", india ? "INR" : "USD");
      url.searchParams.set("amount", selected("amount").slice(1));
      url.searchParams.set("frequency", monthly ? "monthly" : "once");
      back.href = url.href;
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
  function renderTotal() {
    const label = document.querySelector(".studio-sheet [data-total]");
    const strip = document.querySelector(".studio-strip [data-total]");
    if (!snapshot) {
      if (label) label.textContent = endpoint ? "Awaiting update" : "Bar offline";
      return;
    }
    const {raised,goal,currency} = snapshot;
    const ratio = Math.min(raised / goal, 1);
    const amount = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {style:"currency",currency,maximumFractionDigits:0});
    if (strip) {
      strip.hidden = false;
      strip.title = Math.floor(ratio*100) + "% funded";
      strip.setAttribute("aria-label",strip.title);
    }
    if (label) label.textContent = (connected ? "" : "Last seen · ") + amount.format(raised) + " / " + amount.format(goal);
    document.querySelectorAll(".studio-track i").forEach(el => el.style.transform = "scaleX(" + ratio + ")");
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
    function accept(data) {
      if (stopped || !data || !["USD","INR"].includes(data.currency) || data.goal <= 0 ||
          ![data.version,data.raised,data.goal].every(n => Number.isSafeInteger(n) && n >= 0) ||
          (snapshot && snapshot.version > data.version)) return;
      snapshot = {raised:data.raised, goal:data.goal, currency:data.currency, version:data.version};
      connected = true;
      renderTotal();
    }
    async function poll() {
      timer = null;
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const result = await fetch(endpoint, {credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal});
        if (!result.ok) throw new Error("Unavailable");
        accept(await result.json());
      } catch { if (!stopped && socket?.readyState !== WebSocket.OPEN) { connected = false; renderTotal(); } }
      finally {
        clearTimeout(timeout);
        if (!stopped) timer = setTimeout(poll, socket?.readyState === WebSocket.OPEN ? 60000 : 10000);
      }
    }
    function reconnect() {
      if (stopped) return;
      connected = false;
      renderTotal();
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
    connect();
  }
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pagehide", () => stopFeed?.());
  window.addEventListener("pageshow", refresh);
  refresh();

  function receipt(source) {
    const kind = source.dataset.receipt, count = Number(source.dataset.answered);
    if (!["Practice","Sprint","Mock"].includes(kind) || !Number.isSafeInteger(count) || count < 0) return;
    sheet("Study receipt", '<canvas class="studio-paper" width="960" height="960" role="img"></canvas>' +
      '<label><input type="checkbox"> Share mode · hide my session details</label><footer>' +
      button("save","Download PNG") + button("print","Print") + button("share","Share safely") + '</footer><p role="status"></p>', async action => {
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
      const lines = ["nerdhub",detail,"Amount due: ₹0.00","You did the work.","I just made the buttons.","— Krishn Bhagat","nerdhub.tech   /   KB—001"];
      canvas.setAttribute("aria-label", lines.join(". "));
      ctx.fillStyle = "#faf9f6";
      ctx.fillRect(0,0,960,960);
      [242,500,791].forEach(y => {
        ctx.fillStyle = "#666";
        for (let x=64; x<896; x+=24) ctx.fillRect(x,y,12,3);
      });
      lines.forEach((line,i) => {
        ctx.fillStyle = i === 2 ? "#1d4fd0" : "#191919";
        ctx.font = ["bold 114px Georgia","44px system-ui","bold 58px system-ui","54px Georgia","54px Georgia","italic 44px Georgia","38px monospace"][i];
        ctx.fillText(line, 64, [163,340,439,603,670,740,888][i], 830);
      });
    }
    privacy.onchange = draw;
    draw();
  }

  document.addEventListener("click", event => {
    const el = event.target.closest("[data-maker],[data-studio],[data-receipt]");
    if (!el || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(el);
  });
  function show(el) {
    if (el.hasAttribute("data-maker")) maker();
    else if (el.hasAttribute("data-studio")) follow();
    else receipt(el);
  }
  const trigger = document.currentScript?.studioTrigger;
  if (trigger?.isConnected) show(trigger);
})();
