"use strict";
/* Placement, internship, salary and "is it worth it" guides. */
const { table, src, stats, note, official, students, go } = require("../lib/degree-html");
const { IIC, BATCH25: B, DERIVED: D, FEES, DONE, TRACKER26: T, inr, range, pct } = require("./facts");
const jobs = D.jobs, ints = D.internships;

module.exports = [
{
  slug: "worth-it/", name: "Is it worth it?", hint: "Who gains, who should not join",
  title: "Is the IIT Madras BS degree worth it? Honest answer (2027)",
  h1: "Is the IIT Madras BS degree worth it?",
  desc: "Worth it beside a college or job, riskier as your only degree. Completion odds, real salaries, full cost and who should skip it, from IITM's own reports.",
  answer: `<p><strong>Yes, if you add it to a college degree or a job, or if you can study alone for four years. It suits you less if you want campus life, a campus placement drive or a light workload.</strong></p>
<p>The full BS costs ${range(...FEES.sisters.ds)} before fee support. About ${pct(DONE.bsc, D.couldBsc)} of the students who have had enough time for the BSc had reached it by September 2025. Among those who did reach it, ${pct(B.status[0][1], B.total)} were working a year later ${src("batch25")}.</p>`,
  body: `${stats([[pct(DONE.bsc, D.couldBsc, 1), "reached BSc, of starters with enough time"], [range(...FEES.sisters.ds), "full BS fee, no support"], ["₹6 lakh", "median job through IIC"], [pct(D.upTo10, D.disclosed), "of working graduates at ₹10 lakh or less"]])}
<h2>Who should join</h2>
<ul><li><strong>You are in a college you do not love.</strong> You keep the campus and its placements, and add IITM coursework, projects and a second transcript. Most graduates combine it with something else: ${B.dual} of the ${B.total} graduates in the 2025 summary had another degree or a job as well.</li>
<li><strong>You already work.</strong> The degree can move you towards data or software without leaving your salary.</li>
<li><strong>You want a low-cost test.</strong> The Foundation level costs ${inr(48000)} and you pay by course. You can stop after one term.</li>
<li><strong>You want a master’s and your first degree closes that door.</strong> Read the <a href="/iitm-bs/masters/">master’s guide</a> first, because each university decides.</li></ul>
<h2>Who should think twice</h2>
<ul><li><strong>You want campus life.</strong> Classes are online. You visit an exam centre for two quizzes and the End Term, with extra days for programming exams. You see the campus mainly at the yearly festival.</li>
<li><strong>You need someone else to set your pace.</strong> Most people who start do not finish, and the rules now remove students who fall behind. See <a href="/iitm-bs/difficulty/">how hard it is</a>.</li>
<li><strong>You need a job on a fixed date.</strong> IIC, the placement cell for this degree, reported ${jobs.secured} jobs in five terms, and ${T.offers.job} full-time offers in 2026 up to October. Most of its offers so far are internships, so give yourself time to move from one to a job. See <a href="/iitm-bs/placements/">placements</a>.</li>
<li><strong>You qualify for free tuition on a campus.</strong> An IIT BTech can cost a fee-exempt student less than this degree. See <a href="/iitm-bs/vs-btech/">the comparison</a>.</li></ul>
<h2>What are the odds of finishing?</h2>
<p>IITM publishes how many students started each term and how many completed each level ${src("report26")}. The BSc takes at least nine terms and the BS at least twelve, so the fair group is people who joined early enough.</p>
${table("Starters with enough time, and how many had finished by September 2025", ["Level", "Had enough time", "Finished", "Share"], [
    ["Foundation", D.couldFoundation.toLocaleString("en-IN"), DONE.foundation.toLocaleString("en-IN"), pct(DONE.foundation, D.couldFoundation)],
    ["BSc", D.couldBsc.toLocaleString("en-IN"), DONE.bsc.toLocaleString("en-IN"), pct(DONE.bsc, D.couldBsc, 1)],
    ["BS", D.couldBs.toLocaleString("en-IN"), DONE.bs.toLocaleString("en-IN"), pct(DONE.bs, D.couldBs, 1)]])}
${note("Our arithmetic from IITM’s table. Students have up to eight years, and some only ever wanted a diploma, so these shares will rise. The Foundation group includes people who had joined only that term. Even so, plan as if finishing is the hard part.")}
<h2>What do graduates earn?</h2>
<p>The 2025 summary follows ${B.total} people who reached the BSc level in 2024. Of ${B.working} who were working, ${D.disclosed} gave a salary, and half of those earned ₹10 lakh or less. Some already had the job before they joined. For jobs through IIC, the median was ₹6 lakh ${src("career26")}. A figure such as ₹50 lakh usually belongs to an experienced professional who also took this degree.</p>
${go("/iitm-bs/salary/", "See the full salary table")}
<h2>How to decide in one term</h2>
<ol><li>Read one week of Maths 1 and Computational Thinking on YouTube. The lectures are free.</li><li>Try an <a href="/ct/et/">actual Computational Thinking paper</a> with a clock running.</li><li>If you can find ten hours a week for each course, apply for the <a href="/qualifier/">Qualifier</a>.</li><li>After the Foundation level, decide again. You will have spent ${inr(48000)} and hold a certificate.</li></ol>`,
  faq: [
    ["Is the IITM BS degree worth it as a standalone degree?", `It can be, but you carry more risk. Only ${B.standalone} of the ${B.total} graduates in IITM’s 2025 summary were standalone. They do have one advantage: at present the placement cell supports only students who are not in another degree. Build projects and internships early and keep GATE as a second route.`],
    ["Is the IITM BS degree worth it with a BTech?", "Often yes, if your college leaves you ten hours a week for each course. You keep campus placements and add data science depth. Check exam dates first because IITM does not move them."],
    ["Is it a real IIT degree?", "Yes. IIT Madras awards it under the Institutes of Technology Act. It is not a BTech, and employers and universities can tell the two apart."],
    ["Is the degree respected?", "It depends who is reading, and the written record is mixed. In 2024 the Ministry of Education asked central institutes to accept four-year BS degrees for master’s admission. IISc and IIT Bombay’s computer science department list such a degree. IIT Delhi’s 2026–27 prospectus accepts only degrees studied in person, which leaves this one out."],
    ["Can I leave midway with something useful?", "Yes. You can leave with a Foundation certificate, one or two diplomas, a BSc or the BS."]
  ],
  next: [["/qualifier/", "Check the Qualifier cutoffs", "Free calculator"], ["/iitm-bs/fees/", "Work out your own cost", "With fee support and repeats"], ["/ct/et/", "Try a real paper", "Computational Thinking, free"]],
  related: ["standalone-or-dual/", "vs-btech/", "difficulty/", "salary/"]
},
{
  slug: "placements/", name: "Placements", hint: "Jobs, companies and your real odds",
  title: "IITM BS placements 2026: rate, median package, companies",
  h1: "IIT Madras BS degree placements: what the reports show",
  desc: "26 full-time offers in 2026 up to October, 83 jobs in the five terms before, ₹6 lakh median. Rates, plan fees, who can register and how to read each report.",
  answer: `<p><strong>IIC, the placement cell for this degree, reported ${jobs.secured} jobs and ${ints.secured} internships across the five terms from May 2024 to September 2025. The median job paid ₹6 lakh a year, the average ₹7.5 lakh and the highest ₹20 lakh</strong> ${src("career26")}.</p>
<p>In 2026, up to 6 October, IIC counted ${T.offers.job} full-time offers, ${T.offers.internshipPpo} internships with a possible job and ${T.offers.internship} internships ${src("tracker26", "IIC reply, student login")}. IIC is a separate cell built for this degree. The IIT Madras campus drive is for students on campus programmes.</p>`,
  body: `${stats([[jobs.secured, "jobs through IIC, five terms"], [T.offers.job, "full-time offers, 2026 to October"], ["₹6 lakh", "median salary"], ["₹20 lakh", "highest salary"]])}
<h2>What has happened in 2026?</h2>
${official(`<p>IIC posted its 2026 tracker on the student forum on 6 October 2026 ${src("tracker26", "IIC reply, student login")}. It had engaged ${T.companies} companies, ${T.newRecruiters} of them new. It said that it cannot guarantee a job or selection. Days later, it asked students not to add the three kinds of offer together and call them full-time placements.</p>`)}
${table("IIC tracker, January to 6 October 2026", ["Kind", "Openings", "Offers"], [["Full-time job", T.openings.job, T.offers.job], ["Internship that can become a job", T.openings.internshipPpo, T.offers.internshipPpo], ["Internship", T.openings.internship, T.offers.internship], ["All", T.openings.total, T.offers.total]])}
<p>Full-time jobs were 8% of the 330 offers. Internships made up the rest, and ${T.offers.internshipPpo} of those can turn into a job. The programme began in 2021 and is still young. So far, most of the offers that come through IIC are internships. The tracker counts offers, so one student can appear more than once.</p>
<p>Two more kinds of experience sit beside these. IIC’s policy lists apprenticeships among the roles it announces ${src("iicpolicy")}, and some students work as teaching assistants with course instructors ${src("certrules")}. The tracker has no separate row for either, so we give no count.</p>
${students(`<ul><li>Several students who had finished the training said the portal showed no jobs, or one old listing. Openings reached them by email.</li><li>Many emails were for one or two seats, often on site. Some applicants heard nothing back after an interview.</li><li>One student with a high CGPA applied to more than twenty openings without a shortlist.</li><li>Another counted over 700 IIC emails in a year. Set up a mail filter, or you will miss a deadline.</li></ul>`)}
<p>IIC replied to these points. The old portal is open again for eligible students, work on a new one began in August 2026, and until it opens, jobs go out by email to those who match the recruiter’s criteria. It gave no launch date.</p>
<h2>Can dual-degree students register?</h2>
${official(`<p>Not at present. On 9 October 2026 IIC said it “currently does not extend placement support to students enrolled in dual-degree programmes” ${src("tracker26", "IIC reply, student login")}. The reason it gave is that some colleges refused the no-objection certificate after a company had picked the student.</p>
<p>IIC’s public page says the same: only students “exclusively pursuing the IITM BS Degree”, and not already in a full-time job, can register ${src("iicfaq")}.</p>`)}
<p>If you are in a BTech or BSc elsewhere, build your plan around your college’s placement cell and your own search. Check with IIC before you pay for a plan, because the rule can change.</p>
<h2>What is the placement rate?</h2>
<p>It depends on what you compare the jobs with. These are the three ways to do it from IITM’s public counts.</p>
${table("Jobs through IIC, May 2024 to September 2025", ["Compared with", "Number", "Jobs", "Share"], [
    ["Registrations for job support", jobs.registered, jobs.secured, pct(jobs.secured, jobs.registered)],
    ["Registrations found eligible", jobs.eligible, jobs.secured, pct(jobs.secured, jobs.eligible)],
    ["Openings listed", jobs.positions, jobs.secured, pct(jobs.secured, jobs.positions)]])}
${note("Our arithmetic from IITM’s public term table. One student can register in more than one term, so read these as rough sizes, not as a promise.")}
<p>The step from ${jobs.registered} registrations to ${jobs.eligible} eligible ones is the part you control. Finish the level, the activity points and the training first. There were ${jobs.positions} openings for ${jobs.secured} jobs, so skills and fit matter too, not just the number of openings.</p>
<h2>Jobs by term</h2>
${table("IIC jobs by term", ["Term", "Companies", "Openings", "Applied", "Jobs secured"], IIC.map(r => [r[0], r[5], r[6], r[7], r[8]]))}
<p>September 2025 was the strongest term by far, with ${IIC[4][8]} jobs. That is a hopeful sign, and the next report will show whether it lasts.</p>
<h2>Why do the figures differ from site to site?</h2>
<p>IITM publishes counts by term, pay and eligibility, which the other online degrees <a href="/iitm-bs/vs-online-degrees/">we compared</a> do not. Each source covers a different period or group, so check which one you are reading.</p>
<ul><li><strong>Different years.</strong> The April 2025 report gave a median of about ₹8.09 lakh and a maximum of ₹15 lakh ${src("career25")}. The January 2026 report covers more jobs and a lower median.</li>
<li><strong>The portal and the report.</strong> The placement portal shows a ₹10 lakh average and a ₹25 lakh maximum ${src("portal")}. We use the dated report because it shows its counts.</li>
<li><strong>Official replies differ by year.</strong> In a right-to-information reply of June 2024, IITM gave an average of ₹9.25 lakh. In another of March 2025 it gave an average of ₹10 lakh, a median of ₹8.4 lakh and a highest of ₹15 lakh, from 14 full-time offers. With numbers this small, a few offers move the average. We read both replies but do not link them, because they carry the name of the person who asked.</li>
<li><strong>Jobs students found themselves.</strong> IITM also surveys students who found work themselves. In January 2026, 345 reported a new job: 153 below ₹5 lakh, 103 at ₹5–10 lakh, 54 at ₹10–20 lakh and 35 above ₹20 lakh. The report says much larger salaries mostly belong to experienced professionals.</li>
<li><strong>Campus figures.</strong> The ₹19.6 lakh median is for IIT Madras campus students ${src("campusjobs")}. It is a different group from this degree.</li></ul>
<h2>Which companies hire?</h2>
<p>IIC names these recruiters on its ${src("iicfaq", "questions page")}: Aditya Birla, Renault Nissan, TCS Research, VUnet, L&amp;T Digital Solutions, Tata Communications, Cargill, Syngenta, Flutura, Trinity Life Sciences, EFI, Rebel Foods, IN22 Labs, Sabio Mobile and Buckman. The portal adds Verizon and Aspire. When asked under the right to information in 2025, IITM said that a full company list was not readily available.</p>
<p>IITM does publish where graduates work, whichever way they found the job. The 2025 list has 245 employers, led by the IITs (20), TCS (8), Deloitte (7), Accenture (5), PwC (5) and Infosys (4) ${src("batch25")}.</p>
<h2>Who can use placement support?</h2>
${table("The two plans, GST included", ["", "Internship plan", "Employment plan"], [["Fee, not refunded", "₹1,800", "₹2,400"], ["You need", "One completed diploma", "BSc level done, 114 credits"], ["Activity points", "25", "50, and a technical mock interview"], ["Lasts", "One year", "One year"]])}
<p>From the ${src("iicplans")} and the ${src("iicpolicy")}. What you agree to when you register:</p>
<ul><li>You are free full time, with no campus degree or other job in the way.</li><li>You finish two to four months of training. There are three levels: soft skills at 80% overall, then a test of your domain at 60%, then mock hiring at 60%. Each stage inside them needs 60–70% ${src("iictraining")}.</li><li>You cannot withdraw after you apply, and you must be ready to move city.</li><li>If you reject an offer, your case goes to the disciplinary committee and you can lose support.</li><li>You do not contact the company yourself.</li><li>One internship and one job per student. After an offer you cannot keep applying in that group.</li><li>With three or more years of experience you skip the training, and openings are only shared with you.</li><li>Your medical certificate is on file. Without it there is no support.</li></ul>
<h2>Is the IIC plan worth ₹1,800 or ₹2,400?</h2>
<p>Pay for it if you are standalone, have finished the level, and can give the training a full term. The training and mock rounds are real practice, and IIC brings openings you may not find alone. Wait if you are in a campus degree or cannot relocate, because the rules will not let you use it. Either way, keep applying on your own.</p>
<h2>How to add to what IIC offers</h2>
<ol><li>Finish one diploma early. That opens internship support.</li><li>Turn MAD 1, MAD 2, MLP and BDM projects into work a stranger can open and run.</li><li>Practise SQL, Python and data structures with a timer. Coding rounds are timed, like the <a href="/oppe/">OPPE</a>.</li><li>Apply outside IIC from your first diploma term. Most reported internships were found that way.</li></ol>`,
  faq: [
    ["What is the average package of the IIT Madras BS degree?", `The January 2026 report gives an average of ₹7.5 lakh and a median of ₹6 lakh for jobs through IIC. The median is the better guide because a few high offers lift the average.`],
    ["What is the highest package?", "₹20 lakh a year through IIC in the January 2026 report. The placement portal shows ₹25 lakh without a date."],
    ["Can BS students attend IIT Madras campus placements?", "No. This degree has its own cell, called IIC. The campus drive is for students on campus programmes."],
    ["Does IITM guarantee a job?", "No, and IIC says so openly. It offers training, support and openings. Selection is up to the company."],
    ["Is there a CGPA cutoff for placements?", "There is no single cutoff. IIC’s questions page advises 8 or more, and companies add their own. Keep your CGPA above 8 if you can because it also opens master’s routes."],
    ["How many companies come for IITM BS placements?", "IIC counted 212 companies from January to 6 October 2026, with 121 full-time openings and 193 internships."],
    ["Can dual-degree students use IIC?", "Not at present. IIC said on 9 October 2026 that it does not support students enrolled in another degree, because colleges had refused no-objection certificates."],
    ["What does IIC placement support cost?", "₹1,800 for internships and ₹2,400 for jobs, GST included. It lasts one year and is not refunded."]
  ],
  next: [["/oppe/", "Practise timed coding", "Python, Java, PDSA and System Commands"], ["/dbms/et/", "Revise SQL with past papers", "DBMS End Term bank"], ["/tools/cgpa/", "Check your CGPA", "Free calculator"]],
  related: ["internships/", "salary/", "worth-it/", "masters/"]
},
{
  slug: "internships/", name: "Internships", hint: "Stipends, eligibility and timing",
  title: "IITM BS internships: IIC stipend, eligibility and odds",
  h1: "IITM BS internships and IIC stipends",
  desc: "IIC internships paid a ₹20,000 median stipend, with 218 internship offers in 2026 to October. Who is eligible, what self-found ones pay and when to apply.",
  answer: `<p><strong>You can use IIC internship support after one diploma. IIC reported ${ints.secured} internships over five terms, with a median stipend of ₹20,000 a month, an average of ₹22,000 and a maximum of ₹83,333</strong> ${src("career26")}.</p>
<p>From January to 6 October 2026, IIC counted ${T.offers.internship} internship offers and ${T.offers.internshipPpo} more that can turn into a job ${src("tracker26", "IIC reply, student login")}. Many students also find internships themselves. In January 2026 alone, 542 reported one. IIC does not support students who are enrolled in another degree at present.</p>`,
  body: `${stats([["₹20,000", "median monthly stipend, IIC"], [ints.secured, "IIC internships, five terms"], [542, "self-found, January 2026 survey"], ["1 diploma", "needed for IIC support"]])}
<h2>IIC internships by term</h2>
${table("IIC internships by term", ["Term", "Companies", "Openings", "Applied", "Secured"], IIC.map(r => [r[0], r[1], r[2], r[3], r[4]]))}
${note("IITM’s table shows more internships secured (37) than applied for (24) in May 2025. Some probably came from earlier applications. We print the figures as published.")}
<p>IIC runs drives in January, May and September. Its questions page describes internships of three to six months at ₹15,000–40,000 a month ${src("iicfaq")}.</p>
<h2>What do self-found internships pay?</h2>
${table("Stipend of 542 self-found internships, January 2026", ["Monthly stipend", "Students", "Share"], [["Below ₹10,000", 192, pct(192, 542)], ["₹10,000–30,000", 255, pct(255, 542)], ["₹30,000–50,000", 61, pct(61, 542)], ["Above ₹50,000", 34, pct(34, 542)]])}
<p>More than a third paid under ₹10,000. Before you accept, ask who reviews your work, what you will ship and whether there is a full-time offer at the end.</p>
<h2>How to become eligible</h2>
<ol><li>Finish one diploma. That means six courses and two projects after the Foundation level.</li><li>Submit your medical certificate. Without it you cannot use placement support.</li><li>Register in the window after results and pay ₹1,800 for the internship plan. It is not refunded.</li><li>Collect 25 activity points.</li><li>Finish two to four months of training. Each stage needs 60–70%.</li></ol>
<p>Of ${ints.registered} internship registrations in five terms, ${ints.eligible} were found eligible. The policy asks you to be free full time, with no campus degree or job in the way ${src("iicpolicy")}. If that does not fit you yet, wait before you pay, because the fee is not refunded.</p>
${students(`<ul><li>Most openings that arrive by email have one or two seats, and many ask you to work on site.</li><li>Some colleges refuse a no-objection certificate during term time. Ask for it before you apply, not after you are picked.</li><li>Replies after an interview can take weeks, or never come. Keep other applications running.</li></ul>`)}
<h2>Internship or apprenticeship?</h2>
<p>An apprenticeship is a full-time role that IITM approves and counts towards the BS. Eight months earn 12 credits and four to eight months earn 4. Under four months earns none. The credit transfer costs ₹5,000 a credit, and you can take at most two courses a term beside it. You must be at the BSc or BS level, and not a full-time student or employee anywhere else ${src("handbook")}. An ordinary internship does not earn credits.</p>
<h2>What to build before you apply</h2>
<ul><li><strong>Web:</strong> your MAD 1 app, deployed, with a short readme. Revise with the <a href="/mad1/et/">MAD 1 bank</a>.</li><li><strong>Data:</strong> one honest analysis from BDM or MLP, with the mistakes left in.</li><li><strong>Coding rounds:</strong> <a href="/pdsa/et/">PDSA</a> and the <a href="/oppe/">OPPE practice room</a>.</li></ul>`,
  faq: [
    ["Can I get an internship in the Foundation level?", "Not through IIC, which asks for one completed diploma. You can apply on your own at any time."],
    ["What is the highest IITM BS internship stipend?", "₹83,333 a month through IIC, in the January 2026 report."],
    ["Does an internship count for credits?", "Only an approved apprenticeship does, up to 12 credits at the BS level."],
    ["Can dual-degree students do the apprenticeship?", "Not while they are full-time students elsewhere. IIC internships are not open to them at present either. They can still find an internship on their own."]
  ],
  next: [["/oppe/", "Practise timed coding", "Python, Java, PDSA and System Commands"], ["/mad1/et/", "Revise MAD 1", "Past questions with solutions"], ["/sc/et/", "Revise System Commands", "Shell questions interviews reuse"]],
  related: ["placements/", "salary/", "with-college-or-job/", "exit-certificates/"]
},
{
  slug: "salary/", name: "Salary after the degree", hint: "Pay bands and employers",
  title: "Salary after IIT Madras BS degree: pay bands & employers",
  h1: "Salary after the IIT Madras BS degree",
  desc: "Half of the graduates who shared a salary earn ₹10 lakh or less. Pay bands, job titles, employers and how to read each figure.",
  answer: `<p><strong>Of ${D.disclosed} working graduates who shared their pay, ${pct(D.upTo10, D.disclosed)} earn ₹10 lakh or less, and about one in nine earns above ₹25 lakh</strong> ${src("batch25")}.</p>
<p>That group includes people who were already working before they joined. For a first job through IIC, use the ₹6 lakh median instead.</p>`,
  body: `<h2>Pay bands of the 2025 batch</h2>
${table(`Yearly salary of ${B.working} working graduates, December 2025`, ["Salary", "People", "Share of those who answered"], [...B.salary.map(([t, n]) => [t, n, pct(n, D.disclosed)]), ["Did not say", B.undisclosed, "–"]])}
<p>The year before, IITM followed 131 graduates. Of the 56 who shared a salary, 33 earned ₹10 lakh or less ${src("batch24")}.</p>
<h2>What were all ${B.total} graduates doing?</h2>
${table("Status in December 2025 of people who reached the BSc level in 2024", ["Status", "People", "Share"], B.status.map(([t, n]) => [t, n, pct(n, B.total)]))}
<h2>Where do they work?</h2>
<p>The summary counts 245 employers. The largest groups work at IITs (20), TCS (8), Deloitte (7), Accenture (5), PwC (5) and Infosys (4). Amazon, EY, NatWest and Aditya Birla have three each. Google, Goldman Sachs, JPMorganChase, Citi and IBM have two each.</p>
<p>These are real results, and small ones: two people at Google out of ${B.total}. Read the list as what is possible, and the pay bands as what is usual.</p>
<h2>Limits of these figures</h2>
<ul><li><strong>Some already had the job.</strong> The summary has no before and after for each person.</li><li><strong>Standalone against dual.</strong> ${B.standalone} were standalone and ${B.dual} had another degree or job. Their salaries are not split.</li><li><strong>People who left earlier.</strong> Everyone in the table had reached the BSc level.</li><li><strong>Proof.</strong> The answers are self-reported.</li></ul>
<h2>How to read a salary claim</h2>
<p>Ask four things. How many people? Through IIC or on their own? First job or tenth year? Which year’s report? IITM’s own reports answer most of these, so start there.</p>
<h2>What moves your number</h2>
<p>CGPA opens doors, and projects get you through them. In the 2025 group, ${62 + 192} of ${B.total} had a CGPA of 8 or above. Use the <a href="/tools/cgpa/">CGPA calculator</a> to see what this term can change, and the <a href="/tools/grade/">grade calculator</a> to see what each End Term needs.</p>`,
  faq: [
    ["What is the starting salary after the IITM BS?", "For jobs through IIC the median was ₹6 lakh a year in the January 2026 report. Of 345 students who reported finding a job themselves that month, 153 earned below ₹5 lakh and 103 earned ₹5–10 lakh."],
    ["Do standalone graduates earn less?", "IITM’s public reports do not split salary that way, so there is no official figure for either group."],
    ["Do BS graduates work at Google or Amazon?", "A few do. The 2025 summary lists two people at Google and three at Amazon among 545 graduates, without saying when they joined."],
    ["Is the salary the same as an IIT Madras BTech?", "No. IIT Madras reported a ₹19.6 lakh median for 2023–24 campus placements. The median through IIC for this degree is ₹6 lakh."]
  ],
  next: [["/tools/cgpa/", "Plan your CGPA", "Free calculator"], ["/mlt/endterm/", "Revise MLT", "Machine learning past papers"], ["/oppe/", "Practise timed coding", "Four courses, no login"]],
  related: ["placements/", "vs-btech/", "standalone-or-dual/", "masters/"]
}
];
