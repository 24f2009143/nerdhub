/* Cheat sheet for BDM End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["bd-econ"] = {
 "lookup": [
  [
   "\"Income rises\" and a normal or inferior good",
   "Normal: demand right. Inferior: demand left.",
   "",
   "supply-demand-curves-and-equilibrium"
  ],
  [
   "Income, price and quantity in a table, revenue change asked",
   "Multiply price by quantity in both rows, then divide the change by old revenue.",
   "",
   "supply-demand-curves-and-equilibrium"
  ],
  [
   "Old price, new price and an absolute elasticity",
   "Percentage quantity change is elasticity times percentage price change, in the opposite direction.",
   "",
   "price-and-income-elasticity-calculation"
  ],
  [
   "\"Units used to measure\" price or quantity in elasticity",
   "Neither matters, because percentages have no units.",
   "",
   "price-and-income-elasticity-calculation"
  ],
  [
   "Unnamed curves beside a cost table",
   "Compute ATC and MC at two outputs and match the heights.",
   "",
   "cost-curves-and-atc-avc-mc-analysis"
  ],
  [
   "Graphs of ATC and AVC to choose from",
   "Pick ATC above AVC with a gap that narrows as output grows.",
   "",
   "cost-curves-and-atc-avc-mc-analysis"
  ],
  [
   "Wages, rent or labour between firms and households",
   "Factor market: firms pay, households supply.",
   "",
   "circular-flow-and-economic-indicators"
  ],
  [
   "A maximum or minimum price set by the government",
   "Find equilibrium, then test whether the limit forbids it.",
   "",
   "price-controls-taxes-and-ppf"
  ],
  [
   "A disaster cuts supply at every price",
   "Subtract the loss from the supply equation and solve again.",
   "",
   "supply-shock-and-equilibrium-case-study"
  ]
 ],
 "cards": [
  {
   "id": "supply-demand-curves-and-equilibrium",
   "concept": [
    "supply-demand-curves-and-equilibrium"
   ],
   "title": "Name the cause, then shift one curve",
   "idea": "A good's own price only moves you along its curves. Income, tastes, related goods and sellers' conditions shift a curve and change the equilibrium.",
   "spot": [
    "What happens to the demand curve when...",
    "Income and quantity given in a table",
    "Type of good asked"
   ],
   "keys": [
    [
     "Law of demand",
     "Price up, quantity demanded down"
    ],
    [
     "Law of supply",
     "Price up, quantity supplied up"
    ],
    [
     "Normal good",
     "Income up, demand up"
    ],
    [
     "Inferior good",
     "Income up, demand down"
    ],
    [
     "Substitute gets dearer",
     "This good's demand shifts right"
    ],
    [
     "Complement gets dearer",
     "This good's demand shifts left"
    ]
   ],
   "tables": [
    {
     "title": "Shift to result",
     "head": [
      "Shift",
      "Price",
      "Quantity"
     ],
     "rows": [
      [
       "Demand right",
       "Up",
       "Up"
      ],
      [
       "Demand left",
       "Down",
       "Down"
      ],
      [
       "Supply right",
       "Down",
       "Up"
      ],
      [
       "Supply left",
       "Up",
       "Down"
      ],
      [
       "Both right",
       "Depends on sizes",
       "Up"
      ],
      [
       "Both left",
       "Depends on sizes",
       "Down"
      ],
      [
       "Demand right, supply left",
       "Up",
       "Depends on sizes"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Shared bus rides are an inferior good. Incomes in the town fall. What happens to the fare and the number of rides?",
    "answer": "Both rise: lower income shifts demand for an inferior good right."
   },
   "trick": "Demand shifts move price and quantity the same way; supply shifts move them opposite ways.",
   "trap": "Shifting the demand curve because the good's own price changed.",
   "tone": 1,
   "drill": [
    "6406531415684",
    "6406531231169",
    "6406531231177",
    "6406531231178",
    "640653902632",
    "640653816209"
   ]
  },
  {
   "id": "price-and-income-elasticity-calculation",
   "concept": [
    "price-and-income-elasticity-calculation"
   ],
   "title": "Divide percent by percent on old values",
   "idea": "Take each change as a percentage of its starting value, then put quantity over its cause. Given the elasticity, multiply it by the price change to recover the quantity change.",
   "spot": [
    "Price elasticity of demand asked",
    "Absolute elasticity given, quantity ratio asked",
    "Percentage changes in price and quantity"
   ],
   "formula": "\\htmlClass{nh-i1}{|E|} = \\frac{\\htmlClass{nh-i2}{\\%\\Delta Q}}{\\htmlClass{nh-i3}{\\%\\Delta P}}",
   "parts": [
    [
     "$|E|$",
     "price elasticity, sign dropped",
     1
    ],
    [
     "$\\%\\Delta Q$",
     "change in quantity over old quantity",
     2
    ],
    [
     "$\\%\\Delta P$",
     "change in price over old price",
     3
    ]
   ],
   "keys": [
    [
     "Above 1, below 1, equal to 1",
     "Elastic, inelastic, unit elastic"
    ],
    [
     "Horizontal demand",
     "Infinite price elasticity"
    ],
    [
     "Vertical demand",
     "Zero price elasticity"
    ],
    [
     "Income elasticity",
     "Negative: inferior; 0 to 1: necessity; above 1: luxury"
    ],
    [
     "Cross-price elasticity",
     "Positive: substitutes; negative: complements"
    ],
    [
     "Units",
     "In elasticity questions, neither price units nor quantity units matter"
    ]
   ],
   "tiny": {
    "ask": "A price rises from ₹50 to ₹60 and sales fall from 400 to 340 units. Find the price elasticity.",
    "answer": "0.75, inelastic: quantity falls 15% while price rises 20%."
   },
   "trick": "If quantity changes by a bigger percentage than price, the answer must be above 1.",
   "trap": "Dividing by the new value, or adding the quantity change when the price went up.",
   "tone": 2,
   "drill": [
    "640653609570",
    "640653566199",
    "640653563934",
    "640653454830",
    "640653454832",
    "640653357103"
   ]
  },
  {
   "id": "cost-curves-and-atc-avc-mc-analysis",
   "concept": [
    "cost-curves-and-atc-avc-mc-analysis"
   ],
   "title": "Match curves by computing two points",
   "idea": "Find total cost in each row, then compute ATC and MC and compare them with the plotted heights. A curve that fits no calculation is none of these.",
   "spot": [
    "Curve-A represents...",
    "Fixed cost and variable cost per unit in a table",
    "ATC and AVC graphs to choose from"
   ],
   "formula": "\\htmlClass{nh-i1}{MC} = \\frac{\\htmlClass{nh-i2}{\\Delta TC}}{\\htmlClass{nh-i3}{\\Delta Q}}",
   "parts": [
    [
     "$MC$",
     "cost of one extra unit",
     1
    ],
    [
     "$\\Delta TC$",
     "change in total cost",
     2
    ],
    [
     "$\\Delta Q$",
     "change in units",
     3
    ]
   ],
   "keys": [
    [
     "AVC",
     "The per-unit variable cost, U shape"
    ],
    [
     "ATC",
     "Fixed cost per unit plus AVC, always above AVC"
    ],
    [
     "ATC minus AVC",
     "Fixed cost per unit, narrows with output"
    ],
    [
     "MC",
     "Cuts AVC and ATC at their lowest points"
    ],
    [
     "MR",
     "Flat at the selling price if all units sell at it"
    ],
    [
     "Best output, no price given",
     "Where ATC is lowest"
    ]
   ],
   "tiny": {
    "ask": "Fixed cost is ₹600. Variable cost per unit is ₹12 at 20 units and ₹11 at 30 units. Find MC between them.",
    "answer": "₹9: variable cost goes from 240 to 330, so 90 ÷ 10."
   },
   "trick": "Fixed cost cancels in MC, so use total variable cost alone.",
   "trap": "Choosing the output with the lowest MC as the best one.",
   "tone": 3,
   "drill": [
    "640653609569",
    "640653358291",
    "640653357104",
    "640653357106",
    "640653357107",
    "640653357108"
   ]
  },
  {
   "id": "circular-flow-and-economic-indicators",
   "concept": [
    "circular-flow-and-economic-indicators"
   ],
   "title": "Follow the payment, date the turn",
   "idea": "Payments for labour, land and capital belong to the factor market; payments for products belong to the goods market. An indicator is classed by whether it turns before, with or after the recession.",
   "spot": [
    "What do firms provide to the factor market",
    "Role of the government in the flow",
    "Recession quarters beside another series"
   ],
   "keys": [
    [
     "Firms to households",
     "Wages, rent and interest for factors"
    ],
    [
     "Intermediaries",
     "Retail and wholesale; move goods, do not make them"
    ],
    [
     "Government",
     "Moderator and participant"
    ],
    [
     "Leading, coincident, lagging",
     "Turns before, with, after; unemployment lags"
    ],
    [
     "PMI",
     "Private; above 50 is growth"
    ],
    [
     "Economic Census",
     "Government; every household, once in ten years (course version)"
    ]
   ],
   "tiny": {
    "ask": "A recession starts in Q1 of Year 5. Cement orders began falling in Q3 of Year 4. Classify cement orders.",
    "answer": "Leading by 2 quarters: 21 − 19 = 2."
   },
   "trick": "Convert each date to 4 × year + quarter, then subtract the indicator from the recession.",
   "trap": "Accepting a choice that says the government is only a regulator or only a consumer.",
   "tone": 4,
   "drill": [
    "6406532136099",
    "6406531862161",
    "6406531404883",
    "6406531043442",
    "6406531043444",
    "640653902630"
   ]
  },
  {
   "id": "price-controls-taxes-and-ppf",
   "concept": [
    "price-controls-taxes-and-ppf"
   ],
   "title": "Check which side of equilibrium",
   "idea": "Find the equilibrium first. A limit changes the market only when it forbids that price.",
   "spot": [
    "Price ceiling or floor imposed",
    "Demand and supply listed at several prices",
    "Points on or inside a frontier"
   ],
   "keys": [
    [
     "Ceiling below equilibrium",
     "Shortage: demanded minus supplied"
    ],
    [
     "Floor above equilibrium",
     "Surplus: supplied minus demanded"
    ],
    [
     "Limit on the other side",
     "No effect"
    ],
    [
     "Per-unit tax on sellers",
     "Supply shifts left; buyers pay more, sellers keep less"
    ],
    [
     "PPF",
     "On it: efficient; inside: waste; outside: out of reach"
    ],
    [
     "Move along PPF",
     "The good given up is the opportunity cost"
    ]
   ],
   "tiny": {
    "ask": "Demand is $Q = 120 - 2P$ and supply is $Q = 4P$. A price floor of ₹25 is set. What results?",
    "answer": "A surplus of 30: equilibrium is ₹20, and at ₹25 supply is 100 against demand of 70."
   },
   "trick": "In a table, equilibrium lies where demanded minus supplied changes sign.",
   "trap": "Assuming every ceiling causes a shortage, even one above equilibrium.",
   "tone": 5,
   "drill": [
    "6406532136100"
   ]
  },
  {
   "id": "supply-shock-and-equilibrium-case-study",
   "concept": [
    "supply-shock-and-equilibrium-case-study"
   ],
   "title": "Rewrite supply, solve again",
   "idea": "A shock that removes units at every price lowers the supply equation by that amount. Demand stays put, so price rises and quantity falls by less than the units lost.",
   "spot": [
    "Flood, strike or crop failure",
    "Supply falls by a fixed amount at every price",
    "New equilibrium price asked"
   ],
   "keys": [
    [
     "At the old price",
     "A shortage equal to the units removed"
    ],
    [
     "At the new price",
     "Price higher, quantity lower"
    ],
    [
     "Demand also falls",
     "Quantity falls further; price depends on sizes"
    ]
   ],
   "tiny": {
    "ask": "Demand is $Q = 90 - P$ and supply is $Q = 2P$. A strike removes 15 units at every price. Find the new price and quantity.",
    "answer": "₹35 and 55 units, from $90 - P = 2P - 15$; before the strike it was ₹30 and 60."
   },
   "trick": "Put the new price in both equations; the two quantities must agree.",
   "trap": "Subtracting the full loss from the old quantity and leaving the price unchanged.",
   "tone": 1,
   "drill": ["640653357114"]
  }
 ]
};
  A.cheat["bd-data"] = {
 "lookup": [
  [
   "\"Which part contributed most to the change?\"",
   "Compute each change and choose a waterfall chart",
   "",
   "chart-selection-and-dashboard-reading"
  ],
  [
   "Line swings sharply and the axis starts near the data",
   "Work out the % change and point out the axis first",
   "",
   "chart-selection-and-dashboard-reading"
  ],
  [
   "Shares over time, and the total also grew",
   "Choose a stacked area with absolute values",
   "",
   "chart-selection-and-dashboard-reading"
  ],
  [
   "\"Non-government source\"",
   "Pick CMIE",
   "",
   "government-private-sources-and-sampling"
  ],
  [
   "A pattern flips inside a subgroup",
   "Name Simpson's paradox and report by group",
   "",
   "distributions-outliers-and-simpson-paradox"
  ],
  [
   "\"Secure area\" on a revenue and volume plot",
   "Take both high-revenue quadrants",
   "",
   "scatter-bubble-and-quadrant-plots"
  ],
  [
   "Left join output is larger than the left table",
   "Say the right table repeats a matching ID",
   "",
   "sql-joins-tidy-data-and-data-quality"
  ],
  [
   "One category written in several ways, total too low",
   "Compare the loss with the blanks; if larger, answer consistency",
   "",
   "sql-joins-tidy-data-and-data-quality"
  ],
  [
   "Falling bars with a cumulative % line",
   "Count bars to 80% and divide by all bars",
   "",
   "pareto-chart-and-80-20-interpretation"
  ]
 ],
 "cards": [
  {
   "id": "chart-selection-and-dashboard-reading",
   "concept": [
    "chart-selection-and-dashboard-reading"
   ],
   "title": "Name what must be seen, then check the scale",
   "idea": "The purpose fixes the chart. A dashboard claim stands only if the axis, the totals and the measured variables support it.",
   "spot": [
    "which chart best shows",
    "the y-axis does not start at 0",
    "which inference is reasonable"
   ],
   "keys": [
    [
     "Lead indicator",
     "Hints at the future: enquiries, bookings"
    ],
    [
     "Lag indicator",
     "Reports the past: revenue, profit"
    ],
    [
     "100% stacked",
     "Shares only, total hidden"
    ],
    [
     "Cut axis",
     "Makes a small change look large"
    ],
    [
     "Safe inference",
     "Fits every fact and says may, not proves"
    ]
   ],
   "tables": [
    {
     "title": "Purpose to chart",
     "head": [
      "Reader must see",
      "Chart"
     ],
     "rows": [
      [
       "Trend over time",
       "Line"
      ],
      [
       "Categories compared",
       "Bar"
      ],
      [
       "Relation of two numbers",
       "Scatter"
      ],
      [
       "Parts of a change",
       "Waterfall"
      ],
      [
       "Shares and total over time",
       "Stacked area or bar, absolute values"
      ],
      [
       "Few parts of one total",
       "Pie"
      ],
      [
       "Spread of one number",
       "Histogram"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A brand's share falls from 50% to 40% while its market grows from ₹60 crore to ₹90 crore. Did its sales fall?",
    "answer": "No. Sales rose from ₹30 crore to ₹36 crore, because the market grew faster than the share fell."
   },
   "trick": "For a cut axis, divide the range by the lowest value. A result of a few percent means the swings come from the scale.",
   "trap": "Answering a growth question with a chart of this year's level. The largest region may have added little.",
   "tone": 1,
   "drill": [
    "6406532136104",
    "6406532136108",
    "6406531862165",
    "6406531852333",
    "6406531862180",
    "6406531862181"
   ]
  },
  {
   "id": "government-private-sources-and-sampling",
   "concept": [
    "government-private-sources-and-sampling"
   ],
   "title": "Sort sources by owner, coverage and count",
   "idea": "Ask who runs it, what it covers, and whether it counts all or samples. If the need is both complete and recent, combine two sources.",
   "spot": [
    "non-government source",
    "covers every household",
    "homogeneous regions"
   ],
   "keys": [
    [
     "Homogeneous regions",
     "Areas with similar homes, grouped so the sample has less bias"
    ],
    [
     "Panel",
     "Same homes over several periods"
    ],
    [
     "Cross-section",
     "Many homes in one period"
    ],
    [
     "Not survey data",
     "Share prices and rainfall, which are recorded"
    ],
    [
     "Recall bias",
     "Memory errors from asking about a long past period"
    ],
    [
     "IIP",
     "Monthly index of industrial quantity, not value"
    ]
   ],
   "tables": [
    {
     "title": "Five sources",
     "head": [
      "Source",
      "Run by",
      "Covers",
      "Count"
     ],
     "rows": [
      [
       "Census",
       "Government",
       "All households",
       "Full, every 10 years"
      ],
      [
       "Economic Census",
       "Government",
       "Business establishments",
       "Full"
      ],
      [
       "ASI",
       "Government",
       "Factories",
       "Full, in this course"
      ],
      [
       "NSS",
       "Government",
       "Households",
       "Sample"
      ],
      [
       "CMIE",
       "Private",
       "Same households in waves",
       "Sample"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Which source can show whether the same family's spending rose between two waves?",
    "answer": "CMIE Consumer Pyramids, because it returns to the same homes. NSS picks new homes each round."
   },
   "trick": "If a choice list has CMIE and asks for non-government, take CMIE.",
   "trap": "Picking the Economic Census or ASI for household spending. They cover establishments and factories.",
   "tone": 2,
   "drill": [
    "6406532136103",
    "6406531404885",
    "640653902634",
    "640653902635",
    "640653816225",
    "640653697015"
   ]
  },
  {
   "id": "distributions-outliers-and-simpson-paradox",
   "concept": [
    "distributions-outliers-and-simpson-paradox"
   ],
   "title": "Split the average and limit the claim",
   "idea": "An overall number can hide groups that behave differently. Segment it, weight by size, and treat a link as a link only.",
   "spot": [
    "reverses for a subset",
    "two peaks",
    "if we push everyone to"
   ],
   "formula": "\\bar{x} = \\frac{\\sum \\htmlClass{nh-i1}{w_i}\\,\\htmlClass{nh-i2}{x_i}}{\\sum \\htmlClass{nh-i1}{w_i}}",
   "parts": [
    [
     "$w_i$",
     "size or importance of group i",
     1
    ],
    [
     "$x_i$",
     "average of group i",
     2
    ]
   ],
   "keys": [
    [
     "Simpson's paradox",
     "A trend reverses inside groups"
    ],
    [
     "Bimodal",
     "Two peaks, two distinct groups"
    ],
    [
     "Outlier",
     "A far-off value that pulls the mean"
    ],
    [
     "Correlation",
     "Two things move together, cause unproven"
    ],
    [
     "Third factor",
     "Something like motivation that drives both"
    ]
   ],
   "tiny": {
    "ask": "3 lakh homes spend ₹4,000 on average and 1 lakh homes spend ₹8,000. What is the joint average?",
    "answer": "₹5,000, since (12,000 + 8,000) ÷ 4 = 5,000. The larger group pulls it down."
   },
   "trick": "The weighted average must lie nearer the larger group. If it sits at the midpoint of unequal groups, redo it.",
   "trap": "Accepting causes, proves or will jump to when the data shows only a link.",
   "tone": 3,
   "drill": [
    "6406532136106",
    "6406531862169",
    "6406531862173",
    "6406531862182",
    "6406531404886",
    "6406531231171"
   ]
  },
  {
   "id": "scatter-bubble-and-quadrant-plots",
   "concept": [
    "scatter-bubble-and-quadrant-plots"
   ],
   "title": "Read the axis, then the dot",
   "idea": "Each dot is one observation with an x and a y value. Height and distance right answer different questions.",
   "spot": [
    "which quadrant",
    "before and after scatter plots",
    "high volume but moderate revenue"
   ],
   "formula": "\\htmlClass{nh-i1}{P} = \\frac{\\htmlClass{nh-i2}{R}}{\\htmlClass{nh-i3}{V}}",
   "parts": [
    [
     "$P$",
     "average price per unit",
     1
    ],
    [
     "$R$",
     "revenue, the height of the dot",
     2
    ],
    [
     "$V$",
     "volume, the distance to the right",
     3
    ]
   ],
   "keys": [
    [
     "High revenue",
     "Secure area, both quadrants"
    ],
    [
     "High volume",
     "Near the gate, both quadrants"
    ],
    [
     "Bubble size",
     "A third number, named in the legend"
    ],
    [
     "Dots gone",
     "Outliers eliminated"
    ],
    [
     "Axis ends sooner",
     "Axis range reduced"
    ]
   ],
   "tiny": {
    "ask": "A product sells 50 units for ₹4,00,000 in total. Low volume, high revenue: does it go in the secure area?",
    "answer": "Yes. Revenue decides security, and each unit averages ₹8,000."
   },
   "trick": "In a before and after pair, check three things in turn: number of dots, axis ends, legend.",
   "trap": "Choosing only the top right quadrant for secure storage, or calling a far-off dot an error without a check.",
   "tone": 4,
   "drill": [
    "6406532136114",
    "640653696015",
    "640653696025",
    "640653697016",
    "640653697040",
    "640653358306"
   ]
  },
  {
   "id": "sql-joins-tidy-data-and-data-quality",
   "concept": [
    "sql-joins-tidy-data-and-data-quality"
   ],
   "title": "Fix the row, then name the fault",
   "idea": "Decide what one row stands for before joining or adding. Then match the symptom to its quality dimension.",
   "spot": [
    "left join returns more rows",
    "several labels for one category",
    "which layout is tidy"
   ],
   "keys": [
    [
     "Tidy",
     "One row per observation, one column per variable"
    ],
    [
     "Lapsed",
     "Earlier buyers minus recent buyers"
    ],
    [
     "Metadata",
     "Units, source and definitions that give context"
    ],
    [
     "Extra rows in a left join",
     "Matching ID repeats in the right table"
    ],
    [
     "Fewer rows in an inner join",
     "Some left rows had no match"
    ]
   ],
   "tables": [
    {
     "title": "Symptom to dimension",
     "head": [
      "Symptom",
      "Dimension"
     ],
     "rows": [
      [
       "Several labels or units for one thing",
       "Consistency"
      ],
      [
       "Blanks or missing rows",
       "Completeness"
      ],
      [
       "Neat but untrue value",
       "Accuracy"
      ],
      [
       "True once, now old",
       "Timeliness"
      ],
      [
       "Same record twice",
       "Uniqueness"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Left IDs are 1, 2, 3. Right IDs are 2, 2, 2, 5. How many rows does a left join return?",
    "answer": "5. IDs 1 and 3 stay once each, ID 2 appears three times, and ID 5 is dropped."
   },
   "trick": "When two faults appear, work out the rupees lost to each. The larger loss is the root cause.",
   "trap": "Blaming repeats in the left table for extra rows. Only repeats on the right multiply rows in a left join.",
   "tone": 5,
   "drill": [
    "6406531862158",
    "6406531862163",
    "6406531862166",
    "6406531862167",
    "6406531862178",
    "6406531862179"
   ]
  },
  {
   "id": "pareto-chart-and-80-20-interpretation",
   "concept": [
    "pareto-chart-and-80-20-interpretation"
   ],
   "title": "Count the bars needed for 80%",
   "idea": "A few items often give most of the result, so they get attention first. Test it by the share of items needed, not by the look of the chart.",
   "spot": [
    "follows the Pareto Principle",
    "sorted bars with a cumulative line",
    "Pareto chart does not identify"
   ],
   "keys": [
    [
     "Bars",
     "Contribution of each item, largest first"
    ],
    [
     "Line",
     "Running share of the total"
    ],
    [
     "Shows",
     "Best sellers, contributors and zero earners"
    ],
    [
     "Does not show",
     "Future trends"
    ],
    [
     "Right use",
     "Focus on the vital few, in projects or daily work"
    ]
   ],
   "tiny": {
    "ask": "12 complaint types have cumulative shares 45%, 70%, 83% and so on. Does Pareto hold?",
    "answer": "Yes. 3 of 12 types, or 25%, pass 80%."
   },
   "trick": "Divide the number of bars up to 80% by all bars. This takes one line of work.",
   "trap": "Rejecting a chart because the split is not exactly 80 and 20, or carrying a revenue result over to volume.",
   "tone": 1,
   "drill": [
    "640653611132",
    "640653609559",
    "640653357117",
    "640653358327"
   ]
  }
 ]
};
  A.cheat["bd-excel"] = {
 "lookup": [
  [
   "\"both conditions\" and a total",
   "`SUMIFS` with the numbers first",
   "",
   "if-subtotal-and-excel-function-tracing"
  ],
  [
   "\"average of a filtered range\"",
   "`SUBTOTAL` with code 1",
   "",
   "if-subtotal-and-excel-function-tracing"
  ],
  [
   "a nested `IF` and one value",
   "Test from the left and stop at the first true",
   "",
   "if-subtotal-and-excel-function-tracing"
  ],
  [
   "the lookup column contains duplicates",
   "First match is returned, so make IDs unique or filter further",
   "",
   "vlookup-index-match-and-lookups"
  ],
  [
   "the answer column is left of the lookup column",
   "`INDEX` with `MATCH`",
   "",
   "vlookup-index-match-and-lookups"
  ],
  [
   "one cell holding a comma-separated list",
   "Text to Columns, Delimited, Comma",
   "",
   "text-functions-text-to-columns-and-toolpak"
  ],
  [
   "a formula copied to a new cell",
   "Work out the move and shift only the free parts",
   "",
   "cell-referencing-and-formula-auditing"
  ],
  [
   "\"NOT a function of pivot tables\"",
   "Pick the option that creates or edits source records",
   "",
   "pivottable-layout-and-aggregation"
  ],
  [
   "Rows and Columns swapped under a filter",
   "Turn the layout, keep the filter and the counts",
   "",
   "pivottable-layout-and-aggregation"
  ]
 ],
 "cards": [
  {
   "id": "if-subtotal-and-excel-function-tracing",
   "concept": [
    "if-subtotal-and-excel-function-tracing"
   ],
   "title": "Name the output, then match the function",
   "idea": "Decide between a count, a total, an average and a label, then count the conditions. For a nested `IF`, stop at the first true test.",
   "spot": [
    "Which function would you use to",
    "filtered range or hidden rows",
    "a nested `IF` with a given value"
   ],
   "keys": [
    [
     "`COUNT`",
     "Cells holding numbers"
    ],
    [
     "`COUNTA`",
     "All filled cells, text included"
    ],
    [
     "`COUNTIF`, `COUNTIFS`",
     "Count with one test, or with several that must all hold"
    ],
    [
     "`SUBTOTAL`",
     "Many calculations, skips filtered-out rows"
    ],
    [
     "Codes 1, 9, 109",
     "Average, sum, sum that also skips rows hidden by hand"
    ],
    [
     "Goal Seek",
     "Finds the input that gives a target result"
    ]
   ],
   "tables": [
    {
     "title": "Where the numbers go",
     "head": [
      "Function",
      "Order"
     ],
     "rows": [
      [
       "`SUMIF`, `AVERAGEIF`",
       "test range, test, numbers"
      ],
      [
       "`SUMIFS`, `AVERAGEIFS`",
       "numbers, test range, test, ..."
      ],
      [
       "`COUNTIFS`",
       "test range, test, test range, test"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "C2:C5 holds 5, 15, 25, 35 and a filter hides the 35. What does `=SUBTOTAL(1,C2:C5)` show?",
    "answer": "15, because code 1 averages the visible rows: 45 / 3."
   },
   "trick": "Look at the ending: IF takes one condition, IFS takes several. Then check the place of the numbers.",
   "trap": "Using `AVERAGE` or `SUM` on filtered data. Both still include the hidden rows.",
   "tone": 1,
   "drill": [
    "6406531404895",
    "6406531415704",
    "6406531231170",
    "6406531231175",
    "640653902633",
    "640653816210"
   ]
  },
  {
   "id": "vlookup-index-match-and-lookups",
   "concept": [
    "vlookup-index-match-and-lookups"
   ],
   "title": "Check range start, index, last argument",
   "idea": "`VLOOKUP` matches in the leftmost column of its range and returns the first match only. If the answer lies to the left of the lookup column, use `INDEX` with `MATCH`.",
   "spot": [
    "find a value in one table and return another",
    "several `VLOOKUP` formulas to choose from",
    "duplicate IDs in the lookup column"
   ],
   "keys": [
    [
     "`#N/A`",
     "No match in the first column of the range"
    ],
    [
     "`#REF!`",
     "Index is larger than the range width"
    ],
    [
     "Duplicates",
     "First match returned, so make IDs unique or filter further"
    ],
    [
     "`HLOOKUP`",
     "Searches the top row instead of the first column"
    ],
    [
     "`MATCH`",
     "Returns a position, not the value"
    ],
    [
     "Other sheets, workbooks",
     "`VLOOKUP` can read them"
    ]
   ],
   "tables": [
    {
     "title": "Last argument",
     "head": [
      "Argument",
      "Match",
      "Needs"
     ],
     "rows": [
      [
       "`FALSE` or 0",
       "Exact",
       "No sorting"
      ],
      [
       "`TRUE`, 1 or missing",
       "Approximate",
       "Ascending order"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "From which sheet column does `=VLOOKUP(\"P7\",D3:H40,4,FALSE)` return a value?",
    "answer": "Column G, because D counts as 1, E as 2, F as 3 and G as 4."
   },
   "trick": "Strike out options in this order: wrong first column, row not covered, wrong index, `TRUE` for a name or code.",
   "trap": "Starting the range at column A when the lookup value sits in column B.",
   "tone": 2,
   "drill": [
    "6406532136102",
    "6406531415685",
    "6406531043443",
    "640653696006",
    "640653697029",
    "640653609552"
   ]
  },
  {
   "id": "pivottable-layout-and-aggregation",
   "concept": [
    "pivottable-layout-and-aggregation"
   ],
   "title": "Place the fields, then find the total",
   "idea": "Rows and Columns set the layout, Values does the arithmetic and Filters decides which records enter. The output is a summary report, and the source stays untouched.",
   "spot": [
    "NOT a function of a pivot table",
    "% of Row Total or % of Column Total",
    "swap Rows and Columns with a filter on"
   ],
   "formula": "\\text{Row share}=\\dfrac{\\htmlClass{nh-i1}{v}}{\\htmlClass{nh-i2}{R}}\\times 100",
   "parts": [
    [
     "$v$",
     "value in the cell",
     1
    ],
    [
     "$R$",
     "total of its row",
     2
    ]
   ],
   "keys": [
    [
     "Default for numbers",
     "Sum, even for numeric IDs"
    ],
    [
     "Default for text",
     "Count"
    ],
    [
     "Same field twice in Values",
     "Shows the amount and its share together"
    ],
    [
     "Refresh",
     "Needed after the source changes"
    ],
    [
     "Double-click a value",
     "Opens its records on a new sheet"
    ]
   ],
   "tiny": {
    "ask": "North sold 30 in January and 90 in February, its only months. Region is in Rows. What does January show under % of Row Total?",
    "answer": "25%, because the row total is 120 and 30 / 120 is 25%."
   },
   "trick": "Add the percentages across. If they reach 100%, the setting is % of Row Total.",
   "trap": "Accepting that a PivotTable creates or edits source records. It only summarises them.",
   "tone": 3,
   "drill": [
    "6406532136107",
    "6406531862174",
    "6406531404897",
    "6406531043449",
    "640653696005"
   ]
  },
  {
   "id": "text-functions-text-to-columns-and-toolpak",
   "concept": [
    "text-functions-text-to-columns-and-toolpak"
   ],
   "title": "Count every character, split at the delimiter",
   "idea": "`LEFT`, `RIGHT` and `MID` take a number of characters, separators included. To place all parts in separate cells, use Text to Columns.",
   "spot": [
    "return part of a text string",
    "separate words into distinct cells",
    "add-in for regression or a histogram"
   ],
   "keys": [
    [
     "`MID`",
     "Text, start position, number of characters"
    ],
    [
     "`FIND`",
     "Position of a character in the text"
    ],
    [
     "`TRIM`",
     "Removes extra spaces"
    ],
    [
     "Date lengths as text",
     "`dd/mm/yyyy` has 10, `dd/mm/yy` has 8"
    ],
    [
     "ToolPak",
     "Add-in shown as Data Analysis on the Data tab"
    ],
    [
     "`SPLIT`",
     "Google Sheets formula, not an Excel feature"
    ]
   ],
   "tiny": {
    "ask": "A2 holds `PO/77/Goa`. What does `=MID(A2,4,2)` return?",
    "answer": "77, because the first slash is character 3 and the cut takes characters 4 and 5."
   },
   "trick": "Write 1, 2, 3 under the characters, slashes and spaces included, before choosing the number.",
   "trap": "Counting only the digits of a date, or using `LEFT` on a real date, which reads its stored day number.",
   "tone": 4,
   "drill": [
    "640653563952",
    "640653566215"
   ]
  },
  {
   "id": "cell-referencing-and-formula-auditing",
   "concept": [
    "cell-referencing-and-formula-auditing"
   ],
   "title": "Shift what has no dollar sign",
   "idea": "Find how far the formula moved, then add that move to every free letter and number. Locked parts stay as written.",
   "spot": [
    "copied down to or across to a cell",
    "lock a reference",
    "which tool shows the cells a formula uses"
   ],
   "keys": [
    [
     "`$D$1`",
     "Absolute, never moves"
    ],
    [
     "`$D1`",
     "Column held, row moves"
    ],
    [
     "`D$1`",
     "Row held, column moves"
    ],
    [
     "Locking `col_index_num`",
     "Expected answer: an absolute reference"
    ],
    [
     "Trace Precedents",
     "Cells this formula uses"
    ],
    [
     "Trace Dependents",
     "Formulas that use this cell"
    ]
   ],
   "tiny": {
    "ask": "C2 holds `=$A2+B$1` and is copied to E5. What does E5 hold?",
    "answer": "`=$A5+D$1`, because the move is 2 right and 3 down and only free parts shift."
   },
   "trick": "Copied straight down, only free row numbers change. Remove any option with a new column letter.",
   "trap": "Shifting a locked part, or dropping its dollar signs in the copied formula.",
   "tone": 5,
   "drill": [
    "6406532136101",
    "640653611137"
   ]
  }
 ]
};
  A.cheat["bd-acct"] = {
 "lookup": [
  [
   "\"gross profit margin (in %)\"",
   "Divide gross profit by sales, then multiply by 100",
   "",
   "company-financial-table-analysis"
  ],
  [
   "\"net profit\" with gross profit and fixed expenses listed",
   "Subtract fixed expenses from gross profit, then any interest and tax",
   "",
   "company-financial-table-analysis"
  ],
  [
   "\"current ratio\" with a separate inventory row",
   "Divide current assets by current liabilities and skip inventory",
   "",
   "company-financial-table-analysis"
  ],
  [
   "\"sales volume increases, which also increase\"",
   "Choose COGS; leave out fixed cost and anything that depends on price or purchases",
   "",
   "income-statement-and-balance-sheet-items"
  ],
  [
   "A loan with part of it due this year",
   "Count only that part as a current liability",
   "",
   "income-statement-and-balance-sheet-items"
  ],
  [
   "\"Days Sales Outstanding\"",
   "Choose the time to collect from customers, or divide receivables by daily credit sales",
   "",
   "accounts-depreciation-and-cash-flow"
  ],
  [
   "Asset cost, residual value and life",
   "Subtract the residual, then divide by the years",
   "",
   "accounts-depreciation-and-cash-flow"
  ],
  [
   "\"profit is 25% of sales\" with total cost given",
   "Divide total cost by 0.75",
   "",
   "cost-sheets-classification-and-budgeting"
  ],
  [
   "Net profit plus changes in receivables and payables",
   "Add depreciation and the payables rise, subtract the receivables and stock rises",
   "",
   "integrated-p-l-and-balance-sheet-case"
  ]
 ],
 "cards": [
  {
   "id": "company-financial-table-analysis",
   "concept": [
    "company-financial-table-analysis"
   ],
   "title": "Take only the rows the measure needs",
   "idea": "A company table carries spare rows. Write the formula for the measure asked, then use its rows and nothing else.",
   "spot": [
    "a table with sales, gross profit and fixed expenses",
    "gross profit margin in %",
    "current ratio, round to two decimals"
   ],
   "formula": "\\text{Gross margin} = \\frac{\\htmlClass{nh-i1}{G}}{\\htmlClass{nh-i2}{S}} \\times 100",
   "parts": [
    [
     "$G$",
     "gross profit, which is sales minus cost of goods sold",
     1
    ],
    [
     "$S$",
     "sales, never cost",
     2
    ]
   ],
   "keys": [
    [
     "Gross profit",
     "Sales − cost of goods sold"
    ],
    [
     "Net profit",
     "Gross profit − fixed expenses, then interest and tax if listed"
    ],
    [
     "Net margin",
     "Net profit ÷ sales × 100"
    ],
    [
     "Current ratio",
     "Current assets ÷ current liabilities"
    ],
    [
     "Quick ratio",
     "(Current assets − inventory) ÷ current liabilities"
    ]
   ],
   "tiny": {
    "ask": "Sales ₹500,000, gross profit ₹210,000, fixed expenses ₹130,000. Find the gross margin and net profit.",
    "answer": "42% and ₹80,000: 210,000 ÷ 500,000, then 210,000 − 130,000."
   },
   "trick": "Check that net profit is below gross profit and gross profit is below sales.",
   "trap": "Adding the inventory row to current assets, which already contain it.",
   "tone": 1,
   "drill": [
    "640653358297",
    "640653357110",
    "640653358298",
    "640653357111",
    "640653358299",
    "640653357112"
   ]
  },
  {
   "id": "income-statement-and-balance-sheet-items",
   "concept": [
    "income-statement-and-balance-sheet-items"
   ],
   "title": "Tick only what must move",
   "idea": "Selling more units raises COGS at a steady unit cost and leaves total fixed cost alone. Profit also needs the price, and closing stock also needs the purchases.",
   "spot": [
    "sales volume increases, which items also increase",
    "current assets and current liabilities given",
    "which statement shows this item"
   ],
   "keys": [
    [
     "COGS",
     "Rises with units sold"
    ],
    [
     "Total fixed cost",
     "Unchanged; per unit it falls"
    ],
    [
     "Profit",
     "Uncertain, since the price may drop"
    ],
    [
     "Closing inventory",
     "Uncertain; falls if purchases stay the same"
    ],
    [
     "Current",
     "Turns to cash, or falls due, within a year"
    ]
   ],
   "tables": [
    {
     "title": "Period or date",
     "head": [
      "Statement",
      "Time",
      "Items"
     ],
     "rows": [
      [
       "Income statement",
       "Period",
       "Revenue, COGS, depreciation, net profit"
      ],
      [
       "Cash flow statement",
       "Period",
       "Cash received and paid"
      ],
      [
       "Balance sheet",
       "One date",
       "Assets, liabilities, equity"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A shop opens with 30 fans, buys 90 and sells 100, all costing ₹800 each. Find COGS and closing inventory.",
    "answer": "₹80,000 and ₹16,000: 100 fans sold and 20 left, each at ₹800."
   },
   "trick": "Picture a price cut and a big restock. An item that could then go the other way is not certain.",
   "trap": "Assuming that higher volume guarantees higher profit.",
   "tone": 2,
   "drill": [
    "640653563936",
    "640653454843",
    "640653451444"
   ]
  },
  {
   "id": "accounts-depreciation-and-cash-flow",
   "concept": [
    "accounts-depreciation-and-cash-flow"
   ],
   "title": "Ask whose wait the days count",
   "idea": "DSO counts days until customers pay, DIO days until stock sells, DPO days until you pay suppliers. Depreciation is a cost with no cash payment.",
   "spot": [
    "days outstanding",
    "accounts receivable",
    "depreciation, book value or residual value"
   ],
   "formula": "\\text{DSO} = \\frac{\\htmlClass{nh-i1}{R}}{\\htmlClass{nh-i2}{C}} \\times 365",
   "parts": [
    [
     "$R$",
     "accounts receivable, money customers owe",
     1
    ],
    [
     "$C$",
     "credit sales for the year",
     2
    ]
   ],
   "keys": [
    [
     "DIO",
     "Inventory ÷ COGS × 365"
    ],
    [
     "DPO",
     "Payables ÷ COGS × 365"
    ],
    [
     "Cash conversion cycle",
     "DIO + DSO − DPO"
    ],
    [
     "Straight line",
     "(Cost − residual) ÷ life, the same each year"
    ],
    [
     "Written-down value",
     "Rate × opening book value, smaller each year"
    ],
    [
     "EBITDA",
     "Profit before interest, tax, depreciation and amortisation"
    ]
   ],
   "tiny": {
    "ask": "Receivables are ₹36,000 and yearly credit sales are ₹547,500. What is DSO?",
    "answer": "24 days: credit sales are ₹1,500 a day, and 36,000 ÷ 1,500 = 24."
   },
   "trick": "Find one day of sales or COGS first, then divide the balance by it.",
   "trap": "Reading DSO as the time taken to sell stock. That is DIO.",
   "tone": 3,
   "drill": [
    "6406531404888"
   ]
  },
  {
   "id": "cost-sheets-classification-and-budgeting",
   "concept": [
    "cost-sheets-classification-and-budgeting"
   ],
   "title": "Stack the costs, then add profit",
   "idea": "Build the total layer by layer from prime cost. For a new volume, scale the variable cost and leave the fixed cost as it is.",
   "spot": [
    "prime cost, factory cost or total cost",
    "profit as a % of cost or of sales",
    "budget for a different output"
   ],
   "keys": [
    [
     "Prime cost",
     "Direct material + direct labour + direct expenses"
    ],
    [
     "Factory cost",
     "Prime cost + factory overhead"
    ],
    [
     "Cost of production",
     "Factory cost + office overhead"
    ],
    [
     "Total cost",
     "Cost of production + selling and distribution"
    ],
    [
     "Profit on cost",
     "Sales = total cost × (1 + rate)"
    ],
    [
     "Profit on sales",
     "Sales = total cost ÷ (1 − rate)"
    ]
   ],
   "tiny": {
    "ask": "Total cost is ₹180,000 and profit is 10% of sales. What are sales?",
    "answer": "₹200,000: cost is 90% of sales, so 180,000 ÷ 0.9."
   },
   "trick": "Check the profit against its stated base: ₹20,000 is 10% of ₹200,000.",
   "trap": "Scaling fixed cost along with output, or taking profit on cost when the question says on sales.",
   "tone": 4,
   "drill": ["640653358298"]
  },
  {
   "id": "integrated-p-l-and-balance-sheet-case",
   "concept": [
    "integrated-p-l-and-balance-sheet-case"
   ],
   "title": "Walk from net profit to cash",
   "idea": "Give each event its effect on profit, cash and the balance sheet. Then adjust net profit for depreciation and changes in receivables, stock and payables.",
   "spot": [
    "several events in one month",
    "cash from operating activities",
    "profit is positive but cash is short"
   ],
   "formula": "\\text{Operating cash} = \\htmlClass{nh-i1}{N} + \\htmlClass{nh-i2}{D} - \\htmlClass{nh-i3}{\\Delta R} - \\htmlClass{nh-i4}{\\Delta I} + \\htmlClass{nh-i5}{\\Delta P}",
   "parts": [
    [
     "$N$",
     "net profit",
     1
    ],
    [
     "$D$",
     "depreciation",
     2
    ],
    [
     "$\\Delta R$",
     "rise in receivables",
     3
    ],
    [
     "$\\Delta I$",
     "rise in inventory",
     4
    ],
    [
     "$\\Delta P$",
     "rise in payables",
     5
    ]
   ],
   "keys": [
    [
     "Credit sale",
     "Profit and receivables change, cash does not"
    ],
    [
     "Customer pays later",
     "Cash up, receivables down, no new profit"
    ],
    [
     "Machine bought",
     "Investing cash flow and a non-current asset"
    ],
    [
     "Loan or owner's money",
     "Financing cash flow, not income"
    ],
    [
     "Balance check",
     "Assets = liabilities + equity"
    ]
   ],
   "tiny": {
    "ask": "Net profit ₹80,000, depreciation ₹12,000, receivables up ₹25,000, payables up ₹10,000, stock unchanged. Find operating cash.",
    "answer": "₹77,000: 80,000 + 12,000 − 25,000 + 10,000."
   },
   "trick": "Finish by testing that assets equal liabilities plus equity. A gap means one side of an event is missing.",
   "trap": "Putting a machine purchase or a loan into operating cash.",
   "tone": 5,
   "drill": ["640653358299"]
  }
 ]
};
  A.cheat["bd-credit"] = {
 "lookup": [
  [
   "A fee %, an annual interest % and one month's totals",
   "Fee on all payments, interest ÷ 12, then subtract the loss",
   "",
   "digital-payments-and-fintech-metrics"
  ],
  [
   "A loss rate and an unpaid amount together",
   "Multiply them to get the credit loss",
   "",
   "digital-payments-and-fintech-metrics"
  ],
  [
   "\"Who pays whom\" on a credit card purchase",
   "Put the bank first and the customer last",
   "",
   "digital-payments-and-fintech-metrics"
  ],
  [
   "\"Rank from low risk to high risk\"",
   "Sort credit scores from highest to lowest",
   "",
   "credit-scoring-approvals-and-risk-ranking"
  ],
  [
   "\"Most difficulty in repaying\"",
   "Find the largest loan ÷ income",
   "",
   "credit-scoring-approvals-and-risk-ranking"
  ],
  [
   "\"Reduce credit losses\"",
   "Raise the credit score cutoff",
   "",
   "credit-scoring-approvals-and-risk-ranking"
  ],
  [
   "Current and quick ratios with statements to test",
   "Set liabilities to 1; stock is the gap",
   "",
   "liquidity-and-working-capital-ratios"
  ],
  [
   "\"Short-term solvency\"",
   "Choose the current or quick ratio, not gearing",
   "",
   "liquidity-and-working-capital-ratios"
  ],
  [
   "Sales rise and nothing is said about costs",
   "For net margin, choose insufficient information",
   "",
   "margins-roe-roa-and-turnover-ratios"
  ]
 ],
 "cards": [
  {
   "id": "digital-payments-and-fintech-metrics",
   "concept": [
    "digital-payments-and-fintech-metrics"
   ],
   "title": "Sum fees and interest, subtract defaults",
   "idea": "Payment firms earn from transaction fees and from interest on credit. Unpaid credit is the loss.",
   "spot": [
    "A fee % with an annual interest % and defaults",
    "Payment flow between customer, platform, bank and shop",
    "Approval and decline rates over time"
   ],
   "formula": "\\htmlClass{nh-i1}{N} = \\htmlClass{nh-i2}{F} + \\htmlClass{nh-i3}{I} - \\htmlClass{nh-i4}{L}",
   "parts": [
    [
     "$N$",
     "net profit; negative means a loss",
     1
    ],
    [
     "$F$",
     "fee rate × all payments",
     2
    ],
    [
     "$I$",
     "interest on credit for the period asked",
     3
    ],
    [
     "$L$",
     "unpaid credit, or loss rate × unpaid credit if a loss rate is given",
     4
    ]
   ],
   "keys": [
    [
     "Commission per approved loan",
     "approved rows only, defaulters included"
    ],
    [
     "Interest in a row table",
     "repaid credit only"
    ],
    [
     "Interest from monthly totals",
     "all credit × annual rate ÷ 12"
    ],
    [
     "Approved % + declined %",
     "always 100%, so one rises as the other falls"
    ],
    [
     "Sudden losses with approvals up",
     "more approvals and fewer declines both explain it"
    ],
    [
     "Free pay-later",
     "buys engagement, more transactions and loyalty"
    ]
   ],
   "tables": [
    {
     "title": "Request order and money order",
     "head": [
      "Asked",
      "Order"
     ],
     "rows": [
      [
       "Flow sequence of a card payment",
       "Customer → platform → bank → shop"
      ],
      [
       "Who pays whom",
       "Bank pays platform, platform pays shop, customer pays bank last"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A wallet charges a 3% fee on all payments and 12% annual interest on credit. In one month it handles ₹6,00,000 debit and ₹2,00,000 credit, and ₹5,000 of credit is lost in full. What is the net profit?",
    "answer": "₹21,000: fee 24,000 + interest 2,000 − loss 5,000."
   },
   "trick": "Total all payments first and apply the fee once. If the result is not an option, redo the fee on approved rows only.",
   "trap": "Charging a full year's interest in a one-month question.",
   "tone": 1,
   "drill": [
    "6406531404892",
    "6406531415707",
    "6406531043464",
    "6406531043470",
    "640653902649",
    "640653902653"
   ]
  },
  {
   "id": "credit-scoring-approvals-and-risk-ranking",
   "concept": [
    "credit-scoring-approvals-and-risk-ranking"
   ],
   "title": "Match the phrase to the column",
   "idea": "Risk is ranked by credit score, repayment strain by loan ÷ income. A higher score cutoff declines weak borrowers and cuts losses.",
   "spot": [
    "Order the applicants from low to high risk",
    "Who will find it hardest to repay",
    "Market share given with average ticket size"
   ],
   "keys": [
    [
     "Credit risk",
     "the chance that borrowers default"
    ],
    [
     "Default rate",
     "defaults ÷ approved loans, not ÷ all applicants"
    ],
    [
     "Raise approval limit",
     "losses rise, since each default is bigger"
    ],
    [
     "Raise interest rate",
     "does not prevent defaults"
    ],
    [
     "Number of loans",
     "share × market ÷ ticket size"
    ],
    [
     "Why a portfolio changed",
     "a pivot table alone is not enough data"
    ]
   ],
   "tables": [
    {
     "title": "Name the risk",
     "head": [
      "What went wrong",
      "Risk type"
     ],
     "rows": [
      [
       "Income too low or EMIs too high",
       "Eligibility risk"
      ],
      [
       "KYC papers do not match",
       "Compliance risk"
      ],
      [
       "Signs of deceit",
       "Fraud risk"
      ],
      [
       "Software failed",
       "System issue"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Asha: income ₹30,000, loan ₹90,000, score 720. Bipin: income ₹25,000, loan ₹60,000, score 610. Who is the higher risk, and who will find repayment harder?",
    "answer": "Bipin is the higher risk because his score is lower. Asha will find repayment harder: 3.0 against 2.4 for loan ÷ income."
   },
   "trick": "For two lenders in one market, compare shares first. The larger share already has the larger loan value, whatever the ticket size.",
   "trap": "Calling a document mismatch fraud when nothing shows deceit; it is compliance risk.",
   "tone": 2,
   "drill": [
    "6406532136109",
    "6406532136118",
    "6406531404891",
    "6406531231191",
    "6406531231196",
    "640653816212"
   ]
  },
  {
   "id": "liquidity-and-working-capital-ratios",
   "concept": [
    "liquidity-and-working-capital-ratios"
   ],
   "title": "Drop stock from the top only",
   "idea": "Both ratios test whether a firm can pay its short-term bills. The quick ratio is stricter because stock must be sold before it can pay anyone.",
   "spot": [
    "Current assets and current liabilities given",
    "Both ratios given, statements to test",
    "Why quick is stricter than current"
   ],
   "formula": "\\htmlClass{nh-i1}{Q} = \\frac{\\htmlClass{nh-i2}{CA} - \\htmlClass{nh-i3}{S}}{\\htmlClass{nh-i4}{CL}}",
   "parts": [
    [
     "$Q$",
     "quick ratio, also called acid test",
     1
    ],
    [
     "$CA$",
     "current assets",
     2
    ],
    [
     "$S$",
     "stock, or inventories",
     3
    ],
    [
     "$CL$",
     "current liabilities",
     4
    ]
   ],
   "keys": [
    [
     "Current ratio",
     "current assets ÷ current liabilities"
    ],
    [
     "Working capital",
     "current assets − current liabilities"
    ],
    [
     "Always true",
     "current ratio ≥ quick ratio"
    ],
    [
     "Credited reasons quick is stricter",
     "removes inventories; counts only cash and marketable securities"
    ],
    [
     "Gearing",
     "long-term loans ÷ capital employed"
    ],
    [
     "Debtor days",
     "receivables ÷ revenue × 365"
    ]
   ],
   "tiny": {
    "ask": "A shop has a current ratio of 3:1, a quick ratio of 2.2:1 and current liabilities of ₹20,000. How much stock does it hold?",
    "answer": "₹16,000: the gap of 0.8 × 20,000."
   },
   "trick": "With no rupee figures, set liabilities to 1. Current assets then equal the current ratio, and stock equals the gap.",
   "trap": "Taking stock out of the denominator as well as the numerator.",
   "tone": 3,
   "drill": [
    "640653566200",
    "640653566201",
    "640653454828",
    "640653454831",
    "640653356180"
   ]
  },
  {
   "id": "margins-roe-roa-and-turnover-ratios",
   "concept": [
    "margins-roe-roa-and-turnover-ratios"
   ],
   "title": "Ask what happens to costs",
   "idea": "Net margin is net profit ÷ sales. A cost or tax rising alone lowers it, but higher sales with unknown costs tell you nothing certain.",
   "spot": [
    "Which change raises or lowers net margin",
    "Profit given with sales, equity or assets"
   ],
   "formula": "\\htmlClass{nh-i1}{NM} = \\frac{\\htmlClass{nh-i2}{NP}}{\\htmlClass{nh-i3}{S}}",
   "parts": [
    [
     "$NM$",
     "net margin",
     1
    ],
    [
     "$NP$",
     "net profit, after all costs and tax",
     2
    ],
    [
     "$S$",
     "sales, or revenue",
     3
    ]
   ],
   "keys": [
    [
     "Gross margin",
     "gross profit ÷ sales"
    ],
    [
     "ROE",
     "net profit ÷ equity"
    ],
    [
     "ROA",
     "net profit ÷ total assets"
    ],
    [
     "ROCE",
     "profit ÷ (equity + debt)"
    ],
    [
     "Asset turnover",
     "sales ÷ assets employed"
    ],
    [
     "Stock turnover",
     "cost of goods sold ÷ stock"
    ]
   ],
   "tiny": {
    "ask": "Sales are ₹800 and all costs and tax are ₹680. Labour cost rises by ₹40 with sales unchanged. What is the new net margin?",
    "answer": "10%: profit falls from 120 to 80, and 80 ÷ 800 = 10%. It was 15%."
   },
   "trick": "Mark a rise in material, labour, shipping or tax alone as lowering net margin at once. Then judge revenue separately.",
   "trap": "Saying higher revenue always raises net margin; costs may rise faster.",
   "tone": 4,
   "drill": [
    "640653454842",
    "640653357120"
   ]
  }
 ]
};
  A.cheat["bd-ops"] = {
 "lookup": [
  [
   "Planned hours, lost time and two speeds",
   "Take the three ratios and multiply; take performance from the speeds even if the unit count does not fit them, but still use that count for quality",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "\"Ideal cycle time\" with breaks and downtime",
   "Take breaks off the shift, then downtime; performance uses total made",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "No downtime, designed speed, OEE and scrap given",
   "Total made = scrap ÷ (1 − OEE)",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "Only scrap went out of control",
   "Quality is the one factor affected",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "Two machines feed one assembly",
   "Compare assemblies supported per day; the smaller is the bottleneck",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "\"MAPE\" with rated units per shift",
   "Rated output is the forecast; divide each absolute gap by actual and skip holidays",
   "",
   "production-orders-scrap-and-throughput"
  ],
  [
   "Plans to be put in order of time",
   "Shift, production, purchase, capacity, strategic; reverse it for descending",
   "",
   "production-orders-scrap-and-throughput"
  ],
  [
   "Monthly sales and production lines",
   "Test each statement alone, comparing the same month across years",
   "",
   "production-orders-scrap-and-throughput"
  ],
  [
   "ERP benefits or domains",
   "Redundancy is the false benefit; every business function is a domain",
   "",
   "erp-integration-and-operations-systems"
  ]
 ],
 "cards": [
  {
   "id": "oee-availability-performance-and-quality",
   "concept": [
    "oee-availability-performance-and-quality"
   ],
   "title": "Fill three ratios, then multiply",
   "idea": "Get availability from time, performance from speed or planned output, and quality from good units. Multiply them unrounded.",
   "spot": [
    "planned hours and lost time",
    "ideal cycle time, reject count",
    "units per shift, scrap percentage"
   ],
   "formula": "\\text{OEE}=\\htmlClass{nh-i1}{A}\\times\\htmlClass{nh-i2}{P}\\times\\htmlClass{nh-i3}{Q}",
   "parts": [
    [
     "$A$",
     "availability: run time ÷ planned time",
     1
    ],
    [
     "$P$",
     "performance: actual speed ÷ design speed",
     2
    ],
    [
     "$Q$",
     "quality: good units ÷ total made",
     3
    ]
   ],
   "keys": [
    [
     "Planned time",
     "shift time minus breaks"
    ],
    [
     "Run time",
     "planned time minus lost time"
    ],
    [
     "Total made, if missing",
     "run hours × actual speed"
    ],
    [
     "Lost time, if missing",
     "planned time × (1 − availability)"
    ],
    [
     "No stops, full speed",
     "OEE equals quality, so total made = scrap ÷ (1 − OEE)"
    ],
    [
     "Bottleneck",
     "the machine that supports the fewest assemblies a day"
    ]
   ],
   "tables": [
    {
     "title": "Performance from what is printed",
     "head": [
      "Printed",
      "Performance"
     ],
     "rows": [
      [
       "Two speeds",
       "actual ÷ design"
      ],
      [
       "Ideal cycle time",
       "cycle time × total made ÷ run time"
      ],
      [
       "Weekly plan",
       "total made ÷ total planned"
      ],
      [
       "Rated units per shift",
       "made ÷ (shifts worked × rated units)"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Planned 80 h, lost 8 h, design 50 units/h, actual 40 units/h, 2,880 made, 144 defective. What is OEE?",
    "answer": "68.4%, because 0.90 × 0.80 × 0.95 = 0.684."
   },
   "trick": "When the count equals run hours × actual speed, check with good units ÷ (planned hours × design speed).",
   "trap": "Mixing answer formats: a box in % wants 68.4, a box from 0 to 1 wants 0.684.",
   "tone": 1,
   "drill": [
    "6406532136112",
    "6406532136113",
    "6406531404906",
    "6406531404907",
    "6406531415701",
    "6406531415702"
   ]
  },
  {
   "id": "production-orders-scrap-and-throughput",
   "concept": [
    "production-orders-scrap-and-throughput"
   ],
   "title": "Name the base before dividing",
   "idea": "Compare output with what was needed, rated or sold. The base decides whether you multiply or divide.",
   "spot": [
    "MAPE of the shifts",
    "plans arranged by duration",
    "sales and production charts"
   ],
   "keys": [
    [
     "Units to start",
     "good units needed ÷ (1 − scrap rate), rounded up"
    ],
    [
     "MAPE",
     "average of absolute gap ÷ actual, working days only"
    ],
    [
     "Forecast for a day",
     "shifts × rated units per shift"
    ],
    [
     "Plans, shortest first",
     "shift, production, purchase, capacity, strategic"
    ],
    [
     "Production volume rises",
     "on the same plant, utilisation rises, and ROCE rises if the extra units add profit"
    ],
    [
     "Sales above production",
     "stock falls that month"
    ]
   ],
   "tiny": {
    "ask": "An order needs 380 good brackets and 5% of those started are scrapped. How many should be started?",
    "answer": "400, because 380 ÷ 0.95 = 400 and 5% of 400 is the 20 lost."
   },
   "trick": "Check a start quantity by taking the scrap off it; the target must remain.",
   "trap": "In MAPE, dividing each gap by the rated output instead of the actual output.",
   "tone": 2,
   "drill": [
    "640653902646",
    "640653451452",
    "640653454852",
    "640653357126",
    "640653356193"
   ]
  },
  {
   "id": "erp-integration-and-operations-systems",
   "concept": [
    "erp-integration-and-operations-systems"
   ],
   "title": "Reject redundancy, tick every department",
   "idea": "ERP runs all business functions on one database. Data quality and visibility improve while duplicate records shrink.",
   "spot": [
    "NOT a benefit of ERP",
    "ERP integrates which domains"
   ],
   "keys": [
    [
     "ERP",
     "Enterprise Resource Planning"
    ],
    [
     "Goes up",
     "accuracy, consistency, efficiency, visibility"
    ],
    [
     "Goes down",
     "data redundancy"
    ],
    [
     "Integrates",
     "sales, marketing, operations, HR, logistics, purchasing, finance"
    ],
    [
     "Paper vouchers",
     "unseen by the ERP until someone enters them"
    ]
   ],
   "tiny": {
    "ask": "A firm replaces separate department files with an ERP. Do the copies of each customer record rise or fall?",
    "answer": "They fall, because all departments share one record."
   },
   "trick": "Read the direction word first: increased redundancy is false, reduced redundancy is true.",
   "trap": "Treating ERP as factory software and ticking only operations and logistics.",
   "tone": 3,
   "drill": [
    "6406531415690",
    "640653902643",
    "640653357121",
    "640653356200"
   ]
  }
 ]
};
  A.cheat["bd-inv"] = {
 "lookup": [
  [
   "\"Sold\" and \"purchased\" entries but no starting count",
   "Say the opening stock is missing; only the change can be found",
   "",
   "closing-stock-and-sku-sales-tracking"
  ],
  [
   "Price, stock and monthly units, asking for revenue",
   "Multiply price by units sold per SKU, add, and leave stock out",
   "",
   "closing-stock-and-sku-sales-tracking"
  ],
  [
   "\"Ordering cost rises\" or \"holding cost rises\"",
   "EOQ goes up with ordering cost and down with holding cost",
   "",
   "closing-stock-and-sku-sales-tracking"
  ],
  [
   "\"Maximum\" or \"minimum\" days of inventory",
   "Divide stock by sales in every row and compare",
   "",
   "days-of-inventory-and-turnover-metrics"
  ],
  [
   "A monthly average used to find risky days",
   "Point to the assumption of even demand; ask for daily data",
   "",
   "days-of-inventory-and-turnover-metrics"
  ],
  [
   "A strategy to match with A, B and C",
   "Just-in-time for A, safety stock for B, EOQ for C",
   "",
   "abc-analysis-and-sku-placement"
  ],
  [
   "Revenue and volume quadrants",
   "High volume near processing, high revenue in the secure area",
   "",
   "abc-analysis-and-sku-placement"
  ],
  [
   "Daily sales listed against one location's stock",
   "Subtract until a day cannot be covered, then average all the demand",
   "",
   "stockout-detection-and-reorder-analysis"
  ],
  [
   "Usage, lead time and safety stock given",
   "Usage × lead time + safety stock for the level, then find the day if asked",
   "",
   "stockout-detection-and-reorder-analysis"
  ]
 ],
 "cards": [
  {
   "id": "closing-stock-and-sku-sales-tracking",
   "concept": [
    "closing-stock-and-sku-sales-tracking"
   ],
   "title": "Roll units forward, multiply price by units sold",
   "idea": "A stock level needs a starting balance plus every movement since. A money question on the same table needs only price and units sold.",
   "spot": [
    "opening stock, sales and purchases by date",
    "total revenue or profit from a SKU table",
    "what does EOQ, ABC or days of sales mean"
   ],
   "formula": "\\htmlClass{nh-i1}{C} = \\htmlClass{nh-i2}{O} - \\htmlClass{nh-i3}{S} + \\htmlClass{nh-i4}{R}",
   "parts": [
    [
     "$C$",
     "closing stock",
     1
    ],
    [
     "$O$",
     "opening stock",
     2
    ],
    [
     "$S$",
     "units sold",
     3
    ],
    [
     "$R$",
     "units received, by purchase or transfer in",
     4
    ]
   ],
   "keys": [
    [
     "Next opening",
     "Closing stock, or 0 if closing is negative"
    ],
    [
     "Missing first opening",
     "Only the change is known, not the level"
    ],
    [
     "Profit",
     "Margin percent of that SKU's revenue, over all months asked"
    ],
    [
     "Seasonal sales",
     "Adjust stock to past seasonal trends"
    ],
    [
     "Days of sales of inventory",
     "Average days to turn stock into sales"
    ],
    [
     "EOQ",
     "Up with demand or ordering cost, down with holding cost"
    ]
   ],
   "tiny": {
    "ask": "A SKU opens at 52, sells 64 and receives nothing. Next day it sells 12 and receives 30. What is the second closing stock?",
    "answer": "18: day one closes at -12, so day two opens at 0, and 0 - 12 + 30 = 18."
   },
   "trick": "For stock with no negative day, do it in one line: first opening + all receipts - all sales.",
   "trap": "Using stock in place of units sold for revenue, or one month's sales when the whole period is asked.",
   "tone": 1,
   "drill": [
    "6406531862177",
    "6406531404903",
    "6406531415691",
    "6406531043447",
    "640653902642",
    "640653902639"
   ]
  },
  {
   "id": "days-of-inventory-and-turnover-metrics",
   "concept": [
    "days-of-inventory-and-turnover-metrics"
   ],
   "title": "Divide stock by sales, then rank",
   "idea": "Cover is stock over the average rate of sale. A large figure means slow stock, a small one means it will run out soon.",
   "spot": [
    "highest or minimum days of inventory",
    "stock beside average daily or monthly sales",
    "why an average misses stockout risk"
   ],
   "formula": "\\htmlClass{nh-i1}{D} = \\dfrac{\\htmlClass{nh-i2}{I}}{\\htmlClass{nh-i3}{s}}",
   "parts": [
    [
     "$D$",
     "days of inventory",
     1
    ],
    [
     "$I$",
     "stock in hand",
     2
    ],
    [
     "$s$",
     "average daily sales",
     3
    ]
   ],
   "keys": [
    [
     "High days",
     "Hard-to-sell stock; the course also accepts replenishment out of step with sales"
    ],
    [
     "Low days",
     "Fast seller, stockout risk"
    ],
    [
     "Below 7 days",
     "Emergency order in this course"
    ],
    [
     "Turnover link",
     "Days = period length ÷ turnover"
    ],
    [
     "Limit of averages",
     "Assumes even demand, so spike days stay hidden"
    ]
   ],
   "tiny": {
    "ask": "A SKU has 150 units in stock and sells 90 a month. What is its days of inventory?",
    "answer": "50 days, because 90 a month is 3 a day and 150 ÷ 3 = 50."
   },
   "trick": "To rank SKUs, compare stock ÷ sales over the same period and skip the 30. Estimate first, then use decimals only for close ones.",
   "trap": "Reading high days as high demand, or dividing sales by stock and picking the wrong end.",
   "tone": 2,
   "drill": [
    "6406531862175",
    "6406531404904",
    "640653609553",
    "640653454840",
    "640653357115",
    "640653356194"
   ]
  },
  {
   "id": "abc-analysis-and-sku-placement",
   "concept": [
    "abc-analysis-and-sku-placement"
   ],
   "title": "Rank by yearly value, place by volume",
   "idea": "ABC gives the strictest control to the few items that carry most of the yearly money. Shelf position is a separate choice, set by how often an item moves.",
   "spot": [
    "Category A, B or C",
    "closer to the processing area",
    "long tail and average demand"
   ],
   "keys": [
    [
     "ABC basis",
     "Yearly units × unit cost"
    ],
    [
     "Nearest processing",
     "High volume, best if revenue is also high"
    ],
    [
     "Secure area",
     "Every high-revenue SKU, fast or slow"
    ],
    [
     "Long-tail average",
     "Idle stock in most periods and a shortage at the spike"
    ],
    [
     "Huge days of inventory",
     "Reduce the stock, do not delete the SKU"
    ]
   ],
   "tables": [
    {
     "title": "Which plan goes with which class",
     "head": [
      "Class",
      "Stock plan",
      "Records"
     ],
     "rows": [
      [
       "A",
       "Just-in-time, planned orders",
       "Accurate"
      ],
      [
       "B",
       "Safety stock, planned orders",
       "Regular"
      ],
      [
       "C",
       "EOQ",
       "Simple"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Yearly use: 400 motors at ₹900, 12 panels at ₹20,000, 50,000 clips at ₹5. Which ranks first in ABC?",
    "answer": "Motors, at ₹3,60,000 a year against ₹2,40,000 for panels and ₹2,50,000 for clips."
   },
   "trick": "For a strategy question, check class A first: only choices that give it just-in-time with accurate records survive.",
   "trap": "Ranking by unit price, or seating an expensive slow mover next to processing.",
   "tone": 3,
   "drill": [
    "6406532136115",
    "6406531862172",
    "6406531415689",
    "640653563940",
    "640653454833",
    "640653454839"
   ]
  },
  {
   "id": "stockout-detection-and-reorder-analysis",
   "concept": [
    "stockout-detection-and-reorder-analysis"
   ],
   "title": "Subtract daily, reorder before the wait",
   "idea": "The stockout day is the first day demand exceeds what is left. The order must go out earlier, while stock still covers the delivery wait and the buffer.",
   "spot": [
    "daily sales against one warehouse's stock",
    "lead time and safety stock",
    "label the sawtooth graph"
   ],
   "formula": "\\htmlClass{nh-i1}{R} = \\htmlClass{nh-i2}{d} \\times \\htmlClass{nh-i3}{L} + \\htmlClass{nh-i4}{SS}",
   "parts": [
    [
     "$R$",
     "reorder point, in units",
     1
    ],
    [
     "$d$",
     "daily usage",
     2
    ],
    [
     "$L$",
     "lead time, in days",
     3
    ],
    [
     "$SS$",
     "safety stock",
     4
    ]
   ],
   "keys": [
    [
     "Days until reorder",
     "(Starting stock - reorder point) ÷ daily usage, rounded up"
    ],
    [
     "Average demand",
     "All days' demand ÷ number of days, even after stock runs out"
    ],
    [
     "Vertical jump",
     "Physical receipt of the order"
    ],
    [
     "Lead time on the graph",
     "Stretch of the time axis from order to receipt"
    ],
    [
     "Seasonal demand",
     "Change safety stock and reorder levels by forecast"
    ],
    [
     "Service level",
     "Orders served ÷ orders received"
    ]
   ],
   "tiny": {
    "ask": "Stock is 220, usage 12 a day, lead time 6 days, safety stock 20. When do you reorder?",
    "answer": "After 11 days, at the 92-unit level: (220 - 92) ÷ 12 = 10.67, rounded up."
   },
   "trick": "Check the day: stock at the end of it must be at or below the reorder point, and the day before must be above it.",
   "trap": "Using the total of all warehouses when one is named, or dropping the safety stock.",
   "tone": 4,
   "drill": [
    "6406532136111",
    "6406531415696",
    "640653696019",
    "640653611134",
    "640653611135",
    "640653609557"
   ]
  }
 ]
};
  A.cheat["bd-sales"] = {
 "lookup": [
  [
   "\"Total revenue of the firm\" with units and prices",
   "Units × price for each product, then add",
   "",
   "revenue-growth-and-product-sales-analysis"
  ],
  [
   "\"Continuously increasing\" sales",
   "Look at units and strike out any product with a dip or flat month",
   "",
   "revenue-growth-and-product-sales-analysis"
  ],
  [
   "Related data used to estimate a market's demand",
   "Name it a surrogate indicator",
   "",
   "revenue-growth-and-product-sales-analysis"
  ],
  [
   "A population, a chain of percentages and a price",
   "Multiply every filter, then use lakhs × rupees ÷ 100 for crore",
   "",
   "market-sizing-segmentation-and-share"
  ],
  [
   "Firm's sales flat or up while the market grows faster",
   "Compute share for each year; it has fallen",
   "",
   "market-sizing-segmentation-and-share"
  ],
  [
   "Very high growth in a tiny segment",
   "Choose opportunity with strong rivals remaining",
   "",
   "market-sizing-segmentation-and-share"
  ],
  [
   "Start, new and end customer counts",
   "Lost = start + new − end, then divide by start",
   "",
   "churn-clv-and-service-recovery"
  ],
  [
   "High CLV with share of wallet below the group average",
   "Choose targeted cross-selling",
   "",
   "churn-clv-and-service-recovery"
  ],
  [
   "Several people involved in one company purchase",
   "Match each person's action to a buying role",
   "",
   "b2b-selling-steps-and-buying-units"
  ]
 ],
 "cards": [
  {
   "id": "revenue-growth-and-product-sales-analysis",
   "concept": [
    "revenue-growth-and-product-sales-analysis"
   ],
   "title": "Multiply by price, then compare",
   "idea": "Work out each product's revenue first. Total, ratio, star products, Pareto and growth all come from those figures; the sales trend comes from units.",
   "spot": [
    "monthly units with a price column",
    "total revenue, ratio or star product",
    "continuously or linearly increasing"
   ],
   "formula": "\\htmlClass{nh-i1}{R} = \\sum \\htmlClass{nh-i2}{q} \\times \\htmlClass{nh-i3}{p}",
   "parts": [
    [
     "$R$",
     "total revenue of the firm",
     1
    ],
    [
     "$q$",
     "units of one product over all months",
     2
    ],
    [
     "$p$",
     "price of that product",
     3
    ]
   ],
   "keys": [
    [
     "Growth",
     "(new − old) ÷ old"
    ],
    [
     "Pareto",
     "top 20% of products by revenue bring about 80%"
    ],
    [
     "Surrogate indicator",
     "related data that stands in for missing sales data"
    ],
    [
     "A/B test",
     "two versions compared; the unchanged one is the control"
    ],
    [
     "Social proof",
     "a nudge that shows what other people chose"
    ],
    [
     "Year on year",
     "same period last year, so seasonality drops out"
    ]
   ],
   "tiny": {
    "ask": "Soap sells 40, 50 and 60 units at ₹20. Brushes sell 30, 30 and 40 units at ₹50. What is the ratio of soap sales to brush sales?",
    "answer": "0.60, because revenue is 150 × 20 = 3,000 against 100 × 50 = 5,000."
   },
   "trick": "Add only the last two digits of each product's revenue. If one option alone has that ending, it is the total.",
   "trap": "Taking the first rows of an unsorted table as the top 20%, or dividing growth by the later month.",
   "tone": 1,
   "drill": [
    "6406532136117",
    "6406531415686",
    "6406531231180",
    "6406531231181",
    "6406531043454",
    "6406531043455"
   ]
  },
  {
   "id": "market-sizing-segmentation-and-share",
   "concept": [
    "market-sizing-segmentation-and-share"
   ],
   "title": "Apply every filter, then the rupees",
   "idea": "Start from the full population, apply each percentage to what remains, then multiply by spend per buyer. For share, divide the firm's sales by the market's sales in the same year.",
   "spot": [
    "addressable market in ₹ crore",
    "population with several percentages",
    "market grew, firm's sales did not"
   ],
   "formula": "\\text{market} = \\htmlClass{nh-i1}{N} \\times \\htmlClass{nh-i2}{f_1 f_2 \\cdots} \\times \\htmlClass{nh-i3}{s}",
   "parts": [
    [
     "$N$",
     "full population, not the survey sample",
     1
    ],
    [
     "$f_1 f_2 \\cdots$",
     "every filter, as a fraction",
     2
    ],
    [
     "$s$",
     "spend per buyer for the period asked",
     3
    ]
   ],
   "keys": [
    [
     "Crore shortcut",
     "lakhs of buyers × rupees each ÷ 100"
    ],
    [
     "Share",
     "firm's sales ÷ market's sales, by value if prices are given"
    ],
    [
     "High growth, small base",
     "an opportunity, not a takeover"
    ],
    [
     "Falling share",
     "study competitors and differentiate"
    ],
    [
     "CR4",
     "sum of the four largest shares"
    ],
    [
     "HHI",
     "sum of squared shares; 1,000 to 1,800 is moderate, 10,000 is a monopoly"
    ]
   ],
   "tiny": {
    "ask": "A city has 10 lakh people. 30% cycle, and 20% of the cyclists would buy one ₹500 helmet a year. What is the yearly market?",
    "answer": "₹3 crore: 10 lakh × 30% × 20% = 0.6 lakh buyers, and 0.6 × 500 ÷ 100 = 3."
   },
   "trick": "Compare growth rates before computing share: if the market grew faster, the share fell.",
   "trap": "Dropping one filter, or dividing by the years when the total market is asked.",
   "tone": 2,
   "drill": [
    "6406532136105",
    "6406532136110",
    "6406531862162",
    "6406531862164",
    "6406531404900",
    "6406531404901"
   ]
  },
  {
   "id": "churn-clv-and-service-recovery",
   "concept": [
    "churn-clv-and-service-recovery"
   ],
   "title": "Count the leavers, then pick the action",
   "idea": "Churn is the percentage of starting customers who left. CLV shows whom to value, and share of wallet shows whether there is room to sell more.",
   "spot": [
    "customers who stop using a service",
    "high CLV but low share of wallet",
    "saturated market, owners want upgrades"
   ],
   "formula": "\\text{churn} = \\frac{\\htmlClass{nh-i1}{S} + \\htmlClass{nh-i2}{N} - \\htmlClass{nh-i3}{E}}{S} \\times 100",
   "parts": [
    [
     "$S$",
     "customers at the start",
     1
    ],
    [
     "$N$",
     "new customers in the period",
     2
    ],
    [
     "$E$",
     "customers at the end",
     3
    ]
   ],
   "keys": [
    [
     "Retention rate",
     "100% − churn rate"
    ],
    [
     "CLV",
     "value expected over the whole relationship"
    ],
    [
     "Share of wallet",
     "your part of the customer's category spend"
    ],
    [
     "Acquisition cost",
     "spend to win one new customer"
    ],
    [
     "Service recovery",
     "listen, apologise, fix, compensate, follow up"
    ],
    [
     "Niche",
     "serves one small, specific segment"
    ]
   ],
   "tables": [
    {
     "title": "Case to action",
     "head": [
      "Case",
      "Action"
     ],
     "rows": [
      [
       "High CLV, share of wallet below similar customers",
       "Targeted cross-selling"
      ],
      [
       "High CLV, share of wallet at or above them",
       "Protect and retain"
      ],
      [
       "Saturated market, owners want upgrades",
       "Upgrade offers and retention"
      ],
      [
       "A service has just failed",
       "Fix the problem before selling"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A gym starts with 200 members, gains 50 and ends with 220. What is the churn rate?",
    "answer": "15%, because 200 + 50 − 220 = 30 left, and 30 ÷ 200 = 15%."
   },
   "trick": "Check that start − lost + new gives the end figure.",
   "trap": "Saying churn is zero because the total rose, or dividing by the end figure.",
   "tone": 3,
   "drill": [
    "6406531862171",
    "6406531404887",
    "640653697011",
    "640653566196"
   ]
  },
  {
   "id": "b2b-selling-steps-and-buying-units",
   "concept": [
    "b2b-selling-steps-and-buying-units"
   ],
   "title": "Match the person to the role",
   "idea": "A firm buys through several people, so name each by what they do, not by job title. The seller moves through seven steps in a fixed order.",
   "spot": [
    "who gives final approval",
    "which selling step comes next",
    "hunter or farmer"
   ],
   "keys": [
    [
     "Seven steps",
     "prospect, prepare, approach, present, handle objections, close, follow up"
    ],
    [
     "Hunter",
     "wins new accounts"
    ],
    [
     "Farmer",
     "looks after existing accounts"
    ]
   ],
   "tables": [
    {
     "title": "Roles in a buying unit",
     "head": [
      "Role",
      "What they do"
     ],
     "rows": [
      [
       "User",
       "Works with the product"
      ],
      [
       "Influencer",
       "Gives advice or writes specifications"
      ],
      [
       "Decider",
       "Gives the final yes"
      ],
      [
       "Buyer",
       "Handles terms and places the order"
      ],
      [
       "Gatekeeper",
       "Controls access to the others"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A school is buying projectors. The IT head writes the specifications and the principal gives final approval. What role does the IT head play?",
    "answer": "Influencer, because specifications shape the choice but do not approve it."
   },
   "trick": "Underline the verb: uses, advises, approves, orders or controls access.",
   "trap": "Calling the person who places the order the decider.",
   "tone": 4,
   "drill": ["6406531862171"]
  }
 ]
};
  A.cheat["bd-exp"] = {
 "lookup": [
  [
   "Asks why a firm runs an A/B test",
   "Choose comparing versions to find the better performer",
   "",
   "a-b-test-design-and-metric-evaluation"
  ],
  [
   "Asks what the control group sees",
   "Choose the current version",
   "",
   "a-b-test-design-and-metric-evaluation"
  ],
  [
   "Orders and average order value for two groups",
   "Multiply them for revenue (divide by visitors if group sizes differ), then compare every metric",
   "",
   "a-b-test-design-and-metric-evaluation"
  ],
  [
   "\"No significant difference\" beside plain averages",
   "Reject it; no statistical test is shown",
   "",
   "a-b-test-design-and-metric-evaluation"
  ],
  [
   "High earlier price shown near the offer price",
   "Name it anchoring",
   "",
   "nudge-theory-and-personalization"
  ],
  [
   "Asks the aim of personalised recommendations",
   "Choose higher conversion based on user behaviour",
   "",
   "nudge-theory-and-personalization"
  ],
  [
   "Groups differ in location or income, with no random assignment",
   "Say the gap is confounded and cannot be fully credited",
   "",
   "nudge-theory-and-personalization"
  ],
  [
   "Large joint sales but low lift",
   "Say both items are popular separately and neither pulls in the other",
   "",
   "conversion-funnels-and-market-basket-lift"
  ],
  [
   "User counts by stage plus session recordings",
   "Find the weakest step and choose the cause on the page the evidence names",
   "",
   "conversion-funnels-and-market-basket-lift"
  ]
 ],
 "cards": [
  {
   "id": "a-b-test-design-and-metric-evaluation",
   "concept": [
    "a-b-test-design-and-metric-evaluation"
   ],
   "title": "Find control, then compare each metric",
   "idea": "An A/B test shows versions to random groups and picks the better performer on the metric the change targets. Metrics can move in opposite directions, so judge each one alone and then work out revenue.",
   "spot": [
    "control and treatment, or version A and version B",
    "purpose or timing of an A/B test",
    "conversion rate beside average order value"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{revenue per visitor}} = \\htmlClass{nh-i2}{\\dfrac{\\text{orders}}{\\text{visitors}}} \\times \\htmlClass{nh-i3}{\\text{average order value}}",
   "parts": [
    [
     "$\\text{revenue per visitor}$",
     "average sales from each person shown the version",
     1
    ],
    [
     "$\\dfrac{\\text{orders}}{\\text{visitors}}$",
     "conversion rate",
     2
    ],
    [
     "$\\text{average order value}$",
     "average spend per order",
     3
    ]
   ],
   "keys": [
    [
     "Purpose",
     "Compare versions and find which performs better"
    ],
    [
     "Control",
     "Keeps the current version, or no feature if none existed"
    ],
    [
     "Treatment",
     "Gets the new version"
    ],
    [
     "Timing",
     "After building, before release to everyone"
    ],
    [
     "Metric",
     "The KPI the change was meant to move"
    ],
    [
     "Significance",
     "Needs sample size and spread, not averages alone"
    ]
   ],
   "tiny": {
    "ask": "Control: 400 visitors, 20 orders, average ₹1,000. Treatment: 400 visitors, 24 orders, average ₹800. What improved?",
    "answer": "Conversion only: it rose from 5% to 6%, while revenue fell from ₹20,000 to ₹19,200."
   },
   "trick": "Multiply the two change ratios: 1.2 × 0.8 = 0.96, which is below 1, so revenue per visitor fell.",
   "trap": "Taking the first row as control, or treating a rise in complaints or waiting time as an improvement.",
   "tone": 1,
   "drill": [
    "6406531404896",
    "6406531404898",
    "6406531415692",
    "6406531415694",
    "6406531415705",
    "6406531231188"
   ]
  },
  {
   "id": "nudge-theory-and-personalization",
   "concept": [
    "nudge-theory-and-personalization"
   ],
   "title": "Match the cue, then question the credit",
   "idea": "A nudge alters how a choice is presented while the options and real price stay the same. If a question claims that a change caused a gain, check whether the groups were assigned at random.",
   "spot": [
    "an old price, a stock message or a recommendation",
    "asks what personalised recommendations aim to do",
    "a gain claimed without random assignment"
   ],
   "keys": [
    [
     "Personalised",
     "Uses this user's browsing or purchases; aims at conversion"
    ],
    [
     "Not a nudge",
     "A real price cut or a flat discount for all"
    ],
    [
     "Confounder",
     "Another difference between groups that also affects the result"
    ],
    [
     "Simpson's paradox",
     "The overall winner loses inside every subgroup"
    ]
   ],
   "tables": [
    {
     "title": "Which nudge is it?",
     "head": [
      "Cue on the page",
      "Nudge",
      "What it uses"
     ],
     "rows": [
      [
       "High earlier price next to the offer",
       "Anchoring",
       "First number as reference"
      ],
      [
       "Few left, or time running out",
       "Scarcity",
       "Fear of missing out"
      ],
      [
       "Many others chose it",
       "Social proof",
       "Following the crowd"
      ],
      [
       "Option selected in advance",
       "Default",
       "Leaving things as they are"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A food app pre-selects a ₹10 donation at checkout, and users can untick it. Which nudge is this?",
    "answer": "Default, because the option is already selected and many people leave it."
   },
   "trick": "For recommendations, choose the option that has both the user's own behaviour and a higher chance of purchase.",
   "trap": "Crediting the whole gap to the change, or swinging to the claim that it had no effect.",
   "tone": 2,
   "drill": [
    "6406531862176",
    "6406531404893",
    "6406531415695",
    "640653902654",
    "640653816220"
   ]
  },
  {
   "id": "conversion-funnels-and-market-basket-lift",
   "concept": [
    "conversion-funnels-and-market-basket-lift"
   ],
   "title": "Divide by the right baseline",
   "idea": "For item pairs, divide actual joint baskets by the expected number. For funnels, divide each stage by the one before and check that both counts follow the same people.",
   "spot": [
    "high joint sales with low lift",
    "user counts at successive stages",
    "a query for a stage-to-stage rate"
   ],
   "formula": "\\text{lift} = \\dfrac{\\htmlClass{nh-i1}{n_{AB}} \\times \\htmlClass{nh-i2}{N}}{\\htmlClass{nh-i3}{n_A \\times n_B}}",
   "parts": [
    [
     "$n_{AB}$",
     "baskets holding both items",
     1
    ],
    [
     "$N$",
     "all baskets",
     2
    ],
    [
     "$n_A \\times n_B$",
     "baskets with A times baskets with B",
     3
    ]
   ],
   "keys": [
    [
     "Lift above 1",
     "Each item is more likely in baskets that have the other"
    ],
    [
     "Lift near 1",
     "No link beyond separate popularity"
    ],
    [
     "Lift below 1",
     "Together less often than expected"
    ],
    [
     "Weakest step",
     "The lowest stage-to-stage rate"
    ],
    [
     "Fair stage rate",
     "Start with people at the earlier stage, then count those who moved on later"
    ]
   ],
   "tiny": {
    "ask": "Of 500 baskets, 100 have pens, 150 have notebooks and 60 have both. What is the lift?",
    "answer": "2, because popularity predicts 100 × 150 ÷ 500 = 30 and the actual count is 60."
   },
   "trick": "In a funnel, find the lowest rate, then choose the cause on the page that the logs or recordings name.",
   "trap": "Dividing two separate stage counts when some people on top never appear in the bottom, which inflates the rate.",
   "tone": 3,
   "drill": [
    "6406531862159",
    "6406531862160",
    "6406531862168"
   ]
  }
 ]
};
  A.cheat["bd-hr"] = {
 "lookup": [
  [
   "\"cost per candidate selected\"",
   "Divide cost by selected for each channel and take the smallest.",
   "",
   "recruitment-channel-roi-and-yield"
  ],
  [
   "\"selection success rate\" with a stage named",
   "Divide selected by that stage only and ignore the other columns.",
   "",
   "recruitment-channel-roi-and-yield"
  ],
  [
   "A form with budget, skills and capabilities",
   "Answer indent; budget is the deciding word.",
   "",
   "recruitment-channel-roi-and-yield"
  ],
  [
   "A candidate table with weights",
   "Scale each column, multiply by its weight, add, and sort high to low.",
   "",
   "candidate-scoring-and-screening-funnels"
  ],
  [
   "\"lower is better\" beside a column",
   "Use smallest ÷ value; if the column has no weight, use it to break ties.",
   "",
   "candidate-scoring-and-screening-funnels"
  ],
  [
   "Counting skills listed in one cell",
   "Split with Text to Columns, then use `COUNTA`.",
   "",
   "candidate-scoring-and-screening-funnels"
  ],
  [
   "A headcount that must remain after attrition",
   "Subtract internal people, divide by 1 − attrition, and round up.",
   "",
   "appraisals-smart-goals-and-hr-terminology"
  ],
  [
   "Start count, leavers and joiners",
   "Find the end count, average it with the start, and divide leavers by that.",
   "",
   "appraisals-smart-goals-and-hr-terminology"
  ],
  [
   "A SMART expansion to judge true or false",
   "Check each word; Simple or Timeless makes it false.",
   "",
   "appraisals-smart-goals-and-hr-terminology"
  ]
 ],
 "cards": [
  {
   "id": "recruitment-channel-roi-and-yield",
   "concept": [
    "recruitment-channel-roi-and-yield"
   ],
   "title": "Divide the two columns the question names",
   "idea": "A channel is judged by a ratio, not by its total bill or its crowd of applicants. Sourcing terms are settled by one clue word each.",
   "spot": [
    "cost per candidate selected",
    "worst or best selection success rate",
    "form with budget and skills"
   ],
   "formula": "\\text{Cost per selection} = \\frac{\\htmlClass{nh-i1}{C}}{\\htmlClass{nh-i2}{S}}",
   "parts": [
    [
     "$C$",
     "total cost of the channel",
     1
    ],
    [
     "$S$",
     "candidates selected through it",
     2
    ]
   ],
   "keys": [
    [
     "Indent",
     "HR's form for an opening, with budget, skills and capabilities"
    ],
    [
     "Job description",
     "summary of the role: responsibilities, skills, performance indicators"
    ],
    [
     "Internal pool sourcing",
     "filling a post from inside the organisation"
    ],
    [
     "Employee referral",
     "staff recommend people they know"
    ],
    [
     "Success rate",
     "selected ÷ the stage the question prints"
    ]
   ],
   "tiny": {
    "ask": "Channel P spends ₹45,000 for 9 hires and channel Q spends ₹28,000 for 4 hires. Which has the better cost per selection?",
    "answer": "Channel P: ₹5,000 per hire beats ₹7,000."
   },
   "trick": "Work out one likely winner, then multiply its cost per hire by each rival's hires. A rival that spent more than that is out.",
   "trap": "Picking the smallest total cost, or dividing by applications when the question says shortlisted.",
   "tone": 1,
   "drill": [
    "6406531404890",
    "6406531404908",
    "6406531415693",
    "6406531043469",
    "6406531043467",
    "6406531043468"
   ]
  },
  {
   "id": "candidate-scoring-and-screening-funnels",
   "concept": [
    "candidate-scoring-and-screening-funnels"
   ],
   "title": "Scale, flip, weight, add, sort",
   "idea": "Columns in different units must be on one scale before they are added. Flip any column where less is better, so the best candidate always gets 1.",
   "spot": [
    "weights given for each factor",
    "lower is better for time to join",
    "order the steps of a ranking model"
   ],
   "formula": "\\text{Score} = \\sum \\htmlClass{nh-i1}{w} \\times \\htmlClass{nh-i2}{x}",
   "parts": [
    [
     "$w$",
     "weight of the column",
     1
    ],
    [
     "$x$",
     "scaled value, from 0 to 1",
     2
    ]
   ],
   "keys": [
    [
     "Step order",
     "preprocess, normalise, composite score, rank"
    ],
    [
     "Higher is better",
     "value ÷ largest"
    ],
    [
     "Lower is better",
     "smallest ÷ value"
    ],
    [
     "Time in current role",
     "higher is better unless told otherwise"
    ],
    [
     "`COUNTA`",
     "counts non-empty cells; use after Text to Columns to count skills"
    ],
    [
     "`COUNTIF`",
     "counts cells that meet one condition"
    ]
   ],
   "tiny": {
    "ask": "Test 60%, notice 40% (lower is better). Asha has 90 marks and 40 days; Bala has 72 marks and 10 days. Who ranks first?",
    "answer": "Bala: 0.48 + 0.40 = 0.88 beats Asha's 0.60 + 0.10 = 0.70."
   },
   "trick": "A candidate best or level in every column is first, and one worst in every column is last; strike out orders that disagree. If scores tie, use the column that has a note but no weight.",
   "trap": "Adding raw values, or misreading the sign: `P < Q` places Q above P.",
   "tone": 2,
   "drill": [
    "6406531415706",
    "6406531231190",
    "6406531043465",
    "640653696017",
    "640653697037",
    "640653697038"
   ]
  },
  {
   "id": "appraisals-smart-goals-and-hr-terminology",
   "concept": [
    "appraisals-smart-goals-and-hr-terminology"
   ],
   "title": "Divide by who stays; check the swapped word",
   "idea": "To end with enough people, divide the outside need by the share who remain. Definition questions usually change one word, so test each word.",
   "spot": [
    "hires needed after attrition",
    "SMART stands for",
    "evaluating current or past performance"
   ],
   "formula": "\\text{Outside hires} = \\frac{\\htmlClass{nh-i1}{T} - \\htmlClass{nh-i2}{I}}{1 - \\htmlClass{nh-i3}{a}}",
   "parts": [
    [
     "$T$",
     "people needed at the end",
     1
    ],
    [
     "$I$",
     "people sourced internally",
     2
    ],
    [
     "$a$",
     "attrition rate as a decimal",
     3
    ]
   ],
   "keys": [
    [
     "Attrition rate",
     "left ÷ average of start and end headcount × 100"
    ],
    [
     "SMART",
     "Specific, Measurable, Achievable, Relevant, Time-bound"
    ],
    [
     "Accepted wording",
     "Attainable, Realistic, Timely"
    ],
    [
     "Wrong wording",
     "Simple, Timeless"
    ],
    [
     "Appraisal",
     "judging an employee's current or past performance against standards"
    ],
    [
     "Appraisal steps",
     "define the job, appraise performance, give feedback"
    ]
   ],
   "tiny": {
    "ask": "A firm needs 30 extra staff after a year, has 6 internal people, and loses 25% of outside hires. How many outsiders must it hire?",
    "answer": "32, because 30 − 6 = 24 and 24 ÷ 0.75 = 32."
   },
   "trick": "Multiply your answer by the share who stay and add the internal people. The total must reach the target, and one hire fewer must miss it.",
   "trap": "Raising the need by the attrition percentage, or accepting an appraisal of a candidate; appraisal is for employees.",
   "tone": 3,
   "drill": [
    "6406532136116",
    "6406531404881",
    "6406531230716",
    "6406531231193",
    "6406531231194",
    "6406531231195"
   ]
  }
 ]
};
})();
