/* Cheat sheet for BA End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["ba-dashboards"] = {
 "lookup": [
  [
   "A summary with the 50th quantile and the first moment",
   "Compare them: a larger first moment means right skew, a smaller one means left skew",
   "",
   "histograms-and-boxplots"
  ],
  [
   "\"Negative skewness\" and an order of mode, median, mean",
   "Write mode > median > mean",
   "",
   "histograms-and-boxplots"
  ],
  [
   "\"Which are not symmetric?\"",
   "Pick Poisson and exponential; leave normal, uniform and the standard binomial",
   "",
   "histograms-and-boxplots"
  ],
  [
   "Mean, SD and skewness, and \"which distribution fits?\"",
   "Skewness away from 0 removes normal and uniform; variance near mean gives Poisson, SD near mean gives exponential",
   "",
   "histograms-and-boxplots"
  ],
  [
   "Quartiles and one extreme value",
   "Compute the IQR and test the value against 1.5 × IQR beyond the box",
   "",
   "histograms-and-boxplots"
  ],
  [
   "\"Highest increase\" between two years",
   "Use new − old, with no division",
   "",
   "dashboard-insights-and-tables"
  ],
  [
   "Rates for groups of different sizes, one overall rate wanted",
   "Add the successes, add the attempts, then divide",
   "",
   "dashboard-insights-and-tables"
  ],
  [
   "A claim that one side has the larger total",
   "Choose the table with a total row, or columns of the totals from zero",
   "",
   "visual-encoding-and-chart-design"
  ],
  [
   "\"When is a pie chart best?\"",
   "Accept only parts of one whole with few slices; reject trends, outliers and complete data",
   "",
   "visual-encoding-and-chart-design"
  ]
 ],
 "cards": [
  {
   "id": "histograms-and-boxplots",
   "concept": [
    "histograms-and-boxplots"
   ],
   "title": "Compare mean with median, then test the variance",
   "idea": "The long tail drags the mean, so mean against median gives the skew. To name a distribution, use skewness to remove the symmetric ones, then match the variance or SD to the mean.",
   "spot": [
    "Quantiles and moments in a table",
    "Which distributions are (not) symmetric",
    "Which distribution fits this summary"
   ],
   "formula": "\\htmlClass{nh-i1}{\\bar{x}} > \\htmlClass{nh-i2}{M} \\Rightarrow \\text{right skew}, \\quad \\htmlClass{nh-i1}{\\bar{x}} < \\htmlClass{nh-i2}{M} \\Rightarrow \\text{left skew}",
   "parts": [
    [
     "$\\bar{x}$",
     "mean, also called the first moment",
     1
    ],
    [
     "$M$",
     "median, also called the 50th quantile",
     2
    ]
   ],
   "keys": [
    [
     "Negative skew",
     "mode > median > mean, in the ideal case"
    ],
    [
     "Positive skew",
     "mode < median < mean, in the ideal case"
    ],
    [
     "Sign of skewness",
     "same as the sign of the third central moment"
    ],
    [
     "Boxplot outlier",
     "beyond 1.5 × IQR from the box"
    ],
    [
     "Box only, no mean",
     "the longer half hints at the tail side"
    ]
   ],
   "tables": [
    {
     "title": "Five shapes to tell apart",
     "head": [
      "Distribution",
      "Symmetric?",
      "Quick test"
     ],
     "rows": [
      [
       "Normal",
       "Yes",
       "Mean = median, skewness 0"
      ],
      [
       "Uniform",
       "Yes, on any interval",
       "SD = range / √12"
      ],
      [
       "Binomial",
       "Only at p = 0.5; the course treats the standard binomial as symmetric",
       "Successes out of a fixed n"
      ],
      [
       "Poisson",
       "No, right tail",
       "Variance = mean"
      ],
      [
       "Exponential",
       "No, right tail",
       "SD = mean"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Hourly counts have mean 6.2, SD 2.5 and skewness 0.41. Is Poisson or exponential the better fit?",
    "answer": "Poisson: the variance is 2.5² = 6.25, close to the mean 6.2, while exponential would need an SD near 6.2."
   },
   "trick": "For a Poisson candidate, square the SD and compare it with the mean, then check that the skewness is near 1/√mean.",
   "trap": "Calling the data normal because mean and median nearly match, while the skewness is clearly above 0.",
   "tone": 1,
   "drill": [
    "6406532128485",
    "6406531231500",
    "640653696047",
    "640653609009",
    "640653613070",
    "640653566355"
   ]
  },
  {
   "id": "dashboard-insights-and-tables",
   "concept": [
    "dashboard-insights-and-tables"
   ],
   "title": "Turn the headline into a formula first",
   "idea": "The headline's wording decides the calculation. Highest increase is a plain difference; percentage or relative growth divides that difference by the earlier value.",
   "spot": [
    "Highest increase compared with last year",
    "Which formula captures the message",
    "One overall rate from several groups"
   ],
   "keys": [
    [
     "Highest increase",
     "new − old"
    ],
    [
     "Percentage increase",
     "(new − old) / old"
    ],
    [
     "Share of total",
     "part / total"
    ],
    [
     "Overall rate",
     "total successes / total attempts"
    ],
    [
     "Dashboard",
     "most important information for an objective, on one screen, read at a glance; clicking is optional"
    ]
   ],
   "tiny": {
    "ask": "One clinic treats 45 of 50 patients on time, another 60 of 150. What is the overall on-time rate?",
    "answer": "52.5%, since 105 of 200 were on time; averaging 90% and 40% gives a wrong 65%."
   },
   "trick": "Write the formula before reading the choices, then test it on one row: a rise must come out positive.",
   "trap": "Dividing when the headline says only increase, or dividing by the new value when it asks for a percentage.",
   "tone": 2,
   "drill": [
    "640653566356"
   ]
  },
  {
   "id": "visual-encoding-and-chart-design",
   "concept": [
    "visual-encoding-and-chart-design"
   ],
   "title": "Reject displays that hide the message",
   "idea": "State what the reader must see, then remove each display that loses it. The survivor shows the claim directly, with no adding up by the reader.",
   "spot": [
    "Best graph to show one beats another",
    "When is a pie chart best",
    "Same data offered in several displays"
   ],
   "keys": [
    [
     "Table",
     "exact or complete values; add a total row for totals"
    ],
    [
     "Side-by-side columns",
     "which count is bigger; axis starts at zero"
    ],
    [
     "Line",
     "change over time, not unordered categories"
    ],
    [
     "Pie",
     "one whole, few flat labelled slices, sum 100%"
    ],
    [
     "Histogram / boxplot",
     "shape / spread and outliers"
    ],
    [
     "Scatter",
     "two measures moving together"
    ]
   ],
   "tiny": {
    "ask": "Two stores sold 90 and 60 units. Which hides the gap: two columns from zero, or one equal-sized pie per store?",
    "answer": "The pies: each total becomes one full circle, so 90 and 60 look the same."
   },
   "trick": "Ask of each display: can I read the claimed number or gap straight off it? If not, drop it.",
   "trap": "Picking a pie for trends, outliers or the complete data; if those are the only reasons offered, none of them is right.",
   "tone": 3,
   "drill": [
    "6406532128484",
    "6406531852351"
   ]
  }
 ]
};
  A.cheat["ba-eda"] = {
 "lookup": [
  [
   "\"What fraction overall is defective?\"",
   "Add share × rate over all groups",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "\"How many do you expect\" in N items",
   "Multiply N by the total chance and keep the decimals",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "A repair or refund cost for each bad item",
   "Items × total chance × cost of each",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "\"Given that it is defective\", chance of one source",
   "That source's joint ÷ total",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "\"Which supplier would you suspect?\"",
   "Pick the largest joint, not the largest rate",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "Pass rates given, but the item failed",
   "Change each rate to 1 − pass rate first",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "The item is known to be good",
   "Share × (1 − rate), divided by 1 − total",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "Semi-finals and a final with player strengths",
   "Weight each final by the chance of that opponent, add, then multiply by the semi-final chance",
   "",
   "summary-statistics-and-probability"
  ],
  [
   "\"What does an empirical distribution require?\"",
   "Choose sample data, PDF or PMF, and summary statistics",
   "",
   "summary-statistics-and-probability"
  ]
 ],
 "cards": [
  {
   "id": "summary-statistics-and-probability",
   "concept": [
    "summary-statistics-and-probability"
   ],
   "title": "Multiply share by rate, add, then divide",
   "idea": "Each group's share times its rate is its joint, and the joints add to the overall chance $T$. Once the event is known, divide one joint by $T$.",
   "spot": [
    "Each group has a share and a defect rate",
    "\"given that it is defective\"",
    "\"expected number\" or \"expected cost\""
   ],
   "formula": "P(i\\mid \\text{event})=\\frac{\\htmlClass{nh-i1}{s_i}\\,\\htmlClass{nh-i2}{r_i}}{\\htmlClass{nh-i3}{T}}",
   "parts": [
    [
     "$s_i$",
     "share of all items that come from group i",
     1
    ],
    [
     "$r_i$",
     "rate of the event inside group i",
     2
    ],
    [
     "$T$",
     "sum of share × rate over all groups",
     3
    ]
   ],
   "keys": [
    [
     "Joint",
     "share × rate: from this group and has the event, out of all items"
    ],
    [
     "Expected count",
     "$N \\times T$, left as a decimal"
    ],
    [
     "Expected cost",
     "$N \\times T \\times$ cost of each event"
    ],
    [
     "Likeliest group",
     "the one with the largest joint; no division needed"
    ],
    [
     "Event did not happen",
     "use 1 − rate in each row and divide by $1-T$"
    ],
    [
     "Knockout cup",
     "treat each possible finalist as a group, then multiply by the semi-final chance"
    ]
   ],
   "tables": [
    {
     "title": "Fitted or empirical distribution",
     "head": [
      "",
      "Fitted",
      "Empirical"
     ],
     "rows": [
      [
       "Built from",
       "A named family with estimated parameters",
       "The observed data"
      ],
      [
       "Requires",
       "Choice of family, then parameters",
       "Sample data, PDF or PMF, summary statistics"
      ],
      [
       "Range of values",
       "Can go beyond the sample",
       "Between observed minimum and maximum"
      ],
      [
       "Choose when",
       "A family fits well",
       "No family fits"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "The day shift takes 80% of calls and drops 5%; the night shift takes 20% and drops 15%. A call was dropped. What is the chance it was a night call?",
    "answer": "0.43, because the joints are 0.04 and 0.03, and 0.03 / 0.07 = 0.43."
   },
   "trick": "Check the direction: a group's reverse probability is above its share only if its rate is above $T$. All the reverse probabilities must add to 1.",
   "trap": "Giving the joint as the answer to a \"given that\" question. Divide it by $T$, and round only at the end.",
   "tone": 1,
   "drill": [
    "6406532128488",
    "6406531852355",
    "6406531852353",
    "6406531852354",
    "6406531252847",
    "6406531231522"
   ]
  }
 ]
};
  A.cheat["ba-assoc"] = {
 "lookup": [
  [
   "One list of counts and \"uniformly distributed\"",
   "$E=n/k$ and df $=k-1$",
   "",
   "observed-vs-expected-fit-test"
  ],
  [
   "Bins tested for normality with the sample's mean and SD",
   "df $=k-3$",
   "",
   "observed-vs-expected-fit-test"
  ],
  [
   "A claimed ratio such as 4:3:1",
   "Turn it into shares, then $E=n\\times$ share",
   "",
   "observed-vs-expected-fit-test"
  ],
  [
   "Null hypothesis of a fit test",
   "Pick \"the named variable follows the distribution\"",
   "",
   "observed-vs-expected-fit-test"
  ],
  [
   "\"How many would you expect\" in a two-way table",
   "Row total × column total / grand total",
   "",
   "chi-square-test-of-independence"
  ],
  [
   "df for a two-way table",
   "$(r-1)(c-1)$ without the Totals",
   "",
   "chi-square-test-of-independence"
  ],
  [
   "Belief says \"depends on\" and the statistic is below the table value",
   "Do not reject the null; the belief is not valid",
   "",
   "chi-square-test-of-independence"
  ],
  [
   "\"95% significance level\" with a chi-square table",
   "Read the .050 column, not .950",
   "",
   "chi-square-test-of-independence"
  ]
 ],
 "cards": [
  {
   "id": "observed-vs-expected-fit-test",
   "concept": [
    "observed-vs-expected-fit-test"
   ],
   "title": "Turn the claim into E, then add the gaps",
   "idea": "The null says the named variable follows the claimed distribution. Get each bin's expected count from that claim, and reject only if the chi-square total is above the table value.",
   "spot": [
    "one list of counts or bins",
    "\"follows a uniform / Poisson / normal distribution\"",
    "\"expected frequency\" of a day or bin"
   ],
   "formula": "\\htmlClass{nh-i1}{\\chi^2}=\\sum\\frac{(\\htmlClass{nh-i2}{O}-\\htmlClass{nh-i3}{E})^2}{\\htmlClass{nh-i3}{E}}",
   "parts": [
    [
     "$\\chi^2$",
     "test statistic, never negative",
     1
    ],
    [
     "$O$",
     "count seen in the bin",
     2
    ],
    [
     "$E$",
     "count the claim predicts for the bin",
     3
    ]
   ],
   "keys": [
    [
     "Uniform E",
     "$n/k$, the same in every bin"
    ],
    [
     "Fixed shares",
     "$E=n\\times$ share, so E differs by bin"
    ],
    [
     "Poisson or normal E",
     "PMF for Poisson, PDF for normal, never the CDF"
    ],
    [
     "Normal bin E",
     "$n\\times$ width $\\times$ density at the lower limit in this course"
    ],
    [
     "Mean from bins",
     "sum of midpoint $\\times$ count, divided by $n$"
    ],
    [
     "p-value",
     "chance of a result at least this extreme if the null is true"
    ]
   ],
   "tables": [
    {
     "title": "df by claimed distribution",
     "head": [
      "Claim",
      "Parameters from sample",
      "df"
     ],
     "rows": [
      [
       "Uniform, limits given",
       "0",
       "$k-1$"
      ],
      [
       "Poisson, mean from sample",
       "1",
       "$k-2$"
      ],
      [
       "Normal, mean and SD from sample",
       "2",
       "$k-3$"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A shop claims its orders are uniform over 5 weekdays. It logs 8, 15, 12, 10 and 15 orders. Find the statistic and the df.",
    "answer": "$E=60/5=12$, so $\\chi^2=\\frac{16+9+0+4+9}{12}=3.17$; df $=5-1=4$, as nothing was estimated."
   },
   "trick": "With equal E, compute $\\frac{\\sum O^2}{E}-n$. In any fit test, check that the $O-E$ gaps add to 0 when the expected counts add to $n$.",
   "trap": "Naming the wrong variable in the null, such as total sales when the data are daily sales, or writing the null as \"does not follow\".",
   "tone": 1,
   "drill": [
    "6406532128482",
    "6406532128483",
    "6406532128479",
    "6406532128480",
    "6406532128481",
    "640653816702"
   ]
  },
  {
   "id": "chi-square-test-of-independence",
   "concept": [
    "chi-square-test-of-independence"
   ],
   "title": "Use totals for E, then place the belief",
   "idea": "The null is always that the two categories are independent. Work out E from the totals, decide on the null, and only then say whether the stated belief is valid.",
   "spot": [
    "\"depends on\" or \"is related to\"",
    "a table crossing two categories",
    "\"how many would you expect\" in a cell"
   ],
   "formula": "\\htmlClass{nh-i1}{E}=\\frac{\\htmlClass{nh-i2}{R}\\times\\htmlClass{nh-i3}{C}}{\\htmlClass{nh-i4}{N}}",
   "parts": [
    [
     "$E$",
     "expected count of the cell",
     1
    ],
    [
     "$R$",
     "total of the cell's row",
     2
    ],
    [
     "$C$",
     "total of the cell's column",
     3
    ],
    [
     "$N$",
     "grand total",
     4
    ]
   ],
   "keys": [
    [
     "Null",
     "the two categories are independent"
    ],
    [
     "df",
     "$(r-1)(c-1)$, Totals left out"
    ],
    [
     "Reject",
     "statistic above table value, or p below $\\alpha$"
    ],
    [
     "Table column",
     "5% level or 95% confidence means .050; 10% level means .100"
    ],
    [
     "Wording",
     "say \"do not reject the null\", never \"accept the null\" or \"reject the alternative\""
    ]
   ],
   "tables": [
    {
     "title": "Is the belief valid?",
     "head": [
      "Belief says",
      "Above table value",
      "Below table value"
     ],
     "rows": [
      [
       "Depends on",
       "Reject null; valid",
       "Do not reject null; not valid"
      ],
      [
       "Independent",
       "Reject null; not valid",
       "Do not reject null; stands"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "250 customers from 3 regions each pick one of 3 plans. The North has 90 customers, and 75 customers in all pick Basic. Find the expected North Basic count and the df.",
    "answer": "$E=90\\times75/250=27$ from the totals; df $=(3-1)(3-1)=4$."
   },
   "trick": "Expected counts must add back to the same row and column totals, so the last cell in a row can be found by subtraction.",
   "trap": "Typing the observed count from the table when the question asks for the expected one.",
   "tone": 2,
   "drill": [
    "6406531852360",
    "6406531852357",
    "6406531852359",
    "6406531852358",
    "6406531423478",
    "6406531423475"
   ]
  }
 ]
};
  A.cheat["ba-hypothesis"] = {
 "lookup": [
  [
   "A p-value and a significance level",
   "Reject if p is at most the level, otherwise fail to reject",
   "",
   "decision-rules-and-test-errors"
  ],
  [
   "\"Sufficient evidence to accept H0\" in a choice",
   "Discard the whole choice",
   "",
   "decision-rules-and-test-errors"
  ],
  [
   "A true H0 was rejected, or a false H0 was kept",
   "Type I for the first, Type II for the second",
   "",
   "decision-rules-and-test-errors"
  ],
  [
   "A confidence interval and a claimed mean, two-sided",
   "Reject only if the claimed value lies outside",
   "",
   "decision-rules-and-test-errors"
  ],
  [
   "\"Independent of\" and an expected count",
   "Row total × column total / grand total",
   "",
   "mean-and-proportion-hypothesis-tests"
  ],
  [
   "Counts of 0, 1, 2 and so on, tested for Poisson",
   "Bins = largest value + 1; df = bins − 2 if λ is estimated",
   "",
   "mean-and-proportion-hypothesis-tests"
  ],
  [
   "Normal fit with equal-area bins",
   "E = n / bins; df = bins − 3 if mean and sd are estimated",
   "",
   "mean-and-proportion-hypothesis-tests"
  ],
  [
   "A claim about one mean",
   "z if σ is known, t with n − 1 df if not",
   "",
   "mean-and-proportion-hypothesis-tests"
  ],
  [
   "A claim about one proportion",
   "z with the claimed proportion in the root",
   "",
   "mean-and-proportion-hypothesis-tests"
  ]
 ],
 "cards": [
  {
   "id": "decision-rules-and-test-errors",
   "concept": [
    "decision-rules-and-test-errors"
   ],
   "title": "Compare p with α, then word it safely",
   "idea": "Reject H0 when p is at most the stated level. Otherwise fail to reject, which leaves H0 unproved.",
   "spot": [
    "p-value and significance level given",
    "\"correct decision\"",
    "\"Type I\" or \"Type II\""
   ],
   "keys": [
    [
     "Type I error",
     "Rejecting a true H0; probability α"
    ],
    [
     "Type II error",
     "Keeping a false H0; probability β"
    ],
    [
     "Power",
     "Rejecting a false H0; probability 1 − β"
    ],
    [
     "Two-sided interval check",
     "Reject if the H0 value is outside the matching confidence interval"
    ],
    [
     "Lower α, same n",
     "Type I less likely, Type II more likely"
    ]
   ],
   "tiny": {
    "ask": "A test at the 1% level gives p = 0.03. What is the decision, and which error could it be?",
    "answer": "Fail to reject H0, since 0.03 > 0.01. Only a Type II error is possible, because H0 was not rejected."
   },
   "trick": "Strike out every choice that says H0 is accepted, proved or true, even when its other half is right.",
   "trap": "Reading a large p-value as evidence that H0 is true.",
   "tone": 1,
   "drill": [
    "640653455006"
   ]
  },
  {
   "id": "mean-and-proportion-hypothesis-tests",
   "concept": [
    "mean-and-proportion-hypothesis-tests"
   ],
   "title": "Let H0 choose E, statistic and df",
   "idea": "Decide what H0 claims, turn it into expected counts, and sum the scaled squared gaps. A claim about one mean or proportion uses z or t instead.",
   "spot": [
    "\"independent of\" with a two-way table",
    "\"how many bins\" or \"degrees of freedom\"",
    "\"expected\" number of responses"
   ],
   "formula": "\\htmlClass{nh-i1}{\\chi^2} = \\sum \\frac{(\\htmlClass{nh-i2}{O}-\\htmlClass{nh-i3}{E})^2}{E}",
   "parts": [
    [
     "$\\chi^2$",
     "test statistic, summed over every cell",
     1
    ],
    [
     "$O$",
     "count seen in the cell",
     2
    ],
    [
     "$E$",
     "count H0 predicts for the cell",
     3
    ]
   ],
   "keys": [
    [
     "Poisson bins",
     "One per value from 0 to the largest, unless told to merge"
    ],
    [
     "Last Poisson bin",
     "\"Largest value or more\", so probabilities add to 1"
    ],
    [
     "Mean, σ known",
     "z test"
    ],
    [
     "Mean, σ unknown",
     "t test with df = n − 1"
    ],
    [
     "Proportion",
     "z test with $p_0$ in the root"
    ],
    [
     "Statistic above table value",
     "Reject \"independent\" or \"fits\""
    ]
   ],
   "tables": [
    {
     "title": "What H0 says fixes E and df",
     "head": [
      "H0",
      "E",
      "df"
     ],
     "rows": [
      [
       "Independent",
       "row total × column total / grand total",
       "(rows − 1)(columns − 1)"
      ],
      [
       "Poisson, λ estimated",
       "$n \\times P(X=x)$",
       "$k-2$"
      ],
      [
       "Normal, equal-area bins, mean and sd estimated",
       "$n/k$",
       "$k-3$"
      ],
      [
       "Stated proportions",
       "$n \\times$ proportion",
       "$k-1$"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "In a 3 by 4 table of 200 people, one row totals 90 and one column totals 40. Find E for their cell and the df of the independence test.",
    "answer": "E = 90 × 40 / 200 = 18, and df = 2 × 3 = 6, since totals are not categories."
   },
   "trick": "Check that the E values add up to $n$, then use $\\chi^2 = \\sum O^2/E - n$.",
   "trap": "Leaving E as probabilities, or stopping after one row of the table.",
   "tone": 2,
   "drill": [
    "6406531231514",
    "6406531231516",
    "6406531043970",
    "6406531043971",
    "6406531043972",
    "6406531043973"
   ]
  }
 ]
};
  A.cheat["ba-reg-basics"] = {
 "lookup": [
  [
   "\"Market size\" or \"maximum possible demand\", linear curve",
   "Extend the line to price zero: demand at any point on the line plus $m p$",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "\"Satiating price\"",
   "Linear: $D_0/m$. Constant elasticity: it does not exist",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "\"Elasticity\" at a stated price, linear curve",
   "Find demand at that price, then divide $m p$ by it",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "\"Constant elasticity\" with a table",
   "Regress $\\ln D$ on $\\ln p$ and drop the minus sign; ignore any stated price",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "Best price with a unit cost given",
   "For profit, add half the cost to $D_0/(2m)$; for revenue, ignore the cost",
   "",
   "demand-response-and-pricing-analysis"
  ],
  [
   "\"Total effect\" with several direct effects",
   "Direct effect plus the product along each indirect path",
   "",
   "ols-slope-intercept-and-prediction"
  ],
  [
   "A list of equations, asking which are MLR",
   "Reject any where a beta is squared, rooted, logged, divided by, in an exponent or times another beta; then need two or more slope terms",
   "",
   "ols-slope-intercept-and-prediction"
  ],
  [
   "\"Explanatory variables are highly correlated\"",
   "Name it collinearity; VIF only measures it",
   "",
   "ols-slope-intercept-and-prediction"
  ],
  [
   "Pairs of x and y, asking for a prediction",
   "Means, slope, then $\\bar y + b_1 (x - \\bar x)$",
   "",
   "ols-slope-intercept-and-prediction"
  ]
 ],
 "cards": [
  {
   "id": "demand-response-and-pricing-analysis",
   "concept": [
    "demand-response-and-pricing-analysis"
   ],
   "title": "Get m and D₀, then read off everything",
   "idea": "A linear demand curve is fixed by its drop per rupee $m$ and its demand at price zero $D_0$. Satiating price, elasticity and best price all follow from these two.",
   "spot": [
    "Table of prices and demands",
    "\"Satiating price\", \"market size\" or \"maximum possible demand\"",
    "\"Elasticity when the price is\""
   ],
   "formula": "\\htmlClass{nh-i1}{\\varepsilon} = \\dfrac{\\htmlClass{nh-i2}{m}\\,p}{\\htmlClass{nh-i3}{D_0} - m p}",
   "parts": [
    [
     "$\\varepsilon$",
     "elasticity at price p, given as a positive number",
     1
    ],
    [
     "$m$",
     "units of demand lost per rupee",
     2
    ],
    [
     "$D_0$",
     "market size, the demand at price zero",
     3
    ]
   ],
   "keys": [
    [
     "Market size",
     "Demand at price zero, also the maximum possible demand"
    ],
    [
     "Satiating price",
     "Price where linear demand becomes zero, $D_0/m$"
    ],
    [
     "Elasticity 1",
     "Occurs at half the satiating price, where revenue peaks"
    ],
    [
     "Revenue price",
     "$D_0/(2m)$, not affected by cost"
    ],
    [
     "Profit price",
     "$D_0/(2m) + c/2$ for unit cost $c$"
    ]
   ],
   "tables": [
    {
     "title": "Linear or constant elasticity",
     "head": [
      "Asked for",
      "Linear",
      "Constant elasticity"
     ],
     "rows": [
      [
       "Curve",
       "$D_0 - m p$",
       "$C p^{-\\varepsilon}$"
      ],
      [
       "Satiating price",
       "$D_0/m$",
       "None"
      ],
      [
       "Elasticity",
       "Depends on $p$",
       "Minus the log-log slope"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Linear demand is 300 units at ₹20 and 180 units at ₹50. What is the elasticity at ₹60?",
    "answer": "1.71. Here $m = 120/30 = 4$ and $D_0 = 300 + 80 = 380$, so demand at ₹60 is 140 and $240/140 = 1.71$."
   },
   "trick": "Check elasticity with $p/(P_s - p)$, where $P_s$ is the satiating price. If the gaps in the table give different slopes, use least squares.",
   "trap": "Taking the largest demand in the table as the market size. Extend the line back to price zero.",
   "tone": 1,
   "drill": [
    "6406532128466",
    "640653696063",
    "640653696064",
    "640653696065",
    "640653700540",
    "640653700541"
   ]
  },
  {
   "id": "ols-slope-intercept-and-prediction",
   "concept": [
    "ols-slope-intercept-and-prediction"
   ],
   "title": "Fit from the means, add up the paths",
   "idea": "The least-squares line passes through $(\\bar x, \\bar y)$, so slope and means give any prediction. With several predictors, a total effect is the direct effect plus a product for each indirect path.",
   "spot": [
    "\"Direct effect\" and \"total effect\"",
    "\"Marginal\" and \"partial\" slope",
    "\"Which equations are MLR\""
   ],
   "formula": "\\hat y = \\htmlClass{nh-i1}{\\bar y} + \\htmlClass{nh-i2}{b_1}\\,(x - \\htmlClass{nh-i3}{\\bar x})",
   "parts": [
    [
     "$\\bar y$",
     "mean of the response",
     1
    ],
    [
     "$b_1$",
     "slope, sum of deviation products over sum of squared x deviations",
     2
    ],
    [
     "$\\bar x$",
     "mean of the predictor",
     3
    ]
   ],
   "keys": [
    [
     "Collinearity",
     "Predictors highly correlated with each other"
    ],
    [
     "VIF",
     "The number that measures collinearity"
    ],
    [
     "Marginal slope",
     "Total effect, from a model with that predictor alone"
    ],
    [
     "Partial slope",
     "Direct effect, with other predictors held fixed"
    ],
    [
     "$R^2$",
     "Square of the correlation in simple regression; $r$ takes the sign of the slope"
    ]
   ],
   "tables": [
    {
     "title": "MLR or not",
     "head": [
      "Equation",
      "MLR?",
      "Reason"
     ],
     "rows": [
      [
       "$Y = \\beta_0 + \\beta_1 X_1 + \\beta_2 X_1^2$",
       "Yes",
       "Only X is squared"
      ],
      [
       "$\\ln Y = \\beta_0 + \\beta_1 \\sqrt{X_1} + \\beta_2 X_2$",
       "Yes",
       "Betas enter linearly"
      ],
      [
       "$Y = \\beta_0 + \\beta_1 X_1 + \\beta_1 \\beta_2 X_2$",
       "No",
       "Two betas multiplied"
      ],
      [
       "$Y = \\beta_0 + \\beta_1 \\ln X_1$",
       "No",
       "Only one slope term: simple regression"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Given $\\bar x = 6$, $\\bar y = 40$, $\\sum (x-\\bar x)(y-\\bar y) = 45$ and $\\sum (x-\\bar x)^2 = 15$, predict $y$ at $x = 10$.",
    "answer": "52. The slope is $45/15 = 3$, and $x$ is 4 above its mean, so add 12 to 40."
   },
   "trick": "For MLR questions, look only at the betas. Transformed X's, a logged Y and minus signs are all allowed.",
   "trap": "Saying marginal and partial slopes agree when predictors are correlated. They agree when predictors are uncorrelated.",
   "tone": 2,
   "drill": [
    "6406531423468",
    "640653566330",
    "640653451575",
    "640653451608",
    "640653356793",
    "640653358354"
   ]
  }
 ]
};
  A.cheat["ba-reg-diag"] = {
 "lookup": [
  [
   "\"Total sample size\" with an ANOVA table",
   "Add 1 to the Total df",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "Residual SS blank, R² given, no Total SS in that model",
   "Take Total SS from a model with the same Y and rows, then multiply by 1 − R²",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "A blank coefficient beside a standard error and t Stat",
   "Multiply the two and keep the sign of t",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "A tiny model p-value and statements about the Betas",
   "Accept \"significant\" and \"at least one non-zero\"; reject \"all zero\" and \"all non-zero\"",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "\"Total variability in Y\" with only the Y values",
   "Sum the squared gaps from the mean; do not divide",
   "",
   "excel-regression-output-and-f-tests"
  ],
  [
   "\"VIF between\" two predictors with a correlation matrix",
   "Find their r, square it, then take 1/(1 − r²)",
   "",
   "vif-residuals-and-influence"
  ],
  [
   "\"Expected\" Y for given X values",
   "Put the values in the equation, include the intercept, and round only at the end",
   "",
   "vif-residuals-and-influence"
  ],
  [
   "Raw rows with coefficients, and R² asked",
   "Predict each row, then 1 − Residual SS / Total SS",
   "",
   "vif-residuals-and-influence"
  ],
  [
   "\"Direct effect\" of one X on Y",
   "Read its slope in the model that also holds the other X",
   "",
   "vif-residuals-and-influence"
  ]
 ],
 "cards": [
  {
   "id": "excel-regression-output-and-f-tests",
   "concept": [
    "excel-regression-output-and-f-tests"
   ],
   "title": "Fix n and k, then fill the cell",
   "idea": "Any blank sum of squares, mean square, F or adjusted R² follows from n, k, R² and Total SS. Models with the same Y and the same rows share one Total SS, so a readable output can complete a damaged one.",
   "spot": [
    "Blank or labelled cells such as Q1 in an output",
    "Sample size, sum of squares or adjusted R² asked",
    "A model p-value with statements about the Betas"
   ],
   "formula": "R^2_{adj} = 1-(1-\\htmlClass{nh-i1}{R^2})\\dfrac{\\htmlClass{nh-i2}{n}-1}{n-\\htmlClass{nh-i3}{k}-1}",
   "parts": [
    [
     "$R^2$",
     "explained share of the variation in Y",
     1
    ],
    [
     "$n$",
     "number of rows, Total df + 1",
     2
    ],
    [
     "$k$",
     "number of predictors in this model, without the intercept",
     3
    ]
   ],
   "keys": [
    [
     "Regression df",
     "$k$"
    ],
    [
     "Residual df",
     "$n-k-1$"
    ],
    [
     "Mean square",
     "SS divided by its own df"
    ],
    [
     "Residual SS",
     "$(1-R^2)\\times$ Total SS"
    ],
    [
     "Blank coefficient",
     "t Stat × standard error, or the midpoint of its 95% limits"
    ],
    [
     "Significance F below α",
     "Model is significant; at least one slope is non-zero"
    ]
   ],
   "tiny": {
    "ask": "A model with 3 predictors shows Total df 23 and R² = 0.60. What is its adjusted R²?",
    "answer": "0.54, because n = 24, Residual df = 20 and 1 − 0.40 × 23/20 = 0.54."
   },
   "trick": "Check that Regression and Residual entries add to the Total in both the df and SS columns, and that adjusted R² is below R².",
   "trap": "Using one model's predictor count for another model, or dropping the minus sign when t is negative.",
   "tone": 1,
   "drill": [
    "6406531852362",
    "6406531852367",
    "6406531852368",
    "6406531852363",
    "6406531852364",
    "6406531852365"
   ]
  },
  {
   "id": "vif-residuals-and-influence",
   "concept": [
    "vif-residuals-and-influence"
   ],
   "title": "Sort X-with-X from Y-with-X",
   "idea": "VIF and multicollinearity use only the predictors. Prediction, residuals and R² use Y and the fitted equation.",
   "spot": [
    "VIF or multicollinearity with a correlation matrix",
    "A small data table with fitted coefficients",
    "Direct effect of one variable on Y"
   ],
   "formula": "VIF = \\dfrac{1}{1-\\htmlClass{nh-i1}{R^2_{aux}}}",
   "parts": [
    [
     "$R^2_{aux}$",
     "R² from regressing one predictor on the others; for a pair it is $r^2$",
     1
    ]
   ],
   "keys": [
    [
     "Multicollinearity",
     "Predictors linearly related to each other"
    ],
    [
     "VIF = 1",
     "No overlap, the lowest possible value"
    ],
    [
     "VIF cutoff",
     "Use the one in the question; 5 and 10 are rules of thumb"
    ],
    [
     "Residual",
     "Observed y minus predicted ŷ"
    ],
    [
     "VIF of X1 in a full model",
     "Needs R² of X1 on all other X's, not one pair's r"
    ],
    [
     "Small Significance F, large row P-values",
     "Suspect multicollinearity"
    ]
   ],
   "tables": [
    {
     "title": "Direct or total effect",
     "head": [
      "Effect",
      "Read it from",
      "Includes the path through the other X?"
     ],
     "rows": [
      [
       "Direct",
       "slope in the multiple regression",
       "No"
      ],
      [
       "Total",
       "slope in the simple regression",
       "Yes"
      ],
      [
       "Indirect",
       "total minus direct",
       "Only that path"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Rent correlates 0.88 with area, and area correlates 0.60 with age of the building. Rent is the response. What is the VIF for area and age?",
    "answer": "1.56, because only the two predictors count: 1/(1 − 0.36)."
   },
   "trick": "For R² from raw rows, add three columns: ŷ, squared residual and squared gap from the mean of y. If the coefficients are a least-squares fit with an intercept on these same rows, the residuals should add to about 0.",
   "trap": "Forgetting to square r, or using a correlation that involves Y.",
   "tone": 2,
   "drill": [
    "6406531252849",
    "6406531252850",
    "6406531252851",
    "6406531043976",
    "6406531043977",
    "640653608996"
   ]
  }
 ]
};
  A.cheat["ba-logreg"] = {
 "lookup": [
  [
   "A list of cases with predicted and actual labels",
   "Mark the disagreeing rows, label each FP or FN, then divide",
   "",
   "classification-performance-metrics"
  ],
  [
   "\"precision of class 0\"",
   "Correct class 0 predictions over all class 0 predictions",
   "",
   "classification-performance-metrics"
  ],
  [
   "\"True Negatives\" for one class in a table of three or more",
   "Total − its row − its column + its diagonal cell",
   "",
   "classification-performance-metrics"
  ],
  [
   "A scenario asking for the most appropriate metric",
   "Costly miss: recall. Costly false alarm: precision",
   "",
   "classification-performance-metrics"
  ],
  [
   "Coefficients, inputs and a threshold",
   "Find the cut on z, compute each z, assign classes, then count",
   "",
   "logit-probability-and-odds-ratios"
  ],
  [
   "\"interpretation of the coefficient\"",
   "Log of odds change by β; odds multiply by e^β; reject a fixed change in probability",
   "",
   "logit-probability-and-odds-ratios"
  ],
  [
   "\"specificity\"",
   "TN over all actual negatives",
   "",
   "roc-curve-and-cutoff-evaluation"
  ],
  [
   "A ROC plot and \"AUC\"",
   "Add width × average height for each strip; skip vertical jumps",
   "",
   "roc-curve-and-cutoff-evaluation"
  ],
  [
   "Two cut-offs to compare",
   "Rebuild all four counts at each one, then compare the metric asked",
   "",
   "roc-curve-and-cutoff-evaluation"
  ]
 ],
 "cards": [
  {
   "id": "classification-performance-metrics",
   "concept": [
    "classification-performance-metrics"
   ],
   "title": "Fix the positive class, then pick the denominator",
   "idea": "Call the class in the question positive and count TP, FP, FN and TN for it. Precision divides TP by the predicted total, and recall divides TP by the actual total.",
   "spot": [
    "precision or recall of a named class",
    "how many False Negatives",
    "which metric is most appropriate"
   ],
   "formula": "\\text{Precision}=\\frac{\\htmlClass{nh-i1}{TP}}{\\htmlClass{nh-i1}{TP}+\\htmlClass{nh-i2}{FP}}\\qquad \\text{Recall}=\\frac{\\htmlClass{nh-i1}{TP}}{\\htmlClass{nh-i1}{TP}+\\htmlClass{nh-i3}{FN}}",
   "parts": [
    [
     "$TP$",
     "predicted as this class and really in it",
     1
    ],
    [
     "$FP$",
     "predicted as this class but not in it",
     2
    ],
    [
     "$FN$",
     "really in this class but predicted as another",
     3
    ]
   ],
   "keys": [
    [
     "Accuracy",
     "correct cases over all cases; the same whichever class is positive"
    ],
    [
     "Class 0 precision",
     "TN/(TN + FN), with class 1 as positive"
    ],
    [
     "Class 0 recall",
     "TN/(TN + FP), the same as specificity"
    ],
    [
     "TN for one of many classes",
     "total − row − column + diagonal cell"
    ],
    [
     "F1",
     "2PR/(P + R), using P and R of the same class"
    ],
    [
     "Metric choice",
     "costly miss: recall; costly false alarm: precision"
    ]
   ],
   "tables": [
    {
     "title": "Where the counts sit for one class",
     "head": [
      "Count",
      "Predicted in columns",
      "Predicted in rows"
     ],
     "rows": [
      [
       "FP",
       "rest of its column",
       "rest of its row"
      ],
      [
       "FN",
       "rest of its row",
       "rest of its column"
      ],
      [
       "Precision total",
       "column",
       "row"
      ],
      [
       "Recall total",
       "row",
       "column"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "With class 1 positive, TP = 18, FP = 6, FN = 12, TN = 24. What is the precision of class 0 in percent?",
    "answer": "66.67, because class 0 was predicted 24 + 12 = 36 times and 24 of those were right."
   },
   "trick": "Count the disagreeing rows first. Then check that the four cells add up to the number of cases.",
   "trap": "Reading the top left cell as TP. When class 0 is listed first, that cell is TN for class 1.",
   "tone": 1,
   "drill": [
    "6406531852375",
    "6406531852376",
    "6406531852377",
    "6406531852378",
    "6406531852379",
    "6406531852380"
   ]
  },
  {
   "id": "logit-probability-and-odds-ratios",
   "concept": [
    "logit-probability-and-odds-ratios"
   ],
   "title": "Convert the threshold to a cut on z",
   "idea": "Compute z for each row and predict class 1 when z is above the cut. To interpret β, add it to the log of odds or multiply the odds by $e^{\\beta}$.",
   "spot": [
    "interpretation of the coefficient",
    "values of β with a threshold",
    "log of odds"
   ],
   "formula": "\\htmlClass{nh-i1}{p}=\\frac{1}{1+e^{-\\htmlClass{nh-i2}{z}}}\\qquad z_{cut}=\\ln\\frac{\\htmlClass{nh-i3}{c}}{1-\\htmlClass{nh-i3}{c}}",
   "parts": [
    [
     "$p$",
     "probability of class 1",
     1
    ],
    [
     "$z$",
     "linear score, equal to the log of odds",
     2
    ],
    [
     "$c$",
     "threshold given in the question",
     3
    ]
   ],
   "keys": [
    [
     "Odds",
     "p/(1 − p), equal to e^z"
    ],
    [
     "Percent change in odds",
     "(e^β − 1) × 100 for one unit more of x"
    ],
    [
     "Cut on z",
     "threshold 0.5 gives 0; 0.4 gives −0.405; 0.6 gives 0.405"
    ],
    [
     "Learning type",
     "supervised, because the Y labels are known"
    ],
    [
     "Fitting method",
     "maximum likelihood"
    ],
    [
     "Decision boundary",
     "straight with plain inputs; curved if squared or product terms are added"
    ]
   ],
   "tiny": {
    "ask": "The coefficient on store visits is 0.3. How do the odds of buying change for one more visit?",
    "answer": "They rise by about 35%, because e^0.3 = 1.35 multiplies the odds."
   },
   "trick": "If the log of odds statement and the matching odds statement are both offered, both are true, so pick the option that includes both.",
   "trap": "Saying the probability changes by β. The change in p depends on where p starts.",
   "tone": 2,
   "drill": [
    "6406532128455",
    "6406532128456",
    "6406532128450",
    "6406532128451",
    "6406532128452",
    "6406532128453"
   ]
  },
  {
   "id": "roc-curve-and-cutoff-evaluation",
   "concept": [
    "roc-curve-and-cutoff-evaluation"
   ],
   "title": "Recount at the cut-off, then add strips",
   "idea": "Apply the stated cut-off, count the four cells, and compute the rates from the actual totals. For the AUC, cut the area at every change in FPR and add the strips.",
   "spot": [
    "sensitivity or specificity at a cut-off",
    "Area Under the Curve",
    "which cut-off is better"
   ],
   "formula": "\\htmlClass{nh-i1}{TPR}=\\frac{TP}{TP+FN}\\qquad \\htmlClass{nh-i2}{FPR}=\\frac{FP}{FP+TN}",
   "parts": [
    [
     "$TPR$",
     "height on the ROC plot, same as sensitivity",
     1
    ],
    [
     "$FPR$",
     "distance across, same as 1 − specificity",
     2
    ]
   ],
   "keys": [
    [
     "Start and end",
     "(0, 0) when nothing is called positive; (1, 1) when everything is"
    ],
    [
     "AUC = 0.5",
     "no better than guessing, the diagonal"
    ],
    [
     "AUC = 1",
     "every positive scored above every negative"
    ],
    [
     "AUC meaning",
     "chance that a random positive outscores a random negative"
    ],
    [
     "New cut-off",
     "moves the point along the curve; the AUC stays"
    ]
   ],
   "tiny": {
    "ask": "A ROC curve joins (0, 0), (0.2, 0.6) and (1, 1) with straight lines. What is the AUC?",
    "answer": "0.70, from 0.2 × 0.3 = 0.06 plus 0.8 × 0.8 = 0.64, using average heights."
   },
   "trick": "Check that the strip widths add to 1. An AUC above 1 is always an arithmetic slip.",
   "trap": "Entering FPR when specificity is asked. The two add to 100%, so subtract from 100.",
   "tone": 3,
   "drill": [
    "6406531252877",
    "6406531252878",
    "6406531252879",
    "6406531252880",
    "6406531252881",
    "6406531043993"
   ]
  }
 ]
};
  A.cheat["ba-timeseries"] = {
 "lookup": [
  [
   "\"share of each product\" within each city or store",
   "Draw one pie per city or store, with products as slices",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "\"primary message\" of a panelled line chart",
   "Read the x-axis, then pick the statement that covers every panel, not one point",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "\"expected frequency\" under a uniform claim",
   "Multiply n by bin width over range and keep the decimals",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "Raw values, bin limits and \"test statistic\"",
   "Tally each bin, checking which side owns the limit, then add squared gap over expected for all bins",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "\"normal or not\" with no mean or SD stated",
   "Take bins minus 3 as the degrees of freedom",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "Bins merged before the test",
   "Recount the bins after merging, then find df",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "\"3-month moving average forecast\"",
   "Average the three actual values just before the target month, leaving out the month itself",
   "",
   "seasonality-trend-and-accuracy"
  ],
  [
   "\"mean absolute error\" of forecasts",
   "Drop the signs of actual minus forecast, then average over the months that have a forecast",
   "",
   "seasonality-trend-and-accuracy"
  ]
 ],
 "cards": [
  {
   "id": "seasonality-trend-and-accuracy",
   "concept": [
    "seasonality-trend-and-accuracy"
   ],
   "title": "Name the job, then run its routine",
   "idea": "A chart question is settled by the message, a shape question by observed against expected bin counts, and a forecast by the latest known values.",
   "spot": [
    "\"most appropriate visualization\" or \"primary message\"",
    "\"goodness of fit\" with a table of bins",
    "\"moving average\" or \"forecast for next month\""
   ],
   "formula": "\\chi^2=\\sum\\frac{(\\htmlClass{nh-i1}{O}-\\htmlClass{nh-i2}{E})^2}{E},\\quad E=\\htmlClass{nh-i3}{n}\\times\\frac{\\text{bin width}}{\\text{range}}\\ \\text{(uniform)}",
   "parts": [
    [
     "$O$",
     "values actually counted in the bin",
     1
    ],
    [
     "$E$",
     "count the claimed shape predicts for the bin",
     2
    ],
    [
     "$n$",
     "total number of values",
     3
    ]
   ],
   "keys": [
    [
     "Pie",
     "shares of one total; draw one pie for each total"
    ],
    [
     "Line",
     "change over time, with time on the x-axis"
    ],
    [
     "Bar",
     "compare the size of amounts"
    ],
    [
     "Histogram",
     "spread of one numeric variable over ranges"
    ],
    [
     "Trend",
     "a long-run rise or fall"
    ],
    [
     "Seasonality",
     "a pattern that returns at the same point of each cycle"
    ]
   ],
   "tables": [
    {
     "title": "Degrees of freedom with k bins",
     "head": [
      "Claim",
      "Estimated",
      "df"
     ],
     "rows": [
      [
       "Uniform, range given",
       "nothing",
       "k − 1"
      ],
      [
       "Poisson or exponential",
       "mean",
       "k − 2"
      ],
      [
       "Normal",
       "mean and SD",
       "k − 3"
      ],
      [
       "Normal, both stated",
       "nothing",
       "k − 1"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "30 values are tested for a uniform shape on 0 to 120 using bins of width 20. What are the expected count per bin and the df?",
    "answer": "Expected 5 and df 5: $30 \\times 20/120 = 5$, and 6 bins minus 1 with nothing estimated."
   },
   "trick": "Check that observed and expected counts each add to $n$, then confirm the statistic with $\\sum O^2/E - n$.",
   "trap": "Dropping an empty bin. It still adds its full expected count to chi-square.",
   "tone": 1,
   "drill": [
    "640653358332",
    "640653358333",
    "640653358334",
    "640653358335",
    "640653358336"
   ]
  }
 ]
};
  A.cheat["ba-dea"] = {
 "lookup": [
  [
   "\"objective function\" for a unit",
   "Maximise that unit's outputs times its y weights; leave inputs out",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "\"type constraint\"",
   "Set that unit's inputs times its x weights equal to 1",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "\"which is not a constraint\"",
   "Check each line: numbers from one table row, weights ending in the scored unit, output at most input",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "Scatter of two outputs, \"economic frontier\"",
   "Trace the upper-right edge and drop units inside the joining lines",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "Scatter or table of two inputs with equal output",
   "Trace the lower-left edge",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "\"reference units for\" an inefficient unit",
   "Find the neighbouring frontier units whose y/x ratios surround its ratio; on a cropped chart use the actual axis values and draw the line from (0, 0), not from the chart corner",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "Dual values and \"how much will the output be\"",
   "Dual times output, add, divide by the efficiency",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "While solving one unit's LP, other units show efficiency 1 or less",
   "Those at 1 are the reference units; those below 1 are not used",
   "",
   "dea-efficiency-and-dmu-formulation"
  ],
  [
   "One input and one output, \"most efficient\"",
   "Compute output ÷ input for each unit; the highest rate wins, the lowest is least efficient",
   "",
   "dea-efficiency-and-dmu-formulation"
  ]
 ],
 "cards": [
  {
   "id": "dea-efficiency-and-dmu-formulation",
   "concept": [
    "dea-efficiency-and-dmu-formulation"
   ],
   "title": "Sort inputs from outputs, then score, plot or scale",
   "idea": "A unit's efficiency is its weighted outputs over its weighted inputs, with a maximum of 1. Units at 1 form the frontier, and an inefficient unit copies a mix of its reference units.",
   "spot": [
    "objective function or type constraint for a unit",
    "economic frontier or reference units",
    "dual values, HCU, how much will the output be"
   ],
   "formula": "\\text{target} = \\frac{\\htmlClass{nh-i1}{\\lambda_a} \\htmlClass{nh-i2}{O_a} + \\lambda_b O_b}{\\htmlClass{nh-i3}{E}}",
   "parts": [
    [
     "$\\lambda_a$",
     "dual value of a reference unit",
     1
    ],
    [
     "$O_a$",
     "that reference unit's output",
     2
    ],
    [
     "$E$",
     "efficiency of the scored unit",
     3
    ]
   ],
   "keys": [
    [
     "Productive efficiency",
     "output relative to input; also called technical efficiency"
    ],
    [
     "$x_{ik}$, $y_{jk}$",
     "weight on input $i$, weight on output $j$, both in unit $k$'s LP"
    ],
    [
     "When LP works",
     "the weighted input is fixed at 1, so the ratio becomes linear"
    ],
    [
     "Efficiency 1 or below 1",
     "on the frontier, or inefficient"
    ],
    [
     "Reference unit",
     "non-zero dual; in the scored unit's LP its own ratio equals 1"
    ],
    [
     "HCU",
     "hypothetical composite unit: the mix of reference units, found on the frontier along the line from the origin"
    ]
   ],
   "tables": [
    {
     "title": "What is shared decides everything",
     "head": [
      "",
      "Same input, two outputs",
      "Same output, two inputs"
     ],
     "rows": [
      [
       "Objective",
       "$y_{1k}O_1 + y_{2k}O_2$",
       "$y_{1k}O$"
      ],
      [
       "Type constraint",
       "$x_{1k}I = 1$",
       "$x_{1k}I_1 + x_{2k}I_2 = 1$"
      ],
      [
       "Frontier",
       "upper-right edge",
       "lower-left edge"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "All units have equal inputs. An inefficient unit has duals 0.24 on Unit 1 (output 500) and 0.56 on Unit 3 (output 300). What is its target output?",
    "answer": "360: the efficiency is 0.24 + 0.56 = 0.80, the weighted sum is 120 + 168 = 288, and 288 ÷ 0.80 = 360."
   },
   "trick": "With equal inputs, the target must lie between the two reference outputs, nearer the one with the larger dual. For a reference pair, compare $y/x$ ratios instead of drawing.",
   "trap": "Stopping at the weighted sum without dividing by the efficiency. In the LP, the matching slip is changing the weights' second subscript from line to line.",
   "tone": 1,
   "drill": [
    "6406532128439",
    "6406532128440",
    "6406532128441",
    "6406532128442",
    "6406532128443",
    "6406532128444"
   ]
  }
 ]
};
  A.cheat["ba-lp"] = {
 "lookup": [
  [
   "\"How many decision variables\" in the primal",
   "Count products, make and buy separately, plus each resource whose hours can be extended",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "\"How many constraints\", leaving out non-negativity",
   "Count one row per limit, two per exact limit, and expand any \"for each\" line",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "\"How many decision variables in the dual\"",
   "Give the number of primal rows after splitting",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "\"How many constraints in the dual\"",
   "Give the number of primal variables",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "A plan, then \"dual variables with value 0\" or \"non-zero\"",
   "Zero: count slack rows. Non-zero: count tight rows, both halves of an exact limit",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "A plan, then \"feasible\"",
   "Test every row in its own units, number or rupees; one failure means not feasible",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "A plan, then \"objective function value\"",
   "Add profit times quantity, then subtract purchase and extra-hour costs",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "Profit change per extra unit of a resource in Solver's report",
   "Answer shadow price; it is 0 if the resource has slack",
   "",
   "lp-formulation-and-solver-analysis"
  ],
  [
   "Demand falls with price, \"maximize revenue\" or \"profit\"",
   "Revenue: half the zero-demand price. Profit: add half the unit cost",
   "",
   "lp-formulation-and-solver-analysis"
  ]
 ],
 "cards": [
  {
   "id": "lp-formulation-and-solver-analysis",
   "concept": [
    "lp-formulation-and-solver-analysis"
   ],
   "title": "Build the ≤ table, then read off every answer",
   "idea": "Put the problem in max form with ≤ rows and variables ≥ 0. Its columns give the variables, its rows give the dual variables, and used against limit tells you feasible, slack or tight.",
   "spot": [
    "\"standard form of the primal\" or \"dual\" with a count",
    "a plan with quantities, then \"feasible\" or \"objective function value\"",
    "demand given as a line in price, then \"maximize profit\""
   ],
   "formula": "P^* = \\frac{1}{2}\\left(\\frac{\\htmlClass{nh-i1}{a}}{\\htmlClass{nh-i2}{b}} + \\htmlClass{nh-i3}{c}\\right)",
   "parts": [
    [
     "$a$",
     "demand when the price is 0",
     1
    ],
    [
     "$b$",
     "units of demand lost per rupee of price",
     2
    ],
    [
     "$c$",
     "cost of one unit; 0 when maximising revenue",
     3
    ]
   ],
   "keys": [
    [
     "Decision variable",
     "A quantity the firm sets; make and buy are two, buyable extra hours are one more"
    ],
    [
     "Binding (tight) row",
     "Used equals limit, so slack is 0"
    ],
    [
     "Shadow price",
     "Change in best profit for one more unit of a resource; it is the dual variable"
    ],
    [
     "Dual of a max, ≤ primal",
     "Min objective, ≥ rows, variables ≥ 0"
    ],
    [
     "Dual objective coefficients",
     "Primal right sides, with −b for a flipped row"
    ],
    [
     "Dual right sides",
     "Primal profits, with a minus sign for a cost"
    ]
   ],
   "tables": [
    {
     "title": "What each wording adds",
     "head": [
      "Wording",
      "Primal rows",
      "Dual objective coefficient"
     ],
     "rows": [
      [
       "At most b",
       "1",
       "b"
      ],
      [
       "At least b",
       "1",
       "−b"
      ],
      [
       "Exactly b, never idle",
       "2",
       "b and −b"
      ],
      [
       "At most a share of the total",
       "1",
       "0"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A max problem has 4 products, 3 at-most limits and 1 machine that must be fully used. How many variables and rows does the dual have?",
    "answer": "5 variables and 4 rows: the full-use limit splits, so 3 + 2 = 5 primal rows, and the 4 products give 4 dual rows."
   },
   "trick": "Beside each row write its right side and its slack. Check that zeros plus non-zeros equals the number of primal rows.",
   "trap": "Counting an exact limit as one row, or leaving the cost of extra hours out of the objective.",
   "tone": 1,
   "drill": [
    "6406532128475",
    "6406532128472",
    "6406532128473",
    "6406532128474",
    "6406532128477",
    "6406531852372"
   ]
  }
 ]
};
  A.cheat["ba-conjoint"] = {
 "lookup": [
  [
   "\"Upgrades from\" one level to another",
   "New part worth minus old, with 0 for a level missing from the table",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "\"Weightage\" or importance of an attribute",
   "Its range divided by the sum of all ranges, times 100",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "A negative coefficient in the table",
   "List all levels with the base 0, then take highest minus lowest",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "Number of products and attributes, asks for pairs",
   "Use $n(n-1)/2$ with products only",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "Levels of each attribute, asks how many options to rate or rank",
   "Multiply the numbers of levels",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "A diagram with O1, O2 and an ideal point x",
   "Find the smaller distance and name that product as preferred",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "\"Objective function\" with pairwise judgments",
   "Minimise poorness of fit, the same as minimising violations",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "Data format for the regression approach",
   "A rating or rank for each product, not pairwise choices",
   "",
   "part-worth-utility-and-attribute-importance"
  ],
  [
   "A budget to spend on separate features",
   "Menu-based, even if only one feature is picked",
   "",
   "part-worth-utility-and-attribute-importance"
  ]
 ],
 "cards": [
  {
   "id": "part-worth-utility-and-attribute-importance",
   "concept": [
    "part-worth-utility-and-attribute-importance"
   ],
   "title": "Take ranges for weights, distances for pairs",
   "idea": "A regression table gives part worths: subtract two levels for an upgrade, and divide an attribute's range by the total range for its weight. With pairwise data, the product nearer the ideal point should be the preferred one, and the model minimises the violations.",
   "spot": [
    "Upgrades from one level to another",
    "Weightage of an attribute in percent",
    "Pairwise comparisons or an ideal product"
   ],
   "formula": "\\htmlClass{nh-i1}{W_A} = \\dfrac{\\htmlClass{nh-i2}{\\max_A - \\min_A}}{\\htmlClass{nh-i3}{\\sum (\\max - \\min)}} \\times 100",
   "parts": [
    [
     "$W_A$",
     "weight of attribute A in percent",
     1
    ],
    [
     "$\\max_A - \\min_A$",
     "range of part worths in A, with the base level as 0",
     2
    ],
    [
     "$\\sum (\\max - \\min)$",
     "total of the ranges of all attributes",
     3
    ]
   ],
   "keys": [
    [
     "Part worth",
     "utility of one level of one attribute, also called level utility"
    ],
    [
     "Base level",
     "the level missing from the output, with part worth 0"
    ],
    [
     "Pairs",
     "$n(n-1)/2$ for $n$ products, whatever the number of attributes"
    ],
    [
     "Objective",
     "minimise poorness of fit, which is the total violation of stated preferences"
    ],
    [
     "Regression data",
     "a rating or rank for each product, with levels coded 0 or 1"
    ],
    [
     "Optimisation data",
     "pairwise preferences, with continuous attribute values"
    ]
   ],
   "tables": [
    {
     "title": "Which conjoint type?",
     "head": [
      "Type",
      "What the person does"
     ],
     "rows": [
      [
       "Menu-based",
       "Picks separate features, often within a budget"
      ],
      [
       "Choice-based",
       "Picks one complete product from a set"
      ],
      [
       "Full profile",
       "Rates or ranks complete products"
      ],
      [
       "Adaptive",
       "Answers questions that depend on earlier answers"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Water purifier coefficients: Brand 0.8 and 1.5, Capacity 1.1 and 3.5, Wall mount -1.0. Each attribute also has one base level. What is the weight of Capacity in %?",
    "answer": "58.33, because the ranges are 1.5, 3.5 and 0 - (-1.0) = 1.0, and 3.5 / 6.0 = 0.5833."
   },
   "trick": "If all coefficients are positive, add only the largest one from each attribute to get the denominator. All the weights must then total 100.",
   "trap": "Using a level's coefficient as the upgrade value when the starting level is not the base. Subtract the starting level's part worth first.",
   "tone": 1,
   "drill": [
    "6406532128461",
    "6406532128459",
    "6406532128458",
    "6406531852384",
    "6406531852385",
    "6406531852386"
   ]
  }
 ]
};
})();
