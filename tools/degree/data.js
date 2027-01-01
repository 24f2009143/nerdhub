"use strict";
/* The numbers page, its download, and the front page of the guides. */
const { table, src, stats, note, official, students } = require("../lib/degree-html");
const F = require("./facts"), { DONE, DERIVED: D, FEES, IIC, BATCH25: B, TRACKER26: T, NIRF25, SOURCES, inr, range, pct } = F;
const big = n => n.toLocaleString("en-IN");

/* [what, value, period, source, caveat] */
const ROWS = [
  ["Full BS fee, Data Science", range(...FEES.sisters.ds), "Joined from Jan 2026", "academics", "Before fee support"],
  ["Foundation level fee", inr(48000), "Joined from Jan 2026", "academics", "32 credits at ₹1,500"],
  ["Students who started", big(DONE.started), "Jan 2021–Jan 2026", "report26", "Data Science programme"],
  ["Active students", big(DONE.active), "Jan 2026", "report26", "The report’s “83%” does not match its own counts"],
  ["Qualified, out of applications", pct(DONE.qualified, DONE.applied, 1), "Jan 2021–Jan 2026", "report26", "Applications, not exam takers"],
  ["Reached the BSc", big(DONE.bsc), "To Sep 2025", "report26", "Sum of completions by term"],
  ["Completed the BS", String(DONE.bs), "To Sep 2025", "report26", ""],
  ["BSc share of those with enough time", pct(DONE.bsc, D.couldBsc, 1), "To Sep 2025", "report26", "NerdHub arithmetic: " + big(DONE.bsc) + " of " + big(D.couldBsc)],
  ["Jobs through IIC", String(D.jobs.secured), "May 2024–Sep 2025", "career26", D.jobs.applied + " applications, " + D.jobs.positions + " openings"],
  ["Median IIC salary", "₹6 lakh a year", "Jan 2026 report", "career26", "Average ₹7.5 lakh, maximum ₹20 lakh"],
  ["Full-time offers through IIC", String(T.offers.job), "Jan–6 Oct 2026", "tracker26", "Of " + T.offers.total + " offer records. The rest are internships, some of which can turn into a job"],
  ["Companies engaged by IIC", String(T.companies), "Jan–6 Oct 2026", "tracker26", T.newRecruiters + " of them new. Engaged means in contact, not yet a hire"],
  ["Internships through IIC", String(D.internships.secured), "May 2024–Sep 2025", "career26", D.internships.applied + " applications, " + D.internships.positions + " openings"],
  ["Median IIC stipend", "₹20,000 a month", "Jan 2026 report", "career26", "Average ₹22,000, maximum ₹83,333"],
  ["Graduates earning ₹10 lakh or less", pct(D.upTo10, D.disclosed), "Dec 2025", "batch25", D.disclosed + " of " + B.working + " working graduates answered"],
  ["Graduates in postgraduate study", B.status[1][1] + " of " + B.total, "Dec 2025", "batch25", "48 in India, 27 abroad"],
  ["Standalone graduates", B.standalone + " of " + B.total, "Dec 2025", "batch25", "Salary is not split by this"],
  ["IIT Madras campus BTech, institute fees", inr(D.btech), "2026 batch", "btechfee", "NerdHub arithmetic, before mess"],
  ["IIT Madras campus median salary", "₹19.6 lakh", "2023–24", "campusjobs", "All campus programmes, not this degree"],
  ["Median salary, colleges at NIRF ranks 51–100", NIRF25[2][1], "2023–24 graduates", "nirf25", "Middle of the medians the colleges filed"]
];
const facts = () => ({
  name: "IIT Madras BS degree: fees, completion, placement and salary figures", reviewed: F.REVIEWED, publisher: "NerdHub, independent of IIT Madras", url: "https://nerdhub.tech/iitm-bs/data/",
  facts: ROWS.map(([what, value, period, source, caveat]) => ({ what, value, period, caveat: caveat || null, source: SOURCES[source][0], sourceUrl: SOURCES[source][1] })),
  iicByTerm: IIC.map(r => ({ term: r[0], internships: { companies: r[1], openings: r[2], applied: r[3], secured: r[4], registered: r[11], eligible: r[12] }, jobs: { companies: r[5], openings: r[6], applied: r[7], secured: r[8], registered: r[9], eligible: r[10] } })),
  feesByExit: FEES.exits.map(e => ({ exit: e.name, credits: e.credits, lowInr: e.low, highInr: e.high })),
  startedByTerm: F.STARTED
});

const pages = [
{
  slug: "", name: "All guides", hint: "Start here",
  title: "IIT Madras BS degree guide 2027: fees, jobs, worth it?",
  h1: "The IIT Madras BS degree, without the sales pitch",
  desc: "Free, independent guides to the IIT Madras BS degree: fees, placements, salary, admission without JEE, validity, master’s routes and how many finish.",
  answer: `<p><strong>It is a real four-year IIT Madras degree, studied online with exams in person. You can join without JEE. The full fee is ${range(...FEES.sisters.ds)} before support.</strong></p>
<p>Two things to plan for are finishing and finding work. About ${pct(DONE.bsc, D.couldBsc)} of students with enough time had reached the BSc by September 2025 ${src("report26")}. The placement cell reported ${D.jobs.secured} jobs in five terms, at a median of ₹6 lakh ${src("career26")}. In 2026 it counted ${T.offers.job} full-time offers up to October ${src("tracker26", "IIC reply, student login")}.</p>`,
  body: `${stats([[range(...FEES.sisters.ds), "full BS fee"], [pct(DONE.bsc, D.couldBsc, 1), "reached BSc, with enough time"], ["₹6 lakh", "median job through IIC"], ["29 Jan 2027", "last date to apply"]])}
<h2>Thinking of joining</h2>
<ul class="dg-list"><li><a href="/iitm-bs/worth-it/">Is it worth it?</a><span>Who gains and who should not join</span></li><li><a href="/iitm-bs/vs-btech/">IITM BS vs BTech</a><span>IIT, tier 3, fees and return</span></li><li><a href="/iitm-bs/vs-online-degrees/">IITM vs Guwahati, Jodhpur, BITS</a><span>And IIT Patna. Online degrees compared</span></li><li><a href="/iitm-bs/admission/">Admission without JEE</a><span>Dates, cutoffs and papers</span></li><li><a href="/iitm-bs/which-degree/">Which IITM BS degree?</a><span>Data, electronics, management, aeronautics</span></li><li><a href="/iitm-bs/recognition/">Is it valid?</a><span>UGC, UPSC and government jobs</span></li><li><a href="/iitm-bs/kya-hai/" hreflang="hi-Latn">Hinglish mein samjho</a><span>IITM BS degree kya hai</span></li></ul>
<h2>Paying for it</h2>
<ul class="dg-list"><li><a href="/iitm-bs/fees/">Fees and calculator</a><span>Every level and small charge</span></li><li><a href="/iitm-bs/scholarships/">Fee support and loans</a><span>50%, 75%, CSR</span></li></ul>
<h2>Studying now</h2>
<ul class="dg-list"><li><a href="/iitm-bs/dates/">2027 exam dates</a><span>Quizzes, End Terms and forms</span></li><li><a href="/iitm-bs/difficulty/">How hard is it?</a><span>Completion odds and removal rules</span></li><li><a href="/iitm-bs/with-college-or-job/">With college or a job</a><span>Weekly plans that fit</span></li><li><a href="/iitm-bs/standalone-or-dual/">Standalone or dual degree</a><span>The UGC rule and results</span></li><li><a href="/iitm-bs/campus-life/">Campus life and Paradox</a><span>What you get, what you do not</span></li></ul>
<h2>Work and after</h2>
<ul class="dg-list"><li><a href="/iitm-bs/placements/">Placements</a><span>Jobs, companies and odds</span></li><li><a href="/iitm-bs/internships/">Internships</a><span>Stipends and eligibility</span></li><li><a href="/iitm-bs/salary/">Salary after the degree</a><span>Pay bands and employers</span></li><li><a href="/iitm-bs/masters/">Master’s, GATE and MBA</a><span>India and abroad</span></li><li><a href="/iitm-bs/exit-certificates/">Exits and certificates</a><span>What you leave with, and when</span></li></ul>
<h2>How we check these pages</h2>
<p>Each number links to the document it came from: IIT Madras, UPSC, SSC, UGC, NIRF or the institute itself. We opened each one. Where two official pages disagree, we show both and say which we trust. All figures are on the <a href="/iitm-bs/data/">numbers page</a>, free to download and cite.</p>
<p>Some facts are only on IITM’s student forum, which needs a login. We read those threads to the end, and we always tell you who is speaking:</p>
${official("<p>An office of IIT Madras or the placement cell wrote this, in a notice, an email or a forum reply.</p>")}
${students("<p>Students wrote this about their own case. We leave out names and reword it. Take it as experience, not as a rule.</p>")}
<p>Much of this guide is possible because IIT Madras publishes its own counts, fees and policies, and because IIC answers students in writing.</p>
<h2>For IIT Madras and IIC</h2>
<p>If you represent IIT Madras, IIC or another institute named here, write to <a href="mailto:support@nerdhub.tech?subject=IITM%20BS%20guide%20correction">support@nerdhub.tech</a> to ask for a correction or a removal. Send the page, the line and the document with the right figure, if there is one.</p>`,
  faq: [
    ["What is the IIT Madras BS degree?", "A four-year bachelor’s degree with online classes and in-person exams. It started with Data Science in 2021, and you can leave early with a certificate, a diploma or a BSc."],
    ["Is the IIT Madras BS degree online?", "Classes and assignments are. Quizzes and End Terms are held at exam centres."],
    ["Who can apply?", "Anyone who has passed Class 12, in any stream and at any age, for Data Science. Class 11 students can apply after their finals."],
    ["Is this the official website?", "No. NerdHub is independent. Log in, apply and pay only at study.iitm.ac.in."],
    ["How do I contact IIT Madras?", "Use support@study.iitm.ac.in or 7850999966, as listed on the official site."]
  ],
  next: [["/qualifier/", "Check the Qualifier cutoffs", "Free, no login"], ["/tools/end-term/", "Find your End Term target", "For current students"], ["/cheatsheets/", "Open a formula sheet", "20 courses"]],
  related: ["data/", "worth-it/", "fees/", "placements/"]
},
{
  slug: "data/", name: "All the numbers", hint: "Every figure, dated and sourced",
  title: "IITM BS statistics 2026: students, jobs, salary, fees data",
  h1: "IIT Madras BS degree in numbers",
  desc: "Completion, placement, salary and fee figures for the IIT Madras BS degree, each with its date, source and caveat. Free to download and cite.",
  answer: `<p><strong>This page lists the main public figures on the IIT Madras BS in Data Science, with the date, source and limit of each.</strong> You can <a href="/iitm-bs/facts.json">download them as JSON</a> and reuse them with a link to this page.</p>`,
  body: `<h2>Main figures</h2>
${table("Checked on " + F.REVIEWED_TEXT, ["Figure", "Value", "Period", "Limit", "Source"], ROWS.map(([a, v, p, s, c]) => [a, v, p, c || "–", src(s)]))}
<h2>Students who started, by term</h2>
${table("New students in the Data Science programme", ["Year", "January", "May", "September"], [2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => [y, ...[0, 1, 2].map(k => F.STARTED[i * 3 + k] === undefined ? "–" : big(F.STARTED[i * 3 + k]))]))}
<h2>Registration and eligibility for IIC</h2>
${table("Students who registered and were found eligible", ["Term", "Internship: registered", "Internship: eligible", "Job: registered", "Job: eligible"], IIC.map(r => [r[0], r[11], r[12], r[9], r[10]]))}
<h2>Where official figures disagree</h2>
<ul><li><strong>Salary.</strong> The portal shows a ₹10 lakh average and ₹25 lakh maximum. The dated report shows ₹7.5 lakh and ₹20 lakh. We use the report.</li><li><strong>Active share.</strong> The programme report says 83% of starters are active. Its counts give 65%.</li><li><strong>Passing mark.</strong> Some web pages say 50. The handbook says 40. We use the handbook.</li><li><strong>May 2025 internships.</strong> The report shows 37 secured from 24 applications.</li></ul>
<h2>What no public report contains</h2>
<ul><li>Salary split by standalone and dual-degree graduates.</li><li>Salary before and after the degree for the same person.</li><li>Pass rate for each course in each term.</li><li>A count of hires by company.</li><li>A count of master’s applications refused because of the online mode. The refusals we know of are in the <a href="/iitm-bs/masters/">master’s guide</a>.</li></ul>
${note("If you hold an official document that answers one of these, tell us through the contact page. We will check it and credit the document.")}
<h2>How to cite this</h2>
<p>NerdHub, “IIT Madras BS degree in numbers”, checked ${F.REVIEWED_TEXT}, nerdhub.tech/iitm-bs/data/. For formal work, cite the IIT Madras document in the source column too.</p>`,
  faq: [
    ["How many students are in the IIT Madras BS degree?", `${big(DONE.active)} active students in January 2026, out of ${big(DONE.started)} who had started the Data Science programme.`],
    ["How many students have completed the BS?", `${DONE.bs} had completed the four-year BS and ${big(DONE.bsc)} had reached the BSc by September 2025.`],
    ["Can I reuse these figures?", "Yes. Link to this page and keep the date and the limit beside the number."]
  ],
  next: [["/iitm-bs/placements/", "Read the placement guide", "What the numbers mean"], ["/iitm-bs/difficulty/", "Read the completion guide", "And the removal rules"], ["/key-ledger/", "See our Key Ledger", "Official answers we checked"]],
  related: ["placements/", "salary/", "difficulty/", "fees/"],
  ld: [{ "@context": "https://schema.org", "@type": "Dataset", name: "IIT Madras BS degree: fees, completion, placement and salary figures", description: "Public figures on the IIT Madras BS in Data Science and Applications, each with its period, source document and limitation.", url: "https://nerdhub.tech/iitm-bs/data/", dateModified: F.REVIEWED, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by-sa/4.0/", creator: { "@type": "Organization", name: "NerdHub", url: "https://nerdhub.tech/" }, distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://nerdhub.tech/iitm-bs/facts.json" }] }]
}
];
module.exports = { pages, facts };
