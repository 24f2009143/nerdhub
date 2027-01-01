"use strict";
/* Getting in, what the degree is worth on paper, how you leave, and how hard it is. */
const { table, src, stats, note, official, students, go } = require("../lib/degree-html");
const { DONE, DERIVED: D, DATES, FEES, inr, pct } = require("./facts");
const big = n => n.toLocaleString("en-IN");

module.exports = [
{
  slug: "admission/", name: "Admission", hint: "Qualifier, JEE route, dates, papers",
  title: "IIT Madras BS admission 2027 without JEE: dates, eligibility",
  h1: "IIT Madras BS admission 2027: with or without JEE",
  desc: "Apply for the January 2027 term by 29 January 2027. Eligibility, Qualifier cutoffs, the JEE Advanced route, direct diploma entry, fee and documents.",
  answer: `<p><strong>You do not need JEE. Anyone who has passed Class 12 can apply, in any stream and at any age, and qualify through four weeks of coursework and one exam. The last date for the January 2027 term is 29 January 2027</strong> ${src("admissions")}.</p>
<p>If you were eligible for the most recent JEE Advanced, you can skip the Qualifier and start the Foundation level directly.</p>`,
  body: `<h2>Who can apply?</h2>
<ul><li>You have passed Class 12 or an accepted equivalent, such as a three-year AICTE diploma.</li><li>Or you have written your Class 11 final exam. You can qualify now and join after Class 12.</li><li>You studied Maths and English in Class 10.</li></ul>
<p>Commerce, arts and PCB students can apply. There is no age limit and no minimum Class 12 percentage on the admissions page.</p>
<h2>Three ways in</h2>
${table("Entry routes", ["Route", "You need", "Exam", "You start at"], [
    ["Regular", "Class 12, or Class 11 finals", "Qualifier after four weeks", "Foundation"], ["JEE", "Eligible to appear for the most recent JEE Advanced", "None", "Foundation"], ["Direct to Diploma", "Two years of any UG degree", "Separate diploma entrance exam", "Diploma. You leave with one or both"]])}
<h2>Qualifier or JEE: which is harder?</h2>
<p>They test different things. JEE ranks you against others for a seat. The Qualifier has a fixed pass mark and no seat limit. IITM reports ${big(DONE.applied)} applications and ${big(DONE.qualified)} qualified students up to January 2026, or ${pct(DONE.qualified, DONE.applied)} ${src("report26")}. Many applicants never reach the exam, so this is not the pass rate of people who wrote it.</p>
<p>Getting in is the easy part. <a href="/iitm-bs/difficulty/">Finishing is harder</a>.</p>
<h2>Qualifier cutoffs</h2>
${table("What you need in the regular route", ["Category", "Assignment average, each course", "Exam, each course", "Exam average"], [["General", "40%", "40%", "50%"], ["OBC-NCL / EWS", "35%", "35%", "45%"], ["SC / ST / PwD", "30%", "30%", "40%"]])}
<p>The four courses are English, Maths 1, Statistics 1 and Computational Thinking. The exam lasts four hours at a centre. For your first attempt, the assignment average uses the first two weeks ${src("handbook")}. Check your marks in the <a href="/qualifier/">Qualifier calculator</a> and read its note on which weeks count.</p>
<h2>How the JEE route works</h2>
<p>Apply in the same form, say yes to JEE Advanced eligibility and upload proof. You still pay the application fee. If the proof is not accepted, you move to the regular route. Only the most recent JEE Advanced counts ${src("admissions")}. The handbook puts it as three terms after that year’s list is released. So an older year does not work, and you take the Qualifier instead.</p>
<h2>What it costs to apply</h2>
${table("Application fee", ["Group", "First attempt", "Second attempt, same term"], [["General / OBC", "₹4,000", "₹2,000"], ["SC / ST or PwD", "₹2,000", "₹1,000"], ["SC / ST and PwD", "₹1,000", "₹500"]])}
<p>The fee is not refunded if you miss or fail the exam. There is no limit on attempts, but a fresh term means a fresh fee.</p>
<h2>Documents</h2>
<ul><li>Photo, 50–150 KB, and signature, 4–150 KB, in JPG.</li><li>A government photo ID.</li><li>OBC-NCL, EWS, SC or ST certificate if you claim it, and a disability certificate for PwD.</li><li>JEE Advanced proof for the JEE route.</li><li>A medical certificate after you join. IITM sends the form to your student email. Without it you cannot get a bonafide certificate or placement support.</li></ul>
<h2>After you qualify</h2>
<p>If you had passed or written Class 12 when you qualified, your result is valid for three terms, or one year. If you had yet to write your Class 12 boards, it is valid for six terms, or two years ${src("admissions")}. If you pass on the first attempt you can continue in the same term, and your Qualifier score becomes your Quiz 1 score. So a strong Qualifier saves work later.</p>`,
  faq: [
    ["Can I get into IIT Madras BS without JEE?", "Yes. The regular route uses the Qualifier and needs no JEE score."],
    ["What is the last date to apply for the IIT Madras BS in 2027?", "29 January 2027 for the January 2027 term. Applications open again for the May and September terms."],
    ["Is Maths compulsory in Class 12?", "No. IITM expects Maths and English in Class 10. You will study Maths 1 from week one, so revise functions and graphs first."],
    ["Can a Class 11 or 12 student apply?", "Yes, once you have written your Class 11 finals. You join after you pass Class 12, and your Qualifier result stays valid for six terms."],
    ["Is there an age limit?", "No. IITM’s January 2026 report lists active students from the 15–19 group up to the 85–89 group."],
    ["What if I fail the Qualifier?", "You can take a second attempt in the same term if you were eligible for the first. After that you can apply again in a later term."],
    ["Does a JEE Main score get me in?", "Only if it made you eligible to appear for the most recent JEE Advanced. The score alone is not a route."]
  ],
  next: [["/qualifier/", "Check the Qualifier cutoffs", "Free calculator"], ["/math1/et/", "Start with Maths 1", "Real questions with solutions"], ["/stats1/formula-sheet/", "Learn Stats 1 formulas", "Free sheet"]],
  related: ["fees/", "scholarships/", "difficulty/", "which-degree/"]
},
{
  slug: "recognition/", name: "Is it valid?", hint: "UGC, UPSC, government jobs, online tag",
  title: "Is IITM BS degree valid? UGC, UPSC, SSC, bank & govt jobs",
  h1: "Is the IIT Madras BS degree valid and UGC recognised?",
  desc: "Valid by Act of Parliament. Exact wording from the 2026 UPSC, SSC, bank PO and CDS notices, what the certificate says, and which IITs refuse it.",
  answer: `<p><strong>Yes, it is a valid degree. IIT Madras can grant degrees under the Institutes of Technology Act, 1961. The UGC Act also recognises degrees from institutions empowered by Parliament, so an IIT does not need separate UGC approval to award one.</strong></p>
<p>It meets the wording of the UPSC Civil Services, SSC graduate and bank PO notices of 2026. It does not meet notices that ask for a BE or BTech, and a few IITs do not take it for an MTech.</p>`,
  body: `<h2>The law in two lines</h2>
<ul><li>Section 6 of the ${src("iitact")} gives each IIT the power to hold exams and grant degrees.</li><li>Section 22 of the ${src("ugcact")} lets three kinds of institution grant degrees: universities made by law, deemed universities, and institutions specially empowered by an Act of Parliament. IITs are the third kind.</li></ul>
${official(`<p>IIT Madras put this in writing on 10 June 2021. Its dean’s letter says the degree is official and recognised, through the powers the Government of India gave the institute by an Act of Parliament ${src("dean21")}.</p>`)}
<p>So “Is it UGC approved?” is the wrong question for any IIT degree. Ask instead: “Does this exam or employer accept this degree, in this mode?”</p>
<h2>Where is it accepted?</h2>
${table("What the 2026 and 2027 notices say", ["Exam or use", "The rule in the notice", "Does the BS fit?"], [
    ["UPSC Civil Services 2026", "A degree from a university, or an institution set up by an Act of Parliament, or an equivalent", "Yes. Any subject, and final-year students can write"],
    ["SSC CGL 2026", "A bachelor’s degree from a recognised university, or equivalent. Distance degrees need UGC approval", "Yes on the degree. See the distance clause below"],
    ["SSC Statistical Investigator, Grade II", "A bachelor’s degree in a listed subject. Data Science is on the list", "Yes, by name"],
    ["Bank PO (IBPS) 2026", "A degree in any discipline from a university recognised by the Government of India, or equivalent", "Yes"],
    ["CDS I 2027, Army and OTA", "A degree of a recognised university, or equivalent", "Yes"],
    ["CDS I 2027, Navy", "An engineering degree, or a BSc with Physics as a core or elective subject", "No. There is no Physics in Data Science"],
    ["CDS I 2027, Air Force", "A recognised degree with Physics and Maths in Class 12, or a BE", "Yes, if you had both in Class 12"],
    ["UPSC Engineering Services 2027", "An engineering degree", "No"],
    ["PSU engineer posts through GATE", "A BE or BTech in a named branch", "No, where BE or BTech is the only degree named"],
    ["GATE 2027", "Third year or later of any UG degree, or a completed government-approved degree", "Yes"]])}
<p>Read for yourself: ${src("upsc26")}, ${src("ssc26")}, ${src("ibps26")}, ${src("cds27")}, ${src("ese27")} and ${src("gate")}.</p>
<h2>Is it valid for UPSC?</h2>
<p>Yes, on the words of the notice. The 2026 Civil Services notice accepts a graduate degree of “educational institutions established by an Act of Parliament” ${src("upsc26")}. IIT Madras is one. The clause has no condition about online study, subject or marks. Final-year students can write the Preliminary exam, and those who clear the Main must upload proof of the degree within 15 days of its result. A provisional certificate counts.</p>
<h2>What about SSC and the distance clause?</h2>
<p>SSC accepts a degree earned by open and distance learning from an institute of national importance, if the Distance Education Bureau of UGC approved it for your years ${src("ssc26")}. You would show that approval at document verification. IITM’s certificate does not call the degree distance or online, and its letters rest on the IIT Act, not on that bureau.</p>
<p>So the risk is small but real: an officer may ask for an approval letter that IITM’s own letters do not mention. Carry the dean’s letter and the IIT Act, and get a bonafide letter before verification day.</p>
${students(`<ul><li>In 2026, students reported that Cabinet Secretariat and NIC Scientist-B posts took the GATE Data Science paper but asked for a BE, BTech or MSc. A good GATE rank did not help, because the BS was not on the list.</li></ul>`)}
<h2>Do IITs accept it for an MTech?</h2>
<p>Some do, and some do not. IISc, IIT Bombay’s computer science department and IIT Hyderabad list a four-year BS. IIT Delhi’s 2026–27 prospectus asks for four years “in person”, so this degree does not fit ${src("iitd26")}. The full list, with dates, is in the <a href="/iitm-bs/masters/">master’s guide</a>.</p>
${official(`<p>On 20 September 2024 the Ministry of Education wrote to the directors of all centrally funded technical institutes. It asked them to examine treating four-year BS degrees as eligible wherever a three-year BSc with a two-year MSc had been accepted ${src("moe24")}. It is a request. Each institute still decides.</p>`, "Official statement, Ministry of Education")}
<h2>Does the certificate say “online”?</h2>
<p><strong>No.</strong> The ${src("certbs", "sample BS certificate")} reads: “Indian Institute of Technology Madras hereby confers the degree of Bachelor of Science (B.S.) in Data Science and Applications”. It carries a photo and a QR code, with lines for the Registrar, the Director and the Chairman of the Board of Governors. The ${src("certbsc", "BSc certificate")} has the same form, for Programming and Data Science. Neither has the word “online” or “distance”.</p>
<p>The ${src("certfound", "Foundation certificate")} is different. It comes from the Centre for Outreach and Digital Education.</p>
<p>When a form asks how you studied, answer truthfully. Hiding the mode can cost you the offer.</p>
<h2>Regular, distance or online: what do I tick?</h2>
<p>If the form has “online”, tick it. Many forms have only “regular” and “distance”, and no official ruling covers that case. IIT Roorkee called the degree distance learning in an email of May 2025. Students in Germany report that it was filed there as part-time distance study. The safe way is to tick the closest box and add one line: classes online, exams in person, degree awarded by IIT Madras under the IIT Act.</p>
<h2>BSc or BS: does it matter?</h2>
<p>Yes. The BSc is a three-year degree with 114 credits. The BS takes at least four years and 142 credits. Programmes that ask for a four-year bachelor’s degree will usually want the BS.</p>
<h2>What to do if someone rejects it</h2>
<ol><li>Ask for the exact clause they used.</li><li>Get a bonafide letter and transcript from the programme office.</li><li>Send both Acts above with your reply.</li><li>Tell the programme office so it can write to the institution.</li></ol>`,
  faq: [
    ["Is the IITM BS degree UGC approved?", "It does not need to be. IITs grant degrees under an Act of Parliament, which section 22 of the UGC Act recognises."],
    ["Is the IIT Madras online degree valid for UPSC?", "Yes. The Civil Services 2026 notice accepts a graduate degree from an institution established by an Act of Parliament, which IIT Madras is. It sets no condition on subject or study mode."],
    ["Is it valid for government jobs?", "It fits posts open to any graduate, such as most SSC CGL posts and bank PO. SSC’s Statistical Investigator post lists Data Science by name. It does not fit posts that name only BE or BTech."],
    ["Is it valid abroad?", "Graduates have joined universities in the US, UK, Germany, Canada, Singapore and Australia. Each university makes its own decision."],
    ["Does the IITM BS certificate mention online?", "No. The sample BS and BSc certificates name the degree and IIT Madras, with no word about online or distance study."],
    ["Is it AICTE approved?", "AICTE approval applies to colleges it regulates. An IIT grants degrees under its own Act."],
    ["Is it a distance degree?", "IITM describes online classes with in-person exams, and the certificate does not say distance. IIT Roorkee called it distance learning in a 2025 email, so explain the mode in one line on any form that offers only “regular” and “distance”."]
  ],
  next: [["/iitm-bs/masters/", "Check master’s routes", "GATE, MS, MBA, abroad"], ["/tools/cgpa/", "Check your CGPA", "8.0 opens more routes"], ["/iitm-bs/exit-certificates/", "See certificate dates", "Before a deadline"]],
  related: ["masters/", "exit-certificates/", "vs-btech/", "standalone-or-dual/"]
},
{
  slug: "exit-certificates/", name: "Exits and certificates", hint: "Diploma, BSc, BS and when they arrive",
  title: "IITM BS exit options: certificate, diploma, BSc, BS dates",
  h1: "IITM BS exit options, certificates and how long each takes",
  desc: "Leave with a Foundation certificate, diploma, BSc or BS. Credits, minimum time, fees, 2027 certificate dates and who becomes an IITM alumnus.",
  answer: `<p><strong>You can leave with a Foundation certificate at 32 credits, a diploma at 59, both diplomas at 86, a BSc at 114 or the BS at 142. The BSc takes at least three years and the BS at least four</strong> ${src("handbook")}.</p>
<p>So nobody can finish the BS in two or three years, however many courses they take.</p>`,
  body: `<h2>Every exit</h2>
${table("What you leave with", ["Exit", "Credits", "Least time", "Alumni of IIT Madras?"], [
    ["Foundation certificate", 32, "2 terms", "No"], ["One diploma", 59, "No fixed minimum", "No"], ["Both diplomas", 86, "No fixed minimum", "No"], ["BSc in Programming and Data Science", 114, "9 terms, 3 years", "Yes"], ["BS in Data Science and Applications", 142, "12 terms, 4 years", "Yes"], ["Online PG Diploma", 162, "After the BS", "Yes"], ["Online MTech", 182, "After the PG Diploma", "Yes"]])}
<p>The Foundation certificate comes from CODE, IITM’s outreach centre. There is also an Advanced Certificate if you finish a diploma’s theory courses but not its projects. Diplomas and degrees carry the name of IIT Madras, and none of them says “online”. You can see the ${src("certbs", "BS")} and ${src("certbsc", "BSc")} samples.</p>
<h2>Is a diploma worth stopping at?</h2>
<p>A diploma is not a bachelor’s degree. It can support a career you already have. It will not meet a rule that asks for a graduate. If you do not hold another degree, aim for the BSc at least.</p>
<h2>2027 certificate dates</h2>
${table("Original certificates, tentative", ["Exit form opens", "Exit form closes", "Senate meets", "Certificate by"], [["18 Nov 2026", "25 Jan 2027", "26 Feb 2027", "31 May 2027"], ["22 Mar 2027", "30 Apr 2027", "11 Jun 2027", "14 Sep 2027"], ["19 Jun 2027", "14 Jul 2027", "20 Aug 2027", "24 Nov 2027"]])}
<p>Count backwards from any admission or visa date. Finishing your last exam in January 2027 does not put an original certificate in your hands before May.</p>
<h2>What if I need proof sooner?</h2>
<p>Since January 2026 IITM gives a credit completion letter when you finish a level. It is signed by the programme’s coordinators. After you file the exit form, you can also ask for a provisional certificate signed by IIT Madras’s academic section, by writing to academic.documents@study.iitm.ac.in ${src("handbook")}. Use that one for a master’s admission or a job, because it comes from the institute and not only the programme.</p>
<h2>What happens when you exit?</h2>
<ul><li>You fill in the exit form and choose the level.</li><li>BSc and BS students pay ${inr(FEES.alumni)} for alumni membership before the original certificate.</li><li>The alumni card supports campus entry, guest house booking and library membership.</li><li>Once you take the original BS certificate, you cannot use the online PG Diploma upgrade. Decide first.</li></ul>
<h2>How long do I have?</h2>
<p>Eight years in total. A notice of 25 September 2026 removed the older six-year limit for the BSc, subject to Senate approval. Separate milestones still apply at the Foundation and Diploma levels. Read <a href="/iitm-bs/difficulty/">the removal rules</a>.</p>
<h2>Who has finished so far?</h2>
<p>${DONE.bs} students had completed the BS and ${big(DONE.bsc)} had reached the BSc by September 2025 ${src("report26")}.</p>
<h2>Convocation</h2>
<p>Certificates have been given at the Paradox festival on campus. In 2022, 101 students received provisional diploma certificates there. The group invited can change, so wait for your own email before you book tickets.</p>
<h2>Can I come back after I exit?</h2>
<p>Yes, if you hold an original diploma or BSc and have time left. You write final exams in set subjects first: MAD 2 and PDSA after the programming diploma, MLT and MLP after the data science diploma, all four after both, and deep learning, AI, software engineering and software testing after the BSc ${src("handbook")}. The exams cost ₹5,000 together, or half for SC, ST and PwD. Score under 50% in one and that course is added to your load. You keep your roll number, and the years away do not count towards your limit. Students who were removed cannot return this way.</p>`,
  faq: [
    ["Can I complete the IITM BS in 3 years?", "No. The BS certificate needs at least 12 terms, which is four years. The BSc needs at least nine terms, or three years."],
    ["Can I finish the degree in 2 or 2.5 years?", "No. Extra courses do not shorten the nine-term minimum for the BSc."],
    ["What do I get after one year?", "A Foundation certificate if you have passed all eight courses. Fast students may be into their diploma by then."],
    ["Do diploma holders become IIT Madras alumni?", "No. Alumni status starts at the BSc."],
    ["How long does the certificate take?", "About three months after the Senate meets, by IITM’s own tentative dates. You can get a credit completion letter or a provisional certificate sooner."],
    ["Can I return after I exit?", "Yes, with an original diploma or BSc and time left in your limit. You sit final exams in two to four set subjects, for ₹5,000 in all."]
  ],
  next: [["/tools/cgpa/", "Check your diploma CGPA", "You need 6.0 to enter the degree"], ["/iitm-bs/dates/", "Put exam dates in your calendar", "2027 terms"], ["/mlp/et/", "Prepare for MLP", "Diploma past papers"]],
  related: ["difficulty/", "fees/", "masters/", "recognition/"]
},
{
  slug: "difficulty/", name: "How hard is it?", hint: "Completion odds and removal rules",
  title: "Is IITM BS degree tough? Dropout odds & removal rules",
  h1: "How hard is the IIT Madras BS degree, and how many finish?",
  desc: "About 6% of students with enough time had reached the BSc by September 2025. See the odds, weekly hours and the milestone rules that remove students.",
  answer: `<p><strong>It is hard to finish, mainly because it is long and you study alone. Of about ${big(D.couldBsc)} students who started early enough, ${big(DONE.bsc)} had reached the BSc by September 2025. That is ${pct(DONE.bsc, D.couldBsc, 1)}</strong> ${src("report26")}.</p>
<p>Passing one course needs 40 out of 100. The trouble is doing that again and again, on time.</p>`,
  body: `${stats([[big(DONE.started), "started since January 2021"], [big(DONE.active), "active in January 2026"], [big(DONE.bsc), "reached the BSc"], [DONE.bs, "completed the BS"]])}
<h2>How many students complete it?</h2>
${table("Students who had enough time, January 2021 to September 2025", ["Level", "Least time", "Started early enough", "Finished", "Share"], [
    ["Foundation", "2 terms", big(D.couldFoundation), big(DONE.foundation), pct(DONE.foundation, D.couldFoundation)], ["BSc", "9 terms", big(D.couldBsc), big(DONE.bsc), pct(DONE.bsc, D.couldBsc, 1)], ["BS", "12 terms", big(D.couldBs), DONE.bs, pct(DONE.bs, D.couldBs, 1)]])}
${note("Our arithmetic. Many are still studying and have up to eight years. Some joined for a diploma. The Foundation row includes people in their first term. The report itself calls 45,585 active students “83%” of starters, but 45,585 out of 69,820 is 65%.")}
<h2>Which rules can remove you?</h2>
${table("Milestones", ["Level", "By this term", "You must have passed"], [
    ["Foundation", "4", "4 courses"], ["Foundation", "6", "6 courses"], ["Foundation", "9", "All 8 courses"], ["Diploma", "3", "3 courses and 1 project, or you get a warning"], ["Diploma", "6", "6 courses and 2 projects"], ["Diploma", "9", "9 courses and 3 projects"], ["Diploma", "12", "All 12 courses and 4 projects"]])}
<p>Terms you skip still count. To enter the degree level you also need a diploma CGPA of 6.0 and a project CGPA of 7.0. If you joined from May 2026, you must finish the Foundation and Diploma levels within 15 terms ${src("handbook")}.</p>
${note("Do not leave a project for a milestone term. If you fail it, no term is left to repair it. Finish projects one term early.")}
<h2>How many hours does it take?</h2>
<p>Plan about ten hours a week for each course. The handbook’s fast diploma plan comes to 70 hours a week, and its comfortable plan is 40 hours a week over six terms. With a job or college, two courses is a full load.</p>
<h2>What is the passing mark?</h2>
<p>A total of 40 or more passes: E from 40, D from 50, C from 60, B from 70, A from 80 and S from 90. Some IITM web pages still say 50. The handbook and grading document say 40. Many courses also have their own conditions, such as a minimum in the OPPE. Look up yours in the <a href="/tools/passing-marks/">passing marks tool</a>.</p>
<h2>What makes people stop?</h2>
<p>The rules show where the pressure is: eight theory courses before anything feels like a career, in-person exams that do not move, projects with vivas, and no one who notices when you go quiet. The numbers agree. Of students with enough time, only ${pct(DONE.foundation, D.couldFoundation)} had finished the Foundation level, so the first eight courses are where most people stop or stall.</p>
<h2>How to be in the group that finishes</h2>
<ol><li>Take two or three courses in your first term, not four, unless you study full time.</li><li>Pass Maths 1 and Statistics 1 first. Later courses lean on them.</li><li>Attend Quiz 1. A zero cannot be made up.</li><li>Solve past papers from week six, not week eleven.</li><li>After Quiz 2, work out the End Term mark you need and give your hours to the course that needs them most.</li></ol>
${go("/tools/end-term/", "Find the End Term mark you need")}`,
  faq: [
    ["Is the IITM BS degree tough?", "Each course is manageable. Finishing 30 or more of them over years is the hard part. About 6% of students with enough time had reached the BSc by September 2025."],
    ["What is the pass percentage?", "By level, about 37% of students with enough time had finished the Foundation, 6% the BSc and under 5% the BS by September 2025. Pass rates for single courses are not published."],
    ["Can I be removed from the IITM BS degree?", "Yes. You can be removed if you miss a milestone, such as four Foundation courses within four terms."],
    ["Can I take a break?", "You may skip up to two terms in a row, for ₹1,000 a term. Those terms still count towards your milestones."],
    ["Can an average or commerce student do it?", "Yes, with time. Start with Class 10 and 11 algebra, functions and graphs before Maths 1."],
    ["Which course is the hardest?", "It varies by student. Our suggestion: do not pair two of Java, PDSA, MLT and the MAD courses in a busy term."]
  ],
  next: [["/tools/end-term/", "Find your target score", "Before the End Term"], ["/math1/et/", "Practise Maths 1", "Past questions with solutions"], ["/cheatsheets/", "Print a revision sheet", "20 courses"]],
  related: ["with-college-or-job/", "worth-it/", "exit-certificates/", "dates/"]
},
{
  slug: "dates/", name: "2027 exam dates", hint: "Terms, quizzes, End Terms",
  title: "IITM BS academic calendar 2027: quiz and End Term dates",
  h1: "IITM BS academic calendar 2027",
  desc: "Term start, Quiz 1, Quiz 2 and End Term dates for the January, May and September 2027 terms, plus Qualifier, GATE and certificate deadlines.",
  answer: `<p><strong>The September 2026 term’s End Term is on 10 January 2027. The January 2027 term starts on 5 February, with Quiz 1 on 14 March, Quiz 2 on 11 April and the End Term on 9 May 2027</strong> ${src("handbook")}.</p>`,
  body: `<h2>Exam dates by term</h2>
${table("IITM BS exam dates", ["Term", "Starts", "Quiz 1", "Quiz 2", "End Term"], DATES)}
<p>These dates are in the handbook, which lists exams up to 2030. Your hall ticket gives the session and centre.</p>
<h2>Programming exam dates</h2>
${table("Programming quiz days", ["Term", "First set", "Second set"], [["January 2027", "27 and 28 Mar", "25 Apr and 2 May"], ["May 2027", "22 and 25 Jul", "22 and 29 Aug"], ["September 2027", "27 and 28 Nov", "19 Dec, 26 Dec and 2 Jan 2028"]])}
<p>Each course tells you which day is yours. Practise in the <a href="/oppe/">OPPE room</a> first.</p>
<h2>Other dates that matter</h2>
${table("2027 deadlines", ["What", "Date"], [["January 2027 Qualifier applications close", "29 January 2027"], ["Qualifier week 1 starts", "5 February 2027"], ["Qualifier exam, first attempt", "14 March 2027"], ["Exit form for the February Senate closes", "25 January 2027"], ["GATE 2027", "6, 7, 13, 14, 20 and 21 February 2027"], ["GATE 2027 results", "19 March 2027"]])}
<p>The Qualifier week and exam dates are printed on the Electronic Systems site and match the handbook’s term start and Quiz 1 for January 2027. GATE dates are from the ${src("gatedates", "official GATE 2027 page")} and can change. Registration for GATE 2027 has closed.</p>
<h2>If your college exam falls on the same day</h2>
<p>IITM does not move an exam for one student. There is no make-up quiz. If you are eligible but miss the End Term, you can take a make-up in the next term for ₹1,000 or ₹2,000. Compare calendars before you register, and take fewer courses in a clash term.</p>
<h2>Exam cities</h2>
<p>In-person exams are held in over 100 Indian cities and in Bahrain, Kuwait, Oman, Sri Lanka and the UAE ${src("academics")}. You choose a city, and IITM assigns the centre on your hall ticket. If you are in India on exam day, you must write at a centre in India.</p>
<h2>A study plan from these dates</h2>
<ol><li><strong>Weeks 1–4:</strong> lectures and assignments on time.</li><li><strong>The week before each quiz:</strong> one timed past paper a course.</li><li><strong>Quiz 2 to End Term:</strong> four weeks. Give each course a fixed day.</li><li><strong>Last two days:</strong> the <a href="/cheatsheets/">formula sheets</a> and your own mistakes.</li></ol>`,
  faq: [
    ["When is the IITM BS End Term in January 2027?", "Sunday, 10 January 2027, for the September 2026 term."],
    ["When does the January 2027 term start?", "Friday, 5 February 2027."],
    ["How many terms are there in a year?", "Three. They start around January or February, May or June, and September or October."],
    ["Are IITM BS exams online or offline?", "Quizzes and End Terms are in person at exam centres. Learners in countries without a centre can apply for remote exams."],
    ["How long is the End Term?", "The handbook gives 1.5 hours a course, usually two courses in a three-hour session."]
  ],
  next: [["/tools/end-term/", "Find the mark you need", "Uses your quiz scores"], ["/cheatsheets/", "Open a formula sheet", "For the last two days"], ["/oppe/", "Practise for the OPPE", "Timed and free"]],
  related: ["with-college-or-job/", "difficulty/", "exit-certificates/", "admission/"]
}
];
