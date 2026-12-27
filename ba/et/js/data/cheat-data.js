(function (A) {
  A.cheat = A.cheat || {};
  A.cheat["ba-dashboards"] = {
 "cards": [
  {
   "id": "visual-encoding-and-chart-design",
   "concept": [
    "visual-encoding-and-chart-design"
   ],
   "tone": 1,
   "title": "Compare on a common scale",
   "spot": [
    "Visual encoding and chart design"
   ],
   "tiny": {
    "ask": "Two depots ship 18 and 72 boxes. Which chart shows the gap?",
    "answer": "Count bars"
   },
   "trick": "Use aligned bars to compare counts. A percentage chart hides differences in group size.",
   "trap": "Both share bars fill the plot, even though one depot ships four times as much.",
   "drill": [
    "6406532128484",
    "6406531852351"
   ]
  },
  {
   "id": "dashboard-insights-and-tables",
   "concept": [
    "dashboard-insights-and-tables"
   ],
   "tone": 2,
   "title": "Pool a rate",
   "spot": [
    "Dashboard insights and tables"
   ],
   "tiny": {
    "ask": "A help desk resolves 3 of 5 requests and then 9 of 15. What is its overall rate?",
    "answer": "60%"
   },
   "trick": "Divide total successes by total attempts. A large group carries more weight.",
   "trap": "Combine 12 resolutions across 20 requests.",
   "drill": [
    "640653566356"
   ]
  },
  {
   "id": "histograms-and-boxplots",
   "concept": [
    "histograms-and-boxplots"
   ],
   "tone": 3,
   "title": "Locate the middle half",
   "spot": [
    "Histograms and boxplots"
   ],
   "tiny": {
    "ask": "Parcel weights have quartiles 7, 9 and 15 kg. What is the IQR?",
    "answer": "8 kg"
   },
   "trick": "The interquartile range equals the upper quartile minus the lower quartile.",
   "trap": "Subtract 7 from 15. The median does not enter this difference.",
   "drill": [
    "640653451574",
    "640653454973",
    "640653566355",
    "640653696047"
   ]
  }
 ],
 "lookup": [
  [
   "Compare on a common scale",
   "Use aligned bars to compare counts. A percentage chart hides differences in group size.",
   "",
   "visual-encoding-and-chart-design"
  ],
  [
   "Pool a rate",
   "Divide total successes by total attempts. A large group carries more weight.",
   "",
   "dashboard-insights-and-tables"
  ],
  [
   "Locate the middle half",
   "The interquartile range equals the upper quartile minus the lower quartile.",
   "",
   "histograms-and-boxplots"
  ]
 ]
};
  A.cheat["ba-eda"] = {
 "cards": [
  {
   "id": "summary-statistics-and-probability",
   "concept": [
    "summary-statistics-and-probability"
   ],
   "tone": 1,
   "title": "Reverse a condition",
   "spot": [
    "Summary statistics and probability"
   ],
   "tiny": {
    "ask": "A drawer has 8 red and 12 blue pens. Two red and three blue pens leak. Among leaking pens, what fraction are red?",
    "answer": "2/5"
   },
   "trick": "Weight the event rate in each group by its share, then divide one contribution by the total.",
   "trap": "Restrict attention to the five leaks before counting the two red pens.",
   "drill": [
    "640653816701",
    "6406531231501",
    "640653451584",
    "640653454982"
   ]
  }
 ],
 "lookup": [
  [
   "Reverse a condition",
   "Weight the event rate in each group by its share, then divide one contribution by the total.",
   "",
   "summary-statistics-and-probability"
  ]
 ]
};
  A.cheat["ba-assoc"] = {
 "cards": [
  {
   "id": "observed-vs-expected-fit-test",
   "concept": [
    "observed-vs-expected-fit-test"
   ],
   "tone": 2,
   "title": "Check a proposed split",
   "spot": [
    "Observed vs expected fit test"
   ],
   "tiny": {
    "ask": "A fair spinner lands left 14 times and right 6 times. In 20 spins, what does the left bin contribute?",
    "answer": "1.6"
   },
   "trick": "For each bin compute (observed − expected)² / expected, then sum the contributions.",
   "trap": "The deviation is 4. Divide its square by the expected count of 10.",
   "drill": [
    "640653816702",
    "640653356771",
    "640653356772",
    "640653451604"
   ]
  },
  {
   "id": "chi-square-test-of-independence",
   "concept": [
    "chi-square-test-of-independence"
   ],
   "tone": 3,
   "title": "Rebuild a missing cell",
   "spot": [
    "Chi-square test of independence"
   ],
   "tiny": {
    "ask": "Of 80 readers, 32 read at night and 25 own tablets. How many night readers should own tablets under independence?",
    "answer": "10"
   },
   "trick": "Under independence, expected count equals row total times column total divided by the grand total.",
   "trap": "Apply the overall tablet share of 25/80 to 32 night readers.",
   "drill": [
    "640653356785",
    "640653358346",
    "640653451583",
    "640653454981"
   ]
  }
 ],
 "lookup": [
  [
   "Check a proposed split",
   "For each bin compute (observed − expected)² / expected, then sum the contributions.",
   "",
   "observed-vs-expected-fit-test"
  ],
  [
   "Rebuild a missing cell",
   "Under independence, expected count equals row total times column total divided by the grand total.",
   "",
   "chi-square-test-of-independence"
  ]
 ]
};
  A.cheat["ba-hypothesis"] = {
 "cards": [
  {
   "id": "decision-rules-and-test-errors",
   "concept": [
    "decision-rules-and-test-errors"
   ],
   "tone": 1,
   "title": "Set the rejection threshold",
   "spot": [
    "Decision rules and test errors"
   ],
   "tiny": {
    "ask": "A test gives p = 0.032 at a 5% level. What is the decision?",
    "answer": "Reject"
   },
   "trick": "Reject when the p-value is at most the chosen significance level.",
   "trap": "The observed tail probability falls below 0.05.",
   "drill": [
    "640653455006"
   ]
  },
  {
   "id": "mean-and-proportion-hypothesis-tests",
   "concept": [
    "mean-and-proportion-hypothesis-tests"
   ],
   "tone": 2,
   "title": "Standardise a difference",
   "spot": [
    "Mean and proportion hypothesis tests"
   ],
   "tiny": {
    "ask": "A sample of 36 files has mean size 14 and standard deviation 6. Test against 12. What is the t statistic?",
    "answer": "2"
   },
   "trick": "Measure the distance from the null in standard errors. For a mean, divide the sample deviation by the square root of the sample size to obtain the standard error.",
   "trap": "The standard error is 6/6 = 1. The gap is two such units.",
   "drill": [
    "640653608988",
    "640653696031",
    "640653697537",
    "640653902679"
   ]
  }
 ],
 "lookup": [
  [
   "Set the rejection threshold",
   "Reject when the p-value is at most the chosen significance level.",
   "",
   "decision-rules-and-test-errors"
  ],
  [
   "Standardise a difference",
   "Measure the distance from the null in standard errors. For a mean, divide the sample deviation by the square root of the sample size to obtain the standard error.",
   "",
   "mean-and-proportion-hypothesis-tests"
  ]
 ]
};
  A.cheat["ba-reg-basics"] = {
 "cards": [
  {
   "id": "demand-response-and-pricing-analysis",
   "concept": [
    "demand-response-and-pricing-analysis"
   ],
   "tone": 3,
   "title": "Read a demand curve",
   "spot": [
    "Demand response and pricing analysis"
   ],
   "tiny": {
    "ask": "A printer sells 84 − 3p booklets. At which price does demand vanish?",
    "answer": "28"
   },
   "trick": "For demand a − bp, the zero-price quantity is a and the zero-demand price is a/b.",
   "trap": "Set 84 − 3p equal to zero and divide by three.",
   "drill": [
    "640653451585",
    "640653454983",
    "6406532128466",
    "640653454984"
   ]
  },
  {
   "id": "ols-slope-intercept-and-prediction",
   "concept": [
    "ols-slope-intercept-and-prediction"
   ],
   "tone": 1,
   "title": "Interpret a fitted slope",
   "spot": [
    "OLS slope, intercept and prediction"
   ],
   "tiny": {
    "ask": "A courier estimates minutes as 9 + 4d, with d in kilometres. What does a 3 km detour add?",
    "answer": "12 min"
   },
   "trick": "A slope measures change in fitted response per unit of predictor, holding the other predictors fixed.",
   "trap": "The fixed nine minutes cancel when comparing two trips.",
   "drill": [
    "640653451575",
    "640653451608",
    "640653566330",
    "6406531423468"
   ]
  }
 ],
 "lookup": [
  [
   "Read a demand curve",
   "For demand a − bp, the zero-price quantity is a and the zero-demand price is a/b.",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "Interpret a fitted slope",
   "A slope measures change in fitted response per unit of predictor, holding the other predictors fixed.",
   "",
   "ols-slope-intercept-and-prediction"
  ]
 ]
};
  A.cheat["ba-reg-diag"] = {
 "cards": [
  {
   "id": "excel-regression-output-and-f-tests",
   "concept": [
    "excel-regression-output-and-f-tests"
   ],
   "tone": 2,
   "title": "Read an ANOVA table",
   "spot": [
    "Excel regression output and F-tests"
   ],
   "tiny": {
    "ask": "Total variation is 96 and residual variation is 24. What is R²?",
    "answer": "0.75"
   },
   "trick": "Split total variation into explained and residual sums of squares. Divide each sum by its degrees of freedom before taking the F ratio.",
   "trap": "The model explains 72 of 96 units.",
   "drill": [
    "6406531852362",
    "6406531852367",
    "640653566358",
    "640653816709"
   ]
  },
  {
   "id": "vif-residuals-and-influence",
   "concept": [
    "vif-residuals-and-influence"
   ],
   "tone": 3,
   "title": "Measure predictor overlap",
   "spot": [
    "VIF, residuals and influence"
   ],
   "tiny": {
    "ask": "Other predictors explain 80% of variation in floor area. What is its VIF?",
    "answer": "5"
   },
   "trick": "Regress one predictor on the others. Its variance inflation factor is 1 / (1 − auxiliary R²).",
   "trap": "Only 20% remains independent of the other predictors. Take its reciprocal.",
   "drill": [
    "640653451576",
    "640653608996",
    "640653613080",
    "640653358337"
   ]
  }
 ],
 "lookup": [
  [
   "Read an ANOVA table",
   "Split total variation into explained and residual sums of squares. Divide each sum by its degrees of freedom before taking the F ratio.",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "Measure predictor overlap",
   "Regress one predictor on the others. Its variance inflation factor is 1 / (1 − auxiliary R²).",
   "",
   "vif-residuals-and-influence"
  ]
 ]
};
  A.cheat["ba-logreg"] = {
 "cards": [
  {
   "id": "classification-performance-metrics",
   "concept": [
    "classification-performance-metrics"
   ],
   "tone": 1,
   "title": "Choose the right denominator",
   "spot": [
    "Classification performance metrics"
   ],
   "tiny": {
    "ask": "A filter flags 15 messages, of which 12 are spam. What is precision?",
    "answer": "80%"
   },
   "trick": "Precision starts from predicted positives. Recall starts from actual positives.",
   "trap": "Divide the 12 correct alerts by all 15 alerts.",
   "drill": [
    "6406531852375",
    "640653451593",
    "640653454992",
    "6406531852376"
   ]
  },
  {
   "id": "logit-probability-and-odds-ratios",
   "concept": [
    "logit-probability-and-odds-ratios"
   ],
   "tone": 2,
   "title": "Convert odds to probability",
   "spot": [
    "Logit probability and odds ratios"
   ],
   "tiny": {
    "ask": "A model gives odds of 3 to 1. What is the event probability?",
    "answer": "0.75"
   },
   "trick": "Odds are p / (1 − p). To reverse the conversion divide odds by one plus odds.",
   "trap": "Three event cases share four total cases.",
   "drill": [
    "640653451586",
    "640653454985",
    "6406531423490",
    "6406531423491"
   ]
  },
  {
   "id": "roc-curve-and-cutoff-evaluation",
   "concept": [
    "roc-curve-and-cutoff-evaluation"
   ],
   "tone": 3,
   "title": "Trace a threshold",
   "spot": [
    "ROC curve and cutoff evaluation"
   ],
   "tiny": {
    "ask": "A detector flags 6 of 30 negatives. What is the horizontal ROC coordinate?",
    "answer": "0.2"
   },
   "trick": "An ROC curve plots the true positive rate against the false positive rate as the threshold changes.",
   "trap": "The horizontal axis counts false alarms among actual negatives.",
   "drill": [
    "6406531043993",
    "6406531043994",
    "6406531043995",
    "6406531043996"
   ]
  }
 ],
 "lookup": [
  [
   "Choose the right denominator",
   "Precision starts from predicted positives. Recall starts from actual positives.",
   "",
   "classification-performance-metrics"
  ],
  [
   "Convert odds to probability",
   "Odds are p / (1 − p). To reverse the conversion divide odds by one plus odds.",
   "",
   "logit-probability-and-odds-ratios"
  ],
  [
   "Trace a threshold",
   "An ROC curve plots the true positive rate against the false positive rate as the threshold changes.",
   "",
   "roc-curve-and-cutoff-evaluation"
  ]
 ]
};
  A.cheat["ba-timeseries"] = {
 "cards": [
  {
   "id": "seasonality-trend-and-accuracy",
   "concept": [
    "seasonality-trend-and-accuracy"
   ],
   "tone": 1,
   "title": "Forecast one step ahead",
   "spot": [
    "Seasonality, trend and accuracy"
   ],
   "tiny": {
    "ask": "Visits were 18, 24 and 33. What is the next three-period moving average forecast?",
    "answer": "25"
   },
   "trick": "Use only observations available before the forecast date. A trailing mean gives each selected period equal weight.",
   "trap": "Sum the last three observations to get 75, then divide by three.",
   "drill": [
    "640653358332",
    "640653358333",
    "640653358334",
    "640653358335"
   ]
  }
 ],
 "lookup": [
  [
   "Forecast one step ahead",
   "Use only observations available before the forecast date. A trailing mean gives each selected period equal weight.",
   "",
   "seasonality-trend-and-accuracy"
  ]
 ]
};
  A.cheat["ba-dea"] = {
 "cards": [
  {
   "id": "dea-efficiency-and-dmu-formulation",
   "concept": [
    "dea-efficiency-and-dmu-formulation"
   ],
   "tone": 2,
   "title": "Benchmark output per input",
   "spot": [
    "DEA efficiency and DMU formulation"
   ],
   "tiny": {
    "ask": "Two workshops finish 45 jobs in 9 hours and 56 in 14 hours. Which sets the benchmark?",
    "answer": "First"
   },
   "trick": "Compare units on a common input basis. With one output, divide each productivity by the best observed productivity.",
   "trap": "The first completes five jobs per hour and the second four.",
   "drill": [
    "640653613095",
    "640653609011",
    "6406531852388",
    "6406531852389"
   ]
  }
 ],
 "lookup": [
  [
   "Benchmark output per input",
   "Compare units on a common input basis. With one output, divide each productivity by the best observed productivity.",
   "",
   "dea-efficiency-and-dmu-formulation"
  ]
 ]
};
  A.cheat["ba-lp"] = {
 "cards": [
  {
   "id": "lp-formulation-and-solver-analysis",
   "concept": [
    "lp-formulation-and-solver-analysis"
   ],
   "tone": 3,
   "title": "Test a resource constraint",
   "spot": [
    "LP formulation and solver analysis"
   ],
   "tiny": {
    "ask": "A bench has 38 minutes. Small kits take 3 and large kits 7. Do four small and three large kits fit?",
    "answer": "Yes"
   },
   "trick": "Multiply each activity by its resource use and compare the sum with capacity. Unused capacity is slack.",
   "trap": "The kits need 12 + 21 = 33 minutes.",
   "drill": [
    "6406531852371",
    "640653358353",
    "6406532128475",
    "640653902688"
   ]
  }
 ],
 "lookup": [
  [
   "Test a resource constraint",
   "Multiply each activity by its resource use and compare the sum with capacity. Unused capacity is slack.",
   "",
   "lp-formulation-and-solver-analysis"
  ]
 ]
};
  A.cheat["ba-conjoint"] = {
 "cards": [
  {
   "id": "part-worth-utility-and-attribute-importance",
   "concept": [
    "part-worth-utility-and-attribute-importance"
   ],
   "tone": 1,
   "title": "Value a product feature",
   "spot": [
    "Part-worth utility and attribute importance"
   ],
   "tiny": {
    "ask": "A lamp has colour utilities −1 and 2, and size utilities 0 and 5. What is the colour range?",
    "answer": "3"
   },
   "trick": "An attribute’s importance is its utility range divided by the sum of all attribute ranges.",
   "trap": "Subtract the lowest utility, including its negative sign.",
   "drill": [
    "6406531852384",
    "6406531852385",
    "6406531852386",
    "640653358355"
   ]
  }
 ],
 "lookup": [
  [
   "Value a product feature",
   "An attribute’s importance is its utility range divided by the sum of all attribute ranges.",
   "",
   "part-worth-utility-and-attribute-importance"
  ]
 ]
};
}(window.APP));
