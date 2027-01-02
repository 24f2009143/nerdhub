/* The Studio Cat: one drawing, its moods and everything it says, for both sites.
 * krishnbhagat.dev keeps the same file at assets/js/cat.js: a change here belongs there too.
 *
 * On NerdHub it sits on the edge of every page (shared/nudge.js) and is gone while a clock runs. Everywhere else it comes where someone chose
 * to talk to the studio: backing, sign-in, follow, community, First Run. It moves once when something happens and then sits still. On exam
 * day it tells no jokes.
 * Nothing typed or chosen here is sent anywhere by this file. The copy and pure functions run without a browser
 * (tools/tests/cat.test.js). */
(function () {
  "use strict";
  if (window.nhCat) return;

  const EXAM_DAY = "2027-01-10";
  const calm = (now = Date.now()) => new Date(now + 19800000).toISOString().slice(0, 10) === EXAM_DAY;
  const CALM = "Go well today. Everything here can wait.";

  /* mood: [eyes, mouth, arms, extras, what a screen reader hears] */
  const MOODS = {
    regal: ["half", "smug", "rest", "", "looking down at you, regally"],
    curious: ["open", "o", "rest", "", "suddenly interested"],
    side: ["side", "smug", "rest", "", "giving you a sideways look"],
    flat: ["flat", "flat", "rest", "", "unimpressed"],
    happy: ["shut", "smug", "rest", "", "quietly pleased"],
    smitten: ["open", "smug", "rest", "rose", "holding a rose in its teeth"],
    frenzy: ["heart", "grin", "up", "love", "losing its mind with joy, both paws in the air"],
    asleep: ["sleep", "flat", "rest", "zz", "asleep on duty"]
  };

  /* ---------- the treasury ---------- */
  const BUCKETS = [
    { id: "servers", name: "Exam servers" },
    { id: "mac", name: "Retire the 8GB Mac" },
    { id: "drop", name: "Drop 02 design lab" },
    { id: "food", name: "Noodles and chai" },
    { id: "date", name: "Date fund" }
  ];
  const EVEN = BUCKETS.map(() => 100 / BUCKETS.length);

  /* Moves one bucket and shares the rest between the others in the proportion they had. Always steps of 5, always 100. */
  function rebalance(split, index, value) {
    const set = Math.max(0, Math.min(100, Math.round(value / 5) * 5)), left = 100 - set;
    const others = split.map((v, i) => (i === index ? 0 : v)), sum = others.reduce((a, b) => a + b, 0);
    const ideal = others.map((v, i) => (i === index ? 0 : sum ? v * left / sum : left / (split.length - 1)));
    const next = ideal.map(v => Math.floor(v / 5) * 5);
    let spare = (left - next.reduce((a, b) => a + b, 0)) / 5;
    for (const i of ideal.map((v, i) => i).filter(i => i !== index).sort((a, b) => (ideal[b] - next[b]) - (ideal[a] - next[a]) || a - b)) {
      if (spare-- <= 0) break;
      next[i] += 5;
    }
    next[index] = set;
    return next;
  }

  const MONEY = {
    even: ["Twenty each. You also split the bill to the paisa, don’t you.",
      "Perfectly even. Maximum entropy, minimum courage.",
      "Nobody loves five things equally. Drag something.",
      "A uniform distribution. The coward’s prior.",
      "Fair to everyone. Exciting to no one.",
      "You’d referee a chess match by nodding at both sides.",
      "Twenty, twenty, twenty, twenty, twenty. I fell asleep at the third one.",
      "This is how committees feed cats. Late, and evenly.",
      "Balanced. Like a tree somebody else rebalanced for you.",
      "You left the defaults on. I bet your ringtone is also the default."],
    mixed: ["A considered portfolio. I’d have put it all on fish.",
      "Five buckets. None of them is mine. I’ve counted.",
      "There’s no cat bucket. I have noticed. I have noticed loudly.",
      "I guard this treasury for free. Look up “irony”.",
      "Interesting spread. I’ll pretend it was deliberate.",
      "You’re tuning this like a hyperparameter. There’s no validation set.",
      "Somewhere, a finance minister felt a draught.",
      "It adds up to 100. More than I can say for his weekly plan.",
      "I see a strategy forming. No, wait. It’s gone.",
      "Hedge funds hedge less than this.",
      "Keep sliding. I’m paid by the hour. I’m not paid.",
      "Every bucket got something. Participation trophies, but liquid."],
    servers: ["Servers. Sensible. You bring your own water bottle to parties.",
      "You funded uptime. Somewhere a 3 AM refresh just worked.",
      "The servers would thank you, but they only speak in status codes.",
      "Mostly servers. You back up your backups, and you’re right.",
      "Infrastructure is love that nobody notices until it’s down.",
      "The server room is warm. I’m all for the server room.",
      "You’ve chosen the bucket with no jokes in it. I tried. 503.",
      "A pager somewhere has gone quiet. It’s his phone. It’s on 4%.",
      "You read the uptime page for fun. There isn’t one. You checked."],
    "servers!": ["All of it on servers. Your love language is 200 OK.",
      "100% infrastructure. You read the terms and conditions for pleasure.",
      "Reliable. Responsible. Cached. Are you single?",
      "Every paisa on uptime. The night before the exam salutes you.",
      "Full servers. He gets nothing, the machine gets everything. Correct order.",
      "You could have funded romance. You funded redundancy. Same idea, really.",
      "All servers. I’ve told the load balancer. It’s torn.",
      "A hundred percent on something that hums in the dark. We’d get along.",
      "No dinner, no Mac, no date. Just availability. Chilling. Respect."],
    mac: ["The Mac has 8GB. The browser has opinions about all eight.",
      "He closes a tab to open a tab. Please.",
      "It swaps to disk. He swaps to despair.",
      "That laptop has seen things. Mostly the spinning wheel.",
      "He runs the test suite and makes tea. The tea wins.",
      "You could fry an egg on it. We have. It was a long build.",
      "8GB. A cat has more working memory, and I forgot what I was saying.",
      "Every extra gigabyte is one less sigh. I hear them all.",
      "He calls it “constraints breed creativity”. I call it swap."],
    "mac!": ["Full Mac. I sleep on the old one for the warmth. We need to talk.",
      "All in on RAM. You’ve seen the swap graph and you can’t unsee it.",
      "The old Mac heard you. It’s playing its fan very sadly.",
      "100% Mac. He’ll finally run two things. At once. Like a king.",
      "All of it on hardware. He’ll say it’s for “productivity”. It’s for the lid colour.",
      "A new Mac. He’ll keep the old one “just in case”. Forever. In a drawer.",
      "You’ve ended an era of closing tabs. I’ll miss the swearing.",
      "Everything on the laptop. I’ve already chosen my side of the keyboard."],
    drop: ["Drop 02. Nobody knows what it is. Including, crucially, him.",
      "You’re funding a sketchbook and a feeling.",
      "Design lab. It’s a desk. The desk has a lamp. That’s the lab.",
      "He has forty names for Drop 02 and no Drop 02.",
      "The design lab is currently a desk. Occasionally it’s also a bed.",
      "You’re an early investor in a drawing of a box.",
      "Drop 02 has a colour palette. It does not have a purpose. We’re close.",
      "He’ll need new pens. He has pens. He’ll need new pens.",
      "There’s a prototype. I sat on it. There were notes."],
    "drop!": ["100% Drop 02. He’ll be so motivated he’ll redraw the logo again.",
      "You’ve backed the unknown. I respect it. I also knocked it off the table.",
      "All in on the sequel. Nobody’s even finished the syllabus of the first one.",
      "Everything on Drop 02. Please act surprised when it has wings.",
      "Full design lab. He’s sharpening a pencil. It’s an app. He’s sharpening a pencil.",
      "100% on a secret. I know what it is. I’ve been told to look mysterious.",
      "You’ve funded a question mark. A beautifully kerned question mark.",
      "All of it on the next thing. The current thing is standing right here."],
    food: ["Two minutes, says the packet. Eleven, says the evidence.",
      "Noodles and chai: the true backend.",
      "He has eaten these standing up, over a keyboard, at 3 AM. Fund dignity instead?",
      "The chai is load-bearing.",
      "There’s a masala stain in the commit history. Spiritually.",
      "One pan, one fork, one developer. A monolith.",
      "He says he can cook. He can boil. Those are different functions.",
      "You’re funding the only dependency he never pins.",
      "He adds an egg when a release goes well. It’s been a while."],
    "food!": ["100% noodles. You’ve correctly identified the engine.",
      "All in on dinner. The commits will be fast and slightly salty.",
      "Not one rupee for a vegetable. Noted. Admired.",
      "Everything on chai. He’ll ship at 4 AM and regret it at 9.",
      "Full noodles. His doctor and I have asked to be left out of this.",
      "You’ve bought him about a week. A brown, delicious week.",
      "100% carbohydrates. This is what they mean by a full stack.",
      "All of it on food and not one mention of mine. Bold."],
    date0: ["Zero for the date fund. He saw. He’s fine. He’s redrawing the logo.",
      "0% romance. Even the null hypothesis got a better offer.",
      "You took the date money away. I’ll tell him gently. I won’t.",
      "Nothing for love. He’ll be home early, then. Again.",
      "Zero. I had ironed my cape for this.",
      "0%. The prior was already low. You’ve been very Bayesian about it.",
      "No date fund. More evenings for features. Cruel, but you’ll like the features.",
      "You looked at his love life and typed a nought. Efficient.",
      "Zero percent. I’m cancelling a table I hadn’t booked."],
    date1: [n => n + "% on love. That’s one coffee. Shared. Black.",
      n => "A " + n + "% chance at romance. He has walked into exams with less.",
      () => "It’s a start. He can afford the walk there.",
      n => n + "%. Enough for flowers, if they’re picked. From somewhere legal.",
      n => n + "% covers the auto there. The auto back is a stretch goal.",
      () => "He can now afford to be nervous near a café.",
      n => "With " + n + "% he can order something and pretend he isn’t hungry.",
      () => "A small bet on love. Technically that’s how all of them start."],
    date2: [n => n + "%. Coffee and a second topic of conversation.",
      () => "He just opened a document called “things to say”. It has headings.",
      () => "Now we’re talking. He isn’t. We’re working on it.",
      n => n + "%. He’s asked if “I made a website” is a personality. I said no.",
      () => "He’s watching a video on eye contact. At 2× speed.",
      () => "We’ve moved from “coffee” to “coffee and cake”. This is escalating.",
      n => n + "%. He’s stopped calling it a “user interview”. Progress.",
      () => "He has two shirts out. One is a NerdHub shirt. I’m handling it."],
    date3: [n => n + "%. He’s ironing. I didn’t know we owned an iron.",
      () => "Someone tell him binary search is not a personality.",
      n => n + "%! He asked me what people do with their hands.",
      () => "He has practised saying “and what about you?” eleven times. To me.",
      () => "He’s combing his hair. With what? We don’t own a comb. WITH WHAT?",
      n => n + "%. There will be a tablecloth. I’ve never seen him near a tablecloth.",
      () => "He asked if he should bring a slide deck. I said no. He said “a short one”.",
      () => "He’s practising a laugh. The neighbours have closed a window.",
      n => n + "%. He’s deleting “fun fact” from his opening line. Slowly. With grief."],
    "date!": ["ONE HUNDRED PERCENT. CANCEL THE SERVERS. MY HUMAN IS GOING OUTSIDE.",
      "ALL OF IT. ON LOVE. SOMEBODY FETCH THE GOOD CAPE.",
      "THE WHOLE TREASURY. FOR DINNER. WITH A PERSON. A REAL ONE.",
      "THIS IS NOT A DRILL. HE IS LOOKING FOR HIS OTHER SHOE.",
      "I’VE WAITED MY WHOLE NINE LIVES FOR THIS SLIDER.",
      "FULL ROMANCE. WE’RE DEPLOYING HIM TO PRODUCTION.",
      "HE SAID “I’LL JUST BE MYSELF”. SOMEBODY STOP HIM.",
      "BOOK THE TABLE. BY THE WINDOW. I’LL BE OUTSIDE THE WINDOW.",
      "NO SERVERS. NO NOODLES. ONLY DESTINY AND A SHARED STARTER.",
      "He’ll open with Dijkstra’s algorithm. I’ll be under the table, whispering “no”.",
      "Table for two. And one cat. I’m not negotiable.",
      "There’s always an exam coming, and you bought him DINNER. You’re my favourite.",
      "If this works, I’m best man. If it doesn’t, there’s always Drop 02.",
      "You could have funded uptime. You funded butterflies. He’s down. He’s up. He’s down.",
      "He’s asked me to proofread a text. It’s nine paragraphs. It says “hi”.",
      "I’ve never seen him close the laptop before. It makes a sound."],
    "servers+date": ["Uptime and romance. Both need a backup plan.",
      "Servers and a date. He’ll check the logs under the table. I’ll bite him.",
      "High availability, in both senses. Mostly the first.",
      "One of these replies in 40 milliseconds. The other says “seen”."],
    "mac+date": ["A new Mac and a date. One of them will run hot.",
      "A laptop and a love life. He’ll put stickers on one of them. Please let it be the laptop.",
      "He’ll bring the new Mac to the date. I know him. I’ve hidden the bag.",
      "More memory, and someone to remember. Ugh. That was sincere. Delete it."],
    "drop+date": ["Drop 02 or a second date. He can only ship one by March.",
      "Two launches. Neither has been tested with real users.",
      "A new product and a new person. He’ll make a logo for both.",
      "He’ll describe Drop 02 at dinner. For an hour. Fund the dessert."],
    "food+date": ["Noodles and a date. He’s about to make those the same plan.",
      "Dinner and a date. You’ve invented dinner dates. Well done.",
      "He’ll cook. I’ve moved the smoke alarm closer. He’ll cook.",
      "Chai for two. This is the most realistic budget I’ve seen all day."],
    "mac+food": ["RAM and noodles. Both go in at 3 AM and neither is enough.",
      "A laptop and a hot bowl, side by side. I’ve seen this film. It ends in rice.",
      "Mac and cheese was right there and he bought noodles.",
      "Fast machine, fast food, slow human."],
    "servers+mac": ["Servers and a Mac. You’ve met him, then.",
      "Two computers. You looked at five buckets and picked the two with fans.",
      "Everything here beeps. I hate it. It’s correct.",
      "Hardware at both ends and a tired man in the middle."]
  };

  /* The signs on the studio's doors: one plain mark for each place a link can go. */
  const MARKS = {
    reddit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><ellipse cx="12" cy="14.2" rx="7.4" ry="5.3" fill="currentColor"/><path d="M12 8.9 13.3 4.4 16.6 5.2"/><circle cx="17.7" cy="5.4" r="1.2" fill="currentColor"/><circle cx="4.4" cy="11.6" r="1.4" fill="currentColor"/><circle cx="19.6" cy="11.6" r="1.4" fill="currentColor"/><g stroke="#ff4500"><path d="M9.2 13.2v.01M14.8 13.2v.01" stroke-width="2.8"/><path d="M9.4 16.6q2.6 1.7 5.2 0" stroke-width="1.2"/></g></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .3"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.8"/><circle cx="12" cy="12" r="4"/><circle cx="16.8" cy="7.2" r=".7" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3 3 0 0 0 .5 6.2C0 8.07 0 12 0 12s0 3.93.5 5.8a3 3 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3 3 0 0 0 2.12-2.13C24 15.93 24 12 24 12s0-3.93-.5-5.8zM9.55 15.57V8.43L15.82 12z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.57 4.71h1.72v5.15h-1.72zm4.72 0H18v5.15h-1.71zM6 0 1.71 4.29v15.42h5.15V24l4.28-4.29h3.43L22.29 12V0zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71z"/></svg>',
    backer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21C5.5 16.4 2.6 13 2.6 8.9 2.6 5.900 4.900 3.800 7.500 3.800c1.900 0 3.500 1 4.500 2.700 1-1.700 2.600-2.700 4.500-2.700 2.600 0 4.900 2.100 4.900 5.100 0 4.100-2.900 7.500-9.400 12.100Z"/><path d="M8.900 8.600h6.200M8.900 11.100h6.200M9.700 8.600c3.900-.2 3.900 5 .2 4.800l3.300 3.400" stroke-width="1.500"/></svg>'
  };

  /* A split decides a mood and the name of the pool a line comes from. */
  function reading(split) {
    const at = Object.fromEntries(BUCKETS.map((b, i) => [b.id, split[i]])), all = BUCKETS.find(b => at[b.id] === 100);
    if (all) return { key: all.id + "!", mood: { date: "frenzy", servers: "flat", mac: "happy", drop: "side", food: "curious" }[all.id] };
    if (split.every(v => v === split[0])) return { key: "even", mood: "regal" };
    const top = BUCKETS.map(b => b.id).filter(id => at[id] >= 40);
    if (top.length === 2 && MONEY[top.join("+")]) return { key: top.join("+"), mood: at.date >= 40 ? "smitten" : "side" };
    if (at.date >= 60) return { key: "date3", mood: "smitten" };
    if (at.date >= 30) return { key: "date2", mood: "curious" };
    const first = BUCKETS.map(b => b.id).find(id => at[id] >= 50);
    if (first) return { key: first, mood: { servers: "flat", mac: "happy", drop: "side", food: "curious" }[first] };
    if (at.date === 0) return { key: "date0", mood: "flat" };
    if (at.date > 20) return { key: "date1", mood: "side" };
    return { key: "mixed", mood: "regal" };
  }

  /* ---------- everything else it says ---------- */
  const TALK = {
    poke: ["That’s my face. You may not have it.",
      "Again? Every poke is a question you didn’t answer.",
      "I’m vector art. You can’t pet me. You can only scale me.",
      "Infinite resolution. Finite patience.",
      "The crown is load-bearing. Stop it.",
      "I felt that in my bounding box.",
      "This is a studio, not a petting zoo. There’s a sign. I ate the sign.",
      "You have one thumb and you chose this.",
      "I’m telling the whiskers. All six.",
      "Poke me again and I’ll recite the syllabus.",
      "You’re revising. I can tell by how much you’re not.",
      "…all right. That one was nice."],
    signin: ["Sign in and your progress follows you to every device. Like me, but useful.",
      "Papers, please. I’m joking. It’s one button.",
      "Your phone and laptop haven’t spoken in weeks. Fix this family.",
      "This saves your place. I’d save your seat, but I’m in it.",
      "The button hasn’t moved. Neither have I.",
      "You’ll meet Google at the door. Tell them the cat sent you. They won’t care.",
      "I’m the front desk. There’s no desk. It’s the front.",
      "Sign in, and dropping your phone becomes only one tragedy.",
      "One tap, and your mistakes get a permanent home.",
      "No password to invent. I know what you’d have picked."],
    notnow: ["Fine. Your progress lives on this device. Don’t drop it in the bath.",
      "Not hurt. I’m a drawing.",
      "You’d do well on a negative-marking paper.",
      "I admire your consistency. Revise with it.",
      "Declined. I’ve written it in the book. There’s no book.",
      "A person of mystery. With exactly one browser.",
      "Understood. We never met. I’ll keep the hat on.",
      "“Not now.” The two most honest words in revision.",
      "All local, then. Artisanal progress. Single origin.",
      "Go. The door stays open. I can’t reach the handle."],
    signedin: ["You’re in. Your phone and your laptop are now on speaking terms.",
      "Signed in. Your mistakes can now follow you everywhere.",
      "Welcome. Wipe your paws.",
      "In you come. I’ve told the cloud. It’s just someone’s computer, but it’s pleased.",
      "Synced. You may now panic on any device.",
      "You’re official. I stamped something. It was the table.",
      "Your progress is safe. Your sleep schedule I can’t help with.",
      "Ah, it’s you. I kept your place. I sat on it.",
      "Connected. Every device now knows what you did in Week 3."],
    follow: ["He wrote this ask six times. I ate the first five.",
      "Follow him. It’s mostly builds, bugs and fonts. Mostly fonts.",
      "Press one. Any one. He’ll act normal. He won’t be normal.",
      "I don’t have a handle. I have thumbs-adjacent paws and a grudge.",
      "Four doors. He’s behind all of them, refreshing.",
      "He posts when something ships. So, rarely, and at 3 AM.",
      "A follow costs nothing. I checked twice. I wanted it to cost fish.",
      "He says he does this for the craft. He has notifications on.",
      "You’d be joining dozens of us. Some of them aren’t me.",
      "He practised looking casual about this. It took an afternoon."],
    skipped: ["Skipped. He’ll say he isn’t checking. He’s checking.",
      "You said no to him and he’ll dress it up as “user research”.",
      "Noted. I’ll tell him it was the Wi-Fi.",
      "A clean skip. No hesitation. You’ve done this before.",
      "He’ll write a blog post called “What I learned from a no”.",
      "That’s all right. I don’t follow him either. I walk ahead.",
      "Rejected. He’ll be in the kitchen, making a small noodle.",
      "Skip accepted. We’ll never speak of it. I’ll speak of it.",
      "Honestly? I’d have skipped too. I live with him.",
      "And they say decision trees are hard to interpret."],
    onread: ["I built a whole website to get left on read by my own button.",
      "The button and I have agreed to see other people.",
      "I’ll be fine. I have twenty subjects and a cat.",
      "Filed under “character development”.",
      "Turned down in my own dialog. With my own font.",
      "That’s two noes. In tennis I’d still be in this.",
      "I’ll remember you as a page view.",
      "Please close the door quietly. I did the hinges myself."],
    /* came back from a follow link after n seconds: too fast, a fair time, a long time; or never clicked one */
    followed0: [() => "No link clicked. Either you were here first or my lie detector is a button.",
      () => "You follow me already? Then why did you let me finish the speech.",
      () => "I’ll believe you. It’s that or build an API.",
      () => "No click, all confidence. You’d be excellent at vivas.",
      () => "Trust-based system. Like the last question on every paper."],
    followed1: [n => n + " seconds. Even the Wi-Fi wants to see the replay.",
      n => n + " seconds. The page hadn’t finished loading and you were already loyal.",
      n => "Followed in " + n + " seconds. That’s constant time. Suspiciously constant.",
      n => n + " seconds. You didn’t follow me. You touched the door and ran."],
    followed2: [() => "You came back. Half my side projects never did.",
      n => n + " seconds. A perfectly normal amount. I’m going to be weird about it.",
      () => "That’s a follow. I’m calm. I’ve told four people.",
      () => "Thank you. I’ll try to post something that isn’t about fonts.",
      n => n + " seconds of your life. I’ll make a certificate. Don’t tempt me."],
    followed3: [n => n + " seconds. You read things. Plural. I’m a little flustered.",
      n => n + " seconds? You scrolled. You’ve seen the old posts. We don’t discuss the old posts.",
      n => "You were gone " + n + " seconds. I redesigned the button. I put it back.",
      n => n + " seconds. That’s longer than some lectures hold me."],
    community: ["I moderate. I also sleep sixteen hours a day. Do the maths.",
      "Rule one: be kind. Rule two: show your working. Rule three is about me.",
      "Bring a wrong official key. We frame the good ones.",
      "Lurking is allowed. I invented it.",
      "It’s small in there. You could be a founding legend by Thursday.",
      "Come for the proofs. Stay because someone’s wrong about recursion.",
      "He reads every post. I read the ones with fish in them.",
      "It’s a room full of people avoiding the same chapter as you.",
      "Post a feature request. Watch him pretend it was already planned.",
      "There are flairs. I didn’t get one. I’ve appealed."],
    unjoined: ["Not today. The subreddit will be exactly as quiet as you left it.",
      "Fine. I’ll post in both voices.",
      "You closed Reddit before it opened. That may be the healthiest thing I’ve seen.",
      "Understandable. You have a chapter. It has you.",
      "I’ll save you a seat. I’ll be asleep on it.",
      "No Reddit during revision. Who raised you? They did well."],
    posted: ["You came back. Did you post, or did you lurk? Both count.",
      "Back already? The subreddit is still there. I checked with one eye.",
      "You went to Reddit and returned. There are myths about that.",
      "Welcome back. If you upvoted me, it was noticed. If you didn’t, also noticed.",
      "You’ve seen the outside. Tell me, is it still mostly screenshots?",
      "Good. That’s one more person who’ll argue about answer keys politely.",
      "You left with a question and came back with a tab. Classic."],
    till: ["Fifty rupees gets you in. I’d have charged fish.",
      "₹100 is a chai with ambition. At ₹500 I sit up straight.",
      "The next page is run by adults. Behave.",
      "You pick the number. I’ll pretend I can’t see it. I can’t. It’s their page.",
      "He suggests ₹100. I suggested fish. This is the compromise.",
      "No autopay on the rupee door. We’re not a gym.",
      "I asked for a tip jar. He built a treasury with sliders. This is the disease.",
      "This is the serious screen. I’ve put on the serious eyebrows.",
      "No tiers. No “most popular”. The most popular option is leaving.",
      "Pay or don’t. The questions can’t tell. I made sure."],
    closed: ["The till isn’t open yet. Keep your money. I’ll keep the split.",
      "No till today. You’ve won on a technicality.",
      "We forgot to build the part that takes money. That’s the studio in one sentence."],
    checkout: ["Go. I’ll hold your place. The payment page has no jokes. I checked.",
      "Off you go. If you come back empty-handed I’ll say nothing. Loudly.",
      "Through that door. Wipe the crumbs off your UPI PIN.",
      "I’ll wait here and look expensive.",
      "Good luck. They have forms. We don’t do forms. That’s why they have the money.",
      "Walk, don’t run. Actually, run. The kettle’s on.",
      "You’re really going. Nobody move. NOBODY MOVE.",
      "I’ll be right here, rehearsing two different faces."],
    leftclub: ["Closed. The treasury returns to its natural state: conceptual.",
      "You came, you slid, you left. Best visit all week.",
      "Good call. Keep it for chai. I’d have done the same, with more biting.",
      "And the sliders were never touched again. Until the next one of you.",
      "Free to enter, free to leave. Terrible casino.",
      "You closed it like someone checking the price of a hotel.",
      "I’ll put the coins back. There are no coins. I’ll put the coins back.",
      "He’ll never know. I’ll know. I know everything. I’m in the corner.",
      "No sale. The site’s still free. That’s the entire twist.",
      "I’ve seen faster exits, but only from Week 9."],
    lefttill: ["So close. I’d already lit the good candle.",
      "You saw the serious page and chose life. Fair.",
      "Closed at the till. In a shop, I’d follow you to the door. I’m legally a drawing.",
      "The date fund flickered. Did you see it? It flickered.",
      "No harm done. The noodles were expecting this.",
      "I’ve un-rehearsed the speech. It had a bit about you in it.",
      "Your split is saved. Your secret is safe. Your wallet is unharmed.",
      "And with that, the violins put down their violins.",
      "Changed your mind? Good minds do that. Mine’s been the same since breakfast.",
      "That was the most suspense this studio can afford."],
    unpaid: ["Back so soon? No stamp yet. I’m not looking at you. I’m looking near you.",
      "You visited the payment page and returned. Some people do museums.",
      "No receipt, no drama. A little drama. It’s passed.",
      "You looked at Razorpay and Razorpay looked at you. It happens.",
      "Empty-handed. As foretold. By me. Just now.",
      "Nothing happened and we’ll both be very normal about it.",
      "The date fund had one leg in its trousers. It’s fine. It’s taking them off.",
      "UPI down, or courage down? Both come back up.",
      "You went all that way and only brought yourself. I suppose that’s the gift.",
      "I had two faces ready. This is the other one."],
    thanks: ["YOU PAID FOR A FREE THING. YOU ABSOLUTE LEGEND.",
      "IT’S OFFICIAL. I’VE TOLD THE SERVERS. ONE OF THEM BLINKED.",
      "HE’S CRYING. IT’S FINE. IT’S THE GOOD KIND.",
      "SOMEBODY RING THE BELL. WE DON’T HAVE A BELL. BUY A BELL.",
      "MONEY! FROM A PERSON! ON PURPOSE! IN THIS ECONOMY!",
      "I TAKE BACK EVERYTHING I SAID ABOUT YOUR SPLIT.",
      "THE CROWN IS YOURS. NOT THIS ONE. A DIFFERENT, IMAGINARY ONE.",
      "THIS IS THE BEST THING TO HAPPEN SINCE THE CARDBOARD BOX.",
      "STAND BACK. I’M GOING TO DO A LAP. I’M A VECTOR. I’M DOING IT ANYWAY.",
      "WE’RE A REAL STUDIO NOW. SOMEBODY BUY A PLANT."],
    egg: ["You had every subject to choose from and you searched for me.",
      "Zero past questions about cats. I’ve raised it with the examiners.",
      "Search history: “dijkstra”, “dijkstra easy”, “cat”. A journey.",
      "You found me. The prize is that you now know where I am.",
      "I’m not on the syllabus. I’m under it.",
      "Try “cooked”. Or “sleep”. I didn’t say anything.",
      "O(1) lookup. I’m always in the same place. Asleep.",
      "This counts as revision if you squint. I’m always squinting."],
    home: ["You scrolled past wings, a sun and a lab to find me. Correct.",
      "He built the wings. I approved the landing.",
      "This is the footer. Reddit is louder. I’m in both.",
      "The studio is one person and one cat. Guess who’s management.",
      "The end. There’s no post-credits scene. This is the post-credits scene.",
      "Icarus flew too close to the sun. I found the warm patch and stopped.",
      "You read to the bottom. You’d survive our terms page.",
      "He says he’s hiring “eventually”. I’ve seen the budget. It’s me.",
      "I do the quality control. If I can sleep on it, it ships."],
    /* the milestone dialog: after a paper, after so many past questions, for a backer, and how it is left */
    gatepyqs: [n => n + " past questions. I counted. You were busy.",
      n => n + " questions in one sitting. Your chair has filed a complaint.",
      n => "That’s " + n + ". I’d have stopped at two and had a nap.",
      n => n + " down. Charged so far: nothing. I checked the maths. It’s a short sum.",
      n => n + " questions. Quick pause. I’m a toll booth with the barrier up."],
    gatepaper: ["Paper done. I’ll be brief. You’ve had enough long questions.",
      "You finished a whole paper. Nobody made you. I find that alarming.",
      "That’s the paper. Your result is behind me. It isn’t going anywhere.",
      "One paper, start to finish, ₹0.00. I’m told this is a business model.",
      "Before you go and argue with the answer key: one question of mine. Optional."],
    gatebacked: ["You’ve already paid. I’m only here to count.",
      "No till this time. You’ve been through it. Look, numbers.",
      "A backer. I’ve put the tin away. The sums are all yours."],
    gatefollow: ["Accepted in lieu of payment. I’ve just made that policy.",
      "That’ll do nicely. It costs nothing, and he’ll be strange about it all day.",
      "A follow. In this economy, that’s currency.",
      "Good. There and back. I’ll hold your place."],
    gateno: ["Back to it. The barrier was never down.",
      "Fair. It’s all still free. Mind the step.",
      "“No” is a complete sentence. So is “next question”.",
      "Good. Priorities. I’ll be on the wall.",
      "Right you are. Questions first. Tin later, or never."],
    nudge: {
      /* closed: it moves to the right edge of the page. Tapped there: the card comes back. */
      perch: ["I’ll be here, on the edge. Emotionally and literally.",
        "This is my ledge now. Tap it if you need a cat.",
        "Closed the card, kept the cat. Fair trade.",
        "I’m not hiding. I’m right-aligned.",
        "position: fixed. Mood: also fixed.",
        "I’ll wait here. I’ve nowhere to be and excellent balance.",
        "Pretend I’m a scrollbar. Tap the scrollbar if you miss me.",
        "I fit in the margin. Fermat couldn’t say that.",
        "Go on, read. I’ll hold the wall up.",
        "You may dismiss the card. The cat is load-bearing.",
        "Don’t mind me. I’m a footnote with ears.",
        "I’ve moved to the margin. The rent is better.",
        "One tap and I’m back. No taps and I’m furniture.",
        "I live here now. In computing we call this an edge case."],
      back: ["You rang. Well, you prodded.",
        "You came back. I’ll try not to make it a whole thing.",
        "That was my ear. Hello.",
        "Back by popular demand. The demand was you.",
        "I was only leaning. What do you need?",
        "The usual doors. I’ve dusted one of them.",
        "Ah. The margin has been consulted.",
        "You tapped a cat instead of a textbook. I respect it.",
        "I knew it. I had my crown on and everything.",
        "Out of the wall and into your evening. Go on, then.",
        "I told the wall you’d be back. The wall said nothing.",
        "Miss me? Don’t answer. It’s a small screen."],
      /* one line from the edge when something went right. streak is given the length of the run */
      right: ["Correct. I’ll alert nobody.",
        "Right. You may look slightly smug. I do.",
        "That’s a mark. Put it with the others.",
        "Correct, and on purpose. I could tell.",
        "Right answer. I was about to say that.",
        "Yes. That one. Well spotted.",
        "Correct. Somewhere, an examiner tutted.",
        "Right. I stopped washing to notice."],
      streak: [n => n + " in a row. I’ve sat up. Don’t make it a habit.",
        n => n + " straight. I’m running out of unimpressed faces.",
        n => n + " in a row. That isn’t luck. I checked. It’s barely even suspicious.",
        n => n + " correct and counting. I’m doing the counting. You’re welcome.",
        n => "That’s " + n + " in a row. I’d purr, but there’s a brand to consider.",
        n => n + " right answers, no gaps. Like a fence. I respect a fence."],
      lesson: ["Lesson finished. The page feels used. In a good way.",
        "One lesson down. I watched the whole thing with one eye.",
        "You got to the end. Most people get to the scroll bar.",
        "Lesson complete. It’s in there now. Try not to sneeze.",
        "You finished it. I had money on Tuesday.",
        "That’s a lesson. They don’t grow back. You can move on."],
      sprint: ["Sprint over. You ran. I supervised, lying down.",
        "The clock has stopped. You may breathe. I never started.",
        "Sprint done. I’ve seen the score. My face is always like this.",
        "That’s time. You were fast. The chair was faster, but it’s on wheels.",
        "Done. Heart rate up, backlog down. I only track one of those."],
      paper: ["Paper in. Pens down. Paws also down.",
        "You sat a whole paper. I sat on one. We’ve both contributed.",
        "That’s a full paper. Go and look at a tree.",
        "Paper finished. The rest is just reading.",
        "A whole paper, start to finish. I’d have left at the first graph."],
      doors: {
        yes: ["Good door. It sticks a little.", "Through there. Mind the algorithm.", "Off you go. I’ll keep the page warm.", "He’ll see that. He’ll pretend he didn’t."],
        no: ["Just visiting, then. Same as me.", "You opened it and closed it. That’s my whole day.", "Doors shut. Draught contained.", "No purchase necessary. No anything necessary."] },
      community: {
        lessons: ["A whole lesson. Come and tell the subreddit before it wears off.",
          "Lesson done. People should hear about this. Specific people. Here.",
          "You finished something. On purpose. The others won’t believe you. Tell them.",
          "That’s a lesson down. We keep the survivors over here.",
          "You got to the end. There’s a small room for people who do that."],
        pyqs: ["If one of those keys looked wrong, there’s a place for that.",
          "You’ve been answering questions. Bring the rude ones to the subreddit.",
          "Past papers, voluntarily. You need to meet the others. For your own sake.",
          "One of those questions deserved a complaint. We take complaints.",
          "You’ve earned an opinion. Reddit has space for one more."],
        minutes: ["Real studying. I timed it. Some of us are over here.",
          "Still here, still studying. Suspicious. Others like you gather here.",
          "You’ve been good for minutes on end. Blink. Then pick a door.",
          "Look at you, concentrating. I’ll be quick. Four doors.",
          "I’ve been watching you study. That sounded better in my head."],
        streak: ["That’s a run. Come and be insufferable about it in here.",
          "Several right in a row. The subreddit needs someone who knows things.",
          "You’re on a streak. Tell them before the next question finds out.",
          "Look at you, being correct repeatedly. There’s a room for that."],
        result: ["Clock’s off. Come and complain about it with professionals.",
          "You’ve got a score. They’ve got opinions. Natural fit.",
          "That’s over. Now for the post-match analysis. It’s mostly memes.",
          "Survived the clock. We hold a small, quiet gathering for that."],
        yes: ["Good. I’m the one with the crown.", "See you there. I’ll act like we haven’t met.", "Excellent door. My second favourite.", "Go on. I’ll guard your question.", "That’s a tap. He felt that. Somewhere, he sat up."],
        no: ["Fine. I’ll keep your seat warm. By sleeping on it.", "Back to work, then. One of us should.", "Understood. I was never here. I left a hair.", "Good. Focused. Slightly rude. You’ll go far.", "Closed. The × was always my best feature.", "Right. Shoulder officially untapped."] },
      watch: {
        lessons: ["Lessons, plural. You may now look at something that moves.",
          "You’ve read enough for one sitting. He also comes in video.",
          "Another lesson down. Your eyes have earned a different rectangle.",
          "You finish things. He’d like an audience like that."],
        pyqs: ["All those questions. Here’s something with no marks attached.",
          "You’ve been marked enough for now. None of these three will grade you.",
          "You’ve picked from four options all day. This time it’s three, and they’re all correct.",
          "No negative marking on this card. I checked."],
        minutes: ["Honest work. The next ten minutes can have a play button.",
          "Your break is approaching. I’ve taken the liberty of arranging it.",
          "Proper studying. Save one of these for when you stop.",
          "Still going? Good. This is for afterwards. I’m strict about afterwards."],
        streak: ["That’s a streak. Here’s something unmarked, for later.",
          "You keep being right. Rest your brain on one of these. Afterwards.",
          "A run like that deserves a rectangle with a play button.",
          "Several in a row. He’d like numbers that go up like that."],
        result: ["The clock’s stopped. These have clocks too, but they’re friendly.",
          "Score’s in. Go and watch someone else struggle.",
          "Done. Your eyes may now follow something for fun.",
          "That was timed. So are these, but nobody marks you."],
        yes: ["Good choice. Come back, though. I’m counting.", "Enjoy. I’ll keep your page warm.", "Off you go. I get no royalties. I’ve asked.", "He’ll see the number go up by one and pretend he didn’t."],
        no: ["Later, then. It’s not going anywhere. Neither am I.", "Fair. The book was here first.", "Strong. I’d have clicked.", "Back to it. The internet will keep."] },
      backer: {
        lessons: ["That’s several lessons and not one paywall. You could make that slightly his problem.",
          "He still pays the server bill in noodles. Just saying.",
          "You keep finishing lessons. He keeps finishing noodles. There’s a slider for both.",
          "All those lessons were free. So is this card. The button isn’t. That’s the whole pitch."],
        pyqs: ["All those questions, ₹0.00 charged. My accountant is also a cat. He’s upset.",
          "Your receipts all say ₹0.00. It’s a lovely number. There are others.",
          "You’ve answered plenty. I have one: who’s paying for the servers? It’s an SA. Two marks.",
          "Marks for you, invoices for him. There’s a slider for that."],
        minutes: ["You’ve been here a while and it’s still free. It stays free. This part is optional.",
          "You’ve been on his servers for ages. They like you. They also cost money.",
          "In a café you’d have bought a second chai by now.",
          "I’ve warmed this chair for you all day. There’s a date fund. I’ll say no more."],
        streak: ["A streak, free of charge. Everything here is. The button’s for afterwards.",
          "You’re on a run. His bank balance is also on a run. Other direction.",
          "All those right answers, and the bill says ₹0.00. You can edit that.",
          "You’re doing well. One of you should be."],
        result: ["That clock was free. So were the questions. So is leaving.",
          "Timed, marked, explained, ₹0.00. I’ve asked him about the business model.",
          "You finished something. I’m told that’s when people feel generous. I feel sleepy.",
          "You’ve got a result. He’s got a server bill. I’ve got a crown."],
        no: ["Understood. It’s still free. I’m still judging the noodles.", "Correct. Spend it on sleep.", "Fair. I’ll tell the treasury to sit down.", "No? Good. I’d started to feel professional.", "Closed. The date fund has gone back to reading.", "Right you are. Back to the free part, which is all of it."] }
    },
    first: { idle: ["Go on. I only read the interesting letters.", "An empty box. My favourite kind, usually.", "Type something. I’m very bored and extremely literate."],
      closed: ["The list isn’t open yet. The subreddit is. I’m on both, asleep.", "No list yet. He’s still building the thing to list."],
      name: ["That’s a name. I need the part with the @ in it.", "Keep going. This is currently just shouting.", "Almost an address. Right now it’s a mood."],
      student: ["A student address. Shouldn’t you be revising?", "Campus mail. The good stuff. Is there a quiz tomorrow? Don’t look.", "An institute address. I’ll sit up straight."],
      gmail: ["Gmail. Bold. Original. Continue.", "Another Gmail. I’m building a collection.", "Ah, gmail. From the Gmails of Everywhere."],
      plus: ["A plus sign. You filter your mail. I’m a little afraid of you.", "A plus address. You alphabetise your spices.", "You’ve labelled me before we’ve met. Fair."],
      ready: ["That’ll do. Press it before he redesigns the button.", "Looks real. I’ve been fooled before. Press it.", "A fine address. Good weight. Nice vowels."],
      saving: ["Carrying it over. In my mouth. Don’t worry about it.", "Hold on. I’m walking it there.", "Filing it. By filing I mean sitting on it carefully."],
      saved: ["YOU’RE IN. I TOLD HIM. HE’S PACING.", "GOT IT. I’VE PUT IT IN THE GOOD DRAWER.", "ONE MORE READER. HE NOW HAS TO BUILD THE THING."],
      failed: ["That didn’t land. Your address is still in the box. So is my paw.", "The internet dropped it. I’d never. Try again.", "It came back. Things do. Press it once more."] }
  };

  /* what is in the First Run box right now, read on this page only */
  function firstRun(value) {
    const v = String(value).trim().toLowerCase();
    if (!v) return { key: "idle", mood: "regal" };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { key: "name", mood: "side" };
    if (/\+/.test(v.split("@")[0])) return { key: "plus", mood: "curious" };
    if (/\.(?:ac|edu)(?:\.|$)|\.edu\./.test(v)) return { key: "student", mood: "flat" };
    if (v.endsWith("@gmail.com")) return { key: "gmail", mood: "side" };
    return { key: "ready", mood: "happy" };
  }

  /* A line at random that this browser has not heard. A pool starts again only when all of it has been said, and never with the line
   * just heard. What was said is remembered here as line numbers, for the joke only, and never leaves. */
  let said;
  function next(key, pool, value) {
    const list = [].concat(pool);
    if (!said) try { said = JSON.parse(localStorage.getItem("nh:cat:said")) || {}; } catch { said = {}; }
    let used = Array.isArray(said[key]) ? said[key].filter(i => i < list.length) : [];
    if (used.length >= list.length) used = list.length > 1 ? used.slice(-1) : [];
    const fresh = list.map((_, i) => i).filter(i => !used.includes(i)), at = fresh[Math.floor(Math.random()*fresh.length)];
    said[key] = [...used, at];
    try { localStorage.setItem("nh:cat:said", JSON.stringify(said)); } catch { /* private browsing: it may repeat itself */ }
    return typeof list[at] === "function" ? list[at](value) : list[at];
  }

  // drawing: tools/draw-cat.py
  const DRAWING = "<g class=\"sky\"><ellipse class=\"orbit\" cx=\"160\" cy=\"120\" rx=\"146\" ry=\"52\" transform=\"rotate(-16 160 120)\"/><path class=\"spark\" d=\"M26 80l2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1ZM296 71l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8ZM268 25.5l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2ZM54 19.5l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2Z\"/></g><g class=\"tail\"><path class=\"fur ol\" d=\"M232 286Q246.4 279.8 262 282Q275.8 275.1 284 262Q291.4 257.8 300 258Q300.5 248.4 296 240Q302 230.8 312 226Q308.5 217.5 301 212Q304.7 200.2 314 192Q307.1 185.8 298 184Q297.7 173.3 303 164Q294.2 162.6 286 166Q282.3 158.4 283 150Q274.7 154.7 270 163Q263.6 163.2 258 160Q257.2 170.6 262 180Q259.7 187.1 254 192Q256 200.1 262 206Q262.2 214.6 258 222Q252.6 225.9 250 232Q245.1 237.7 238 240Z\"/><path class=\"mark\" d=\"M286 170q8 10 5 22M300 196q3 9-4 18M302 226q-4 10-14 14M268 178q8 8 6 18\"/><path class=\"etch\" d=\"M250 240l8 6M256 252l8 4M264 262l8 0M280 210l6 8M276 220l5 8M290 240l-4 8M268 200l3 9M272 246l2 8\"/><path class=\"pale\" d=\"M298 184Q302 174 303 164 294 164 286 166 285 158 283 150 276 156 270 163 264 161 258 160 260 171 262 180 268 176 272 182 278 176 283 184 290 178 298 184Z\"/></g><g class=\"cape\"><path class=\"cloth ol\" d=\"M108 160C84 172 62 204 50 240 42 262 34 278 26 290H294C288 276 280 262 272 242 258 206 238 174 212 160 196 176 124 176 108 160Z\"/><path class=\"fold\" d=\"M96 186C82 212 72 246 64 288M118 206C108 232 102 260 98 288M226 186C240 212 250 246 256 288M204 208C214 232 220 260 224 288\"/><path class=\"etch-c\" d=\"M58 284l10-40M70 286l9-46M82 210l-14 30M90 200l-12 24M262 284l-10-40M250 286l-9-46M238 210l14 30M230 200l12 24M112 286l8-40M208 286l-8-40M120 288l6-30M200 288l-6-30M46 282l6-16M274 282l-6-16\"/><path class=\"stitch\" d=\"M196 262l16-22 24 12 14-22M212 240l-4-18M236 252l6 22M130 268l-14-18M130 268l12 16\"/><path class=\"node\" d=\"M193.4 262a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M209.4 240a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M233.4 252a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M247.4 230a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M205.4 222a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M239.4 274a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M127.4 268a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M113.4 250a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M139.4 284a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0\"/><path class=\"lace\" d=\"M26 290C34 278 42 262 50 240 62 204 84 172 108 160M294 290C288 276 280 262 272 242 258 206 238 174 212 160\"/><path class=\"bead\" d=\"M36 281l4-7M45 262l4-8M53 243l4-8M62 223l5-8M74 203l5-7M89 184l6-6M284 281l-4-7M275 262l-4-8M267 243l-4-8M258 223l-5-8M246 203l-5-7M231 184l-6-6\"/></g><g class=\"chest\"><path class=\"white ol\" d=\"M196 150Q206 153.2 214 160Q209 164.2 206 170Q210.4 176.4 212 184Q205.1 184.7 199 188Q202.6 195.6 203 204Q196.3 203.7 190 206Q192.8 214.8 192 224Q187.8 224.2 184 226Q186.2 237 184 248Q178.6 243.8 172 242Q168.6 256.2 160 268Q156.6 253.8 148 242Q142.6 246.2 136 248Q138.2 237 136 226Q131.8 225.8 128 224Q130.8 215.2 130 206Q123.3 206.3 117 204Q120.6 196.4 121 188Q114.1 187.3 108 184Q112.4 177.6 114 170Q109 165.8 106 160Q116 156.8 124 150Z\"/><path class=\"hair\" d=\"M138 214q4 10 12 14M182 214q-4 10-12 14M148 232q4 8 10 12M172 232q-4 8-10 12M126 196q4 8 10 10M194 196q-4 8-10 10\"/></g><g class=\"orb\"><circle class=\"glass ol\" cx=\"80\" cy=\"246\" r=\"38\"/><path class=\"galaxy\" d=\"M80 246c3-5 11-4 12 3 1 9-11 14-20 9-11-6-10-22 2-28 15-8 34 3 34 20M80 246c-3 5-11 4-12-3-1-9 11-14 20-9 11 6 10 22-2 28-15 8-34-3-34-20\"/><path class=\"etch-o\" d=\"M50 230a36 36 0 0 0 4 38M56 226a34 34 0 0 0 5 47M108 224a36 36 0 0 1 2 40M102 270a34 34 0 0 1-14 9\"/><path class=\"dust\" d=\"M60 222.5l0.9 2.6 2.6 0.9-2.6 0.9-0.9 2.6-0.9-2.6-2.6-0.9 2.6-0.9ZM100 263l0.8 2.2 2.2 0.8-2.2 0.8-0.8 2.2-0.8-2.2-2.2-0.8 2.2-0.8ZM104 229.5l0.7 1.9 1.9 0.7-1.9 0.7-0.7 1.9-0.7-1.9-1.9-0.7 1.9-0.7Z\"/><path class=\"ring\" d=\"M36 254C28 262 60 268 88 262 118 256 134 244 124 238\"/></g><g class=\"book\"><path class=\"cloth2 ol\" d=\"M182 280h92a5 5 0 0 1 0 14H182q-6-7 0-14Z\"/><path class=\"pages\" d=\"M186 284h84M186 287h84M186 290h84\"/></g><g class=\"collar\"><path class=\"cloth ol\" d=\"M92 150C84 164 82 178 86 192 110 206 136 212 160 214 184 212 210 206 234 192 238 178 236 164 228 150 206 176 184 186 160 188 136 186 114 176 92 150Z\"/><path class=\"lace\" d=\"M86 192C110 206 136 212 160 214 184 212 210 206 234 192\"/><path class=\"bead\" d=\"M94 193l3 7M106 199l2 7M119 204l2 7M133 208l1 7M226 193l-3 7M214 199l-2 7M201 204l-2 7M187 208l-1 7\"/></g><g class=\"arms a-up\"><path class=\"fur ol\" d=\"M124 226C84 208 48 170 30 128L62 114C76 148 112 172 150 184Z\"/><path class=\"mark\" d=\"M48 158q8-10 24-14M66 182q8-10 22-16\"/><g transform=\"rotate(157 45 114)\"><path class=\"white ol\" d=\"M23 94C17 102 19 118 31 120C37 124 43 123 46 121C52 124 58 122 61 118C71 114 69 100 63 93L60 82 54 91 50 78 44 90 39 80 34 92 27 83Z\"/><path class=\"toes\" d=\"M37 121v-7M50 122v-7\"/><path class=\"etch\" d=\"M30 104l-2 6M59 102l2 6\"/></g><path class=\"fur ol\" d=\"M196 226C236 208 272 170 290 128L258 114C244 148 208 172 170 184Z\"/><path class=\"mark\" d=\"M272 158q-8-10-24-14M254 182q-8-10-22-16\"/><g transform=\"rotate(-157 275 114)\"><path class=\"white ol\" d=\"M297 94C303 102 301 118 289 120C283 124 277 123 274 121C268 124 262 122 259 118C249 114 251 100 257 93L260 82 266 91 270 78 276 90 281 80 286 92 293 83Z\"/><path class=\"toes\" d=\"M283 121v-7M270 122v-7\"/><path class=\"etch\" d=\"M290 104l2 6M261 102l-2 6\"/></g></g><g class=\"mane\"><path class=\"white ol\" d=\"M214 128Q230.1 135.4 240 150Q231.8 149.6 224 152Q232.8 160.3 236 172Q225.2 169 214 170Q219.8 179.2 220 190Q210.6 184.7 200 183Q202.7 192.5 200 202Q192.4 195.5 183 192Q182.5 201.8 177 210Q173.6 203.2 168 198Q166.2 207.1 160 214Q157.4 205.3 152 198Q149.2 205.3 143 210Q141.6 200.5 137 192Q129.9 199.4 120 202Q121.7 192.5 120 183Q111 189.3 100 190Q104.8 180.5 106 170Q95.3 174.1 84 172Q91.8 163.1 96 152Q87.7 153.2 80 150Q95 141.3 106 128Z\"/><path class=\"etch\" d=\"M222 146l8 5M218 164l9 6M204 176l6 9M190 184l2 10M172 190l1 11M160 192v14M148 190l-1 11M130 184l-2 10M116 176l-6 9M102 164l-9 6M98 146l-8 5\"/></g><g class=\"brooch\"><path class=\"gold ol\" d=\"M160 184l5 9 11-3-4 10 11 6-11 5 4 10-11-2-5 11-5-11-11 2 4-10-11-5 11-6-4-10 11 3Z\"/><path class=\"gem ol\" d=\"M160 195l8 11-8 14-8-14Z\"/><path class=\"glint\" d=\"M160 195v25M152 206h16\"/></g><g class=\"arms a-rest\"><path class=\"fur ol\" d=\"M118 206C104 200 84 200 72 208 60 214 54 224 56 232L100 236C108 232 124 226 130 220Z\"/><path class=\"mark\" d=\"M108 206q-6 8-4 18M94 204q-6 8-4 18\"/><path class=\"white ol\" d=\"M58 208C52 216 54 232 66 234C72 238 78 237 81 235C87 238 93 236 96 232C106 228 104 214 98 207L95 196 89 205 85 192 79 204 74 194 69 206 62 197Z\"/><path class=\"toes\" d=\"M72 235v-7M85 236v-7\"/><path class=\"etch\" d=\"M65 218l-2 6M94 216l2 6\"/><path class=\"fur ol\" d=\"M206 214C220 212 238 224 244 242L250 262 206 266C200 250 194 232 194 224Z\"/><path class=\"mark\" d=\"M212 228q12-4 24 0M216 242q12-4 26-1\"/><path class=\"white ol\" d=\"M250 258C256 266 254 282 242 284C236 288 230 287 227 285C221 288 215 286 212 282C202 278 204 264 210 257L213 246 219 255 223 242 229 254 234 244 239 256 246 247Z\"/><path class=\"toes\" d=\"M236 285v-7M223 286v-7\"/><path class=\"etch\" d=\"M243 268l2 6M214 266l-2 6\"/></g><g class=\"head\"><g class=\"ear ear-r\"><path class=\"fur ol\" d=\"M180 72C186 48 200 26 214 8 219 24 223 40 224 54L229 62 223 66 227 77 221 80 222 92Z\"/><path class=\"inner\" d=\"M190 72C194 54 202 38 210 26 213 42 215 60 213 82Z\"/><path class=\"tuftline\" d=\"M196 78c2-14 6-24 11-34M203 80c1-12 4-22 7-28M214 8c1-5 1-8 0-13M214 8c3-3 5-6 6-10\"/></g><g class=\"ear ear-l\"><path class=\"fur ol\" d=\"M140 72C134 48 120 26 106 8 101 24 97 40 96 54L91 62 97 66 93 77 99 80 98 92Z\"/><path class=\"inner\" d=\"M130 72C126 54 118 38 110 26 107 42 105 60 107 82Z\"/><path class=\"tuftline\" d=\"M124 78c-2-14-6-24-11-34M117 80c-1-12-4-22-7-28M106 8c-1-5-1-8 0-13M106 8c-3-3-5-6-6-10\"/></g><path class=\"fur ol\" d=\"M160 62C178 62 206 66 218 82 226 92 228 104 227 112Q237.6 115.8 244 125Q235.7 125 228 128Q238.2 134.1 243 145Q233.6 142.7 224 144Q231.2 151.1 233 161Q222.9 157 212 157Q215.4 164.2 214 172Q206.6 167.5 198 166Q197.7 173.8 193 180Q187.9 174.3 181 171Q178.1 177.4 172 181Q166.6 176.8 160 175Q153.4 176.8 148 181Q141.9 177.4 139 171Q132.1 174.3 127 180Q122.3 173.8 122 166Q113.4 167.5 106 172Q104.6 164.2 108 157Q97.1 157 87 161Q88.8 151.1 96 144Q86.4 142.7 77 145Q81.8 134.1 92 128Q84.3 125 76 125Q82.4 115.8 93 112C92 104 94 92 102 82 114 66 142 62 160 62Z\"/><path class=\"white\" d=\"M160 92C166 104 170 112 178 122 196 124 208 132 214 146L212 157 214 172 198 166 193 180 181 171 172 181 160 175 148 181 139 171 127 180 122 166 106 172 108 157 106 146C112 132 124 124 142 122 150 112 154 104 160 92Z\"/><path class=\"mark\" d=\"M160 64v20M149 65c0 8 2 14 5 20M171 65c0 8-2 14-5 20M136 68c0 9 4 16 10 21M184 68c0 9-4 16-10 21M124 74c1 8 4 13 9 17M196 74c-1 8-4 13-9 17M98 112c8 0 14 2 19 6M96 124c8-1 14 0 20 3M222 112c-8 0-14 2-19 6M224 124c-8-1-14 0-20 3\"/><path class=\"etch\" d=\"M108 96l-4 8M106 134l-8 3M112 140l-9 5M214 140l9 5M216 134l8 3M212 96l4 8M128 84l-4 6M196 84l4 6M118 88l-3 6M205 88l3 6M112 104h6M208 104h-6M142 90l1 7M178 90l-1 7\"/><path class=\"hair\" d=\"M102 150q6 6 12 6M116 162q6 4 11 3M218 150q-6 6-12 6M204 162q-6 4-11 3M150 170q6 4 10 0M170 170q-6 4-10 0\"/><path class=\"whisk\" d=\"M124 144 74 134M124 149 70 150M126 154 78 167M196 144l50-10M196 149l54 1M194 154l48 13\"/><path class=\"dots\" d=\"M134 143h.1M128 148h.1M136 150h.1M186 143h.1M192 148h.1M184 150h.1\"/><g class=\"eyes e-half\"><path class=\"iris\" d=\"M117 107C124 94 142 95 150 114C140 120 124 118 117 107Z\"/><ellipse class=\"pupil\" cx=\"134\" cy=\"109\" rx=\"3.2\" ry=\"8\"/><circle class=\"glint-dot\" cx=\"138\" cy=\"107\" r=\"1.8\"/><path class=\"fur\" d=\"M115 105C124 90 142 92 152 114C142 107 128 104 115 105Z\"/><path class=\"lid\" d=\"M115 106C126 104 140 106 151 115\"/><path class=\"under\" d=\"M120 112C128 119 140 119 148 115\"/><path class=\"iris\" d=\"M203 107C196 94 178 95 170 114C180 120 196 118 203 107Z\"/><ellipse class=\"pupil\" cx=\"186\" cy=\"109\" rx=\"3.2\" ry=\"8\"/><circle class=\"glint-dot\" cx=\"190\" cy=\"107\" r=\"1.8\"/><path class=\"fur\" d=\"M205 105C196 90 178 92 168 114C178 107 192 104 205 105Z\"/><path class=\"lid\" d=\"M205 106C194 104 180 106 169 115\"/><path class=\"under\" d=\"M200 112C192 119 180 119 172 115\"/></g><g class=\"eyes e-open\"><path class=\"iris\" d=\"M116 108C122 88 144 89 151 113C142 123 123 121 116 108Z\"/><ellipse class=\"pupil\" cx=\"134\" cy=\"106.5\" rx=\"7\" ry=\"9.5\"/><circle class=\"glint-dot\" cx=\"137\" cy=\"102.5\" r=\"2.6\"/><path class=\"lid\" d=\"M115 109C122 88 144 88 152 114\"/><path class=\"iris\" d=\"M204 108C198 88 176 89 169 113C178 123 197 121 204 108Z\"/><ellipse class=\"pupil\" cx=\"186\" cy=\"106.5\" rx=\"7\" ry=\"9.5\"/><circle class=\"glint-dot\" cx=\"189\" cy=\"102.5\" r=\"2.6\"/><path class=\"lid\" d=\"M205 109C198 88 176 88 168 114\"/></g><g class=\"eyes e-side\"><path class=\"iris\" d=\"M117 107C124 94 142 95 150 114C140 120 124 118 117 107Z\"/><ellipse class=\"pupil\" cx=\"141\" cy=\"109.5\" rx=\"3.6\" ry=\"6.5\"/><path class=\"fur\" d=\"M115 105C124 90 142 92 152 114C142 107 128 105 115 105Z\"/><path class=\"lid\" d=\"M115 107C126 105 140 106 151 115\"/><path class=\"iris\" d=\"M203 107C196 94 178 95 170 114C180 120 196 118 203 107Z\"/><ellipse class=\"pupil\" cx=\"193\" cy=\"109.5\" rx=\"3.6\" ry=\"6.5\"/><path class=\"fur\" d=\"M205 105C196 90 178 92 168 114C178 107 192 105 205 105Z\"/><path class=\"lid\" d=\"M205 107C194 105 180 106 169 115\"/></g><g class=\"eyes e-heart\"><path class=\"iris\" d=\"M115 108C120 84 146 85 152 112C144 125 122 124 115 108Z\"/><path class=\"heart\" d=\"M134 114C119.6 104.1 126.8 94.2 134 101.8C141.2 94.2 148.4 104.1 134 114Z\"/><circle class=\"glint-dot\" cx=\"130\" cy=\"101\" r=\"2\"/><path class=\"lid\" d=\"M114 109C120 84 146 84 153 113\"/><path class=\"iris\" d=\"M205 108C200 84 174 85 168 112C176 125 198 124 205 108Z\"/><path class=\"heart\" d=\"M186 114C171.6 104.1 178.8 94.2 186 101.8C193.2 94.2 200.4 104.1 186 114Z\"/><circle class=\"glint-dot\" cx=\"182\" cy=\"101\" r=\"2\"/><path class=\"lid\" d=\"M206 109C200 84 174 84 167 113\"/></g><g class=\"eyes e-shut\"><path class=\"lid\" d=\"M118 112Q134 94 150 112\"/><path class=\"lid\" d=\"M170 112Q186 94 202 112\"/></g><g class=\"eyes e-sleep\"><path class=\"lid\" d=\"M119 106Q134 117 149 106\"/><path class=\"under\" d=\"M125 114l-2 4M134 116v4M143 114l2 4\"/><path class=\"lid\" d=\"M171 106Q186 117 201 106\"/><path class=\"under\" d=\"M177 114l-2 4M186 116v4M195 114l2 4\"/></g><g class=\"eyes e-flat\"><path class=\"iris\" d=\"M119 110L149 113C140 120 126 119 119 110Z\"/><ellipse class=\"pupil\" cx=\"134\" cy=\"112\" rx=\"3\" ry=\"4\"/><path class=\"lid\" d=\"M116 107L151 113\"/><path class=\"iris\" d=\"M201 110L171 113C180 120 194 119 201 110Z\"/><ellipse class=\"pupil\" cx=\"186\" cy=\"112\" rx=\"3\" ry=\"4\"/><path class=\"lid\" d=\"M204 107L169 113\"/></g><path class=\"nose ol\" d=\"M152 134q8-4 16 0-2 7-8 10-6-3-8-10Z\"/><g class=\"mouth-set m-smug\"><path class=\"lip\" d=\"M160 144v5M160 149q-8 9-19 3M160 149q9 9 21-1\"/></g><g class=\"mouth-set m-flat\"><path class=\"lip\" d=\"M160 144v7M146 153h28\"/></g><g class=\"mouth-set m-o\"><path class=\"lip\" d=\"M160 144v4\"/><ellipse class=\"mouth ol\" cx=\"160\" cy=\"155\" rx=\"5\" ry=\"6\"/></g><g class=\"mouth-set m-grin\"><path class=\"lip\" d=\"M160 144v4\"/><path class=\"mouth ol\" d=\"M140 149Q160 152 180 149 178 170 160 171 142 170 140 149Z\"/><path class=\"tongue\" d=\"M149 164q11-7 22 0-4 6-11 6.5-7-.5-11-6.5Z\"/><path class=\"fang\" d=\"M146 150l3 6 3-5.5M168 150.5l3 5.5 3-6\"/></g><g class=\"rose\"><path class=\"stem\" d=\"M178 152Q206 160 232 146M206 156l6 8M214 154l3-8\"/><path class=\"leaf ol\" d=\"M206 157c6 0 10 3 11 9-7 0-11-3-11-9Z\"/><path class=\"petal ol\" d=\"M228 148c-6-8-2-19 8-20 10-1 17 8 13 17-4 9-16 11-21 3Z\"/><path class=\"petalline\" d=\"M232 144c-2-6 2-11 7-10 5 1 6 7 2 9-3 2-6 0-5-3\"/></g><g class=\"crown\"><path class=\"gold ol\" d=\"M126 68L118 34 136 48 142 24 153 44 160 14 167 44 178 24 184 48 202 34 194 68C174 60 146 60 126 68Z\"/><path class=\"band\" d=\"M127 63C147 55 173 55 193 63\"/><path class=\"gem ol\" d=\"M160 44l5 7-5 7-5-7ZM139 52l4 5-3 5-4-5ZM181 52l4 5-4 5-3-5Z\"/><path class=\"knob ol\" d=\"M115 33a3 3 0 1 0 6 0 3 3 0 1 0-6 0M139 23a3 3 0 1 0 6 0 3 3 0 1 0-6 0M157 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M175 23a3 3 0 1 0 6 0 3 3 0 1 0-6 0M199 33a3 3 0 1 0 6 0 3 3 0 1 0-6 0\"/></g></g><g class=\"a-peek\"><path class=\"white ol\" d=\"M76 113C70 121 72 137 84 139C90 143 96 142 99 140C105 143 111 141 114 137C124 133 122 119 116 112L113 101 107 110 103 97 97 109 92 99 87 111 80 102Z\"/><path class=\"toes\" d=\"M90 140v-7M103 141v-7\"/><path class=\"etch\" d=\"M83 123l-2 6M112 121l2 6\"/><path class=\"white ol\" d=\"M244 113C250 121 248 137 236 139C230 143 224 142 221 140C215 143 209 141 206 137C196 133 198 119 204 112L207 101 213 110 217 97 223 109 228 99 233 111 240 102Z\"/><path class=\"toes\" d=\"M230 140v-7M217 141v-7\"/><path class=\"etch\" d=\"M237 123l2 6M208 121l-2 6\"/></g><path class=\"floor\" d=\"M14 294H306\"/><g class=\"love\"><path class=\"heart\" d=\"M30 65C15.6 55.1 22.8 45.2 30 52.9C37.2 45.2 44.4 55.1 30 65ZM290 54C274 43 282 32 290 40.5C298 32 306 43 290 54ZM72 46C62.4 39.4 67.2 32.8 72 37.9C76.8 32.8 81.6 39.4 72 46ZM250 27C238.8 19.3 244.4 11.6 250 17.6C255.6 11.6 261.2 19.3 250 27ZM16 174C6.4 167.4 11.2 160.8 16 165.9C20.8 160.8 25.6 167.4 16 174ZM306 146C296.4 139.4 301.2 132.8 306 137.9C310.8 132.8 315.6 139.4 306 146Z\"/><path class=\"coin ol\" d=\"M34 208a8 8 0 1 0 16 0 8 8 0 1 0-16 0M276 214a8 8 0 1 0 16 0 8 8 0 1 0-16 0\"/><path class=\"rupee\" d=\"M39 205h7M39 208h7M41 205c5 0 5 5 0 5l4 4M281 211h7M281 214h7M283 211c5 0 5 5 0 5l4 4\"/></g><g class=\"zz\"><path class=\"lip\" d=\"M238 78h14l-14 16h14M260 50h18l-18 20h18\"/></g>";
  // end drawing

  const PALETTE = "--cat-dark:#14161c;--cat-fur:#a5a7ae;--cat-tabby:#54575f;--cat-white:#f7f5f0;--cat-cloth:#1b2a63;--cat-fold:#3b55b5;--cat-gold:#f2b535;--cat-gem:#2f5ff0;--cat-eye:#79b4ff;--cat-nose:#d58f7a;--cat-heart:#e0483f;--cat-leaf:#3f8f5f;--cat-whisk:#8d8f97";
  const rule = (names, css) => names.split(",").map(n => ".kbcat ." + n).join(",") + "{" + css + "}";
  const STYLE = ".kbcat{" + PALETTE + ";display:block;overflow:hidden}.kbcat[data-crop=full]{overflow:visible}" +
    rule("ol", "stroke:var(--cat-dark);stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round") +
    rule("fur", "fill:var(--cat-fur)") + rule("white,pale", "fill:var(--cat-white)") + rule("cloth", "fill:var(--cat-cloth)") + rule("cloth2,gem", "fill:var(--cat-gem)") +
    rule("gold,coin,knob,node,spark,dust", "fill:var(--cat-gold)") + rule("leaf", "fill:var(--cat-leaf)") + rule("inner", "fill:var(--cat-nose);opacity:.55") + rule("nose,tongue", "fill:var(--cat-nose)") +
    rule("mouth,pupil,glass", "fill:var(--cat-dark)") + rule("iris", "fill:var(--cat-eye);stroke:var(--cat-dark);stroke-width:1.4") + rule("glint-dot,fang", "fill:#fff") + rule("heart,petal", "fill:var(--cat-heart)") +
    rule("mark,hair,lid,under,lip,whisk,dots,tuftline,fold,lace,bead,band,toes,galaxy,ring,orbit,floor,pages,glint,stem,petalline,rupee,etch,etch-c,etch-o,stitch",
      "fill:none;stroke:var(--cat-dark);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6") +
    rule("mark", "stroke-width:4;stroke:var(--cat-tabby)") + rule("hair", "stroke:var(--cat-fur);stroke-width:1.5") + rule("lid", "stroke-width:3") + rule("lip", "stroke-width:2") +
    rule("whisk", "stroke:var(--cat-whisk);stroke-width:1.1") + rule("dots", "stroke-width:2.4;stroke:var(--cat-tabby)") + rule("tuftline", "stroke:var(--cat-whisk);stroke-width:1.2") + rule("fold", "stroke:var(--cat-fold)") +
    rule("lace", "stroke:var(--cat-gold);stroke-width:4") + rule("bead", "stroke-width:1.5") + rule("galaxy", "stroke:var(--cat-eye);stroke-width:1.4") + rule("ring", "stroke:var(--cat-gold);stroke-width:1.5") +
    rule("orbit", "stroke:var(--cat-whisk);stroke-width:1.1;stroke-dasharray:1 6") + rule("floor", "stroke:var(--cat-whisk)") + rule("pages", "stroke:var(--cat-white);stroke-width:1") +
    rule("glint", "stroke:#fff;opacity:.6;stroke-width:.9") + rule("stem", "stroke:var(--cat-leaf);stroke-width:2.6") + rule("zz .lip", "stroke:var(--cat-whisk);stroke-width:2.4") +
    rule("etch", "stroke-width:.9;stroke:var(--cat-tabby)") + rule("etch-c,etch-o", "stroke-width:1;stroke:var(--cat-fold)") + rule("stitch", "stroke:var(--cat-gold);stroke-width:1.1;stroke-dasharray:3 2") +
    rule("eyes,mouth-set,arms,rose,love,zz,a-peek", "display:none") + ".kbcat[data-crop=peek] :is(.a-peek){display:inline}.kbcat[data-crop=peek] :is(.sky,.tail){display:none}" +
    Object.entries(MOODS).map(([mood, [eyes, mouth, arms, extra]]) =>
      [".e-" + eyes, ".m-" + mouth, ".a-" + arms, extra && "." + extra].filter(Boolean).map(part => ".kbcat[data-mood=" + mood + "] " + part).join(",") + "{display:inline}").join("") +
    ".kbcat .head,.kbcat .crown,.kbcat .tail,.kbcat .arms,.kbcat .love>*{transform-box:fill-box;transform-origin:50% 100%}";
  const CROPS = { full: "0 -14 320 314", bust: "62 -8 194.6 194.6", peek: "76 -8 168 146" };
  const markup = (mood = "regal", crop = "full", standalone = false) => '<svg class="kbcat"' + (standalone ? ' xmlns="http://www.w3.org/2000/svg" width="960" height="942"' : "") +
    ' viewBox="' + CROPS[crop] + '" data-mood="' + mood + '" data-crop="' + crop + '" role="img" aria-label="The studio cat, ' + MOODS[mood][4] + '">' +
    (standalone ? "<style>" + STYLE + "</style>" : "") + DRAWING + "</svg>";

  window.nhCat = { EXAM_DAY, MOODS, BUCKETS, EVEN, MONEY, TALK, MARKS, calm, rebalance, reading, firstRun, next, markup, mount, desk, drop };

  /* Puts a cat (and, unless speech is false, its speech bubble) into host. Tapping the cat makes it answer back. */
  function mount(host, { mood = "regal", crop = "full", speech = true, poke = true } = {}) {
    if (!document.getElementById("kbcat-style")) {
      const style = document.createElement("style");
      style.id = "kbcat-style";
      style.textContent = STYLE + ".kbcat-stage{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:4px 14px}.kbcat-stage:has(.kbcat-says){grid-template-columns:var(--cat-size,128px) minmax(0,1fr)}" +
        ".kbcat-stage>.kbcat-body{display:block;width:100%;min-height:44px;padding:0;margin:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.kbcat-body svg{width:100%;height:auto}" +
        ".kbcat-stage>.kbcat-says{position:relative;margin:0;min-height:4.2em;display:flex;align-items:center;padding:10px 12px;border:1px dashed var(--nh-line-2,var(--nh-line,GrayText));border-radius:2px;font:italic 450 1.02rem/1.35 var(--nh-font-serif,Georgia,serif);color:var(--nh-ink,var(--nh-text,CanvasText))}" +
        ".kbcat-says::before{content:\"\";position:absolute;left:-7px;top:calc(50% - 6px);width:11px;height:11px;transform:rotate(45deg);background:var(--cat-paper,var(--nh-canvas,Canvas));border:1px dashed var(--nh-line-2,var(--nh-line,GrayText));border-top:0;border-right:0}" +
        ".kbcat-stage[data-loud] .kbcat-says{font-style:normal;font-weight:700;font-size:.98rem}" +
        ".kbcat-visit{--cat-size:76px;--cat-paper:var(--nh-card,Canvas);position:fixed;z-index:2147483000;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);box-sizing:border-box;width:min(400px,calc(100vw - 24px));padding:10px 12px;background:var(--nh-card,Canvas);border:1px solid var(--nh-line-2,GrayText);border-radius:2px;pointer-events:none}" +
        "@media print{.kbcat-visit{display:none}}";
      document.head.append(style);
    }
    const stage = document.createElement("div");
    stage.className = "kbcat-stage";
    stage.innerHTML = (poke ? '<button type="button" class="kbcat-body">' : '<span class="kbcat-body">') + markup(mood, crop) + (poke ? "</button>" : "</span>") + (speech ? '<p class="kbcat-says" role="status"></p>' : "");
    host.append(stage);
    const svg = stage.querySelector("svg"), says = stage.querySelector(".kbcat-says"), body = stage.querySelector(".kbcat-body");
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (selector, frames, options) => { if (!still()) svg.querySelectorAll(selector).forEach((el, i) => el.animate(frames, { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)", delay: selector.includes("love") ? i * 90 : 0, ...options })); };
    /* each reaction plays once */
    const REACT = {
      nod: () => move(".head", [{ transform: "none" }, { transform: "translateY(4px)" }, { transform: "none" }]),
      hop: () => move(".head", [{ transform: "none" }, { transform: "translateY(-9px) rotate(-3deg)" }, { transform: "none" }]),
      shake: () => move(".head", [{ transform: "none" }, { transform: "rotate(-4deg)" }, { transform: "rotate(4deg)" }, { transform: "rotate(-2deg)" }, { transform: "none" }]),
      riot: () => {
        move(".head", [{ transform: "none" }, { transform: "translateY(-14px) rotate(-6deg)" }, { transform: "translateY(0) rotate(6deg)" }, { transform: "translateY(-10px) rotate(-4deg)" }, { transform: "none" }], { duration: 1300 });
        move(".crown", [{ transform: "none" }, { transform: "translateY(-30px) rotate(24deg)" }, { transform: "translateY(4px)" }, { transform: "none" }], { duration: 1100 });
        move(".a-up", [{ transform: "none" }, { transform: "translateY(-10px)" }, { transform: "translateY(4px)" }, { transform: "translateY(-8px)" }, { transform: "none" }], { duration: 1200 });
        move(".tail", [{ transform: "none" }, { transform: "rotate(14deg)" }, { transform: "rotate(-10deg)" }, { transform: "none" }], { duration: 1200 });
        move(".love>*", [{ transform: "translateY(60px) scale(.2)", opacity: 0 }, { transform: "translateY(-8px) scale(1.15)", opacity: 1 }, { transform: "none", opacity: 1 }], { duration: 900, fill: "backwards" });
      }
    };
    const api = {
      stage,
      mood(name) {
        svg.dataset.mood = name;
        svg.setAttribute("aria-label", "The studio cat, " + MOODS[name][4]);
        return api;
      },
      say(text) {
        if (says) says.textContent = calm() ? CALM : text;
        if (calm()) api.mood("happy"); else stage.toggleAttribute("data-loud", /^[^a-z]{12,}/.test(text));
        return api;
      },
      react(name) { if (!calm()) REACT[name]?.(); return api; }
    };
    if (poke) {
      let taps = 0;
      body.setAttribute("aria-label", "Poke the studio cat");
      body.onclick = () => {
        const line = next("poke", TALK.poke), last = line === TALK.poke[TALK.poke.length-1];
        taps++;
        api.mood(last ? "happy" : taps % 2 ? "side" : "flat").say(line).react(last ? "nod" : "shake");
        host.dispatchEvent(new CustomEvent("cat-poke", { bubbles: true }));
      };
    }
    if (calm()) api.mood("happy");
    return api;
  }

  /* The sign-in counter, asked for by pwa.js. A dialog that left a [data-cat] gap gets a cat in it; anything else gets a short
   * visit from the bottom corner, and only on a front page or in Settings, never over a question. */
  let visitor, leaving;
  function desk(about) {
    const pool = TALK[about], gap = document.querySelector("[data-cat=" + about + "]");
    if (!pool) return;
    const line = next(about, pool), mood = { signin: "regal", notnow: "flat", signedin: "happy" }[about], move = about === "signedin" ? "hop" : "nod";
    if (gap && !gap.firstChild) { mount(gap, { mood, crop: "bust" }).say(line).react(move); return; }
    if (!/^#?(?:home|hub|settings)?$/.test(location.hash.replace(/^#\//, "")) || document.querySelector("dialog[open]")) return;
    drop(line, mood, move);
  }
  /* A parting word from the bottom corner. It takes no taps and leaves by itself. */
  function drop(line, mood = "flat", move = "shake") {
    if (calm()) return;
    visitor?.remove();
    clearTimeout(leaving);
    visitor = document.createElement("div");
    visitor.className = "kbcat-visit";
    document.body.append(visitor);
    mount(visitor, { mood, crop: "bust", poke: false }).say(line).react(move);
    leaving = setTimeout(() => visitor.remove(), 6000);
  }
})();
