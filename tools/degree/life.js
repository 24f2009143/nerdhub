"use strict";
/* After the degree, life in it, the sister degrees, the Hinglish page, the numbers page and the front page. */
const { table, src, stats, note, official, students, go } = require("../lib/degree-html");
const F = require("./facts"), { DONE, DERIVED: D, FEES, BATCH25: B, inr, range, pct } = F;
const big = n => n.toLocaleString("en-IN");

module.exports = [
{
  slug: "masters/", name: "Master’s, GATE and MBA", hint: "MTech, MS, abroad, CAT",
  title: "After IITM BS: GATE, MTech, MS abroad & MBA eligibility",
  h1: "Master’s after the IITM BS: GATE, MTech, MS abroad and MBA",
  desc: "Which IITs take the IITM BS for MTech and which refuse, with 2026 wording. GATE, five IIT Madras routes, study abroad, and CAT eligibility in plain words.",
  answer: `<p><strong>You can write GATE from the third year of the degree, and GATE is the route IITM recommends most for a master’s. In the 2025 summary, ${B.status[1][1]} of ${B.total} people who reached the BSc level were in postgraduate study: 48 in India and 27 abroad</strong> ${src("batch25")}.</p>
<p>IIT Madras, IISc, IIT Bombay’s computer science department and IIT Hyderabad list a four-year BS for the MTech. IIT Delhi does not take a degree studied online, by its 2026–27 prospectus ${src("iitd26")}. CAT is open to you.</p>`,
  body: `<h2>Can I write GATE with this degree?</h2>
<p>Yes. GATE 2027 accepts anyone in the third or a higher year of any undergraduate programme, and anyone with a completed government-approved degree ${src("gate")}. GATE has produced strong results for BS students. IITM lists All India Ranks 1, 7 and 10 in Data Science and AI in 2025 ${src("career25")}. The rank 1 student already held an MBBS from AIIMS, so read toppers’ stories in full.</p>
<p>Writing GATE and being admitted are two separate decisions. The institute checks your degree at the second step.</p>
<h2>Five ways into IIT Madras</h2>
${table("Routes in the student handbook", ["Route", "You need", "Stipend", "Best for"], [
    ["GATE, then MTech, MS or PhD", "A GATE score", "Yes, for most campus seats", "Anyone. Opens other institutes too"],
    ["MS by research without GATE", "CGPA of 8.0 or more, test or interview", "Yes", "People who like open problems"],
    ["Campus upgrade to MS", "106 credits and CGPA of 8.0 or more", "Yes, after you enter the MS", "Standalone students who can move to Chennai"],
    ["Project staff, then MS", "A project job and two campus courses at 7.5 or more", "Paid by the project", "People with a lower BS CGPA"],
    ["Online PG Diploma or MTech", "CGPA of 8.0 or more, applied for between 106 and 142 credits", "No", "Working professionals"]])}
<p>The handbook tells students who joined after Class 12 and have no other degree to choose GATE and a campus over the online MTech ${src("handbook")}.</p>
<h2>Which IITs accept it for an MTech?</h2>
${table("What each institute says, newest wording first", ["Institute", "Position", "The wording"], [
    ["IIT Madras, Data Science and AI", "Yes", "A four-year degree and a GATE Data Science and AI score. A test or interview for degrees in distance mode"],
    ["IISc, MTech in AI", "Yes", "2026: a four-year BS with GATE in CS, DA, EC or EE. Or no GATE, with a CGPA of 8.0 from a centrally funded institute and a written test in person"],
    ["IIT Bombay, Computer Science", "Yes, on paper", "2026–27 lists a “Bachelor degree in Science (BS) (4 year degree)” with GATE CS. An email of September 2024 had said no"],
    ["IIT Hyderabad", "Yes, on paper", "July 2026: a four-year BS with first class. The GATE exemption names IIT BTech and IISc BS graduates only"],
    ["IIT Roorkee", "Changed. Likely yes", "2026–27: a four-year BS “may be considered equivalent to a B.E./B.Tech.” In May 2025 it refused this degree for its data science MTech, calling it distance learning"],
    ["IIT Kanpur", "Changed. Case by case", "The current rule lists a four-year bachelor’s in science and is silent on online study. In November 2023 and May 2025 it turned online degrees away. Days later in May 2025 it approved one BS student. GATE is waived for an IIT BTech or four-year BS with a CPI of 6.5 overall and 8.0 in the last two years"],
    ["IIT Dhanbad, 2025", "No", "Listed BE or BTech, or a BS in Mathematics and Computing. Data Science was not there"],
    ["IIT Delhi", "No", "2026–27: a degree of “minimum 4 year in person”, in the MTech, MS and PhD rules"]])}
<p>Official pages: ${src("dsai")}, ${src("iisc26")}, ${src("iitb26")}, ${src("iith")}, ${src("iitr26")}, ${src("iitk")} and ${src("iitd26")}. The emails from Roorkee, Kanpur and Bombay were shown by applicants on the student forum.</p>
${official(`<p>IITM’s programme office told students in May 2025 that the degree has the same legal standing as an IITM BTech. It named IIT Guwahati, IIT Bombay’s machine intelligence and data science centre, IISc, IIT Palakkad, IIT Gandhinagar, CMI and the IIITs as places that consider it. It said IIT Kanpur and IIT Delhi were not accepting it then, because it is online.</p>`)}
${official(`<p>In September 2024 the Ministry of Education asked all centrally funded institutes to consider four-year BS degrees for master’s and research admission ${src("moe24")}. Each institute still decides.</p>`, "Official statement, Ministry of Education")}
${students(`<ul><li>BS graduates have joined the MTech and PhD at IISc and a PhD in computer science at IIT Bombay.</li><li>Many who succeeded held a second degree, such as a BTech, and could apply on that.</li><li>IIT Kharagpur’s AI centre told an applicant in June 2024 that the four-year BS is enough to apply for its PhD.</li><li>Applications open in February or March and close in April or May. You need a completion letter or provisional certificate by joining.</li></ul>`)}
<p>A plan that works: write GATE, apply to IIT Madras, IISc and two institutes marked yes, and treat Roorkee and Kanpur as extras. Do not pay IIT Delhi’s fee on this degree alone.</p>
<h2>Where did graduates go?</h2>
<p>Inside India, 32 of 48 were at IITs, including 14 at IIT Madras and 8 at IIT Delhi. Abroad, the list includes UMass, NC State, universities in California and Texas, UPenn, NYU, Imperial, Warwick, Bristol, Toronto, NUS, Sydney, TU Berlin and TU Dortmund. Read the 8 at IIT Delhi with care, because ${B.dual} of the ${B.total} had another degree or a job and could apply on that.</p>
<h2>MS abroad: what matters</h2>
<ol><li><strong>Three years or four.</strong> Many programmes want a four-year bachelor’s degree. Plan for the BS, not the BSc.</li><li><strong>Transcript.</strong> It costs ₹2,000. Order it a month before you need it.</li><li><strong>Letters.</strong> The handbook does not promise recommendation letters from faculty. A Letter of Support is available after one diploma. Get letters from a manager, project guide or campus teacher.</li><li><strong>Certificate timing.</strong> The original can arrive months after your last exam. See the <a href="/iitm-bs/exit-certificates/">2027 dates</a>.</li><li><strong>Mode.</strong> Say that classes are online with exams in person, and attach the syllabus.</li></ol>
<h2>MBA and CAT</h2>
<p>Yes, you can write CAT with this degree. CAT 2026 asked for a bachelor’s degree with 50% or an equivalent CGPA, or 45% for SC, ST and PwD ${src("cat26")}. The degree can come from an institution set up by an Act of Parliament, which IIT Madras is. There is no rule about subject or study mode, and final-year students can apply.</p>
<p>If your institute has no conversion formula, CAT divides your CGPA by the maximum and multiplies by 100. So a CGPA of 7.2 becomes 72%. The fee was ₹2,700, or ₹1,350 for SC, ST and PwD. Each IIM then shortlists on its own marks for CAT, Class 10, Class 12, the degree and work.</p>
<h2>Does CGPA matter?</h2>
<p>Yes, and 8.0 is the line that matters most here. It opens the MS without GATE, the campus upgrade, campus courses and the online PG Diploma. Improve a grade before you leave a level, because you cannot go back later.</p>
${go("/tools/cgpa/", "See what gets you to 8.0")}`,
  faq: [
    ["Can I do an MTech after the IITM BS degree?", "Yes. IIT Madras, IISc, IIT Bombay’s computer science department and IIT Hyderabad list a four-year BS. IIT Delhi asks for a degree studied in person, so it does not fit there."],
    ["Can BSc students write GATE?", "Yes. GATE accepts students in the third year of any undergraduate degree. For an MTech seat you may still need a four-year degree or a master’s."],
    ["Can I join an IIT for a master’s without GATE?", "Yes. IIT Madras has an MS route with a CGPA of 8.0 or more and a test or interview. IISc’s MTech in AI also takes students of centrally funded institutes with 8.0 or more, through a written test."],
    ["Can I do an MBA after this degree?", "Yes. CAT 2026 accepted any bachelor’s degree from an institution set up by an Act of Parliament, with 50% or an equivalent CGPA. It set no rule on subject or study mode."],
    ["Do foreign universities accept the IITM BS?", "Many do. Graduates report places in the US, UK, Germany, Canada, Singapore and Australia. Many universities want the four-year BS, not the BSc."],
    ["Is GATE DA good for BS students?", "It is the closest match. Maths 1 and 2, Statistics 1 and 2, MLF, MLT, PDSA and DBMS cover much of it."]
  ],
  next: [["/mlf/et/", "Revise MLF", "Linear algebra and optimisation"], ["/stats2/et/", "Revise Statistics 2", "Probability past papers"], ["/tools/cgpa/", "Plan your CGPA", "Free calculator"]],
  related: ["recognition/", "exit-certificates/", "salary/", "standalone-or-dual/"]
},
{
  slug: "campus-life/", name: "Campus life and Paradox", hint: "Online or offline, hostel, houses",
  title: "IITM BS: online or offline? Campus access, hostel, Paradox",
  h1: "Campus life in the IITM BS: what you get and what you do not",
  desc: "Classes are online and there is no hostel. What your ID card does, how you get into the campus, what Paradox costs, and how houses and clubs work.",
  answer: `<p><strong>Classes are online, quizzes and End Terms are in person, and there is no hostel. IITM’s questions page says enrolled students do not get access to campus facilities</strong> ${src("faq")}. <strong>The main visit is Paradox, a four-day festival on campus each summer</strong> ${src("life")}.</p>`,
  body: `<h2>What you get and what you do not</h2>
${table("Student life in the online BS", ["", "Do you get it?", "Detail"], [
    ["Live campus classes", "No", "Recorded lectures, live doubt sessions"], ["Hostel or mess", "No", "Only paid stay during events, if offered"], ["Student ID card", "Yes", "It does not open the campus gate by itself. You must carry a printed one at Paradox"], ["Student email", "Yes", "Ends if you leave or are removed"], ["Campus library", "Not while enrolled", "Alumni can apply for membership"], ["In-person exams", "Yes", "Centres across India and some nearby countries"], ["Festival on campus", "Yes", "Paradox, by registration"], ["Campus courses", "A few", "After both diplomas, with a CGPA of 8 or more"], ["Alumni card", "From the BSc", "Supports campus entry, guest house and library requests"]])}
<h2>Paradox</h2>
<p>Paradox is the student festival. The summer edition is on campus, with coding, culture and sports. Two smaller editions, Sāvan and Mārgazhi, are online. The life page lists over 70 events and expected more than 5,000 students in 2026. The first one, in May 2022, drew about 1,500.</p>
${table("Stay and food at Paradox 2026, 9 to 14 June", ["Package", "Price"], [["Hostel and mess", "₹3,100"], ["Hostel only", "₹1,900"], ["Mess only", "₹1,200"]])}
<p>Prices and rules are from the ${src("stay26")} and the ${src("rules26")}:</p>
<ul><li>Rooms are shared, in separate hostels for women and men, and go to whoever registers first.</li><li>Food is vegetarian only.</li><li>You enter by the Adyar main gate, with your physical BS ID.</li><li>Parents, guests and private vehicles are not allowed inside.</li><li>Fines: ₹2,000 for the mattress set, ₹1,000 for room damage and ₹500 for a lost mess card.</li><li>If you have just joined and are not eligible for the End Term, you cannot register.</li></ul>
${students(`<ul><li>Some found the hostels and events crowded. Bring your own lock, because none is given.</li><li>In June 2026 some campus students complained online about crowding and behaviour, and some BS students felt unwelcome. IIT Madras’s director then backed the BS programme in public.</li></ul>`)}
<p>Register only through the link in your student email. Travel is on you, so wait for your confirmation before you book. The festival falls close to the start of the May term.</p>
<h2>Houses, regions and clubs</h2>
<p>You are placed in one of 12 houses, each named after an Indian forest: Saranda, Nallamala, Pichavaram, Sundarbans, Wayanad, Namdapha, Gir, Kanha, Bandipur, Corbett, Nilgiri and Kaziranga. Regions arrange meetups, often around exam days. There are more than 30 clubs and societies.</p>
<p>Join one group in your first month. You will need people who notice when you stop turning up.</p>
<h2>Can you walk into the campus?</h2>
<p>No, not on your student ID alone ${src("faq")}. You need an event, a lab session, a campus course or written permission. Students say that the study rooms are closed to BS students too. After the BSc, the alumni card supports campus entry, guest house booking and library membership.</p>
<h2>Will you feel like an IIT student?</h2>
<p>Sometimes. You will on exam Sundays, in a good project group and at Paradox. On most evenings you will be alone with a laptop. If campus years matter to you, choose a campus degree and add this one beside it.</p>
<h2>What can you do on campus for real?</h2>
<ul><li><strong>Upgrade to the campus MS:</strong> after 106 credits with a CGPA of 8 or more, by test or interview.</li><li><strong>Credit campus courses:</strong> at IIT Madras and some partner institutes. You attend in person.</li><li><strong>Labs:</strong> part of the Electronic Systems and Aeronautics degrees.</li></ul>
<h2>Merchandise</h2>
<p>The official site has a merchandise page under Student Life. Buy from that link, and never give a seller your student login.</p>`,
  faq: [
    ["Is the IIT Madras BS degree online or offline?", "Classes and assignments are online. Quizzes and End Terms are in person. Some degrees add labs on campus."],
    ["Can BS students enter the IIT Madras campus?", "No, not on the student ID alone. You can enter for Paradox, labs, campus courses or a visit approved in writing. The alumni card, after the BSc, supports campus entry."],
    ["Do BS students get a hostel?", "No. During Paradox 2026, a shared hostel room with food cost ₹3,100 for the week."],
    ["Do we get an IIT Madras ID card?", "Yes, a student ID card. You need a physical copy to enter for Paradox. It is withdrawn if you are removed from the programme."],
    ["When is Paradox 2027?", "In June, by IITM’s own description of the festival. In 2026 the campus stay ran from 9 to 14 June. IITM had not announced the 2027 dates by 2 January 2027."],
    ["Can my parents come to Paradox?", "No. The 2026 rules did not allow parents or guests inside the campus."]
  ],
  next: [["/iitm-bs/dates/", "Check exam dates first", "Before you book travel"], ["/guide/", "See how NerdHub works", "Study without a login"], ["/english1/et/", "Practise English I", "Past questions"]],
  related: ["worth-it/", "masters/", "with-college-or-job/", "which-degree/"]
},
{
  slug: "with-college-or-job/", name: "With college or a job", hint: "Hours, course load, weekly plan",
  title: "IITM BS with a job or college: hours & weekly timetable",
  h1: "How to manage the IITM BS with college or a full-time job",
  desc: "Plan ten hours a week for each course. Weekly timetables for college students and working people, safe course loads, and what to drop first.",
  answer: `<p><strong>Plan ten hours a week for each course. With a full-time job or college, take one or two courses a term. At two courses a term the full BS takes longer than four years, which fits inside the eight-year limit if you keep the milestones</strong> ${src("handbook")}.</p>`,
  body: `<h2>How many courses should I take?</h2>
${table("Course load that usually fits", ["Your week", "Courses", "Hours"], [["Standalone, no job", "3 or 4", "30–40"], ["College with light attendance", "2, or 3 in Foundation", "20–30"], ["College with 75% attendance and labs", "1 or 2", "10–20"], ["Full-time job", "1 or 2", "10–20"], ["Job with travel or shifts", 1, "10"]])}
${note("The ten-hour figure is a planning guide. Java, PDSA and the MAD projects can take more near a deadline.")}
<h2>Can I go that slowly?</h2>
<p>Yes, but not slower than the milestones. In Foundation you need four courses in four terms, six in six and eight in nine. In Diploma you need six courses and two projects in six terms. So one course a term is the floor in Foundation, and one course plus a project every third term is the floor in Diploma.</p>
<p>One failed course on that pace puts you behind. Build one course of slack in your first three terms.</p>
<h2>A week for a college student, two courses</h2>
${table("About 20 hours", ["Day", "Work"], [["Monday to Thursday", "1.5 hours each evening: one lecture block, then its practice questions"], ["Friday", "Off"], ["Saturday", "6 hours: both graded assignments in one sitting, then corrections"], ["Sunday", "6 hours: one past paper section for each course, then next week’s first lecture"], ["Bus and breaks", "2 hours across the week: formula sheet and flash cards"]])}
<h2>A week for a working person, one course</h2>
${table("About 10 hours", ["Day", "Work"], [["Tuesday and Thursday", "1.5 hours before work"], ["Saturday", "4 hours: finish lectures and submit the assignment"], ["Sunday", "3 hours: timed past questions and a list of mistakes"]])}
<h2>When your college exam lands on a quiz</h2>
<ol><li>Look up both calendars before registration. IITM publishes dates years ahead on the <a href="/iitm-bs/dates/">calendar</a>.</li><li>Attend at least one quiz in each course. It is a condition for the End Term in most courses.</li><li>If a clash is certain, drop the course in the first four weeks. IITM keeps ₹2,000 or ₹4,000 and moves the rest to your wallet.</li><li>If you are eligible but miss the End Term, take the make-up in the next term.</li></ol>
<h2>What to drop first when time runs out</h2>
<ol><li>Extra notes. Use a <a href="/cheatsheets/">formula sheet</a> that exists.</li><li>Second viewings of lectures. Solve a question instead.</li><li>The course with the weakest quiz scores, if the <a href="/tools/end-term/">End Term calculator</a> says you need more than 80 and another course is still safe.</li></ol>
<p>Do not drop sleep before an in-person exam. You will be at a centre by morning.</p>
<h2>Will my employer value it?</h2>
<p>Tell your manager what you can now do, with one piece of work as proof. Ask about fee support before you enrol, not after. Apprenticeship credits are open to an employee only for a change of role inside the company, into data or programming work.</p>
<p>IIC is built for students who are free full time. Its page says that people already in a full-time job cannot register ${src("iicfaq")}. The policy lets experienced students see shared openings, without the training ${src("iicpolicy")}.</p>
<h2>With a college degree: what changes</h2>
<p>IIC does not at present support students enrolled in another degree ${src("tracker26", "IIC reply, student login")}. So use your college’s placement cell, and look for internships yourself. Ask your college for its rule on no-objection certificates early.</p>`,
  faq: [
    ["Can I do the IITM BS with a full-time job?", "Yes. One or two courses a term is realistic. You need some Sundays free for in-person exams."],
    ["Can I do it with a BTech or MBBS?", "Yes, many do. UGC allows one campus and one online programme together. Keep to one or two courses in heavy semesters."],
    ["Is attendance compulsory?", "There is no daily attendance. Assignments, quizzes and the End Term have their own conditions."],
    ["How many hours a day do I need?", "For two courses, about three hours a day on average. Most people do less on weekdays and more on weekends."],
    ["Can I skip a term for my college exams?", "You can skip up to two terms in a row for ₹1,000 a term. Skipped terms still count towards milestones."]
  ],
  next: [["/tools/end-term/", "See which course needs you", "After Quiz 2"], ["/cheatsheets/", "Use a ready formula sheet", "20 courses"], ["/python/et/", "Practise Python", "Short sessions, real questions"]],
  related: ["standalone-or-dual/", "difficulty/", "dates/", "campus-life/"]
},
{
  slug: "which-degree/", name: "Which IITM BS degree?", hint: "Data, electronics, management, aero",
  title: "IITM BS: Data Science vs Electronic Systems vs Management",
  h1: "Which IITM BS degree should you choose?",
  desc: "Compare Data Science, Management, Electronic Systems and Aeronautics by entry, fee, labs and career fit, with the switch rule most people miss.",
  answer: `<p><strong>Choose Data Science if you want software or data work and the most study material. Choose Management and Data Science if you dislike heavy programming. Choose Electronic Systems or Aeronautics only if you studied Physics and can travel to Chennai for labs.</strong></p>`,
  body: `<h2>The four degrees side by side</h2>
${table("IITM BS degrees, new students in 2027", ["Degree", "Class 12 subjects", "Full fee", "Labs on campus", "Best for"], [
    ["Data Science and Applications", "Any", range(...FEES.sisters.ds), "No", "Software, data, machine learning"], ["Management and Data Science", "Any", range(...FEES.sisters.mg), "No", "Business analytics, operations, MBA plans"], ["Electronic Systems", "Physics and Maths", inr(FEES.sisters.es[0]), "Yes", "Embedded systems, VLSI, hardware"], ["Aeronautics and Space Technology", "Physics and Maths", inr(FEES.sisters.ae[0]), "Yes", "Aerospace analysis, higher study"]])}
<p>All four need 142 credits for the BS. Fees are before support, from ${src("academics")}, ${src("mg")}, ${src("es")} and ${src("ae")}.</p>
<h2>How to choose</h2>
<ul><li><strong>You enjoy writing code for hours:</strong> Data Science.</li><li><strong>You like spreadsheets, markets and people more than debugging:</strong> Management and Data Science.</li><li><strong>You take gadgets apart:</strong> Electronic Systems.</li><li><strong>You love mechanics and can already handle calculus:</strong> Aeronautics.</li><li><strong>You are unsure:</strong> Data Science. Its graduates, reports and past papers exist. The newer degrees have little or no placement history.</li></ul>
<h2>Can I switch?</h2>
<p>Yes, once. From January 2027 you can switch between Data Science and Management in terms 1 to 7. Electronic Systems and Aeronautics students can switch between those two. You must have passed the four basic Foundation courses, and you cannot switch from the degree level ${src("handbook")}. The office reviews each request, and an approved switch cannot be undone. Your milestone clock keeps running.</p>
<h2>Can I do two at once?</h2>
<p>Exam dates for IITM’s online degrees can fall on the same day, and the office does not arrange around a clash. Plan one of them with a campus degree instead.</p>
<h2>Do placement numbers cover all four?</h2>
<p>The career and batch reports we cite describe the Data Science programme, which began in 2021. Do not use its figures to judge the newer ones. Electronic Systems, Management and Aeronautics have no graduate report yet, so you would be joining without a placement record.</p>
<h2>Is there a cybersecurity or AI degree?</h2>
<p>People search for both. Among the four BS degrees here, AI is taught inside Data Science through MLF, MLT, MLP and deep learning courses. IIT Madras has no cybersecurity BS. IIT Patna does: a four-year BS in AI and Cybersecurity at ₹4,51,200 ${src("iitp")}. See <a href="/iitm-bs/vs-online-degrees/">how it compares</a>.</p>
<h2>What is the same in all of them?</h2>
<p>You qualify through coursework and an exam, study online, write exams in person, pay by the course and can leave early with a certificate or diploma. All are awarded by IIT Madras.</p>`,
  faq: [
    ["Which IITM BS degree is best?", "For most people it is Data Science, because it has the longest record and no lab travel. The best one for you is the one whose third-year courses you would read for interest."],
    ["Is Electronic Systems better than Data Science?", "It is better for hardware careers. It costs more and needs lab visits to Chennai."],
    ["Is Management and Data Science an MBA?", "No. It is a bachelor’s degree."],
    ["Can commerce students join?", "Yes, for Data Science or Management. Electronic Systems and Aeronautics need Physics and Maths in Class 12."],
    ["Can I change my degree later?", "Once, and only within a pair: Data Science with Management, or Electronic Systems with Aeronautics. You cannot switch from the degree level."]
  ],
  next: [["/python/et/", "Test yourself on Python", "A Data Science Foundation course"], ["/bdm/et/", "See a business course", "BDM past papers"], ["/qualifier/", "Check the Qualifier cutoffs", "For the Data Science route"]],
  related: ["vs-online-degrees/", "admission/", "fees/", "salary/", "worth-it/"]
},
{
  slug: "kya-hai/", name: "IITM BS degree kya hai?", hint: "Hinglish mein poori jaankari", lang: "hi-Latn",
  title: "IIT Madras BS degree kya hai? Fees, placement, sach",
  h1: "IIT Madras BS degree kya hai? Sach, bina sugarcoat",
  desc: "IIT Madras BS degree online hai, JEE zaroori nahi. Fees, placement, kitne log complete karte hain aur kisko join nahi karna chahiye, Hinglish mein.",
  answerTitle: "Seedha jawab", faqTitle: "Aam sawaal", nextTitle: "Ab kya karein", relatedTitle: "Aur padhein (English)", sourcesTitle: "Sources",
  answer: `<p><strong>Yeh IIT Madras ki chaar saal ki asli degree hai. Classes online hoti hain aur exam centre par jaakar dena hota hai. JEE zaroori nahi hai. Class 12 pass koi bhi, kisi bhi stream ya umar ka, apply kar sakta hai</strong> ${src("admissions")}.</p>
<p>Yeh BTech nahi hai, aur campus placement bhi nahi milta.</p>`,
  body: `<h2>Fees kitni hai?</h2>
${table("January 2026 ke baad join karne walon ki fees", ["Kahan tak", "Bina waiver", "50% waiver", "75% waiver"], FEES.exits.filter(e => e.id !== "diploma1").map(e => [e.name, range(e.low, e.high), range(e.low / 2, e.high / 2), range(e.low / 4, e.high / 4)]))}
<p>Poori fees ek saath nahi deni hoti. Har term mein sirf apne courses ki fees deni hai. SC, ST aur PwD students ko 50% chhoot milti hai. Income ₹1–5 lakh ho to EWS ya OBC-NCL certificate par 50%, aur ₹1 lakh tak ho to 75% ${src("academics")}.</p>
<h2>Admission kaise hota hai?</h2>
<ol><li>Form bharo. General aur OBC ke liye fees ₹4,000 hai.</li><li>Chaar hafte English, Maths, Statistics aur Computational Thinking padho.</li><li>Assignments mein eligible hokar Qualifier exam do.</li><li>Pass hote hi Foundation level shuru.</li></ol>
<p>January 2027 term ki last date 29 January 2027 hai. JEE Advanced ke liye eligible ho to Qualifier nahi dena padta.</p>
<h2>Placement kaisa hai?</h2>
<p>IIC, yaani is degree ka placement cell, ne paanch terms mein ${D.jobs.secured} jobs aur ${D.internships.secured} internships report ki hain. Job ka median ₹6 lakh saal ka hai aur sabse zyada ₹20 lakh ${src("career26")}. 2026 mein 6 October tak 330 offers the: 26 full-time jobs, baaki internships. Programme 2021 mein shuru hua, aur abhi IIC ke zyadatar offers internship ke hain ${src("tracker26", "IIC reply, student login")}. Agar aap doosre college mein bhi padhte ho, to abhi IIC placement support nahi deta, isliye apne college ka placement cell use karo. YouTube par ₹50 lakh suno to poochho: kitne logon ko mila, aur unka experience kitna tha?</p>
<h2>Kitne log complete karte hain?</h2>
<p>Jinke paas BSc tak pahunchne ka poora samay tha, unmein se September 2025 tak lagbhag ${pct(DONE.bsc, D.couldBsc)} pahunche the ${src("report26")}. Kuch log abhi padh rahe hain, kuch sirf diploma chahte the. Phir bhi, admission aasan hai aur complete karna mushkil.</p>
<h2>Kisko join karna chahiye?</h2>
<ul><li>College ke saath ek strong skill aur doosri degree chahiye.</li><li>Job karte ho aur data ya software mein jaana hai.</li><li>Roz khud baithkar padh sakte ho.</li></ul>
<h2>Kisko nahi karna chahiye?</h2>
<ul><li>Hostel aur campus life chahiye.</li><li>Sirf IIT ka naam chahiye.</li><li>Pakki naukri ki guarantee chahiye. Yahan koi guarantee nahi hai.</li></ul>
<h2>Degree valid hai ya nahi?</h2>
<p>Valid hai. IIT Madras, Institutes of Technology Act ke tahat degree deta hai. GATE teesre saal se likh sakte ho ${src("gate")}. UPSC Civil Services 2026 ka notice Act of Parliament se bani institution ki degree maanta hai, aur IIT Madras waisi hi hai ${src("upsc26")}. SSC CGL aur bank PO bhi graduate maangte hain. Lekin jis naukri mein sirf BE ya BTech likha ho, wahan yeh degree nahi chalegi. Certificate par “online” nahi likha hota.</p>`,
  faq: [
    ["Kya IIT Madras BS degree ke liye JEE zaroori hai?", "Nahi. Qualifier exam se admission hota hai. JEE Advanced ke liye eligible students seedha Foundation mein aa sakte hain."],
    ["IIT Madras BS degree ki total fees kitni hai?", `Poore BS ki fees ${range(...FEES.sisters.ds)} hai, waiver se pehle.`],
    ["Kya yeh degree BTech ke barabar hai?", "Nahi. Dono IIT ki degree ho sakti hain, par BS aur BTech alag hain. Jahan sirf BE ya BTech maanga ho, wahan BS nahi chalta."],
    ["Kya college ke saath kar sakte hain?", "Haan. UGC ek campus degree aur ek online degree saath karne deta hai. Apne college se bhi poochh lo."],
    ["Commerce ya arts wale kar sakte hain?", "Haan. Class 10 mein Maths aur English honi chahiye. Maths 1 ke liye pehle functions aur graphs dohra lo."],
    ["Kya exam Hindi mein hota hai?", "Padhai aur exam English mein hote hain. IITM ki site par kuch jaankari Hindi mein milti hai."]
  ],
  next: [["/qualifier/", "Qualifier cutoff dekho", "Free calculator"], ["/ct/et/", "Ek asli paper try karo", "Computational Thinking"], ["/math1/formula-sheet/", "Maths 1 formula sheet", "Free"]],
  related: ["worth-it/", "fees/", "admission/", "placements/"]
}
];
