'use strict';

function check(id, stem, options, key, steps, trap) {
  return { id: 'e2-writing-1-' + id, type: 'MCQ', stem, options, key, sol: { steps, trap } };
}

function writing({ topics, APP }) {
  const id = 'e2-writing', t = topics[id], s = t.sections.find(x => x.id === 'e2-writing-1');
  const index = APP.toc[id].sections.find(x => x.id === s.id);
  s.concepts = index.concepts = [...s.concepts, 'summary-and-report-conventions', 'correspondence-drafting-and-tone'];
  s.terms = [['Topic sentence', 'A sentence that states the main point of a paragraph.'],
    ['Summary', 'A short account of the source’s central ideas in your own words.'],
    ['Recommendation', 'An action proposed on the strength of the findings.']];
  s.remember = ['Give each paragraph one claim and support it with evidence.',
    'In a summary, preserve the scope of the original claim. In a request, say who should do what and by when.'];
  s.diagnostic = check('d', 'Which line states a finding from a survey?', ['Extend the hours.', 'Six of ten readers wanted later hours.', 'May I see the data?'], 'B',
    ['A finding reports an observation.', 'Only the tally describes what the readers said.'], 'Treating a proposal as an observation.');
  const summary = check('summary', 'A trial cut waiting times at two clinics. Which summary keeps the scope?',
    ['Queues disappeared.', 'Every clinic improved.', 'Patients waited less at the two trial clinics.'], 'C',
    ['Keep the measured change and the group measured.', 'A shorter wait can still include a queue. The trial covered two clinics.'], 'Generalising from a small trial.');
  summary.again = check('summary-b', 'Most surveyed students used the bus in June. Which restatement is accurate?',
    ['A majority of respondents took the bus in June.', 'All students commute by bus.', 'Bus use rose in June.'], 'A',
    ['Most means more than half.', 'Keep the survey group and the month. A trend needs another time point.'], 'Adding a trend to a single observation.');
  const email = check('email', 'You need the room booking confirmed by Friday. Which request makes the action clear?',
    ['Reply immediately!', 'Could you confirm the room booking by Friday?', 'I am writing about the room.'], 'B',
    ['Identify the action and deadline.', 'The polite question includes both.'], 'Mentioning the topic without asking for action.');
  email.again = check('email-b', 'A colleague needs your revised budget. Which subject line will help them find it?',
    ['Hello again', 'Important', 'Revised budget for the June workshop'], 'C',
    ['Name the document and event.', 'The version tells the reader which budget to use.'], 'Replacing purpose with urgency.');
  s.quiz = [summary, email];
  s.flow.unshift({ title: 'Finding or request?', recall: { ask: [s.diagnostic.id] } });
  const report = s.core.push({ t: 'ex', problem: 'A log says that 18 of 30 visitors asked for a map. How should the report separate evidence from advice?',
    steps: ['Report the observation first. Eighteen of thirty visitors asked for a map.', 'Put the proposed response in a separate recommendation.'],
    answer: 'Finding — 60% requested a map. Recommendation — display a map at the entrance.' }) - 1;
  const letter = s.core.push({ t: 'table', head: ['Email part', 'Example'], rows: [
    ['Subject', 'Map for the visitor centre'], ['Purpose', 'Visitors need help finding the labs.'],
    ['Request', 'Could you send a floor plan by Tuesday?'], ['Close', 'Thank you for your help.'],
  ] }) - 1;
  s.flow.splice(s.flow.findIndex(f => f.pyq), 0,
    { title: 'Separate findings from advice', core: [report], words: true },
    { title: 'Keep the scope', check: summary.id },
    { title: 'Write for the recipient', core: [letter] },
    { title: 'Ask for action', check: email.id }, { title: 'What to keep', remember: true });
  t.story = { one: 'A visitor log can become a summary, a report or a request. Each reader needs a different next sentence.',
    steps: [{ h: 'Summarise', t: 'Keep the key observation and who it applies to.' },
      { h: 'Report', t: 'Separate what happened from what you recommend.' },
      { h: 'Write', t: 'Name the action the recipient can take.' }] };
  t.mindmap = { center: 'Purpose', branches: [
    { t: 'Inform', sec: s.id, kids: ['Claim', 'Evidence', 'Scope'] },
    { t: 'Request', sec: s.id, kids: ['Subject', 'Action', 'Deadline'] }] };
  t.connect = [['Summary', APP.manifest.topics.find(m => m.id === 'e2-reading').name, 'Identify the main idea before shortening a passage.']];
  t.remember.formulas = [{ tex: 'Claim → evidence → link', means: 'How do you organise one paragraph?' },
    { tex: 'Finding → recommendation', means: 'How do you keep a report’s facts distinct from its advice?' },
    { tex: 'Purpose → action → deadline', means: 'What makes a request actionable?' }];
  APP.manifest.teacher.topics.push(id);
  APP.teacher[id] = { opening: 'Ask the class to turn the same observation into a report and an email.', board: [{
    sec: s.id, title: 'One fact, two audiences', ask: 'How does a tally become a request?',
    plain: 'Report what you counted, then ask the recipient for a specific action.',
    chain: ['State the finding', 'Identify the reader', 'Choose the next action'],
    contrast: { head: ['Report', 'Email'], rows: [['Reader', 'Decision maker', 'Person who can help'], ['Close', 'Recommend a map', 'Request a floor plan']] },
    cue: ['Who will read this?', 'Choose evidence or an action for that reader.'],
    trap: 'Adding your preference to a neutral summary.', rule: 'Keep the facts stable when you change the audience.',
  }] };
}

function english(id, data) {
  if (id === 'english2-et') {
    writing(data);
    data.topics['e2-reading'].methodCards = [{ qType: 'Author’s position', recipe: 'Mark the speaker of each claim. Check the author’s response after a quotation before attributing the claim.' }];
  }
  if (id === 'english1-et') {
    const t = data.topics['e1-reading'];
    t.methodCards = [{ qType: 'Passage evidence', recipe: 'Underline the subject and verb in the question. Find the matching sentence and check the time and quantity in each option.' }];
    t.remember.traps = [{ text: 'An option can repeat the passage’s words while changing “some” to “all”. Check the size of the group.' }];
  }
}
module.exports = { english };
