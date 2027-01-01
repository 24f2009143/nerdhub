"use strict";
/* Renders the /iitm-bs/ guides from tools/degree/. The pages are plain HTML: every fact, answer and source is readable without scripts. */
const fs = require("node:fs"), path = require("node:path");
const F = require("../degree/facts");
const HOST = "https://nerdhub.tech", ROOT = "iitm-bs/";

const { esc, plain } = require("./degree-html");
const json = value => '<script type="application/ld+json">' + JSON.stringify(value).replace(/</g, "\\u003c") + "</script>";

const NAV = [["", "All guides"], ["worth-it/", "Worth it?"], ["placements/", "Placements"], ["fees/", "Fees"], ["admission/", "Admission"], ["recognition/", "Validity"]];
const url = slug => "/" + ROOT + slug;
const id = text => plain(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function page(p, all) {
  const canonical = HOST + url(p.slug), lang = p.lang || "en";
  const used = [...new Set([...(p.answer + p.body + p.faq.map(f => f[1]).join("")).matchAll(/data-source="(\w+)"/g)].map(m => m[1]))];
  const body = p.body.replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="${id(t)}">${t}</h2>`);
  const toc = [...p.body.matchAll(/<h2>(.*?)<\/h2>/g)].map(m => `<li><a href="#${id(m[1])}">${m[1]}</a></li>`).join("");
  const related = p.related.map(s => { const r = all.find(x => x.slug === s); if (!r) throw Error(p.slug + ": no related page " + s); return `<li><a href="${url(s)}">${r.name}</a><span>${r.hint}</span></li>`; }).join("");
  const org = { "@type": "Organization", name: "NerdHub", url: HOST + "/" };
  const crumbs = [["NerdHub", HOST + "/"], ["IITM BS guides", HOST + url("")], ...(p.slug ? [[p.name, canonical]] : [])];
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: p.h1, description: p.desc, inLanguage: lang, url: canonical, mainEntityOfPage: canonical, datePublished: F.REVIEWED, dateModified: F.REVIEWED, author: org, publisher: org, isAccessibleForFree: true, citation: used.map(k => F.SOURCES[k][1]) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })) },
    ...(p.ld || [])
  ];
  return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}"><link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="article"><meta property="og:site_name" content="NerdHub">
<meta name="twitter:card" content="summary">
<script src="/shared/theme-boot.js"></script>
<link rel="stylesheet" href="/assets/css/tokens.css"><link rel="stylesheet" href="/assets/css/base.css"><link rel="stylesheet" href="/iitm-bs/guide.css">
${ld.map(json).join("\n")}
</head><body class="dg">
<a class="nh-skip" href="#main">Skip to content</a>
<header class="dg-top"><a href="/" class="dg-mark">nerdhub</a><nav aria-label="IITM BS guides">${NAV.map(([s, t]) => `<a href="${url(s)}"${s === p.slug ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav><button id="theme" type="button">Light / dark</button></header>
<main id="main">
<p class="dg-crumb">${p.slug ? `<a href="/iitm-bs/">IITM BS guides</a> / ${p.name}` : "IIT Madras BS degree"}</p>
<h1>${p.h1}</h1>
<p class="dg-date">Checked against official documents on <time datetime="${F.REVIEWED}">${F.REVIEWED_TEXT}</time> · Independent, not run by IIT Madras</p>
<section class="dg-answer" aria-label="Short answer"><h2>${p.answerTitle || "Short answer"}</h2>${p.answer}</section>
${toc ? `<nav class="dg-toc" aria-label="On this page"><ul>${toc}</ul></nav>` : ""}
<article>${body}</article>
<section><h2 id="questions">${p.faqTitle || "Common questions"}</h2>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</section>
<section class="dg-next"><h2 id="next">${p.nextTitle || "Do this next"}</h2><ul>${p.next.map(([href, t, hint]) => `<li><a href="${href}">${t}</a><span>${hint}</span></li>`).join("")}</ul></section>
<section class="dg-related"><h2 id="related">${p.relatedTitle || "Related guides"}</h2><ul>${related}</ul></section>
<section class="dg-sources"><h2 id="sources">${p.sourcesTitle || "Sources"}</h2><ol>${used.map(k => `<li><a href="${F.SOURCES[k][1]}" rel="noopener">${F.SOURCES[k][0]}</a></li>`).join("")}</ol><p>Rules and fees change between terms. The newest official notice wins over this page. Found a mistake? <a href="/contact.html">Tell us</a>. Representatives of IIT Madras, IIC or any institute named here can ask for a correction or removal at <a href="mailto:support@nerdhub.tech?subject=${encodeURIComponent("IITM BS guide: " + url(p.slug))}">support@nerdhub.tech</a>.</p></section>
</main>
<footer class="dg-foot"><span>NerdHub · Independent of IIT Madras</span><a href="/iitm-bs/">IITM BS guides</a><a href="/guide/">How NerdHub works</a><a href="/privacy.html">Privacy</a><a href="/contact.html">Contact</a></footer>
<script>document.getElementById("theme").onclick=()=>{const r=document.documentElement,t=r.dataset.theme==="dark"?"light":"dark";r.dataset.theme=t;window.nhTheme?.choose(t)}</script>
<script defer src="/shared/analytics.js"></script>
${p.script ? `<script>${p.script}</script>\n` : ""}</body></html>
`;
}

/** every file the guides are made of, as Map path -> text */
function build() {
  const pages = require("../degree/pages"), out = new Map();
  for (const p of pages) {
    if (out.has(ROOT + p.slug + "index.html")) throw Error("degree pages: two pages at " + p.slug);
    out.set(ROOT + p.slug + "index.html", page(p, pages));
  }
  out.set(ROOT + "facts.json", JSON.stringify(require("../degree/data").facts(), null, 2) + "\n");
  return out;
}
const degreePaths = () => require("../degree/pages").map(p => ROOT + p.slug);
/** the files on disk that differ from what the sources make, and the ones nothing makes */
function stale(root) {
  const want = build(), bad = [];
  for (const [f, text] of want) if (!fs.existsSync(path.join(root, f)) || fs.readFileSync(path.join(root, f), "utf8") !== text) bad.push(f);
  const dir = path.join(root, ROOT);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir, { recursive: true })) { const at = ROOT + String(f).split(path.sep).join("/"); if (/\.(html|json)$/.test(at) && !want.has(at)) bad.push(at); }
  return bad;
}
module.exports = { build, stale, degreePaths, plain, ROOT };
