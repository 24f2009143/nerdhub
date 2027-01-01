"use strict";
const { HOST, esc, plain } = require("./study-html");

function inject(html, slot, path, name, body, faq) {
  const url = HOST + path;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name, url, "@id": url + "#resource", inLanguage: "en",
      learningResourceType: "Practice problems", isAccessibleForFree: true },
    { "@type": "FAQPage", "@id": url + "#faq", mainEntity: faq.map(([question, answer]) =>
      ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) }
  ] };
  const content = `<h1>${esc(name)}</h1>${body}<h2>Practice questions and answers</h2>` +
    faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("");
  if (plain(content).split(/\s+/).length < 200 || !slot.test(html) || !html.includes("</head>")) throw Error("Incomplete landing " + path);
  return html.replace(slot, (_, begin, end) => begin + content + end)
    .replace("</head>", () => '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + "</script>\n</head>");
}
function exam(html, e, topics, live) {
  const all = topics.flatMap(t => t.items);
  const papers = [...new Set(all.map(x => x.paper))];
  const name = e.title + " · IITM BS " + e.label;
  const coverage = live ? `<h2>Paper coverage</h2><p>${all.length} past question IDs across ${papers.length} sittings. The same exercise can appear in several papers. Repeated exercises share a worked solution.</p>
<p>${papers.map(esc).join(" · ")}</p>` : "";
  const rows = topics.map(t => {
    const sample = t.items[0];
    const examples = [...new Set(t.items.map(x => x.q.pattern).filter(Boolean))].slice(0, 2);
    const concepts = [...t.lessons.slice(0, 5), ...examples].map(x => esc(plain(x))).join(" · ");
    return `<section><h3>${esc(t.title)}</h3><p>${esc(plain(t.why))}</p><p>${concepts}</p>` +
      (sample ? `<p>${t.items.length} question${t.items.length === 1 ? "" : "s"}. <a href="${sample.url}">Try ${esc(sample.paper)} Q${esc(sample.number)} with working</a>.</p>` : "") + "</section>";
  });
  const body = `<p>Use the <a href="study/">topic guide</a> to review the syllabus and work through the lessons in order. To diagnose a weak topic, try one question without the notes, then compare the first step where your reasoning differs from the solution.</p>
${coverage}<h2>Syllabus and key concepts</h2>${rows.join("")}
<h2>How to review a paper</h2><p>Write down the quantities or conditions given in the question before looking at the choices. For a multiple select question, test each statement separately. For a numerical answer, check the requested rounding and units before submitting. On the second attempt, change one assumption and explain which part of the method still works.</p>`;
  return inject(html, e.legacy ? /(<main id="main"[^>]*>)[\s\S]*?(<\/main>)/ :
    /(<div class="nh-boot">)[\s\S]*?(<\/div>)/, "/" + e.dir + "/", name, body, [
    ["Which questions are included here?", live ? "The guide lists earlier " + e.short + " " + e.label + " questions. It leaves out the reserved paper and questions under review. Topic counts describe past coverage and cannot predict the next paper." : "This edition includes the topic lessons. Past papers are available only with the question packs."],
    ["How should I check a disputed answer?", "Look up the paper and question number in the Key Ledger. Compare the original key with the independent proof and check the assumptions against the wording of the question."]
  ]);
}
function oppe(html, bank) {
  const body = `<p>Practise reading input, choosing a data structure and printing exactly the output a Python judge expects. Choose a subject above for six coding problems with worked examples and tests. The PDSA starter workspace below contains ${bank.length} additional original exercises. They are separate from the dated papers in the <a href="/pdsa/et/study/">PDSA End Term guide</a>.</p>
<h2>Topics and sample tasks</h2>${bank.slice(0, 6).map(q => `<h3>${esc(q.topic)} · ${esc(q.title)}</h3><p>${esc(q.statement)}</p><p>Input — ${esc(q.input_format)}</p><p>Output — ${esc(q.output_format)}</p>`).join("")}
<h2>Before running your code</h2><p>Trace one small example by hand. For a bracket stack, write the stack after each character and stop on the first mismatched closing bracket. For a search, track which candidates remain after each comparison. For a graph traversal, mark each vertex when you first discover it and check whether the starting vertex counts toward the result.</p>`;
  return inject(html, /(<main [^>]*id="app"[^>]*>)[\s\S]*?(<\/main>)/, "/oppe/", "IITM BS OPPE practice", body, [
    ["Are these previous exam papers?", "These are original coding drills. Use them to practise the input and output format, test edge cases and compare algorithms before attempting a timed exercise."],
    ["What should I check when a sample fails?", "Compare the expected output line by line. Remove prompts and debugging messages, check whether indices start at zero or one, and try the smallest valid input."]
  ]);
}
module.exports = { exam, oppe };
