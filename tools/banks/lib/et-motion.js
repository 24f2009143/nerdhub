'use strict';
// Each row pairs a visible change with the reason for it. The existing trace and plot
// readers provide keyboard stepping, print, theme colours and reduced motion.
const trace = (title, cols, steps) => ({
  t: 'trace', title, cols, rows: steps.map(r => r.slice(0, -1)), notes: steps.map(r => r.at(-1)),
});
const plot = (title, ax, frames) => ({ t: 'player', printAll: true, title, ax, frames });
const bar = (x, y) => ({ t: 'bar', p: [x, 0, y], c: 'hi', wd: 28 });
const point = (x, y) => ({ t: 'pt', p: [x, y], c: 'hi', r: 5 });

const motion = {
  'stats2-et': {
    's2-joint': ['s2d-joint-table', trace('Condition on the rainy days', ['Days', 'Late', 'On time'], [
      ['Dry', '1', '5', 'Six days are dry. Keep this row for the overall rate.'],
      ['Wet', '3', '1', 'Four days are wet. Three of those four buses arrive late.'],
      ['All', '4', '6', 'Overall, 4 in 10 are late. Given rain, the denominator shrinks to 4 and the rate rises to 3 in 4.'],
    ])],
    's2-joint-continuous': ['s2d-joint-density', plot('Slice the triangle at x', { x: [0, 1.1], y: [0, 1.1], xt: [0.25, 0.5, 0.75, 1], yt: [0.5, 1], eq: true },
      [0.25, 0.5, 0.75].map(x => ({
        el: [{ t: 'path', p: [[0, 0], [1, 0], [0, 1], [0, 0]], c: 'mut' },
          { t: 'path', p: [[x, 0], [x, 1 - x]], c: 'hi' }, point(x, 1 - x)],
        say: 'At x = ' + x + ', y runs from 0 to ' + (1 - x) + '. With uniform density 2, the marginal density here is 2 × ' + (1 - x) + ' = ' + 2 * (1 - x) + '.',
      })))],
    's2-expectation': ['s2g-moments', trace('Build a weighted mean', ['Value', 'Mass', 'Running sum'], [
      ['−2', '¼', '−0.5', 'Start with the negative outcome. Its contribution is −2 × ¼.'],
      ['1', '½', '0', 'The middle outcome adds 0.5, cancelling the first term.'],
      ['4', '¼', '1', 'Add 4 × ¼. The masses sum to one, so the running sum is the expectation.'],
    ])],
    's2-limits': ['s2n-bounds', plot('How the sample mean settles', { x: [0, 4], y: [0, 9], xt: [1, 2, 3], yt: [2, 4, 8] },
      [1, 4, 16].map((n, i) => ({ el: [bar(2, 8 / Math.sqrt(n))],
        say: 'For ' + n + ' independent observations with standard deviation 8 each, the standard error is 8 / √' + n + ' = ' + 8 / Math.sqrt(n) + '. Quadrupling the sample halves this height.' })))],
    's2-estimation': ['s2g-estimators', trace('Trade bias for lower variance', ['Estimator', 'Bias', 'Variance', 'MSE'], [
      ['A', '0', '9', '9', 'Zero bias leaves only variance.'],
      ['B', '−2', '3', '7', 'Square the bias before adding variance. The smaller spread more than pays for the shift.'],
      ['C', '−3', '1', '10', 'A further shift costs too much. B has the smallest mean squared error.'],
    ])],
    's2-bayes': ['s2g-bayes', plot('Update two competing models', { x: [0, 3], y: [0, 1], xt: [1, 2], yt: [0.25, 0.5, 0.75, 1] }, [
      { el: [bar(1, 0.5), bar(2, 0.5)], say: 'Models 1 and 2 begin equally likely. Each gets half the mass.' },
      { el: [bar(1, 0.1), bar(2, 0.3)], say: 'The observation has likelihoods 0.2 and 0.6. Multiply each prior by its likelihood to get joint masses 0.1 and 0.3.' },
      { el: [bar(1, 0.25), bar(2, 0.75)], say: 'Divide both heights by their sum, 0.4. The posterior probabilities are 0.25 and 0.75.' },
    ])],
    's2-testing': ['s2i-z-pvalue', trace('Follow a right-tailed z test', ['Quantity', 'Value'], [
      ['Mean gap', '54 − 50 = 4', 'The alternative says the mean increased. Keep the sign.'],
      ['Std. error', '10 / √25 = 2', 'Use the known population standard deviation and the sample size.'],
      ['z', '4 / 2 = 2', 'Look two standard errors to the right of zero.'],
      ['Right tail', '0.0228', 'Under the standard normal null this tail is smaller than 0.05. Reject at the 5% level.'],
    ])],
  },
  'ba-et': {
    'ba-conjoint': ['ba-conjoint-1', plot('Compare utility ranges', { x: [0, 3], y: [0, 7], xt: [1, 2], yt: [2, 4, 6] }, [
      { el: [bar(1, 6)], say: 'Battery utilities run from −2 to 4. The first range is 4 − (−2) = 6.' },
      { el: [bar(1, 6), bar(2, 2)], say: 'Colour utilities run from 1 to 3. Add a second range of 2.' },
      { el: [bar(1, 6), bar(2, 2), { t: 'text', p: [1, 6], dy: -7, a: 'middle', c: 'ink', s: '75%' },
        { t: 'text', p: [2, 2], dy: -7, a: 'middle', c: 'ink', s: '25%' }], say: 'Divide each height by the total, 8. Battery accounts for three quarters of the combined range.' },
    ])],
  },
  'english1-et': {
    'e1-vocab': ['e1-vocab-1', trace('Match the closest meanings', ['Word', 'Match'], [
      ['brief', 'short', 'Choose from short, rare and dim. A brief visit lasts little time.'],
      ['faint', 'dim', 'A faint light is hard to see. Cross out dim.'],
      ['scarce', 'rare', 'Check the last pair in context. A scarce resource is hard to find.'],
    ])],
    'e1-idioms': ['e1-idioms-1', trace('One verb, three particles', ['Clue', 'Phrase'], [
      ['a coat', 'put on', 'Before leaving in the cold, you put on a coat.'],
      ['until Friday', 'put off', 'Moving a meeting to a later date means postponing it.'],
      ['the fire', 'put out', 'The crew put out the fire. The particle changes the action to extinguishing.'],
    ])],
  },
  'english2-et': {
    'e2-idioms': ['e2-idioms-1', trace('Test the comparison', ['Line', 'Device'], [
      ['as cold as ice', 'simile', 'The paired “as” words explicitly compare temperatures.'],
      ['Her gaze was ice.', 'metaphor', 'The gaze takes the name of another thing.'],
      ['Winter knocked.', 'personification', 'A season performs a human action.'],
    ])],
    'e2-writing': ['e2-writing-1', trace('Turn a log into a report', ['Draft', 'Decision'], [
      ['We met at noon.', 'Cut', 'The task asks about the result of a trial. The meeting time adds no evidence.'],
      ['Waits fell by half.', 'Lead', 'State the main finding first.'],
      ['8 min → 4 min', 'Support', 'Give the measured times so the reader can verify the claim.'],
    ])],
  },
  'java-et': {
    'jv-generics': ['gen-wild', trace('Trace a list of unknown number type', ['Operation', 'Result'], [
      ['List<Integer>', '[7]', 'View this list through a List<? extends Number> reference.'],
      ['get(0)', 'Number', 'Every possible element type extends Number, so reading into a Number is safe.'],
      ['add(2.5)', 'Rejected', 'The actual list could hold only integers. The compiler protects it.'],
    ])],
  },
  'mad1-et': {
    'md-security': ['se-access', trace('Who can edit a draft?', ['Visitor', 'Decision'], [
      ['Guest', 'Sign in', 'First establish who made the request.'],
      ['Reader', 'Deny edit', 'The identity is known. The reader role grants view access only.'],
      ['Owner', 'Allow edit', 'The server checks ownership of this draft before saving.'],
    ])],
  },
  'tds-et': {
    'td-geo': ['td-locate', trace('Measure one degree along the equator', ['Stage', 'Value'], [
      ['Longitudes', '4° to 5°', 'Both latitudes are zero. The angular separation is one degree.'],
      ['Radians', 'π / 180', 'Convert degrees before multiplying by a radius.'],
      ['Arc length', '111.2 km', 'On a sphere of radius 6371 km, the arc is radius times angle in radians.'],
    ])],
  },
};

function addMotion(id, topics) {
  for (const [topic, [lesson, block]] of Object.entries(motion[id] || {})) {
    const s = topics[topic].sections.find(x => x.id === lesson);
    if (!s) throw Error('Missing motion lesson ' + lesson);
    const at = s.flow.findIndex(f => f.check || f.pyq || f.goal || f.remember);
    if (at < 1) throw Error('Missing teaching step in ' + lesson);
    s.flow.splice(at, 0, { title: block.title, core: [s.core.push(block) - 1] });
  }
}
module.exports = { addMotion, motion };
