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
    assert.ok(await c.run("document.documentElement.scrollWidth <= document.documentElement.clientWidth && ![...document.querySelectorAll('.studio-sheet[open]')].some(d=>d.scrollWidth>d.clientWidth)"),name);
    if (shots) {
      fs.mkdirSync(shots, {recursive:true});
      await c.shot(path.join(shots,name + ".png"));
    }
  };
  try {
    const addresses = fs.readFileSync(path.join(__dirname, "../shared/support.js"), "utf8"), source = fs.readFileSync(path.join(__dirname, "../shared/studio.js"), "utf8");
    const checkoutUrl = addresses.match(/"checkoutUrl": "([^"]*)"/)[1];
    assert.equal(new URL(checkoutUrl).protocol + new URL(checkoutUrl).search,"https:");
    const fixture = addresses
      .replace(/"liveBarEndpoint": "[^"]*"/, '"liveBarEndpoint": "https://example.invalid/bar"')
      .replace(/"checkoutUrl": "[^"]*"/, '"checkoutUrl": "https://example.invalid/club"')
      .replace(/"internationalUrl": "[^"]*"/, '"internationalUrl": "https://example.invalid/abroad?currency=USD"') + source;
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
      // The split always adds up to 100, one tap can send it all to one place, and the cat answers.
      await c.until("document.querySelector('.kbcat-says')?.textContent");
      const split = () => c.run("[...document.querySelectorAll('.studio-buckets input')].map(x=>+x.value)");
      assert.deepEqual(await split(),[20,20,20,20,20]);
      await snap("split-" + label);
      await c.run("(()=>{const x=document.querySelector('.studio-buckets input');x.value=60;x.dispatchEvent(new Event('input',{bubbles:true}))})()");
      const moved = await split();
      assert.ok(moved[0] === 60 && moved.reduce((x,y)=>x+y) === 100 && moved.every(n=>n%5 === 0),String(moved));
      const before = await c.run("document.querySelector('.kbcat-says').textContent");
      await click('.studio-buckets [data-step=all][data-bucket="4"]');
      assert.deepEqual(await split(),[0,0,0,0,100]);
      await c.until("document.querySelector('.studio-sheet .kbcat').dataset.mood === 'frenzy' && nhCat.MONEY['date!'].includes(document.querySelector('.kbcat-says').textContent)");
      assert.notEqual(await c.run("document.querySelector('.kbcat-says').textContent"),before);
      await snap("date-" + label);
      await step("till");
      // The payment link is the page's own address: no split, bucket or joke leaves with it.
      assert.deepEqual(await c.run("[...document.querySelectorAll('[data-back]')].map(a=>a.href)"),[checkoutUrl,"https://github.com/sponsors/krishnbhagat"]);
      assert.match(await c.run("document.querySelector('.studio-sheet').innerText"),/₹100 is what I’d suggest, ₹50 is the least/);
      assert.equal(await c.run("document.querySelector('.studio-total [data-total]').textContent"),"Goal ₹3,500");
      await snap("till-" + label);
      await click(".studio-sheet summary");
      await snap("club-" + label);
      await step("split");
      assert.deepEqual(await split(),[0,0,0,0,100]);
      // Closed without paying: one parting line, no second ask.
      await step("till"); await c.until("document.querySelector('.studio-sheet .kbcat-says')?.textContent");
      await step("close");
      await c.until("nhCat.TALK.lefttill.includes(document.querySelector('.kbcat-visit .kbcat-says')?.textContent)");
      await snap("parting-" + label);
      await c.goto("/pdsa/et/", "document.querySelector('.nh-act-panic')");
      await c.idle(250); assert.ok(!c.network().urls.some(url=>url.startsWith("/shared/studio.")));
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
      assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-sheet nav a')].map(a=>a.hostname)"),["www.instagram.com","x.com","github.com","www.reddit.com"]);
      await c.run(`document.querySelector('.studio-sheet nav a').addEventListener('click',event=>event.preventDefault());
        document.querySelector('.studio-sheet nav a').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        dispatchEvent(new Event("blur")); dispatchEvent(new Event("focus"));`);
      await step("yes");
      assert.ok(await c.run("(said => nhCat.TALK.followed1.some(line => said === line(said.match(/[\\d.]+/)[0])))(document.querySelector('.studio-line').textContent)"));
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
      assert.ok(await c.run("!document.querySelector('dialog[open]') && nhCat.TALK.onread.includes(document.querySelector('.kbcat-visit .kbcat-says').textContent)"));
      await snap("roast-" + label);
      await c.run("document.querySelector('.kbcat-visit').remove();localStorage.setItem('nh:studio:backer','1')");
      await click("[data-receipt]");
      await snap("seal-" + label);
      assert.match(await c.run("document.querySelector('.studio-paper').ariaLabel"),/BACKER/);
      await click(".studio-sheet input");
      assert.equal(await c.run("document.querySelector('.studio-paper').toDataURL()===window.expected"),true);
      await step("close");
      // The cat on the right edge: tap it, get its doors, get the sliders, and it returns.
      await c.goto("/", "document.querySelector('.studio-strip')");
      await c.run("localStorage.removeItem('nh:studio:backer')");
      const perched = "(p=>p&&getComputedStyle(p).visibility==='visible')(document.querySelector('.nudge-perch'))";
      await c.until(perched);
      await click(".nudge-perch button");
      await c.until("document.querySelector('.nudge[data-nudge=doors] .kbcat-says')?.textContent");
      await snap("reopened-" + label);
      await click(".nudge [data-club]");
      await c.until("document.querySelector('.studio-sheet[open] .studio-buckets')");
      assert.ok(!await c.run(perched));
      await step("close");
      await c.until("document.querySelector('.kbcat-visit')");
      assert.ok(!await c.run(perched), "one cat at a time");
      await c.until("!document.querySelector('.kbcat-visit') && " + perched);
      await snap("perch-" + label);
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
      await c.until("document.querySelector('.studio-buckets')");
      await step("till");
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
    await c.until("document.querySelector('.studio-buckets')");
    await c.run("window.beacons=[];navigator.sendBeacon=(url,body)=>beacons.push([String(url),body]);true");
    await step("till");
    assert.deepEqual(await c.run("[...document.querySelectorAll('[data-back]')].map(a=>a.href)"),["https://example.invalid/club","https://example.invalid/abroad?currency=USD","https://github.com/sponsors/krishnbhagat"]);
    await c.run("(()=>{const a=document.querySelector('[data-back]');a.addEventListener('click',e=>e.preventDefault());a.click()})()");
    assert.deepEqual(await c.run("beacons"),[["https://example.invalid/wish","0-0-0-0-100"]]);
    // Back in this tab with nothing paid, then with the payment page having sent the other tab home.
    const trip = async () => { await c.run("dispatchEvent(new Event('blur'));dispatchEvent(new Event('focus'))"); };
    await trip();
    await c.until("nhCat.TALK.unpaid.includes(document.querySelector('.studio-sheet .kbcat-says').textContent)");
    await c.run("(()=>{const a=document.querySelector('[data-back]');a.click();localStorage.setItem('nh:studio:backed-at',Date.now()+1)})()");
    await trip();
    await c.until("nhCat.TALK.thanks.includes(document.querySelector('.studio-sheet .kbcat-says')?.textContent)");
    await step("close");
    await click("[data-studio]");
    await c.until("document.querySelector('.studio-buckets')");
    await step("till");
    await c.run(`for (const [version,raised] of [[2,245000],[1,20],[3,-1]]) {
      socket.onmessage({data:JSON.stringify({version,paise:raised,currency:"INR"})});
    }`);
    assert.deepEqual(await c.run("[...document.querySelectorAll('.studio-track i')].map(i=>i.style.transform)"),["scaleX(0.7)","scaleX(0.7)"]);
    for (const [version,paise,title] of [[3,350000,"Retire the 8GB Mac"],[4,1700,"Exam servers"],[5,4600000,"Founder date fund"]]) {
      await c.run(`socket.onmessage({data:JSON.stringify({version:${version},currency:"INR",paise:${paise}})})`);
      assert.equal(await c.run("document.querySelector('[data-goal]').textContent"),title);
    }
    assert.match(await c.run("document.querySelector('[data-stage]').textContent"),/All four funded/);
    /* in one go: the tab coming back into view between two commands would rightly open the next socket */
    assert.equal(await c.run("(()=>{const open=socket;dispatchEvent(new Event('pagehide'));window.WebSocket=undefined;window.fetch=async()=>Response.json({version:6,currency:'INR',paise:170000});dispatchEvent(new Event('pageshow'));return open.closed})()"),true);
    await c.until("document.querySelector('[data-goal]').textContent==='Exam servers'");
    assert.equal(await c.run("document.querySelector('[data-total]').textContent"),"₹1,700 / ₹3,500");
    await c.run("dispatchEvent(new Event('pagehide'))");
    await c.run("localStorage.clear()");
    await c.goto("/#seal-first", "!location.hash && !!localStorage.getItem('nh:studio:first')");
    assert.equal(await c.run("!!document.querySelector('dialog[open]')"),false);
    // Back from the payment page: the cat celebrates once, the address is cleaned and a reload is quiet.
    for (const back of ["/?backed=1&razorpay_payment_id=pay_x&utm_source=test","/#seal-backer"]) {
      await c.run("localStorage.clear()");
      await c.goto(back, "document.querySelector('dialog[open] .kbcat-says')?.textContent");
      assert.equal(await c.run("location.search + location.hash"),back.includes("utm") ? "?utm_source=test" : "");
      assert.equal(await c.run("localStorage.getItem('nh:studio:backer') && document.querySelector('.studio-sheet .kbcat').dataset.mood"),"frenzy");
      await step("certificate");
      await c.until("document.querySelector('.studio-paper[data-ready]')");
      await c.goto("/", "document.querySelector('[data-studio]')");
      assert.equal(await c.run("!!document.querySelector('dialog[open]')"),false);
    }
    // The address is only a thank-you: a course page ignores it.
    await c.run("localStorage.clear()");
    await c.goto("/pdsa/et/?backed=1", "document.querySelector('.nh-act-panic')");
    assert.equal(await c.run("localStorage.getItem('nh:studio:backer') || !!document.querySelector('dialog[open]')"),false);
    assert.deepEqual(c.errors, []);
    console.log("Studio browser checks passed");
  } finally { await c.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
