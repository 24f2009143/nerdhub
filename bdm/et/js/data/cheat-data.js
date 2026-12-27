(function (A) {
  A.cheat = A.cheat || {};
  A.cheat["bd-econ"] = {
 "cards": [
  {
   "id": "cost-curves-and-atc-avc-mc-analysis",
   "concept": [
    "cost-curves-and-atc-avc-mc-analysis"
   ],
   "tone": 1,
   "title": "Explain the gap between cost curves",
   "spot": [
    "Cost curves and ATC/AVC/MC analysis"
   ],
   "tiny": {
    "ask": "A studio pays 84 in rent and 5 per print. At 12 prints, how far apart are the averages?",
    "answer": "7"
   },
   "trick": "Average total cost includes a share of fixed cost. Average variable cost leaves that share out.",
   "trap": "The full average includes both parts.",
   "drill": [
    "640653358291",
    "640653357104",
    "640653357106",
    "640653357107"
   ]
  },
  {
   "id": "supply-demand-curves-and-equilibrium",
   "concept": [
    "supply-demand-curves-and-equilibrium"
   ],
   "tone": 2,
   "title": "Clear a market",
   "spot": [
    "Supply-demand curves and equilibrium"
   ],
   "tiny": {
    "ask": "Demand is 46 minus twice price. Supply is 10 plus price. Which price clears the market?",
    "answer": "12"
   },
   "trick": "At equilibrium the quantity buyers want equals what sellers offer at that price.",
   "trap": "The common quantity is measured in units, not money.",
   "drill": [
    "640653358301",
    "640653357114",
    "640653454827",
    "640653356190"
   ]
  }
 ],
 "lookup": [
  [
   "Explain the gap between cost curves",
   "Average total cost includes a share of fixed cost. Average variable cost leaves that share out.",
   "",
   "cost-curves-and-atc-avc-mc-analysis"
  ],
  [
   "Clear a market",
   "At equilibrium the quantity buyers want equals what sellers offer at that price.",
   "",
   "supply-demand-curves-and-equilibrium"
  ]
 ]
};
  A.cheat["bd-data"] = {
 "cards": [
  {
   "id": "pareto-chart-and-80-20-interpretation",
   "concept": [
    "pareto-chart-and-80-20-interpretation"
   ],
   "tone": 1,
   "title": "Locate a Pareto cutoff",
   "spot": [
    "Pareto chart and 80/20 interpretation"
   ],
   "tiny": {
    "ask": "Defects by cause are 12, 7, 4 and 2. How many causes reach at least 80%?",
    "answer": "3"
   },
   "trick": "Sort contributions from largest to smallest. Divide each running sum by the grand total.",
   "trap": "Rounding the second share up would stop too soon.",
   "drill": [
    "640653358327",
    "640653357117",
    "640653611132",
    "640653609559"
   ]
  },
  {
   "id": "scatter-bubble-and-quadrant-plots",
   "concept": [
    "scatter-bubble-and-quadrant-plots"
   ],
   "tone": 2,
   "title": "Read a bubble chart",
   "spot": [
    "Scatter, bubble and quadrant plots"
   ],
   "tiny": {
    "ask": "A plot uses x for cost, y for yield and area for volume. R is above S but smaller. Which has higher yield?",
    "answer": "R"
   },
   "trick": "Position encodes the two axes. The legend explains the separate size measure.",
   "trap": "A bigger bubble signifies volume here.",
   "drill": [
    "640653358306",
    "640653697016",
    "640653697040",
    "640653696015"
   ]
  }
 ],
 "lookup": [
  [
   "Locate a Pareto cutoff",
   "Sort contributions from largest to smallest. Divide each running sum by the grand total.",
   "",
   "pareto-chart-and-80-20-interpretation"
  ],
  [
   "Read a bubble chart",
   "Position encodes the two axes. The legend explains the separate size measure.",
   "",
   "scatter-bubble-and-quadrant-plots"
  ]
 ]
};
  A.cheat["bd-excel"] = {
 "cards": [
  {
   "id": "if-subtotal-and-excel-function-tracing",
   "concept": [
    "if-subtotal-and-excel-function-tracing"
   ],
   "tone": 1,
   "title": "Trace a nested condition",
   "spot": [
    "IF, SUBTOTAL and Excel function tracing"
   ],
   "tiny": {
    "ask": "For score 72, award gold at 85 or more, silver at 72 or more, otherwise bronze. Which award?",
    "answer": "silver"
   },
   "trick": "Evaluate the outer comparison first. Enter exactly one branch before evaluating the next test.",
   "trap": "An inclusive boundary accepts equality.",
   "drill": [
    "640653697013",
    "640653697014",
    "640653697030",
    "640653816210"
   ]
  },
  {
   "id": "vlookup-index-match-and-lookups",
   "concept": [
    "vlookup-index-match-and-lookups"
   ],
   "tone": 2,
   "title": "Read the lookup range",
   "spot": [
    "VLOOKUP, INDEX-MATCH and lookups"
   ],
   "tiny": {
    "ask": "A lookup spans D through G and asks for column 3. Which worksheet column supplies the result?",
    "answer": "F"
   },
   "trick": "VLOOKUP counts return columns from the left edge of its range. FALSE requests an exact match.",
   "trap": "The worksheet position and range position can differ.",
   "drill": [
    "640653697029",
    "640653696006",
    "6406531415685",
    "6406531043443"
   ]
  }
 ],
 "lookup": [
  [
   "Trace a nested condition",
   "Evaluate the outer comparison first. Enter exactly one branch before evaluating the next test.",
   "",
   "if-subtotal-and-excel-function-tracing"
  ],
  [
   "Read the lookup range",
   "VLOOKUP counts return columns from the left edge of its range. FALSE requests an exact match.",
   "",
   "vlookup-index-match-and-lookups"
  ]
 ]
};
  A.cheat["bd-acct"] = {
 "cards": [
  {
   "id": "company-financial-table-analysis",
   "concept": [
    "company-financial-table-analysis"
   ],
   "tone": 1,
   "title": "Reconcile a balance change",
   "spot": [
    "Company financial table analysis"
   ],
   "tiny": {
    "ask": "A workshop has assets 83 and debts 31. It collects 9 from an existing receivable. What is equity afterward?",
    "answer": "52"
   },
   "trick": "Assets equal liabilities plus equity. Track each side after every event.",
   "trap": "Collecting a recorded sale exchanges two assets.",
   "drill": [
    "640653358297",
    "640653358298",
    "640653358299",
    "640653358300"
   ]
  },
  {
   "id": "accounts-depreciation-and-cash-flow",
   "concept": [
    "accounts-depreciation-and-cash-flow"
   ],
   "tone": 2,
   "title": "Allocate equipment cost",
   "spot": [
    "Accounts, depreciation and cash flow"
   ],
   "tiny": {
    "ask": "A press costs 67, has a residual value of 7 and lasts five years. What is the annual charge?",
    "answer": "12"
   },
   "trick": "Straight-line depreciation spreads cost less residual value evenly over useful life.",
   "trap": "The residual stays on the books at the end.",
   "drill": [
    "6406531404888"
   ]
  }
 ],
 "lookup": [
  [
   "Reconcile a balance change",
   "Assets equal liabilities plus equity. Track each side after every event.",
   "",
   "company-financial-table-analysis"
  ],
  [
   "Allocate equipment cost",
   "Straight-line depreciation spreads cost less residual value evenly over useful life.",
   "",
   "accounts-depreciation-and-cash-flow"
  ]
 ]
};
  A.cheat["bd-credit"] = {
 "cards": [
  {
   "id": "digital-payments-and-fintech-metrics",
   "concept": [
    "digital-payments-and-fintech-metrics"
   ],
   "tone": 1,
   "title": "Separate count from payment value",
   "spot": [
    "Digital payments and FinTech metrics"
   ],
   "tiny": {
    "ask": "A service records 14 successful payments worth 630 and four failures. What is the mean successful ticket?",
    "answer": "45"
   },
   "trick": "Average ticket size divides total transaction value by the number of completed payments.",
   "trap": "Failed attempts cannot enter a completed-payment average.",
   "drill": [
    "640653357138",
    "640653357140",
    "640653357141",
    "640653357142"
   ]
  },
  {
   "id": "credit-scoring-approvals-and-risk-ranking",
   "concept": [
    "credit-scoring-approvals-and-risk-ranking"
   ],
   "tone": 2,
   "title": "Compare approval risk",
   "spot": [
    "Credit scoring, approvals and risk ranking"
   ],
   "tiny": {
    "ask": "Of 300 applicants, 120 received loans and six defaulted. What is the observed default rate among borrowers?",
    "answer": "5%"
   },
   "trick": "A default rate uses the funded cohort whose repayment outcomes can be observed.",
   "trap": "Rejected applicants never entered this repayment pool.",
   "drill": [
    "640653816212",
    "640653566212",
    "640653696011",
    "640653696018"
   ]
  }
 ],
 "lookup": [
  [
   "Separate count from payment value",
   "Average ticket size divides total transaction value by the number of completed payments.",
   "",
   "digital-payments-and-fintech-metrics"
  ],
  [
   "Compare approval risk",
   "A default rate uses the funded cohort whose repayment outcomes can be observed.",
   "",
   "credit-scoring-approvals-and-risk-ranking"
  ]
 ]
};
  A.cheat["bd-ops"] = {
 "cards": [
  {
   "id": "oee-availability-performance-and-quality",
   "concept": [
    "oee-availability-performance-and-quality"
   ],
   "tone": 1,
   "title": "Recover productive time",
   "spot": [
    "OEE availability, performance and quality"
   ],
   "tiny": {
    "ask": "A line runs 75% of planned time at 80% of ideal speed with 90% good output. What is OEE?",
    "answer": "54%"
   },
   "trick": "OEE multiplies availability, performance and quality. Each factor removes a different loss.",
   "trap": "Stopping at speed-adjusted output includes rejects.",
   "drill": [
    "640653358311",
    "640653357123",
    "640653357124",
    "640653357125"
   ]
  },
  {
   "id": "production-orders-scrap-and-throughput",
   "concept": [
    "production-orders-scrap-and-throughput"
   ],
   "tone": 2,
   "title": "Plan for scrap",
   "spot": [
    "Production orders, scrap and throughput"
   ],
   "tiny": {
    "ask": "A batch must deliver 84 pieces at 70% yield. How many starts does the plan require?",
    "answer": "120"
   },
   "trick": "For a fixed yield divide the required good output by the surviving fraction. Round whole starts upward.",
   "trap": "Adding the scrap percentage to the target uses the wrong base.",
   "drill": [
    "640653357126",
    "640653454852",
    "640653356193",
    "640653451452"
   ]
  }
 ],
 "lookup": [
  [
   "Recover productive time",
   "OEE multiplies availability, performance and quality. Each factor removes a different loss.",
   "",
   "oee-availability-performance-and-quality"
  ],
  [
   "Plan for scrap",
   "For a fixed yield divide the required good output by the surviving fraction. Round whole starts upward.",
   "",
   "production-orders-scrap-and-throughput"
  ]
 ]
};
  A.cheat["bd-inv"] = {
 "cards": [
  {
   "id": "closing-stock-and-sku-sales-tracking",
   "concept": [
    "closing-stock-and-sku-sales-tracking"
   ],
   "tone": 1,
   "title": "Balance a stock ledger",
   "spot": [
    "Closing stock and SKU sales tracking"
   ],
   "tiny": {
    "ask": "Start with 37 jars, receive 16, sell 21 and break two. How many remain?",
    "answer": "30"
   },
   "trick": "Closing units equal opening units plus receipts less dispatches and losses.",
   "trap": "Damaged stock leaves availability without generating sales.",
   "drill": [
    "640653358302",
    "640653358314",
    "640653357118",
    "640653357127"
   ]
  },
  {
   "id": "days-of-inventory-and-turnover-metrics",
   "concept": [
    "days-of-inventory-and-turnover-metrics"
   ],
   "tone": 2,
   "title": "Turn inventory into days",
   "spot": [
    "Days of inventory and turnover metrics"
   ],
   "tiny": {
    "ask": "A shop uses 96 rolls in 12 days and has 56 left. How many more days at that pace?",
    "answer": "7"
   },
   "trick": "Match stock and consumption in the same units. Days of cover divides available units by daily usage.",
   "trap": "The daily rate is measured in rolls per day.",
   "drill": [
    "640653357115",
    "640653454840",
    "640653356194",
    "6406531404904"
   ]
  }
 ],
 "lookup": [
  [
   "Balance a stock ledger",
   "Closing units equal opening units plus receipts less dispatches and losses.",
   "",
   "closing-stock-and-sku-sales-tracking"
  ],
  [
   "Turn inventory into days",
   "Match stock and consumption in the same units. Days of cover divides available units by daily usage.",
   "",
   "days-of-inventory-and-turnover-metrics"
  ]
 ]
};
  A.cheat["bd-sales"] = {
 "cards": [
  {
   "id": "revenue-growth-and-product-sales-analysis",
   "concept": [
    "revenue-growth-and-product-sales-analysis"
   ],
   "tone": 1,
   "title": "Choose the growth baseline",
   "spot": [
    "Revenue growth and product sales analysis"
   ],
   "tiny": {
    "ask": "Takings rise from 240 to 300. What is the growth rate?",
    "answer": "25%"
   },
   "trick": "Subtract earlier revenue from later revenue and divide by earlier revenue.",
   "trap": "Dividing by the ending value measures the reverse decline.",
   "drill": [
    "640653358303",
    "640653357116",
    "640653454838",
    "640653356195"
   ]
  },
  {
   "id": "churn-clv-and-service-recovery",
   "concept": [
    "churn-clv-and-service-recovery"
   ],
   "tone": 2,
   "title": "Follow a customer cohort",
   "spot": [
    "Churn, CLV and service recovery"
   ],
   "tiny": {
    "ask": "Start with 160 subscribers, end with 170 including 34 new ones. What share stayed?",
    "answer": "85%"
   },
   "trick": "Retention follows the customers present at the start. Remove new arrivals from the closing count.",
   "trap": "Acquisition can hide departures.",
   "drill": [
    "640653697011",
    "640653566196",
    "6406531404887",
    "6406531862171"
   ]
  }
 ],
 "lookup": [
  [
   "Choose the growth baseline",
   "Subtract earlier revenue from later revenue and divide by earlier revenue.",
   "",
   "revenue-growth-and-product-sales-analysis"
  ],
  [
   "Follow a customer cohort",
   "Retention follows the customers present at the start. Remove new arrivals from the closing count.",
   "",
   "churn-clv-and-service-recovery"
  ]
 ]
};
  A.cheat["bd-exp"] = {
 "cards": [
  {
   "id": "a-b-test-design-and-metric-evaluation",
   "concept": [
    "a-b-test-design-and-metric-evaluation"
   ],
   "tone": 1,
   "title": "Compare conversion rates",
   "spot": [
    "A/B test design and metric evaluation"
   ],
   "tiny": {
    "ask": "A gets 30 clicks in 250 views. B gets 44 in 400. Which has the higher observed rate?",
    "answer": "A"
   },
   "trick": "Use a common outcome definition and divide successes by exposures in each randomly assigned group.",
   "trap": "More clicks can come from more exposures. A rate gap alone does not prove significance.",
   "drill": [
    "640653356217",
    "640653816230",
    "640653816231",
    "640653816232"
   ]
  },
  {
   "id": "conversion-funnels-and-market-basket-lift",
   "concept": [
    "conversion-funnels-and-market-basket-lift"
   ],
   "tone": 2,
   "title": "Measure basket lift",
   "spot": [
    "Conversion funnels and market basket lift"
   ],
   "tiny": {
    "ask": "In 200 baskets, 50 contain pears, 40 contain oats and 20 contain both. What is lift?",
    "answer": "2"
   },
   "trick": "Lift divides the observed joint share by the product of the two marginal shares.",
   "trap": "Conditional frequency alone ignores the baseline.",
   "drill": [
    "6406531862159",
    "6406531862160",
    "6406531862168"
   ]
  }
 ],
 "lookup": [
  [
   "Compare conversion rates",
   "Use a common outcome definition and divide successes by exposures in each randomly assigned group.",
   "",
   "a-b-test-design-and-metric-evaluation"
  ],
  [
   "Measure basket lift",
   "Lift divides the observed joint share by the product of the two marginal shares.",
   "",
   "conversion-funnels-and-market-basket-lift"
  ]
 ]
};
  A.cheat["bd-hr"] = {
 "cards": [
  {
   "id": "recruitment-channel-roi-and-yield",
   "concept": [
    "recruitment-channel-roi-and-yield"
   ],
   "tone": 1,
   "title": "Compare recruitment channels",
   "spot": [
    "Recruitment channel ROI and yield"
   ],
   "tiny": {
    "ask": "Campus costs 720 for nine hires. Referrals cost 510 for six. Which costs less per hire?",
    "answer": "Campus"
   },
   "trick": "Cost per hire divides channel spend by completed hires for that channel.",
   "trap": "The smaller total spend also produced fewer hires.",
   "drill": [
    "640653358320",
    "640653358322",
    "640653358323",
    "640653358324"
   ]
  },
  {
   "id": "candidate-scoring-and-screening-funnels",
   "concept": [
    "candidate-scoring-and-screening-funnels"
   ],
   "tone": 2,
   "title": "Apply screening weights",
   "spot": [
    "Candidate scoring and screening funnels"
   ],
   "tiny": {
    "ask": "A candidate earns 90 on a task worth 60% and 60 on an interview worth 40%. What is the weighted score?",
    "answer": "78"
   },
   "trick": "Convert weights to fractions, multiply each score by its own weight and add.",
   "trap": "A simple mean assigns equal weights.",
   "drill": [
    "640653454854",
    "640653454853",
    "640653697037",
    "640653697038"
   ]
  }
 ],
 "lookup": [
  [
   "Compare recruitment channels",
   "Cost per hire divides channel spend by completed hires for that channel.",
   "",
   "recruitment-channel-roi-and-yield"
  ],
  [
   "Apply screening weights",
   "Convert weights to fractions, multiply each score by its own weight and add.",
   "",
   "candidate-scoring-and-screening-funnels"
  ]
 ]
};
}(window.APP));
