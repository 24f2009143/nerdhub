"use strict";
const assert = require("node:assert/strict");
const path = require("node:path"), fs = require("node:fs");
const { open } = require("./chrome");
const shots = process.argv.includes("--shots") && process.argv[process.argv.indexOf("--shots") + 1];

(async () => {
  const c = await open(path.join(__dirname, "../dist"));
  const click = selector => c.run("document.querySelector(" + JSON.stringify(selector) + ").click()");
  const step = name => click('.studio-sheet [data-step="' + name + '"]');
  const snap = async name => {
    await c.run("document.fonts.ready.then(()=>true)");
    // c.dark also sets the page theme after navigation. Capture the finished palette.
    await c.run("Promise.allSettled([...document.querySelectorAll('.hub-find,.studio-track i')].flatMap(el=>el.getAnimations().map(a=>a.finished))).then(()=>true)");
    assert.deepEqual(c.errors, [], name);
    assert.ok(await c.run("document.documentElement.scrollWidth <= innerWidth && ![...document.querySelectorAll('.studio-sheet[open]')].some(d=>d.scrollWidth>d.clientWidth)"),name);
    if (shots) {
      fs.mkdirSync(shots, {recursive:true});
      await c.shot(path.join(shots,name + ".png"));
    }
  };
  try {
    const fixture = fs.readFileSync(path.join(__dirname, "../shared/studio.js"), "utf8")
      .replace(/"liveBarEndpoint": "[^"]*"/, '"liveBarEndpoint": "https://example.invalid/bar"')
      .replace(/"checkoutUrl": "[^"]*"/, '"checkoutUrl": "https://example.invalid/club"');
    await c.send("Network.setBypassServiceWorker",{bypass:true});
    for (const width of [360,1280]) for (const dark of [false,true]) {
      const label = width + "-" + (dark ? "dark" : "light");
      await c.send("Storage.clearDataForOrigin",{origin:c.origin,storageTypes:"local_storage"});
      await c.size(width,width === 360 ? 740 : 800);
      await c.dark(dark);
      await c.goto("/?inv=ABCDEFGH", "document.querySelector('.graph-map button') && document.querySelector('link[href*=studio]').sheet");
      assert.ok(await c.run("!document.querySelector('dialog[open]') && !localStorage.getItem('nh:fp:inv')"));
      await snap("hub-" + label);
      const backdrop = await c.run("document.body.innerHTML");
      const styles = await c.run(`[...document.querySelectorAll('head style,head link[rel="stylesheet"]')].map(s=>s.outerHTML).join("")`);
      const positions = await c.run("['.hub-find','.pad__key'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().bottom))");
      console.log(label,positions);
      // The whole search field fits in the top 40%, and the course action fits without scrolling.
      const height = await c.run("innerHeight");
      assert.ok(positions[0] < height * .4 && positions[1] < height);
      assert.equal(await c.run("document.querySelector('.instrument output').textContent"),"A → C → B → D → E · cost 8");
      await click(".graph-map button:nth-of-type(2)");
      assert.equal(await c.run("document.querySelector('.instrument output').textContent"),"A → C → B · cost 3");
      await snap("graph-" + label);
      if (width === 360) {
        await click(".instrument summary");
        assert.equal(await c.run("document.querySelector('.instrument').open"),false);
        await click(".instrument summary");
      }
      await click("[data-maker]");
      await snap("maker-" + label);
      for (const type of ["keyDown","keyUp"]) await c.send("Input.dispatchKeyEvent",{type,key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
      await c.until("!document.querySelector('dialog[open]')");
      await click("[data-studio]");
      await snap("backer-" + label);
      assert.equal(await c.run("document.querySelector('[data-back]').hasAttribute('href')"),false);
      assert.equal(await c.run("document.querySelector('.studio-total [data-total]').textContent"),"Goal ₹3,500");
      const checked = () => c.run("[...document.querySelectorAll('.studio-sheet input:checked')].map(x=>x.value)");
      assert.deepEqual(await checked(), ["India","₹99","Once"]);
      await click(".studio-sheet summary");
      await snap("club-" + label);
      await click('input[value="International"]');
      assert.deepEqual(await checked(),["International","$5","Monthly"]);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-amounts input')].map(x=>x.value)"),["$5","$10","$20"]);
      await click('input[value="India"]');
      assert.deepEqual(await checked(),["India","₹99","Once"]);
      await step("close");
      assert.equal(await c.run("!!document.querySelector('.studio-toast')"),false);
      await c.goto("/pdsa/et/", "document.querySelector('.nh-act-panic')");
      assert.ok(!c.network().urls.some(url=>url.startsWith("/shared/studio.")));
      await snap("course-" + label);
      await c.goto("/pdsa/et/#panic", "window.nhApp");
      assert.equal(await c.run("!!document.querySelector('.studio-offer,dialog[open]')"),false);
      const sprint = () => c.goto("/pdsa/et/#sprint", "document.querySelector('[data-a=end]') && document.querySelector('.nh-q form')");
      await sprint();
      assert.equal(await c.run("!!document.querySelector('[data-receipt],.studio-offer')"),false);
      await click("[data-a=end]");
      assert.equal(await c.run("!!document.querySelector('[data-receipt]')"),false);
      await sprint();
      await c.run(`const q=document.querySelector('#nh-main .nh-q'), input=q.querySelector('.nh-input');
        if(input){input.value='100';input.dispatchEvent(new Event('input',{bubbles:true}))}
        else q.querySelector('.nh-opt input')?.click();
        q.querySelector('input[name$="-c"]')?.click();
        for(let i=0;i<2;i++)q.querySelector('form')?.requestSubmit();true`);
      await c.until("document.querySelector('[data-r=prog]').textContent.startsWith('1 of')");
      await click("[data-a=end]"); await click("[data-receipt]");
      await c.until("document.querySelector('.studio-paper') && document.querySelector('link[href*=studio]').sheet");
      await snap("receipt-" + label);
      assert.match(await c.run("document.querySelector('.studio-paper').ariaLabel"),/Sprint · 1 answered.*Amount due: ₹0.00/);
      await click(".studio-sheet input");
      assert.doesNotMatch(await c.run("document.querySelector('.studio-paper').ariaLabel"),/Sprint|answered|@/);
      await c.run("window.expected = document.querySelector('.studio-paper').toDataURL(); HTMLAnchorElement.prototype.click = function(){ window.fileName=this.download; fetch(this.href).then(r=>r.blob()).then(b=>{const reader=new FileReader();reader.onload=()=>{window.sameImage=reader.result===window.expected};reader.readAsDataURL(b)}) }; Object.defineProperty(navigator,'canShare',{value:()=>false});true");
      await click(".studio-sheet input");
      await step("share");
      await c.until("window.sameImage && window.fileName==='nerdhub-public.png'");
      await c.send("Emulation.setEmulatedMedia", {media:"print"});
      assert.ok(await c.run("document.querySelector('.studio-paper').getBoundingClientRect().width>0 && !document.querySelector('#nh-root').getClientRects().length"));
      await c.send("Emulation.setEmulatedMedia", {media:"screen"});
      await step("follow");
      await snap("follow-" + label);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-sheet nav a')].map(a=>a.hostname)"),["www.instagram.com","x.com"]);
      await c.run(`document.querySelector('.studio-sheet nav a').addEventListener('click',event=>event.preventDefault());
        document.querySelector('.studio-sheet nav a').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        dispatchEvent(new Event("blur")); dispatchEvent(new Event("focus"));`);
      await step("yes");
      assert.match(await c.run("document.querySelector('.studio-line').textContent"),/seconds/);
      assert.equal(await c.run("!!document.querySelector('[data-back]')"),false);
      await snap("bluff-" + label);
      await step("close");
      await click("[data-receipt]");
      assert.equal(await c.run("!!document.querySelector('[data-step=follow]')"),false);
      await step("close");
      await c.run("localStorage.removeItem('nh:studio:answered')");
      await click("[data-receipt]"); await step("follow"); await step("skip");
      await snap("why-" + label);
      await step("sure");
      assert.ok(await c.run("!document.querySelector('dialog[open]') && !!document.querySelector('.studio-toast')"));
      await snap("roast-" + label);
      await c.run("document.querySelector('.studio-toast').remove();localStorage.setItem('nh:studio:backer','1')");
      await click("[data-receipt]");
      await snap("seal-" + label);
      assert.match(await c.run("document.querySelector('.studio-paper').ariaLabel"),/BACKER/);
      await click(".studio-sheet input");
      assert.equal(await c.run("document.querySelector('.studio-paper').toDataURL()===window.expected"),true);
      await step("close");
      // Keep fixtures isolated from the real study route and any production providers.
      await c.goto("/privacy.html","document.body");
      await c.run(`document.querySelectorAll('head style,head link[rel="stylesheet"]').forEach(el=>el.remove());
        document.head.insertAdjacentHTML("beforeend",${JSON.stringify(styles)});
        document.body.className="hub";
        document.body.innerHTML=${JSON.stringify(backdrop)};
        window.WebSocket=undefined;
        window.fetch=async () => Response.json({version:31,currency:"INR",paise:548900});
        ${fixture}
      `);
      await c.until(`document.querySelector('[data-total]').textContent.includes('1,989') && [...document.querySelectorAll('link[rel="stylesheet"]')].every(el=>el.sheet)`);
      await snap("meter-" + label);
      await click("[data-studio]");
      await click(".studio-sheet summary");
      await snap("live-" + label);
      await step("close");
    }
    await c.goto("/", "document.querySelector('#db-resume-go')");
    assert.ok(await c.run("document.querySelector('#db-resume-go').getBoundingClientRect().bottom < innerHeight"));
    await c.goto("/pdsa/et/#practice", "document.querySelector('#nh-main .nh-q')");
    await c.run(`for(let i=0;i<2;i++){
      const q=document.querySelector('#nh-main .nh-q');
      if(document.querySelector('[data-receipt]')) break;
      const t=q.querySelector('input[type=text]');
      if(t){t.value='100';t.dispatchEvent(new Event('input',{bubbles:true}))}
      else q.querySelector('.nh-opt input')?.click();
      q.querySelector('input[name$="-c"]')?.click();
      q.querySelector('button[type=submit]')?.click();
    }`);
    await c.until("document.querySelector('[data-receipt=Practice][data-answered=\"1\"]')");
    await c.goto("/pdsa/et/#mock", "document.querySelector('[data-a=start]')");
    await click("[data-a=start]");
    await c.until("document.querySelector('[data-a=finish]')");
    assert.equal(await c.run("!!document.querySelector('[data-receipt],.studio-offer')"),false);
    await click("[data-a=finish]");
    await c.until("document.querySelector('.nh-modal-actions .nh-btn-primary')");
    await click(".nh-modal-actions .nh-btn-primary");
    await c.until("document.querySelector('[data-phase=review]')");
    assert.equal(await c.run("!!document.querySelector('[data-receipt=Mock]')"),false);
    assert.deepEqual(c.errors, []);
    // Inject a local fixture into an empty page. No external calls or contributions.
    await c.goto("/privacy.html","document.body");
    await c.run(`
      document.body.innerHTML='<a class="studio-strip" data-studio><span data-total></span><span data-goal></span><span class="studio-track"><i></i></span></a>';
      window.WebSocket=class {
        constructor(url){ this.url=url; window.socket=this; }
        close(){ this.closed=true; }
      };
      window.fetch=async () => Response.json({version:1,currency:'INR',paise:70000});
      ${fixture}
    `);
    await c.until("document.querySelector('.studio-track i').style.transform === 'scaleX(0.2)'");
    assert.equal(await c.run("socket.url"),"wss://example.invalid/bar");
    await click("[data-studio]");
    await click('input[value="International"]'); await click('input[value="$10"]'); await click('input[value="Monthly"]');
    assert.equal(await c.run("document.querySelector('[data-back]').href"),"https://example.invalid/club?currency=USD&amount=10&frequency=monthly");
    await c.run(`for (const [version,raised] of [[2,245000],[1,20],[3,-1]]) {
      socket.onmessage({data:JSON.stringify({version,paise:raised,currency:"INR"})});
    }`);
    assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-track i')].map(i=>i.style.transform)"),["scaleX(0.7)","scaleX(0.7)"]);
    for (const [version,paise,title] of [[3,350000,"Retire the 8GB Mac"],[4,1700,"Exam servers"],[5,4600000,"Founder date fund"]]) {
      await c.run(`socket.onmessage({data:JSON.stringify({version:${version},currency:"INR",paise:${paise}})})`);
      assert.equal(await c.run("document.querySelector('[data-goal]').textContent"),title);
    }
    assert.match(await c.run("document.querySelector('[data-stage]').textContent"),/All four funded/);
    await c.run("dispatchEvent(new Event('pagehide'))");
    assert.equal(await c.run("socket.closed"),true);
    await c.run("window.WebSocket=undefined;window.fetch=async()=>Response.json({version:6,currency:'INR',paise:170000});dispatchEvent(new Event('pageshow'))");
    await c.until("document.querySelector('[data-goal]').textContent==='Exam servers'");
    assert.equal(await c.run("document.querySelector('[data-total]').textContent"),"₹1,700 / ₹3,500");
    await c.run("dispatchEvent(new Event('pagehide'))");
    for (const mark of ["first","backer"]) {
      await c.run("localStorage.clear()");
      await c.goto("/#seal-" + mark, "!location.hash && !!localStorage.getItem('nh:studio:" + mark + "')");
      assert.equal(await c.run("!!document.querySelector('dialog[open]')"),false);
    }
    assert.deepEqual(c.errors, []);
    console.log("Studio browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
