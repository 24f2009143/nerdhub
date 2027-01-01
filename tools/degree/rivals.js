"use strict";
/* The IITM BS beside the other online degrees people compare it with. Each figure is the institute's own. */
const { table, src, note } = require("../lib/degree-html");
const { FEES, DONE, DERIVED: D, RIVALS: R, inr, range, sum } = require("./facts");
const jodhpur = sum(R.jodhpur), guwahati = sum(R.guwahati), patna = sum(R.patna);

module.exports = [{
  slug: "vs-online-degrees/", name: "IITM vs Guwahati, Jodhpur, Patna, BITS", hint: "Fees, exams and entry compared",
  title: "IIT Madras BS vs IIT Guwahati, Jodhpur, Patna & BITS online",
  h1: "IIT Madras BS vs IIT Guwahati, Jodhpur, Patna and BITS online degrees",
  desc: "Compare five online bachelor’s degrees on total fee, entry, exam mode, fee support and published results. Figures come from each institute’s own pages.",
  answer: `<p><strong>IIT Madras suits you if you want fee support, no minimum Class 12 marks and published results. IIT Guwahati has a set four-year fee of ${inr(guwahati)} and mostly online exams in the first two years. IIT Jodhpur costs the most, about ${inr(jodhpur)}. IIT Patna costs ${inr(patna)} and wants 60% in Class 12 Science. BITS Pilani costs ₹3.4 lakh and gives a BSc in three years.</strong></p>
<p>None of them guarantees a job. Only IIT Madras publishes dated job counts for students of its online degree.</p>`,
  body: `<h2>Side by side</h2>
${table("Checked on 2 January 2027", ["", "IIT Madras", "IIT Guwahati", "IIT Jodhpur", "IIT Patna", "BITS Pilani"], [
    ["Degree", "BS, Data Science and Applications", "BSc (Hons), Data Science and AI", "BS, Applied AI and Data Science", "BS, Computer Science and Data Analytics, or AI and Cybersecurity", "BSc, Computer Science. Honours year optional"],
    ["Full fee", range(...FEES.sisters.ds), inr(guwahati), inr(jodhpur), inr(patna), "₹3.4 lakh"],
    ["Fee support", "50% or 75%, by category and income", "None at present", "None in its page or brochure", "No-cost EMI. No waiver in its brochure", "Bank EMI, with interest at some banks. No waiver on its page"],
    ["Class 12 rule", "Pass, any stream", "60%, any stream", "60%, with Maths", "60%, Science", "60% in Maths, or a maths test"],
    ["Entry test", "In-person Qualifier after four weeks", "Online qualifier after a maths course", "Qualifying test", "IITP-SAT, or a valid JEE, CUET, BITSAT or state score", "Only if you miss the maths rule"],
    ["Skip the test", "Eligible for the latest JEE Advanced", "Eligible for JEE Advanced, any year", "No route listed. Everyone takes the test", "With one of those scores", "60% in Maths"],
    ["Exams", "In person", "Online for two years, then online or offline", "In person", "Online and proctored. End Semester can be on campus", "In person in India"],
    ["Attendance", "None for classes", "18–20 hours a week expected", "Not stated on its page", "75%, live or recorded", "Not stated on its page"],
    ["Early exits", "Certificate, diploma, BSc", "Certificate, diploma, BSc", "Certificate, diploma, BSc", "Certificate, diploma, BSc", "Diploma after year two"],
    ["Alumni status", "From the BSc", "Not mentioned on its page", "After the BS", "Listed, with an optional ₹6,000 fee", "Its page offers the BITS alumni network"]])}
<p>Sources: ${src("academics")}, ${src("iitg")}, ${src("iitj")}, ${src("iitp")} and ${src("bits")}.</p>
${note("The Guwahati total includes a ₹50,000 admission fee. Our Jodhpur total is four years at ₹1,27,000, plus ₹10,000 for registration and enrolment and ₹4,000 for convocation. Patna is eight semesters at ₹56,400. Some portals print older or mixed-up fees.")}
<h2>IIT Madras or IIT Guwahati?</h2>
<p><strong>Choose IIT Madras if</strong> you qualify for fee support, scored under 60% in Class 12, or want many past papers and seniors. With 50% support the BS costs ${range(FEES.sisters.ds[0] / 2, FEES.sisters.ds[1] / 2)}.</p>
<p><strong>Choose IIT Guwahati if</strong> travelling to an exam centre several times a term is a problem. Its page says exams are online and proctored through year two. Expect 18–20 hours a week. JEE Advanced eligibility from any year gives direct admission.</p>
<h2>IIT Madras or IIT Jodhpur?</h2>
<p>At full price, Jodhpur costs about ${inr(jodhpur - FEES.sisters.ds[1])} more than the top of the IITM range. It is billed by the year, so a slow year costs the same as a fast one. IITM bills by the course. Jodhpur teaches in Hindi, English and Hinglish, according to its ${src("iitjbook")}, which may matter to you.</p>
<h2>IIT Madras or BITS Pilani?</h2>
<p>BITS offers computer science, not data science, and gives a full bachelor’s degree after three years. IITM’s BSc takes at least three years too, and many students need longer. If you want an honours or BS year, both take four.</p>
<h2>What about IIT Patna?</h2>
<p>IIT Patna’s four-year BS costs ${inr(patna)}: eight semesters at ₹56,400 ${src("iitp")}. Add ₹2,800 for registration and ₹3,000 for the degree and convocation. That is a little above the top of the IITM range, and there is no waiver. Its brochure offers no-cost EMI.</p>
<p>It asks for 60% in Class 12 Science and 75% attendance, live or recorded. Exams are proctored online, and you can take the End Semester exam at Patna with a campus visit instead. Choose it if you want set classes, a cybersecurity option and no exam travel. Choose IIT Madras if you need fee support, studied commerce or arts, or scored below 60%.</p>
<p>The brochure claims 91.26% placement and a ₹23.09 lakh average for 2024–25. It does not say that these cover students of the online degree, so do not compare them with IITM’s IIC counts.</p>
<h2>Which has the best placement?</h2>
<p>IIT Madras is the only one that publishes a record you can check, which is to its credit. The numbers are still small: ${D.jobs.secured} jobs through its cell over five terms ${src("career26")}, and 26 full-time offers in 2026 up to October ${src("tracker26", "IIC reply, student login")}. IIT Guwahati says it has no conventional campus recruitment and offers career support with Coursera. IIT Jodhpur, IIT Patna and BITS publish no job count for graduates of these degrees. A salary shown on a course page is often a figure for the whole industry.</p>
<h2>Questions to settle before you pay</h2>
<ol><li>What is the total if I need five years?</li><li>Is the fee refunded if I leave after one term?</li><li>How many times a term must I travel for an exam?</li><li>How many people have completed the full degree? For IITM it was ${DONE.bs} BS graduates by September 2025 ${src("report26")}.</li><li>Will the master’s course I want accept a three-year degree?</li></ol>`,
  faq: [
    ["Which is better, IIT Madras BS or IIT Guwahati BSc Data Science?", "IIT Madras is better for fee support, past papers and published job counts. IIT Guwahati is better if you need fewer exam trips in the first two years."],
    ["Which IIT online degree is the cheapest?", `At full price, IIT Guwahati at ${inr(guwahati)} is just below the bottom of the IIT Madras range. With IIT Madras fee support, IIT Madras is much cheaper.`],
    ["Is JEE needed for these degrees?", "No. Each has a route without JEE. IIT Madras and IIT Guwahati let JEE Advanced eligible students skip the qualifier."],
    ["Can I do two online IIT degrees together?", "The UGC rule pairs one campus degree with one online degree, or two online ones. Exam dates can clash, so two IIT programmes at once is rarely practical."],
    ["Do all of them give IIT alumni status?", "IIT Madras gives it from the BSc and IIT Jodhpur after the BS. IIT Patna lists it, with an optional ₹6,000 fee. IIT Guwahati’s page does not mention it."],
    ["What is the IIT Patna online BS fee?", `${inr(patna)} for four years, plus ₹2,800 for registration and ₹3,000 for the degree and convocation, in the Spring 2027 brochure.`]
  ],
  next: [["/qualifier/", "Check the IITM Qualifier cutoffs", "Free calculator"], ["/ct/et/", "Try a real IITM paper", "Computational Thinking"], ["/iitm-bs/fees/", "Work out the IITM fee", "With your fee support"]],
  related: ["vs-btech/", "which-degree/", "fees/", "worth-it/"]
}];
