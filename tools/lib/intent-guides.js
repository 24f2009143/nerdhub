"use strict";
const drills = {
  math1: [
    ["m1-sets", "640653577491", "Draw disjoint regions before adding counts. For a relation, test every required pair."],
    ["m1-lines", "640653357032", "Write the line in a convenient form and substitute one known point to check the sign."],
    ["m1-quadratics", "640653563104", "Mark the vertex and check whether the question asks for its location or its value."],
    ["m1-polynomials", "640653357034", "Record degree and leading sign first. An even multiplicity can touch the axis without crossing it."]],
  stats1: [
    ["s1-scales", "640653355965", "Ask whether order, differences and ratios each have meaning before naming the scale."],
    ["s1-graphs", "640653697961", "Write the denominator beside each category. Check that relative frequencies sum to one."],
    ["s1-descriptive", "640653355974", "Sort before finding a median. For spread, identify the divisor and units before calculating."],
    ["s1-association", "640653611538", "Check the sign of the association first. Covariance has units while correlation is dimensionless."]],
  ct: [
    ["ct-loops", "640653565557", "Write the state before the first card and after each update. Check ties separately."],
    ["ct-filtering", "640653356988", "Try one record that satisfies both conditions. Check whether the second branch can still run."],
    ["ct-procedures", "640653565561", "Keep local variables separate from changes that survive the return."],
    ["ct-nested", "640653356994", "For three records, enumerate visited pairs. Check self-pairs and reversed pairs."]],
  english1: [
    ["e1-phonetics", "640653356482", "Say each word aloud. Compare sounds independently of spelling."],
    ["e1-pos", "640653355100", "Find the main verb and the noun phrase. Classify the word by its job in this sentence."],
    ["e1-vocab", "640653563372", "Predict the meaning before looking at options. Check the surrounding words for a natural pairing."],
    ["e1-speaking", "6406531209228", "Identify the relationship and purpose first. Eliminate responses that change the level of formality."]]
};
const tracks = {
  foundation: ["Foundation", [
    ["math1 stats1", "Plot a tiny dataset and fit a line. Compare residuals with deviations from the mean.", "Explain how one outlier changes the mean and median of 1, 2, 3, 4, 100."],
    ["ct python", "Turn a card scan into pseudocode before implementing a loop.", "Count distinct values in an empty list and in a list with three identical entries. Explain initialization."],
    ["english1 english2", "Read an assignment aloud, identify the action verb and rewrite it as a precise instruction.", "Change a request into a formal email without losing its deadline or condition."],
    ["math2 stats2", "Use vectors to store paired observations. Centre both columns and relate their dot product to covariance.", "Predict the sign of covariance after reversing one column’s sign, then verify on three points."]]],
  programming: ["Programming Diploma", [
    ["dbms pdsa", "Model a library loan as a relation and as a lookup in memory. Compare keys with search operations.", "Explain why a member can have many loans and which key identifies a single loan."],
    ["mad1 sc", "Build one request that saves a row. Recreate the environment and inspect its logs from a clean terminal.", "Restart the application and show which values persisted."],
    ["java mad2", "Separate data contracts from presentation. Compare a Java interface with a client consuming a JSON response.", "Handle an empty list, a missing record and a failed request as distinct states."]]],
  "data-science": ["Data Science Diploma", [
    ["mlf bdm", "Use a business question to define the observation unit and target. Review vectors before fitting a loss.", "Show how duplicate customer rows change an average and a squared-error objective."],
    ["mlt ba", "Predict a continuous outcome, then explain the estimate in business units.", "Compare a constant baseline with a linear model on the same validation rows."],
    ["mlp tds", "Freeze a split, script transformations and rerun a notebook from raw inputs.", "Reproduce a validation score and show that the test data never determined a preprocessing parameter."]]]
};
const projects = {
  mad1: ["Rehearse a booking app from form submission through validation, storage and a second user’s view.",
    ["Start with a clean database. Seed two users and one open slot. Show the relation linking a booking to its owner.",
      "Submit a valid booking. Trace the route, validation, transaction and redirect. Reload the page to demonstrate persistence.",
      "Use the second account to request the same slot. Show a clear conflict message and query the stored count."],
    [["Why validate on the server?", "A form can be incomplete or outdated. Validate the slot and authenticated owner at write time. A disabled button only helps the interface."],
      ["What happens if two requests arrive together?", "An availability check can pass twice. Demonstrate a uniqueness constraint for an active slot, rollback on conflict and a single committed booking."],
      ["Where is access checked?", "Show the owner check before editing. Rehearse with different users and confirm the original record stays intact."]],
    "If the page looks successful but the row disappears, check the database path, transaction commit and redirect target in that order. Repeat with one known record."],
  mad2: ["Demonstrate a reactive dashboard, asynchronous export and cache refresh with observable state changes.",
    ["Show a filtered list and the API response behind it. Change one record and identify which component owns the state.",
      "Queue an export. Record its job ID and show pending, completed and download states using synthetic rows.",
      "Repeat after editing a row. Compare the dashboard and file against a fresh database read."],
    [["Why use a background job?", "An export can outlive a request. Return an ID promptly, track progress and authorize retrieval for the requesting user."],
      ["How do you avoid stale results?", "Show the cache key including user and filters. Invalidate affected entries after a successful write and explain the expiry fallback."],
      ["Can a retry duplicate work?", "Use one stable request identifier and check for an existing result. Distinguish a retry from an intentional new export."]],
    "If a job stays pending, show its ID in the API response, then inspect queue and worker logs. If completed but invisible, inspect polling and UI state before rerunning."],
  bdm: ["Defend a business recommendation by tracing one figure from raw transactions to an actionable decision.",
    ["State the decision, unit of observation and reporting period. Use authorized, anonymized examples and keep identifying details off screen.",
      "Show a data dictionary and reconcile totals before and after removing duplicates. Distinguish missing sales records from zero sales.",
      "Compare matched periods and state an action, owner and follow-up measure. Report limitations on generalization."],
    [["Why did revenue grow?", "Decompose revenue into order count and average order value. A rise from 100 to 120 orders at a constant ₹50 adds ₹1,000. Check returns before attributing the change."],
      ["Could the apparent gain be misleading?", "Compare opening days, seasonal events and missing dates. A longer period can inflate totals even when daily sales fall."],
      ["What would change your recommendation?", "Define a cost threshold. If added contribution falls below staffing cost, reconsider extending hours even when revenue rises."]],
    "If totals disagree, reconcile one date by receipt ID. Check join multiplicity, cancelled orders, taxes and rounding. Record unresolved differences instead of adjusting totals by hand."],
  mlp: ["Defend a machine learning pipeline with a reproducible split, a baseline, a leakage check and a concrete error analysis.",
    ["Define the prediction time. Remove fields unavailable then. Split by time or entity where random rows would leak information.",
      "Record seeds and package versions. Fit preprocessing inside each training fold. Compare a dummy predictor and one model on identical folds.",
      "Show validation errors by segment and reserve the final test for the selected pipeline. Restart and run the notebook in order."],
    [["Why can accuracy fail?", "With 95 negatives and 5 positives, always predicting negative scores 95% accuracy and zero positive recall. Explain the cost of each missed positive."],
      ["Where can leakage enter?", "A global imputer or vocabulary uses information from validation rows. Locate the fit call and show which indices it saw."],
      ["Why did a model improve?", "Remove one feature group, reuse the same folds and compare paired scores. Report variation before claiming a reliable gain."]],
    "For a score mismatch, compare split IDs, target encoding, column order and random states. Run a tiny batch through the saved pipeline and compare predictions row by row."]
};
const playbooks = {
  "/exam-day/": ["Exam day checklist for Quiz and End Term",
    "Plan travel, document checks, time allocation and incident reporting around your own hall ticket. Centre instructions take priority.",
    [["Before leaving", "Read venue, date, session, reporting time and gate closure aloud from the latest ticket. Check for location changes and plan a backup route.",
      "Match your name and required identification to the notice. Pack exactly the documents and materials it permits. Confirm accommodation arrangements early.",
      "Work backwards from reporting time. For a 45-minute trip and 30-minute buffer, leave at least 75 minutes before reporting."],
    ["At your seat", "Verify the subject and session displayed before starting. Alert staff immediately if either differs.",
      "Read navigation, marking and submission instructions first. For a hypothetical 90-minute paper with 10 minutes reserved, 40 equal questions allow two minutes each.",
      "If returning is allowed, flag slow questions. Otherwise decide within the current section budget."],
    ["Before leaving the centre", "Check the submission status with staff if uncertain. Record incident times and the help requested where permitted. Never photograph a live test or copy restricted content."]]],
  "/exam-day/tcs-ion/": ["TCS iON exam interface practice",
    "Rehearse response saving, section changes and submission before a computer-based exam. Button names and review rules depend on the test configuration.",
    [["Practise the state changes", "On an authorized demo, select an option, use the indicated save control and return if allowed. Compare the saved response with the palette legend.",
      "Change an answer and save again. Check that the new response persists. Test clearing a response separately.",
      "Flag one answered and one unanswered item for review. Read how each status is evaluated in your session. Avoid relying on memorized colours."],
    ["Match the input to the question", "For multiple select, test each statement independently. For a numeric box, check sign, decimal precision and whether units belong in the field.",
      "Before changing sections check whether returning is allowed and whether the timer is global. Use only tools explicitly enabled by the exam."],
    ["If the screen freezes", "Notify the invigilator immediately. Identify your workstation and approximate time. Avoid refreshing, exiting or changing devices yourself.",
      "After staff restores access, confirm remaining time and saved responses. Ask staff to record discrepancies before submission."]]],
  "/exam-day/answer-key-challenge/": ["Official answer key challenge and evidence guide",
    "Compare your response with the published key, isolate a discrepancy and write a reproducible objection. NerdHub cannot file or decide a challenge.",
    [["Match the record", "Use the course announcement to locate the applicable key, response sheet, deadline, timezone and permitted submission channel. Check whether the release is provisional or final.",
      "Match course, sitting, question ID and option text. Shuffled letters can disagree even when two answers match.",
      "Separate an incorrect recorded response from a disputed key. Follow the appropriate process in the notice."],
    ["Make one testable claim", "Identify the exact assumption, reproduce the calculation and state the requested correction. Include only evidence permitted in the notice.",
      "Illustrative case — a question asks for population variance of 2 and 4. The mean is 3 and squared deviations sum to 2. Dividing by 2 gives 1. A key of 2 would use the sample divisor. If the wording says sample variance, withdraw this objection."],
    ["Submit and track", "Use the official channel and save the receipt. Keep personal records private. A Key Ledger proof is independent analysis and does not establish an accepted correction.",
      "When the final key appears, compare the same IDs and recompute only the affected marks under that paper’s marking rule."]]]
};
module.exports = { drills, projects, tracks, playbooks };
