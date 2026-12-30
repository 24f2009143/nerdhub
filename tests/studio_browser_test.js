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
    await c.send("Network.setBypassServiceWorker",{bypass:true});
    for (const width of [360,1280]) for (const dark of [false,true]) {
      const label = width + "-" + (dark ? "dark" : "light");
      await c.send("Storage.clearDataForOrigin",{origin:c.origin,storageTypes:"local_storage"});
      await c.size(width,width === 360 ? 740 : 800);
      await c.dark(dark);
      await c.goto("/", "document.querySelector('.graph-map button') && document.querySelector('link[href*=studio]')");
      await snap("hub-" + label);
      const positions = await c.run("['.hub-find','.card__go'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top))");
      console.log(label,positions);
      assert.ok(positions[0]<245 && positions[1]<(width===360 ? 500 : 690));
      if (width === 360) await click(".instrument summary");
      assert.equal(await c.run("document.querySelector('.instrument output').textContent"),"A → C → B → D → E · cost 8");
      await click(".graph-map button:nth-of-type(2)");
      assert.equal(await c.run("document.querySelector('.instrument output').textContent"),"A → C → B · cost 3");
      await snap("graph-" + label);
      await click("[data-maker]");
      await snap("maker-" + label);
      for (const type of ["keyDown","keyUp"]) await c.send("Input.dispatchKeyEvent",{type,key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
      await c.until("!document.querySelector('dialog[open]')");
      await click("[data-studio]");
      await snap("follow-" + label);
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-sheet nav a')].map(a=>a.hostname)"),["www.instagram.com","x.com"]);
      await step("yes");
      assert.match(await c.run("document.querySelector('.studio-line').textContent"),/seconds|click a link/);
      await snap("backer-" + label);
      await click(".studio-sheet summary");
      await snap("club-" + label);
      assert.equal(await c.run("document.querySelector('[data-back]').hasAttribute('href')"),false);
      assert.equal(await c.run("document.querySelector('.studio-total [data-total]').textContent"),"Bar offline");
      await click('input[value="International"]');
      await click('input[value="Monthly"]');
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-amounts input')].map(x=>x.value)"),["$5","$10","$20"]);
      await step("skip"); await step("sure");
      assert.ok(await c.run("!document.querySelector('dialog[open]') && !!document.querySelector('.studio-toast')"));
      await click("[data-studio]"); await step("skip"); await step("sure");
      assert.ok(await c.run("document.querySelector('.studio-line').textContent.length>10"));
      await step("close");
      await c.run("localStorage.removeItem('nh:studio:shown')");
      await c.goto("/pdsa/et/", "document.querySelector('.studio-offer')");
      assert.ok(!c.network().urls.some(url=>url.startsWith("/shared/studio.")));
      await snap("course-" + label);
      await click(".studio-offer");
      await c.until("document.querySelector('.studio-sheet[open] [data-step=yes]')");
      await step("close");
      await c.goto("/mlf/et/", "document.querySelector('.nh-act-panic')");
      assert.equal(await c.run("!!document.querySelector('.studio-offer')"),false);
      await c.run("localStorage.setItem('nh:studio:shown',Date.now()-5*86400000)");
      await c.goto("/pdsa/et/#panic", "window.nhApp");
      assert.equal(await c.run("!!document.querySelector('.studio-offer')"),false);
      await c.goto("/pdsa/et/#sprint", "document.querySelector('[data-a=end]')");
      assert.equal(await c.run("!!document.querySelector('[data-receipt],.studio-offer')"),false);
      await click("[data-a=end]"); await click("[data-receipt]");
      await c.until("document.querySelector('.studio-paper') && document.querySelector('link[href*=studio]').sheet");
      await snap("receipt-" + label);
      assert.match(await c.run("document.querySelector('.studio-paper').ariaLabel"),/Sprint · 0 answered.*Amount due: ₹0.00/);
      await click(".studio-sheet input");
      assert.doesNotMatch(await c.run("document.querySelector('.studio-paper').ariaLabel"),/Sprint|answered|@/);
      await c.run("window.expected = document.querySelector('.studio-paper').toDataURL(); HTMLAnchorElement.prototype.click = function(){ window.fileName=this.download; fetch(this.href).then(r=>r.blob()).then(b=>{const reader=new FileReader();reader.onload=()=>{window.sameImage=reader.result===window.expected};reader.readAsDataURL(b)}) }; Object.defineProperty(navigator,'canShare',{value:()=>false});true");
      await click(".studio-sheet input");
      await step("share");
      await c.until("window.sameImage && window.fileName==='nerdhub-public.png'");
      await c.send("Emulation.setEmulatedMedia", {media:"print"});
      assert.ok(await c.run("document.querySelector('.studio-paper').getBoundingClientRect().width>0 && !document.querySelector('#nh-root').getClientRects().length"));
      await c.send("Emulation.setEmulatedMedia", {media:"screen"});
      await step("close");
      await c.goto("/mlf/et/", "document.querySelector('.studio-offer')");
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
    await c.until("document.querySelector('[data-receipt=Mock]')");
    assert.deepEqual(c.errors, []);
    // Inject a local fixture into an empty page. No external calls or contributions.
    await c.goto("/privacy.html","document.body");
    const source = fs.readFileSync(path.join(__dirname, "../shared/studio.js"), "utf8")
      .replace(/"liveBarEndpoint": "[^"]*"/, '"liveBarEndpoint": "https://example.invalid/bar"')
      .replace(/"checkoutUrl": "[^"]*"/, '"checkoutUrl": "https://example.invalid/club"');
    await c.run(`
      document.body.innerHTML='<a class="studio-strip" data-studio><span data-total class="studio-track" hidden><i></i></span></a>';
      window.WebSocket=class {
        constructor(url){ this.url=url; window.socket=this; }
        close(){ this.closed=true; }
      };
      window.fetch=async () => Response.json({version:1,currency:'INR',raised:100,goal:500});
      ${source}
    `);
    await c.until("document.querySelector('.studio-track i').style.transform === 'scaleX(0.2)'");
    assert.equal(await c.run("socket.url"),"wss://example.invalid/bar");
    await click("[data-studio]"); await step("yes");
    await click('input[value="International"]'); await click('input[value="$10"]'); await click('input[value="Monthly"]');
    assert.equal(await c.run("document.querySelector('[data-back]').href"),"https://example.invalid/club?currency=USD&amount=10&frequency=monthly");
    await c.run(`for (const [version,raised] of [[2,350],[1,20],[3,-1]]) {
      socket.onmessage({data:JSON.stringify({version,raised,currency:"INR",goal:500})});
    }`);
    assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-track i')].map(i=>i.style.transform)"),["scaleX(0.7)","scaleX(0.7)"]);
    await c.run("dispatchEvent(new Event('pagehide'))");
    assert.equal(await c.run("socket.closed"),true);
    assert.deepEqual(c.errors, []);
    console.log("Studio browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
