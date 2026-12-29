'use strict';
// Estimated reading and working time in minutes, including the stepped checks.
const minutes = {
  'learning-from-examples': 7, 'regression-or-classification': 7, 'squared-loss': 8, 'zero-one-loss': 8, 'least-squares': 10,
  'encode-decode': 8, 'reconstruction-error': 10, 'lengths-angles': 8, 'planes-distance': 8, 'rank-subspaces': 10,
  'computing-spaces': 10, 'projection-line': 9, 'eigen-basics': 9, 'powers-diagonalisation': 9, 'special-matrices': 9,
  definiteness: 10, svd: 10, limits: 9, continuity: 8,
};
const cues = {
  'gradients-directional': ['Rate along a direction', 'Make the direction unit length before taking the dot product.'],
  'linear-approx': ['A small change near a known value', 'Evaluate the gradient at the base point.'],
  hessian: ['Classify a stationary point', 'Check the signs of the Hessian eigenvalues.'],
  'gradient-descent': ['One update with a given step size', 'Evaluate all derivatives before changing any coordinate.'],
  'covariance-matrix': ['Cloud of points with a nonzero mean', 'Subtract each feature mean before multiplying.'],
  'principal-directions': ['A line of maximum spread', 'Take a unit eigenvector for the largest covariance eigenvalue.'],
  'pca-error': ['Mean squared distance to a principal subspace', 'Sum the dropped eigenvalues using the same normalisation.'],
  'convex-sets': ['Does a segment leave the set?', 'Try two boundary points and test the midpoint.'],
  'convex-functions': ['Twice differentiable on an open convex domain', 'Check positive semidefiniteness throughout the domain.'],
  'unconstrained-opt': ['Interior differentiable optimum', 'Solve for zero gradient, then classify each candidate.'],
  'linear-programming': ['Linear objective over a bounded polygon', 'Compare values at all feasible vertices.'],
  'constrained-opt': ['Optimise on an equality curve', 'Check feasibility and align the gradients at regular optima.'],
  'kkt-conditions': ['A strictly slack inequality', 'Set its multiplier to zero.'],
  'events-independence': ['Learning B changes the chance of A', 'Compare the joint probability with the product of the marginals.'],
  'bernoulli-binomial': ['Count successes across trials', 'Check independence and a common success probability.'],
  'continuous-densities': ['Probability on an interval', 'Integrate over its overlap with the support.'],
  'expectation-variance': ['Spread after scaling and shifting', 'Square the scale factor and drop the constant shift.'],
  'joint-marginals': ['Find a single variable’s law', 'Sum or integrate out the other variable over its allowed range.'],
  'change-of-variables': ['Several inputs give the same output', 'Add density contributions from every inverse branch.'],
  'gaussian-linear': ['Linear combination of jointly Gaussian variables', 'Use the covariance matrix for the variance.'],
  'markov-chebyshev': ['Distance from the mean', 'Use Chebyshev with the squared distance in the denominator.'],
  'mle-estimation': ['Independent observations and an unknown parameter', 'Add log likelihoods and check the parameter boundaries.'],
};
const contrasts = {
  'linear-approx': ['Value', 'Change', 'Compute', 'Base value plus increment', 'Gradient dotted with displacement'],
  hessian: ['Positive definite', 'Indefinite', 'Stationary point', 'Strict local minimum', 'Saddle'],
  'gradient-descent': ['Descent', 'Ascent', 'Update', 'Subtract the scaled gradient', 'Add the scaled gradient'],
  'covariance-matrix': ['Diagonal', 'Off diagonal', 'Measures', 'One feature’s variance', 'Two features’ covariance'],
  'principal-directions': ['Eigenvector', 'Eigenvalue', 'Gives', 'Direction of an axis', 'Variance along that unit axis'],
  'pca-error': ['Kept axes', 'Dropped axes', 'Eigenvalue sum', 'Retained variance', 'Lost variance'],
  'unconstrained-opt': ['Stationarity', 'Optimality', 'What it tells us', 'First derivative vanishes', 'No better feasible value in the region considered'],
  'constrained-opt': ['Interior', 'Boundary', 'Candidate test', 'Zero gradient at a smooth optimum', 'Check feasible directions'],
  'events-independence': ['Disjoint', 'Independent', 'Joint probability', 'Zero', 'Product of marginals'],
  'bernoulli-binomial': ['Bernoulli', 'Binomial', 'What is counted', 'One success indicator', 'Sum of independent, equally likely success indicators'],
  'continuous-densities': ['Density', 'Probability', 'Read from curve', 'Height, possibly above one', 'Area, at most one'],
  'expectation-variance': ['Mean', 'Variance', 'Add a constant', 'Shifts by that constant', 'Stays unchanged'],
};

function mlf({ APP, topics }) {
  for (const [id, t] of Object.entries(topics)) {
    for (const s of t.sections) {
      if (minutes[s.id]) s.mins = minutes[s.id];
      if (s.id === 'rank-subspaces') {
        const i = s.flow.findIndex(f => f.plain && f.core?.includes(4));
        if (i < 0) throw Error('Missing rank formula step');
        s.flow.splice(i + 1, 0, { title: 'Count the input directions', core: s.flow[i].core.splice(2) });
      }
      if (s.id === 'reconstruction-error') {
        // The only paper in this topic already closes encode-decode. Keep the second goal local.
        const q = { id: 're-final', type: 'SA', stem: 'Two points have reconstruction residuals (1, −2) and (0, 3). What is the average squared reconstruction error per point?',
          key: '7', sol: { steps: ['The squared lengths are 1 + 4 = 5 and 0 + 9 = 9.', 'Average over the two points to get (5 + 9) / 2 = 7.'],
            trap: 'Dividing by four coordinates gives a per-coordinate error.' } };
        s.quiz.push(q);
        s.goalCheck = q.id;
        s.flow.splice(s.flow.findIndex(f => f.goal), 1, { title: 'Final check', check: q.id });
      }
    }
    for (const slide of APP.teacher[id].board) {
      if (cues[slide.sec]) slide.cue = cues[slide.sec];
      const pair = contrasts[slide.sec];
      if (pair) slide.contrast = { head: pair.slice(0, 2), rows: [pair.slice(2)] };
    }
  }
}
module.exports = { mlf };
