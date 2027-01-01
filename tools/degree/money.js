"use strict";
/* Fees, fee support, and the two comparisons people make before paying. */
const { table, src, stats, note, official, students, go } = require("../lib/degree-html");
const { BATCH25: B, DERIVED: D, FEES, NIRF25, inr, range } = require("./facts");
const exit = id => FEES.exits.find(e => e.id === id), bs = exit("bs"), bsc = exit("bsc"), two = exit("diploma2");
const half = e => range(e.low / 2, e.high / 2), quarter = e => range(e.low / 4, e.high / 4);

/* the calculator: plain script, no network. Every figure it uses is in the tables above it. */
const SCRIPT = `(()=>{const E=${JSON.stringify(Object.fromEntries(FEES.exits.map(e => [e.id, [e.low, e.high]])))},T={foundation:3,diploma1:6,diploma2:8,bsc:10,bs:12},$=i=>document.getElementById(i),f=$("cost"),o=$("cost-out");
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN"),num=i=>Math.max(0,Math.min(30,Math.floor(+$(i).value||0)));
function run(){const [l,h]=E[$("goal").value],k=1-$("support").value/100,again=num("again-f")*6000+num("again-d")*12000,end=/^bsc?$/.test($("goal").value)?${FEES.alumni}:0,a=l*k+again+end,b=h*k+again+end,t=Math.max(1,num("terms"));
$("total").textContent=a===b?inr(a):inr(a)+" to "+inr(b);
$("split").textContent="Course fees "+(l*k===h*k?inr(l*k):inr(l*k)+" to "+inr(h*k))+(again?" · repeats "+inr(again):"")+(end?" · alumni fee "+inr(end):"")+" · about "+inr(b/t)+" a term over "+t+(t===1?" term":" terms")}
$("goal").onchange=()=>{$("terms").value=T[$("goal").value];run()};f.hidden=false;f.oninput=run;f.onsubmit=e=>e.preventDefault();run()})()`;

module.exports = [
{
  slug: "fees/", name: "Fees", hint: "Every level, every extra, per term",
  title: "IIT Madras BS degree fees 2027: total, per term, hidden costs",
  h1: "IIT Madras BS degree fees: total, per term and extras",
  desc: "The full BS costs ₹3.86–4.5 lakh before fee support. See fees by level and term, repeat costs, refunds and the small charges other guides leave out.",
  answer: `<p><strong>For students who joined from January 2026, the full four-year BS in Data Science costs ${range(bs.low, bs.high)}. The BSc costs ${range(bsc.low, bsc.high)}, and the Foundation level costs ${inr(48000)}</strong> ${src("academics")}.</p>
<p>You pay each term, only for the courses you take. Fee support cuts course fees by 50% or 75% if you qualify.</p>`,
  body: `<h2>Total fees by exit</h2>
${table("Course fees if you joined from January 2026", ["You leave with", "Credits", "No support", "50% support", "75% support"], FEES.exits.map(e => [e.name, e.credits, range(e.low, e.high), half(e), quarter(e)]))}
${note("The 50% and 75% columns are our arithmetic. They assume the same support at every level and no repeated course.")}
<p>The range exists because degree courses are priced by level. Level 3 courses cost ₹3,000 a credit, levels 4 and 5 cost ₹5,000, and NPTEL credits cost ₹1,000.</p>
<h2>Work out your own cost</h2>
<form id="cost" class="dg-form" hidden><label>I want to finish<select id="goal">${FEES.exits.map(e => `<option value="${e.id}"${e.id === "bs" ? " selected" : ""}>${e.name}</option>`).join("")}</select></label>
<label>Fee support<select id="support"><option value="0">None</option><option value="50">50%</option><option value="75">75%</option></select></label>
<label>Foundation courses repeated<input id="again-f" type="number" inputmode="numeric" min="0" max="30" value="0"></label>
<label>Diploma courses repeated<input id="again-d" type="number" inputmode="numeric" min="0" max="30" value="0"></label>
<label>Terms you will take<input id="terms" type="number" inputmode="numeric" min="1" max="24" value="12"></label>
<div class="dg-out" id="cost-out" role="status"><strong id="total"></strong><span id="split"></span></div></form>
${note("Repeats are counted at the full price of a four-credit course: ₹6,000 in Foundation and ₹12,000 in Diploma. The handbook charges a repeat at the same fee as the course, so with 50% support yours can come out lower than this. Exam travel is not included.")}
<h2>What you pay each term</h2>
${table("A fast path, averaged over the terms", ["Level", "Terms", "Level fee", "About, per term"], [
    ["Foundation", 2, inr(48000), inr(24000)], ["Two diplomas", 4, inr(162000), inr(40500)], ["BSc level", 3, range(76000, 100000), range(76000 / 3, 100000 / 3)], ["BS level", 3, range(100000, 140000), range(100000 / 3, 140000 / 3)]])}
<p>Two Foundation courses a term instead of four brings that level down to ${inr(12000)} a term over four terms. You pay the same total and give yourself twice the time.</p>
<h2>Charges people forget</h2>
${table("Other charges in the handbook", ["Charge", "Amount", "When"], [
    ["Qualifier application", "₹4,000", "General and OBC. ₹2,000 for SC/ST or PwD, ₹1,000 for both"],
    ["Qualifier second attempt", "₹2,000", "₹1,000 or ₹500 for the same groups"],
    ["Failing a course", "Full course fee", "You take the whole course again"],
    ["Make-up End Term", "₹1,000 or ₹2,000", "Foundation, or Diploma and Degree. Only if you were eligible and absent"],
    ["Improving a passed grade", "Double the fee", "Only inside the same level"],
    ["Dropping a course", "₹2,000 or ₹4,000 kept", "Within four weeks. The rest goes to your student wallet, not your bank"],
    ["Keeping your account alive", "₹1,000 a term", "When you take no course. ₹1,100 if late, and ₹2,500 to be readmitted"],
    ["Placement plan", "₹1,800 or ₹2,400", "Internship or job support. Optional, not refunded"],
    ["Credits from a campus or apprenticeship", "₹2,500 or ₹5,000 a credit", "Campus course, or apprenticeship"],
    ["Exams outside India", "₹2,000 a quiz and ₹2,000 an End Term session", "On top of fees. Some countries cost ₹3,000"],
    ["Transcript", "₹2,000", "For jobs and universities"],
    ["Alumni membership", "₹7,080", "Needed for the original BSc or BS certificate. Half in your first degree term, half in the next"]])}
<p>Source: ${src("handbook")}. Travel to an exam city is on you. So is a laptop with at least 8 GB of memory.</p>
<h2>Joined before January 2026?</h2>
<p>You stay on the older fees: ${inr(32000)} for Foundation, ${inr(62500)} for each diploma, ₹2.21–2.47 lakh up to the BSc and ₹3.25–3.87 lakh up to the BS. Pages that still quote ₹3.25 lakh for new students are out of date.</p>
<h2>Fees of the other IITM BS degrees</h2>
${table("Full programme fee before support", ["Degree", "Total"], [["Data Science and Applications", range(...FEES.sisters.ds)], ["Management and Data Science", range(...FEES.sisters.mg)], ["Electronic Systems", inr(FEES.sisters.es[0])], ["Aeronautics and Space Technology", inr(FEES.sisters.ae[0])]])}
<p>From ${src("mg")}, ${src("es")} and ${src("ae")}. The last two need lab visits to the campus, so add travel.</p>
<h2>The cheapest way to finish</h2>
<p>A repeat costs more than any other avoidable charge. One failed diploma course costs about ${inr(12000)} and a term. Check the mark you need with the <a href="/tools/end-term/">End Term calculator</a> before you decide how many courses to take.</p>`,
  faq: [
    ["What is the total fee of the IIT Madras BS degree?", `${range(bs.low, bs.high)} for the four-year BS in Data Science if you joined from January 2026, before fee support.`],
    ["What is the fee per year?", "About ₹88,500 in year one, ₹1.2 lakh in year two, ₹76,000–1,00,000 in year three and ₹1,00,000–1,40,000 in year four, if you take the fastest path. These are our averages."],
    ["Is the fee per term or per course?", "Per course. Each term you pay for the courses you register for."],
    ["Is the fee refundable if I drop a course?", "Partly, within four weeks of the term start. IITM keeps ₹2,000 for a Foundation course and ₹4,000 for a Diploma or Degree course. The balance goes to your student wallet."],
    ["Is there an EMI?", "No. IITM’s fee page and handbook list no EMI. You pay by course each term, which already spreads the cost. SBI lends for this degree, and students report loans being approved."],
    ["Do I pay hostel or mess fees?", "No. The degree has no hostel. You pay for stay and food only when you visit, such as for the festival."]
  ],
  next: [["/iitm-bs/scholarships/", "See if you get 50% or 75% off", "Income and category rules"], ["/tools/end-term/", "Avoid a repeat", "Find the mark you need"], ["/qualifier/", "Check the Qualifier cutoffs", "Before you pay to apply"]],
  related: ["scholarships/", "vs-btech/", "exit-certificates/", "which-degree/"],
  script: SCRIPT
},
{
  slug: "scholarships/", name: "Scholarships and fee support", hint: "50%, 75%, CSR and loans",
  title: "IITM BS scholarship & fee waiver: 50%, 75%, CSR, loans",
  h1: "IITM BS fee waivers, scholarships and education loans",
  desc: "Who gets 50% or 75% off IIT Madras BS fees, the income check, how CSR scholarships add to it, and how the SBI education loan works in practice.",
  answer: `<p><strong>SC, ST and PwD students get 50% off at any income. Families earning ₹1–5 lakh get 50% off with an EWS or OBC-NCL certificate. Below ₹1 lakh, support rises to 75%</strong> ${src("academics")}.</p>
<p>Students who are both SC/ST and PwD get 75% at any income. Support is not open to students living outside India.</p>`,
  body: `<h2>Who gets how much</h2>
${table("IITM fee support by group and family income", ["Group", "Above ₹5 lakh", "₹1–5 lakh", "Up to ₹1 lakh", "Documents"], [
    ["General", "None", "50%", "75%", "EWS and family income"], ["OBC-NCL", "None", "50%", "75%", "OBC-NCL and family income"], ["SC / ST", "50%", "50%", "75%", "Category. Income too for 75%"], ["PwD, 40% or more", "50%", "50%", "75%", "Disability. Income too for 75%"], ["SC / ST and PwD", "75%", "75%", "75%", "Both certificates"]])}
${note("A General student with low family income needs an EWS certificate. An income certificate alone is not enough. A state BC or OBC certificate is not the same as OBC-NCL.")}
<h2>What the BS costs after support</h2>
${table("Full BS in Data Science, joined from January 2026", ["Support", "Course fees"], [["None", range(bs.low, bs.high)], ["50%", half(bs)], ["75%", quarter(bs)]])}
<h2>How income is checked</h2>
<p>Family income counts you, your parents, your spouse, and brothers, sisters and children under 18. At the Diploma and Degree levels, IITM checks income below ₹5 lakh against tax returns or Form 26AS. If the papers do not match, you pay the fee for your real group.</p>
${official(`<p>In February 2026 IITM announced a ₹1,000 fee for this check. On 17 March 2026 it waived the fee for everyone for now and said it would refund those who had paid. The papers are still required. The ${src("academics", "fee page")} still says that a nominal fee may be charged.</p>`)}
${students(`<ul><li>Refunds of the ₹1,000 began to arrive within a week of that notice.</li><li>EWS and income papers were asked for again in a new term. Keep the current year’s certificate ready before registration opens.</li></ul>`)}
<h2>CSR scholarships</h2>
<p>Companies and donors pay part or all of the remaining fee for some students. IITM says more than 7,700 students have been supported ${src("csr")}. The usual conditions are:</p>
<ul><li>You are under 25 and your parents earn up to ₹5 lakh a year.</li><li><strong>Foundation:</strong> four courses done with a CGPA of 6 or more.</li><li><strong>Diploma:</strong> three courses and one project done with a CGPA of 6 or more.</li><li>You keep your CGPA above 6 and do not skip terms.</li></ul>
<p>A donor can add rules about age, gender or level. Money is limited, and better grades come first. So the first four Foundation courses matter twice. Use the <a href="/tools/cgpa/">CGPA calculator</a> to see where you stand.</p>
<h2>Education loans</h2>
<p>Yes, you can get one. The handbook describes an SBI loan from 8.10% interest, with no collateral and simple interest until the course ends. You borrow together with one parent, both of you need an SBI account, and the signed form goes by post to SBI’s branch on the IIT Madras campus ${src("handbook")}.</p>
${note("IITM’s public questions page still says it is trying to see whether loans are possible. The handbook is newer.")}
${students(`<ul><li>SBI approved loans for several standalone students. One paid 8.5% in 2023.</li><li>The bank pays term by term. At the payment step you ask IITM accounts for a demand letter and send it to the branch. Start a week before the deadline, because one late payment in October 2026 left a registration unfinished.</li><li>Above ₹4 lakh, you put in 5% yourself.</li><li>Repayment starts about a year after the course ends.</li><li>A laptop was covered for some. One branch refused, because it is not in IITM’s fee list.</li><li>Hostel, PG rent and festival costs were not covered.</li><li>Your home branch may still ask you to visit in person.</li></ul>`)}
<p>A loan for the whole BS at the top fee is ${inr(bs.high)}. Apply for fee support first. At 50% you may not need a loan at all.</p>
<h2>Get the papers ready</h2>
<ul><li>Use the certificate formats on the admissions page.</li><li>Renew the income certificate every year. EWS and OBC-NCL papers must be valid for the current financial year.</li><li>Upload early. If a file is returned, you get a short window to fix it.</li></ul>`,
  faq: [
    ["How do I get a 75% fee waiver in the IITM BS degree?", "Show family income up to ₹1 lakh a year with an EWS, OBC-NCL, SC, ST or PwD certificate. Students who are both SC/ST and PwD get 75% at any income."],
    ["Is there a fee waiver for General students?", "Yes, if family income is below ₹5 lakh and you have an EWS certificate. Above ₹5 lakh there is none."],
    ["What are the fees for SC and ST students?", `Half the normal fee: ${half(bs)} for the full BS. With family income up to ₹1 lakh it is ${quarter(bs)}.`],
    ["Can I get a full scholarship?", "Some students have the whole fee covered by adding a CSR scholarship to fee support. It is not automatic."],
    ["Can I get an education loan for the IITM BS degree?", "Yes. The handbook describes an SBI loan from 8.10% with no collateral and a parent as co-borrower. Students report that SBI pays each term’s fee against a demand letter from IITM."]
  ],
  next: [["/tools/cgpa/", "Check your CGPA", "CSR support asks for 6 or more"], ["/iitm-bs/fees/", "Work out your cost", "Includes repeats"], ["/math1/formula-sheet/", "Start with Maths 1", "Free formula sheet"]],
  related: ["fees/", "admission/", "exit-certificates/", "with-college-or-job/"]
},
{
  slug: "vs-btech/", name: "IITM BS vs BTech", hint: "IIT BTech, tier-3 BTech and ROI",
  title: "IITM BS vs BTech: IIT, tier-3 college, fees and jobs",
  h1: "IITM BS degree vs BTech: IIT, tier 3 and the real trade",
  desc: "An IIT BTech wins on jobs and can cost some students less. Against a weak private college the answer depends on four numbers. See fees, pay and a test.",
  answer: `<p><strong>If you can get an IIT BTech, take it. Against a tier-3 BTech, the strongest choice for most people is the college and the IITM BS together. Choose the BS alone when the college is expensive, its placements are weak, and you can work without a campus.</strong></p>
<p>The two are different degrees. The BS cannot replace a BE or BTech where a job notice asks for one.</p>`,
  body: `<h2>Side by side</h2>
${table("IIT Madras campus BTech and the IITM BS", ["", "IIT Madras BTech", "IITM BS, Data Science"], [
    ["Entry", "JEE Advanced rank", "Qualifier, or eligible for JEE Advanced"],
    ["Fee for four years", `${inr(D.btech)} before mess`, range(bs.low, bs.high)],
    ["Median salary", "₹19.6 lakh, all campus placements, 2023–24", "₹6 lakh, jobs through IIC"],
    ["Placement cell", "Campus drive", "IIC, a separate and smaller cell. Not open to dual-degree students at present"],
    ["Classes", "Campus, full time", "Online, exams at centres across India"],
    ["Hostel and labs", "Yes", "No hostel. Labs only in some degrees"],
    ["Seats", "Limited", "No seat limit. You must clear each level"]])}
<p>Sources: ${src("btechfee")}, ${src("campusjobs")}, ${src("academics")} and ${src("career26")}. The campus median covers BTech, dual degree and master’s students.</p>
<h2>An IIT BTech can cost some students less</h2>
<p>Almost no portal mentions this. On campus, SC, ST and PwD students pay no tuition. Neither do families earning below ₹1 lakh, and families at ₹1–5 lakh pay one third.</p>
${table("Four years of institute fees, before mess and travel", ["Student", "IIT Madras BTech", "IITM BS"], [
    ["General, above ₹5 lakh", inr(D.btech), range(bs.low, bs.high)], ["EWS or OBC-NCL, ₹1–5 lakh", inr(D.btechThird), half(bs)], ["SC / ST / PwD, above ₹1 lakh", inr(D.btechOther), half(bs)], ["Any of these, up to ₹1 lakh", inr(D.btechOther), quarter(bs)]])}
${note("Our arithmetic from the 2026 circular: one-time fees, eight semesters and four years of insurance. It leaves out the refundable deposit and mess. IITM can revise fees.")}
<p>So if you are SC, ST or PwD and have a real chance at JEE Advanced, do not give up the campus to save money.</p>
<h2>IITM BS vs a tier-3 BTech</h2>
<p>There is no official average for “tier 3”, because NIRF publishes salary files only for the colleges it ranks. Those files still answer the question. We read the 2025 file of each of the top 100 engineering colleges ${src("nirf25")}.</p>
${table("Median salary filed by ranked colleges, four-year UG, 2023–24 graduates", ["NIRF 2025 engineering", "Middle college’s median", "Placed, of those who graduated"], NIRF25)}
${note("Our arithmetic from 97 of 100 files; three have no four-year UG row. Colleges report these figures themselves. The rest of each batch went to higher study or had no job.")}
<p>The range is wide even inside the top 100. In ranks 51–100 the median runs from ₹3.36 lakh to ₹22 lakh. Vignan filed ₹3.36 lakh, Vel Tech ₹4 lakh and Christ University ₹5 lakh, with 86 of its 465 graduates placed. IIT Madras filed ₹17.5 lakh for its four-year UG programmes. A college below rank 100 should show you proof if it claims more than ₹5 lakh.</p>
<p>So the IITM BS median of ₹6 lakh through IIC is below the middle college even at ranks 51–100, and it covers only ${D.jobs.secured} jobs in five terms. The two groups are not alike: one is graduates of campus programmes, and the other is five terms of a young placement cell. The BS is strongest on cost and on what you learn.</p>
<p>To judge your college, use four numbers:</p>
<ol><li><strong>Median salary</strong>, not the average or the highest.</li><li><strong>Students placed out of all final-year students</strong>, not out of “registered” students.</li><li><strong>Total four-year cost</strong>, with hostel, bus and exam fees.</li><li><strong>How many joined the company</strong> and stayed on the offer they were given.</li></ol>
<h2>A quick return test</h2>
<p>Add what you will pay to what you could have earned. Divide by the extra you expect to earn each year because of the degree.</p>
${table("Worked example, not a forecast", ["Path", "You pay", "Extra pay needed to recover it in 3 years"], [["BS with a 50% waiver", "₹2.25 lakh", "₹75,000 a year"], ["BS, full fee", "₹4.5 lakh", "₹1.5 lakh a year"], ["Private BTech at ₹10 lakh", "₹10 lakh", "₹3.33 lakh a year"], ["Both together", "₹14.5 lakh", "₹4.83 lakh a year"]])}
<p>The BS alone is cheap to recover if you finish it. That “if” is the whole argument. About ${(100 * 1424 / D.couldBsc).toFixed(0)}% of those with enough time had reached the BSc by September 2025.</p>
<h2>Which one should you pick?</h2>
<ul><li><strong>IIT, NIT or IIIT seat in a branch you can live with:</strong> take the seat. Add the BS later if you want data science.</li><li><strong>Decent state college with low fees:</strong> college and BS together.</li><li><strong>Costly private college with weak placements:</strong> compare a cheaper BSc, BCA or state college with the BS beside it.</li><li><strong>Dropping a year for JEE:</strong> the Foundation level can run beside a drop, but it takes real hours from JEE.</li><li><strong>Core engineering jobs:</strong> you need a BE or BTech in that branch.</li></ul>`,
  faq: [
    ["Is the IITM BS equal to a BTech?", "No. Both can be four-year IIT degrees, but a BS in Data Science is a science degree. A notice that names only BE or BTech does not cover it."],
    ["Is the IITM BS better than a tier-3 BTech?", "It can teach more for less money, but a campus gives you structure, labs and company visits. If you can afford both and have the hours, both is the safer answer."],
    ["Is the IITM BS better than an NIT?", "For most students, no. An NIT gives a BTech, a campus and its own placements. You can add the BS later."],
    ["Will companies treat me as an IITian?", "You will be a graduate of IIT Madras, and your certificate says so. Recruiters can still see the programme name. Write it in full on your CV."],
    ["Can I move from the BS to a BTech at IIT Madras?", "No such transfer is listed in the handbook. There are routes to campus master’s and research degrees instead."]
  ],
  next: [["/qualifier/", "Check the Qualifier cutoffs", "The non-JEE route"], ["/iitm-bs/standalone-or-dual/", "Plan both degrees", "Rules and exam clashes"], ["/cheatsheets/", "See what you would study", "20 free sheets"]],
  related: ["vs-online-degrees/", "worth-it/", "standalone-or-dual/", "salary/", "recognition/"]
},
{
  slug: "standalone-or-dual/", name: "Standalone or dual degree", hint: "UGC rule, risk and results",
  title: "IITM BS with BTech or standalone? UGC rule and results",
  h1: "IITM BS: standalone or alongside another degree?",
  desc: "UGC allows one campus degree and one online degree together. See who finishes, what the reports hide, exam clash rules and which path fits you.",
  answer: `<p><strong>You may do both. UGC’s 2022 guidelines allow one full-time programme on campus and one online programme at the same time</strong> ${src("ugc22")}. <strong>A dual path is safer for jobs. A standalone path finishes faster and needs its own plan for internships.</strong></p>`,
  body: `<h2>What exactly does the rule say?</h2>
<p>You can take two full-time campus programmes if class times do not overlap, or one on campus and one online or by distance, or two online. The online programme must come from an institution recognised for it by UGC, a statutory council or the Government of India. PhDs are not covered.</p>
<p>In June 2025 UGC also accepted two programmes done together before the 2022 guidelines, if the rules of that time were followed ${src("ugc25")}.</p>
${note("UGC leaves the details to each university, so your college’s own rule still binds you. Some want a declaration or a no-objection letter.")}
<h2>Who is in the degree now?</h2>
${table("How active students described themselves, January 2026", ["Level", "Dual degree", "Standalone", "Working"], [["Foundation", "10,557", "6,480", "1,255"], ["Diploma", "6,533", "3,686", "1,712"], ["BSc level", 170, 392, 321], ["BS level", 30, 203, 215]])}
<p>Dual-degree students are the largest group at the start and the smallest at the BS level ${src("report26")}. Some may stop when their college degree ends, and others joined recently. The table cannot tell you which. It does show that carrying both to the fourth year is rare.</p>
<h2>What happened to graduates?</h2>
<p>In the 2025 summary, ${B.dual} of ${B.total} people who reached the BSc level had another degree or a job. Among those with another degree, 244 had a BE or BTech and 124 a BSc. ${B.standalone} were standalone ${src("batch25")}.</p>
<p>The public reports do not split salaries or master’s admissions between the groups. So read the table as both groups together.</p>
<h2>IIC and dual-degree students</h2>
${official(`<p>On 9 October 2026 IIC said it does not at present extend placement support to students enrolled in dual-degree programmes ${src("tracker26", "IIC reply, student login")}. Some had won internships and then lost them, because their college refused a no-objection certificate. Its public page also limits registration to students “exclusively pursuing” the BS ${src("iicfaq")}.</p>`)}
<p>This changes the sum for both paths. Standalone students have IIC, which is still growing, and their own search. Dual-degree students have a college cell and their own search. On either path, use more than one route.</p>
<h2>Compare the two paths</h2>
${table("Standalone and dual", ["", "Standalone", "With a campus degree"], [
    ["Hours", "Up to 40 a week", "About 20 for two courses"], ["Courses each term", "3 or 4", "1 or 2, more in breaks"], ["Placements", "IIC and your own search", "College cell and your own search. IIC does not cover you at present"], ["Apprenticeship credits", "Open to you", "Not while you study full time elsewhere"], ["If one fails", "You leave with the last certificate", "You still have the other degree"], ["GATE", "Eligible from the third year", "Eligible through either degree"]])}
<h2>If your exams clash</h2>
<p>IITM fixes exam dates years ahead and does not move them for your college. No make-up quiz exists. If you miss an End Term you were eligible for, you can take it in the next term for a fee. Put both calendars side by side first. Ours is on the <a href="/iitm-bs/dates/">dates page</a>.</p>
<h2>If you go standalone</h2>
<ol><li>Finish the Foundation level in two or three terms.</li><li>Get one diploma by the end of year two so that internships open up.</li><li>Do two internships before the BS level.</li><li>Write GATE in your third year. It gives you a second way forward.</li><li>Check which institutes take this degree before year three ends. IIT Delhi does not, and IISc does. The list is in the <a href="/iitm-bs/masters/">master’s guide</a>.</li></ol>`,
  faq: [
    ["Can I do BTech and the IITM BS together legally?", "Yes. UGC’s 2022 guidelines allow one full-time campus programme with one online programme. Your college can still add its own rule, such as a declaration."],
    ["Will I get two separate degrees?", "Yes. Each institution awards its own degree when you meet its rules."],
    ["Can IITM BS credits transfer to my college?", "IITM’s questions page says it does not arrange credit transfer to other institutions. Your college decides what it accepts."],
    ["Should I mention both degrees on my CV?", "Yes. List both with their real dates and modes. A background check will find them."],
    ["Can I become standalone later?", "Yes. IITM does not ask you to hold another degree. Plan your terms again when your college ends."]
  ],
  next: [["/iitm-bs/dates/", "Compare exam calendars", "2027 dates"], ["/tools/end-term/", "Plan a two-course term", "Find the marks you need"], ["/cheatsheets/", "Revise in less time", "20 free sheets"]],
  related: ["with-college-or-job/", "vs-btech/", "masters/", "difficulty/"]
}
];
