"use strict";
/* What a shared link shows: the title, description and card of the home page and of each exam page. Every number in them comes from
 * catalog.json, and the gate holds those to the questions the pages load. The card itself (tools/og/) carries no number. */
const HOST = "https://nerdhub.tech";
const IMAGE = HOST + "/assets/og/nerdhub-v2.png";
const ALT = "nerdhub: IITM BS End Term. Past papers, solved. 100% free.";
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const num = n => n.toLocaleString("en-US");
const meta = (key, name, content) => "<meta " + key + '="' + name + '" content="' + esc(content) + '">';

/** the card, for any page that names one */
const imageTags = () => [
  meta("property", "og:image", IMAGE), meta("property", "og:image:type", "image/png"), meta("property", "og:image:width", "1200"),
  meta("property", "og:image:height", "630"), meta("property", "og:image:alt", ALT),
  meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:image", IMAGE)
].join("\n");

/** @param {{title: string, description: string, path: string}} page title: without the site's name; path: from the site root */
function headTags({ title, description, path }) {
  return [
    "<title>" + esc(title) + " · nerdhub</title>", meta("name", "description", description),
    meta("property", "og:type", "website"), meta("property", "og:site_name", "nerdhub"), meta("property", "og:title", title),
    meta("property", "og:description", description), meta("property", "og:url", HOST + "/" + path), imageTags(),
    meta("name", "twitter:title", title), meta("name", "twitter:description", description)
  ].join("\n");
}

const examName = e => (e.exam === "et" ? "End Term" : e.label);

/** an exam's page; without a count in the catalog the number is left out, never guessed */
function examShare(e) {
  const count = e.questions ? num(e.questions) + " past " : "Past ";
  return headTags({
    title: e.short + " " + examName(e) + (e.questions ? ": " + num(e.questions) + " past questions, free" : " past questions, free"),
    /* "practice", since the newest paper is kept for the timed one and need not be solved */
    description: count + examName(e) + " questions in " + e.title + " for IIT Madras BS. Practice with " + (e.tier === "A" ? "answers" : "worked solutions") +
      ", plus a timed paper. Free, no sign-up. Unofficial.",
    path: e.dir + "/"
  });
}

/** the home page: the End Term papers of every subject that has them */
function homeShare(c) {
  const ends = c.ready.filter(e => e.exam === "et"), total = ends.reduce((sum, e) => sum + (e.questions || 0), 0);
  const count = ends.every(e => e.questions) ? num(total) + " past " : "Past ";
  return headTags({
    title: "IITM BS End Term prep: " + (count === "Past " ? "past" : num(total) + " past") + " questions, free",
    description: count + "End Term questions across " + ends.length + " IIT Madras BS subjects, with answers and timed papers. Free, no sign-up. Unofficial.",
    path: ""
  });
}

module.exports = { IMAGE, imageTags, headTags, examShare, homeShare };
