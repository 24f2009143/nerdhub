"use strict";
/* Every number on the /iitm-bs/ pages lives here once, with the page it was read from. A page that needs a number takes it from here,
 * and tools/tests/degree.test.js checks the sums. To update a term: change the values, set REVIEWED, run node tools/build-degree.js write. */
const DOC = id => "https://docs.google.com/document/d/e/" + id + "/pub";
const REVIEWED = "2027-01-02", REVIEWED_TEXT = "2 January 2027";

const SOURCES = {
  career26: ["IITM career choices report, January 2026", DOC("2PACX-1vTMkC7ncc_f6pmMEA19ffqqvYKVl6Ld5eSvMoKxr8ukQBIa5YOZ5ME0i-lFiuIHiuSdBfgToXG0pdnu")],
  career25: ["IITM career report, April 2025", DOC("2PACX-1vRlw_cgpHLftjLy_B2s146YqORArqpnPEhcnEngVfzJsOuy_wSZywRr06BWtaN1AdwRI3eWdHoY9lq6")],
  batch25: ["IITM batch summary 2025", DOC("2PACX-1vROIfzptsIwKUVSl_gKAzPyMHkN_IaDUwyLmJjBcOcpufxKmjcYhNeSsKjKwkpkUW-eDxUPvWcQSfoG")],
  batch24: ["IITM batch summary 2024", DOC("2PACX-1vR9cb4wjOce2WMh36Vs8C7KksW765l_-mP-USHHRwWYGoj8TKWdZq9r6_TMetqgevpmcAo7yAIt6na6")],
  report26: ["IITM programme report, January 2026", DOC("2PACX-1vSaYpKZTqz9KCLjzfUB6wBFZd5ZyoeKNbbHT2Ht-cXL0fIpDh0ER5e49o6iWY-sZBBdtTRkHzE6zd0d")],
  handbook: ["IITM BS student handbook, 2026", DOC("2PACX-1vRxGnnDCVAO3KX2CGtMIcJQuDrAasVk2JHbDxkjsGrTP5ShhZK8N6ZSPX89lexKx86QPAUswSzGLsOA")],
  academics: ["IITM BS academics and fees page", "https://study.iitm.ac.in/ds/academics.html"],
  admissions: ["IITM BS admissions page", "https://study.iitm.ac.in/ds/admissions.html"],
  portal: ["IITM BS placement portal", "https://placements.study.iitm.ac.in/"],
  csr: ["IITM BS scholarships and partners page", "https://study.iitm.ac.in/ds/partnerships.html"],
  life: ["IITM BS student life page", "https://study.iitm.ac.in/ds/student_life.html"],
  faq: ["IITM BS questions page", "https://study.iitm.ac.in/ds/faq.html"],
  es: ["IITM Electronic Systems academics page", "https://study.iitm.ac.in/es/academics.html"],
  mg: ["IITM Management and Data Science admissions page", "https://study.iitm.ac.in/mg/admissions.html"],
  ae: ["IITM Aeronautics and Space Technology academics page", "https://study.iitm.ac.in/ae/academics.html"],
  btechfee: ["IITM campus fee circular, 2026 batch (PDF)", "https://fees.iitm.ac.in/assets/circular/fees_structure_2026_admission_ug_pg.pdf"],
  campusjobs: ["IITM campus placement release, 2023–24", "https://www.iitm.ac.in/happenings/press-releases-and-coverages/iit-madras-more-80-btechdual-degree-students-75-masters"],
  iitact: ["Institutes of Technology Act, 1961 (PDF)", "https://www.iith.ac.in/assets/files/pdf/IITsAct.pdf"],
  ugcact: ["UGC Act, 1956 (PDF)", "https://www.ugc.gov.in/oldpdf/ugc_act.pdf"],
  ugc22: ["UGC guidelines on two programmes, 2022 (PDF)", "https://www.ugc.gov.in/pdfnews/5729348_Guidelines-for-pursuing-two-academic-programmes-simultaneously.pdf"],
  ugc25: ["UGC change to those guidelines, June 2025 (PDF)", "https://www.ugc.gov.in/pdfnews/6493421_UGC-Guidelines-pursuing-two-academic-programmes-simultaneously.pdf"],
  gate: ["GATE 2027 eligibility", "https://gate2027.iitm.ac.in/eligibility_criteria"],
  gatedates: ["GATE 2027 dates", "https://gate2027.iitm.ac.in/important_dates"],
  iith: ["IIT Hyderabad postgraduate eligibility, July 2026 (PDF)", "https://iith.ac.in/assets/files/brochures/2026_july/pg/senate_iith_pg_eligibility_july_2026_admissions.pdf"],
  iitk: ["IIT Kanpur postgraduate eligibility", "https://www.iitk.ac.in/doaa/pgadmission/eligibility-requirement.php"],
  iitg: ["IIT Guwahati online BSc page", "https://iitg.ac.in/oes/odp/bsc"],
  iitj: ["IIT Jodhpur BSc and BS page", "https://www.iitj.ac.in/Executive-Programs/en/B.Sc-B.S-in-Applied-AI-and-Data-Science"],
  iitjbook: ["brochure, December 2025", "https://iitj.ac.in/PageImages/Gallery/12-2025/IITJ%20BSc%20-%20Brochure_01dec2025.pdf"],
  bits: ["BITS Pilani BSc page on Coursera", "https://www.coursera.org/degrees/bachelor-of-science-computer-science-bits"],
  dsai: ["IITM MTech in Data Science and AI", "https://wsai.iitm.ac.in/admissions/mtech-in-data-science-and-ai/"],
  /* placement cell. "Login" marks what only a signed-in student can open. */
  tracker26: ["IIC reply on the student forum, 6 October 2026 (student login)", "https://discourse.onlinedegree.iitm.ac.in/t/216830"],
  iicplans: ["IIC registration guide", DOC("2PACX-1vTM0BKiTQ-rUD-5xbfhjKP95TeRDzQCV98Gt5pMRWtnyHpnQi3FtJ3qOwcvRM5baPb5rpRVnlne9efM")],
  iicpolicy: ["IIC placement policy, April 2025", DOC("2PACX-1vRGX3FY8zu6F1QxjwBQjdFrb9DvxXWedfv1PHHAhgyXqkZ9D-EbGB4VuNSSv_NHpA")],
  iictraining: ["IIC training process", DOC("2PACX-1vTUBmNekrdNwvN6FcT4mlmbdQ_CC-7pxGrqFrBC-F7GeluypaEnZS3MLA9tEzy9Z0-DMDDuAUniDicA")],
  certrules: ["IITM BS rules for certificates and letters", DOC("2PACX-1vQnn2cFan5BqTTAByCoqtue-0XSmFXQPT91bADDL_i33tHMh8C0ZJepvFBwze4E5zJbGiBMdQa59VeT")],
  iicfaq: ["IIC questions and answers", DOC("2PACX-1vQ3V3x3mZXJnlC0G8vmPH2EoHgRinH6yMeL4HaVVmRYREmTSdNIYxpwOuq6xpye7TVk_AeKqr9z8RzA")],
  /* validity and government exams */
  upsc26: ["UPSC Civil Services 2026 notice (PDF)", "https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf"],
  cds27: ["UPSC CDS I 2027 notice (PDF)", "https://www.upsc.gov.in/uploads/2026/09/Notif-CDSE-I-27-Engl-02122027.pdf"],
  ese27: ["UPSC Engineering Services 2027 notice (PDF)", "https://www.upsc.gov.in/uploads/2026/09/Notif-ESEP-2027-Engl-160926.pdf"],
  ssc26: ["SSC CGL 2026 notice (PDF)", "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf"],
  ibps26: ["IBPS bank PO 2026 notice (PDF)", "https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf"],
  moe24: ["Ministry of Education letter to centrally funded institutes, 20 September 2024", "https://drive.google.com/file/d/1iImlvj-dIEAOcwT77sdZwNva5d5gg0lu/view"],
  dean21: ["IIT Madras dean’s letter on the degree, 10 June 2021", "https://drive.google.com/file/d/1LnZ1ZCD_4TR1Hi4XL4T6O3C11OyhR4qa/view"],
  certbs: ["IITM sample BS certificate", "https://study.iitm.ac.in/ds/assets/img/academics/cert_5.jpg"],
  certbsc: ["IITM sample BSc certificate", "https://study.iitm.ac.in/ds/assets/img/academics/cert_1.jpg"],
  certfound: ["IITM sample Foundation certificate", "https://study.iitm.ac.in/ds/assets/img/academics/cert_4.jpg"],
  /* master's */
  cat26: ["CAT 2026 official site", "https://iimcat.ac.in/"],
  iitd26: ["IIT Delhi prospectus 2026–27 (PDF)", "https://home.iitd.ac.in/uploads/PROSPECTUS%202026-27.pdf"],
  iitr26: ["IIT Roorkee MTech brochure 2026–27 (PDF)", "https://www.iitr.ac.in/Academics/static/Admission/PG/M.Tech/2026/Regular/Information_Brochure_2026.pdf"],
  iitb26: ["IIT Bombay MTech brochure 2026–27 (PDF)", "https://acad.iitb.ac.in/sites/default/files/MTECH%20BROUCHURE2026-27.pdf"],
  iisc26: ["IISc MTech in AI, 2026 questions page", "https://kiac.iisc.ac.in/mtechai/frequently-asked-questions/"],
  /* comparison */
  iitp: ["IIT Patna BS brochure, Spring 2027 (PDF)", "https://drive.google.com/file/d/1vk5Yk5ijofE-NIdpqCIOKgtJ9AOtJVn8/view"],
  nirf25: ["NIRF 2025 engineering ranking, with each college’s data", "https://www.nirfindia.org/Rankings/2025/EngineeringRanking.html"],
  /* campus */
  stay26: ["Paradox 2026 accommodation guide", DOC("2PACX-1vRl_u_-fTlDI1y99VCWCLnJDrlXPPZ-TvkEFbc_oadQcvtQ2SFUkVBbeYNtuwVwdeN_8PhGIqAY6jiH")],
  rules26: ["Paradox 2026 common guidelines", DOC("2PACX-1vR22q6CmYQYYzrI9z5wBdz7xu_lIbL54HevH8Eh0GOWiUPdpl0Hx-clRSnC6IkCXDZPldNJPSlYMIvR")]
};

/* fees in rupees for students who joined the Foundation level from January 2026 */
const FEES = {
  exits: [
    { id: "foundation", name: "Foundation certificate", credits: 32, low: 48000, high: 48000 },
    { id: "diploma1", name: "Foundation + one diploma", credits: 59, low: 129000, high: 129000 },
    { id: "diploma2", name: "Foundation + both diplomas", credits: 86, low: 210000, high: 210000 },
    { id: "bsc", name: "BSc degree", credits: 114, low: 286000, high: 310000 },
    { id: "bs", name: "BS degree", credits: 142, low: 386000, high: 450000 }
  ],
  perCredit: { foundation: 1500, diploma: 3000 },
  alumni: 7080,
  sisters: { ds: [386000, 450000], mg: [382000, 446000], es: [580000, 580000], ae: [612000, 612000] },
  /* IITM campus BTech, 2026 batch: one-time + 8 semesters + insurance once a year; no mess, no refundable deposit */
  btech: { once: 21000, tuition: 100000, otherPerSemester: 13000, insurancePerYear: 2402 }
};
/* IIC: [term, internship companies, positions, applied, secured, job companies, positions, applied, secured, registered for jobs, eligible for jobs, registered for internships, eligible for internships] */
const IIC = [
  ["May 2024", 48, 66, 85, 40, 12, 29, 16, 5, 102, 56, 182, 97],
  ["Sep 2024", 60, 196, 88, 49, 14, 44, 12, 3, 66, 21, 203, 86],
  ["Jan 2025", 49, 180, 63, 29, 21, 53, 11, 8, 49, 13, 73, 51],
  ["May 2025", 37, 104, 24, 37, 50, 233, 28, 18, 71, 17, 113, 34],
  ["Sep 2025", 30, 76, 52, 43, 62, 257, 58, 49, 61, 19, 172, 37]
];
const BATCH25 = {
  total: 545,
  status: [["Working", 343], ["Studying for a master’s or PhD", 75], ["On an internship", 47], ["Looking for a job", 35], ["Planning further study", 17], ["Preparing for GATE or UPSC", 13], ["Self-employed", 13], ["Not stated", 2]],
  salary: [["Below ₹5 lakh", 34], ["₹5–10 lakh", 110], ["₹10–15 lakh", 73], ["₹15–25 lakh", 38], ["₹25–50 lakh", 25], ["Above ₹50 lakh", 8]],
  undisclosed: 55, working: 343, dual: 435, standalone: 110
};
/* students who started, by term, January 2021 to January 2026 */
const STARTED = [7114, 1609, 3236, 1980, 1742, 3308, 3108, 5757, 4513, 2834, 9181, 5347, 2821, 9447, 6412, 1411];
/* IIC's own count for 2026, as posted on 6 October 2026. Offer records, not people. */
const TRACKER26 = { companies: 212, newRecruiters: 178, openings: { internship: 193, job: 121, internshipPpo: 58, total: 372 }, offers: { internship: 218, internshipPpo: 86, job: 26, total: 330 } };
/* NIRF 2025, engineering: median of the median salaries the colleges filed for four-year UG, 2023–24 graduates; 97 of the top 100 files carry it. [band, colleges' median, placed of graduating] */
const NIRF25 = [["Ranks 1–25", "₹15.25 lakh", "80%"], ["Ranks 26–50", "₹9 lakh", "67%"], ["Ranks 51–100", "₹8.5 lakh", "66%"]];
const DONE = { foundation: 25330, bsc: 1424, bs: 623, active: 45585, started: 69820, applied: 258294, qualified: 83801 };
const DATES = [
  ["September 2026", "2 Oct 2026", "15 Nov 2026", "5 Dec 2026", "10 Jan 2027"],
  ["January 2027", "5 Feb 2027", "14 Mar 2027", "11 Apr 2027", "9 May 2027"],
  ["May 2027", "4 Jun 2027", "11 Jul 2027", "8 Aug 2027", "5 Sep 2027"],
  ["September 2027", "1 Oct 2027", "7 Nov 2027", "12 Dec 2027", "9 Jan 2028"]
];

const sum = list => list.reduce((a, b) => a + b, 0);
const inr = n => "₹" + String(Math.round(n)).replace(/(\d)(?=(\d\d)+\d$)/g, "$1,");
const range = (a, b) => a === b ? inr(a) : inr(a) + "–" + inr(b).slice(1);
const pct = (a, b, d = 0) => (100 * a / b).toFixed(d) + "%";
const col = i => sum(IIC.map(r => r[i]));
const b = FEES.btech;
const DERIVED = {
  internships: { positions: col(2), applied: col(3), secured: col(4), registered: col(11), eligible: col(12) },
  jobs: { positions: col(6), applied: col(7), secured: col(8), registered: col(9), eligible: col(10) },
  disclosed: sum(BATCH25.salary.map(r => r[1])),
  upTo10: BATCH25.salary[0][1] + BATCH25.salary[1][1],
  couldBsc: sum(STARTED.slice(0, 7)),   /* 9 terms by September 2025: joined by January 2023 */
  couldBs: sum(STARTED.slice(0, 4)),    /* 12 terms by September 2025: joined by January 2022 */
  couldFoundation: sum(STARTED.slice(0, 15)),
  btechOther: b.once + 8 * b.otherPerSemester + 4 * b.insurancePerYear,
  btech: b.once + 8 * (b.otherPerSemester + b.tuition) + 4 * b.insurancePerYear,
  btechThird: b.once + 8 * b.otherPerSemester + 4 * b.insurancePerYear + Math.round(8 * b.tuition / 3)
};
/* Rupees, each part as the institute lists it. Guwahati: admission, then four years. Jodhpur: four years, registration and enrolment, convocation. */
const RIVALS = { guwahati: [50000, 88000, 86900, 77000, 77000], jodhpur: [127000, 127000, 127000, 127000, 10000, 4000], patna: [...Array(8).fill(56400)] };

module.exports = { TRACKER26, NIRF25, RIVALS, REVIEWED, REVIEWED_TEXT, SOURCES, FEES, IIC, BATCH25, STARTED, DONE, DATES, DERIVED, sum, inr, range, pct };
