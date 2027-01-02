/* Every address the studio sends people to, in one place. The nudge, the cat's card, the milestone and the Backer Club all read it.
 * tools/tests/support.test.js holds it: an address that is empty or not https has no door anywhere. */
(function () {
  "use strict";
  if (window.nhSupport) return;

  const config = {
    "social": {
      "Instagram": "https://www.instagram.com/krishnbhagat/",
      "X": "https://x.com/KrishnBhagat01",
      "YouTube": "https://www.youtube.com/@krishnbhagat01",
      "GitHub": "https://github.com/krishnbhagat",
      "LinkedIn": "https://www.linkedin.com/in/krishnbhagat01/",
      "Twitch": "https://www.twitch.tv/krishnbhagat",
      "Reddit": "https://www.reddit.com/r/NerdHubTech"
    },
    /* Razorpay: students in India */
    "checkoutUrl": "https://rzp.io/rzp/nerdhub-backer",
    /* Dodo Payments: students everywhere else. Put the approved link between the quotes and the door opens; nothing else changes */
    "internationalUrl": "",
    /* GitHub Sponsors: developers, alumni and companies */
    "sponsorsUrl": "https://github.com/sponsors/krishnbhagat",
    "liveBarEndpoint": "https://backing.nerdhub.tech/bar"
  };

  /* what is suggested, and the least the Indian payment page takes */
  const ASK = { rupees: "₹100", floor: "₹50", abroad: "$5–$10" };

  function publicUrl(raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && !url.username && !url.password) return url;
    } catch { /* not set yet */ }
    return null;
  }
  /** the doors that are open now, in the order they are offered */
  const doors = (from = config) => [
    { id: "india", url: from.checkoutUrl, title: "Back with " + ASK.rupees, note: "Students in India · UPI or card" },
    { id: "abroad", url: from.internationalUrl, title: "Back with " + ASK.abroad, note: "Students outside India · card" },
    { id: "sponsors", url: from.sponsorsUrl, title: "GitHub Sponsors", note: "Developers, alumni and companies backing open-source education · " + ASK.abroad + " and up" }
  ].flatMap(door => { const url = publicUrl(door.url); return url ? [{ ...door, url: url.href.replace(/"/g, "%22") }] : []; });

  window.nhSupport = { config, social: config.social, ASK, doors, publicUrl };
})();
