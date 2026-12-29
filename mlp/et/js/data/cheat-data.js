/* Cheat sheet for MLP End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["mp-data"] = {
 "lookup": [
  [
   "“equivalent to df.loc[a:b, …]”",
   "Labels to positions. loc takes the end, iloc not",
   "",
   "data-c-select"
  ],
  [
   "“which rows are in the filtered table”",
   "Test every bracket for every row, join last",
   "",
   "data-c-select"
  ],
  [
   "“shape of X”, make_blobs, make_classification",
   "(n_samples, n_features), nothing else",
   "",
   "data-c-load"
  ],
  [
   "load_…(…): “will result in an error”",
   "Bunch or pair? Count the names on the left",
   "",
   "data-c-load"
  ],
  [
   "df.apply(f), “enter −1 for an error”",
   "Look for axis=1. Without it: columns",
   "",
   "data-c-apply"
  ],
  [
   "“how many columns are float64”",
   "Decimals or one gap make it float64",
   "",
   "data-c-apply"
  ],
  [
   "groupby(…)[…].mean(): “what does it do”",
   "Read the last word, and per what",
   "",
   "data-c-group"
  ],
  [
   "value_counts(), then t[2007]",
   "How often does that value occur?",
   "",
   "data-c-group"
  ],
  [
   "“remove rows with fewer than n values”",
   "dropna(thresh=n): filled cells to stay",
   "",
   "data-c-gaps"
  ],
  [
   "average or total of two columns with gaps",
   "mean(axis=1), or add with fill_value=0",
   "",
   "data-c-gaps"
  ]
 ],
 "cards": [
  {
   "id": "data-c-select",
   "concept": [
    "selecting-rows-and-cells"
   ],
   "tone": 1,
   "title": "Rows and cells",
   "spot": [
    "loc[13:15, 'A':'B']",
    "iloc[2:4, 1:3]",
    "df[(…) & (…)]"
   ],
   "formula": "\\text{loc}[a{:}\\htmlClass{nh-i1}{b}]\\quad \\text{iloc}[a{:}\\htmlClass{nh-i2}{b}]",
   "parts": [
    [
     "$b$",
     "a label: this row **is** taken",
     1
    ],
    [
     "$b$",
     "a position: stop **before** it",
     2
    ]
   ],
   "tiny": {
    "ask": "Labels 4, 5, 6, 7. Which `iloc` slice is `loc[5:6]`?",
    "answer": "`iloc[1:3]`"
   },
   "trick": "Write 0, 1, 2 beside the rows and over the columns before you read the choices.",
   "trap": "`and` between two tests, or a test without its own brackets. Both stop with an error.",
   "drill": [
    "6406532125965",
    "6406531230962",
    "640653902595"
   ]
  },
  {
   "id": "data-c-load",
   "concept": [
    "dataset-loaders-and-generators"
   ],
   "tone": 2,
   "title": "Load, fetch, make",
   "spot": [
    "load_wine()",
    "return_X_y=True",
    "make_blobs(…)"
   ],
   "formula": "\\begin{gathered}X.\\text{shape}= \\\\ (\\htmlClass{nh-i1}{\\text{samples}},\\,\\htmlClass{nh-i2}{\\text{features}})\\end{gathered}",
   "parts": [
    [
     "$\\text{samples}$",
     "one row each: `n_samples`",
     1
    ],
    [
     "$\\text{features}$",
     "all columns: `n_features`",
     2
    ]
   ],
   "tiny": {
    "ask": "`make_blobs(n_samples=16, centers=4, n_features=7)`: shape, points per cluster?",
    "answer": "(16, 7), and 4 each"
   },
   "trick": "`load_` and `fetch_` give one Bunch, `make_` gives X, y, `read_csv` gives a DataFrame.",
   "trap": "Centres or classes in the shape, `shape()` with brackets, or `X, y = load_wine()` without `return_X_y=True`.",
   "drill": [
    "6406531852252",
    "640653566237",
    "640653454873"
   ]
  },
  {
   "id": "data-c-apply",
   "concept": [
    "columns-apply-and-summaries"
   ],
   "tone": 3,
   "title": "What goes into apply",
   "spot": [
    "df.apply(f)",
    "apply(type).nunique()",
    "describe().T.shape"
   ],
   "formula": "\\begin{gathered}\\text{no axis: }\\htmlClass{nh-i1}{\\text{column}} \\\\ \\text{axis=1: }\\htmlClass{nh-i2}{\\text{row}}\\end{gathered}",
   "parts": [
    [
     "$\\text{column}$",
     "labels inside are row labels, so a column name is a KeyError",
     1
    ],
    [
     "$\\text{row}$",
     "labels inside are the column names",
     2
    ]
   ],
   "tiny": {
    "ask": "`pd.Series([2, np.nan, 'x']).apply(type).nunique()`",
    "answer": "3: int, float, str"
   },
   "trick": "Find `axis` first. For a new column, write its values down, then take `max` or `min`.",
   "trap": "Counting the rows that pass although `axis=1` is missing: the answer is −1.",
   "drill": [
    "6406531230964",
    "640653902594",
    "640653825134"
   ]
  },
  {
   "id": "data-c-group",
   "concept": [
    "groupby-and-value-counts"
   ],
   "tone": 4,
   "title": "Read the last word",
   "spot": [
    "groupby('A')['B'].mean()",
    "value_counts()",
    "average of the department"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{group}}\\to \\htmlClass{nh-i2}{\\text{column}} \\\\ \\to \\htmlClass{nh-i3}{\\text{last word}}\\end{gathered}",
   "parts": [
    [
     "$\\text{group}$",
     "one pile per value",
     1
    ],
    [
     "$\\text{column}$",
     "the numbers that are used",
     2
    ],
    [
     "$\\text{last word}$",
     "`mean` average, `sum` total, `count` filled cells",
     3
    ]
   ],
   "tiny": {
    "ask": "`pd.Series([5, 0, 5, 5, 0]).value_counts()[0]`",
    "answer": "2: the value 0 occurs twice"
   },
   "trick": "Whole groups: `groupby(k).filter(…)`, or a mask with `transform('mean')`.",
   "trap": "Testing each row's own number when the condition is about the average of its group.",
   "drill": [
    "6406532125960",
    "640653825133",
    "6406531043406"
   ]
  },
  {
   "id": "data-c-gaps",
   "concept": [
    "missing-values-in-pandas"
   ],
   "tone": 5,
   "title": "Gaps",
   "spot": [
    "dropna(thresh=…)",
    "subset=[…], how='all'",
    "isnull().sum()"
   ],
   "formula": "\\begin{gathered}\\text{stay if} \\\\ \\htmlClass{nh-i1}{\\text{filled cells}}\\ge \\htmlClass{nh-i2}{\\text{thresh}}\\end{gathered}",
   "parts": [
    [
     "$\\text{filled cells}$",
     "columns minus gaps, in that row",
     1
    ],
    [
     "$\\text{thresh}$",
     "the smallest number that is enough",
     2
    ]
   ],
   "tiny": {
    "ask": "`pd.Series([3, np.nan, 9]).mean()`",
    "answer": "6: (3 + 9) / 2"
   },
   "trick": "Ask in order: which columns (`subset`), any or all (`how`), or how many filled (`thresh`).",
   "trap": "Taking a 0 for a gap, plain `+` with a gap, or a fixed `/ 2`.",
   "drill": [
    "6406531425026",
    "6406531043409",
    "6406531425025"
   ]
  }
 ]
};
  A.cheat["mp-prep"] = {
 "lookup": [
  [
   "“what is printed”, a scaler and a small list",
   "Column by column: min, max, mean or largest size",
   "",
   "prep-c-scale"
  ],
  [
   "“which algorithms are impacted by scaling”",
   "Distance or weights: yes. Tree, Naive Bayes: no",
   "",
   "prep-c-scale"
  ],
  [
   "one-hot: how many columns, how many zeros",
   "Count distinct values of every column passed in",
   "",
   "prep-c-encode"
  ],
  [
   "LabelEncoder on a list of words",
   "Sort the distinct words, number them from 0",
   "",
   "prep-c-encode"
  ],
  [
   "resize, convert('L'), flatten: the shape",
   "Last resize × channels left, in one line",
   "",
   "prep-c-image"
  ],
  [
   "“which is data augmentation”",
   "Only what makes new versions: rotate, flip, crop",
   "",
   "prep-c-image"
  ],
  [
   "SelectKBest with scores and argsort",
   "First k of argsort are positions; look up names",
   "",
   "prep-c-select"
  ],
  [
   "VarianceThreshold: how many columns stay",
   "Variance of each column, divide by n, compare",
   "",
   "prep-c-select"
  ],
  [
   "`statistics_` of a SimpleImputer",
   "Mean of the known values, down each column",
   "",
   "prep-c-missing"
  ],
  [
   "KNNImputer and a “?” in a table",
   "Rank rows by squared distance, average the nearest",
   "",
   "prep-c-missing"
  ],
  [
   "two statements about fit and transform",
   "Model or tool? Training or test data?",
   "",
   "prep-c-api"
  ],
  [
   "add_dummy_feature",
   "Put a column of ones in front",
   "",
   "prep-c-api"
  ],
  [
   "explained_variance_ratio_ of 2 or 3 points",
   "Equal slopes: one line, so 1 and 0",
   "",
   "prep-c-pca"
  ],
  [
   "“which reduces the number of columns”",
   "PCA, t-SNE, Lasso, SelectKBest; never a scaler",
   "",
   "prep-c-pca"
  ]
 ],
 "cards": [
  {
   "id": "prep-c-scale",
   "concept": [
    "scaling-a-column"
   ],
   "tone": 1,
   "title": "Three scalers",
   "spot": [
    "StandardScaler, MinMaxScaler, MaxAbsScaler",
    "mean_, var_, data_max_",
    "impacted by feature scaling"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\frac{x-\\text{mean}}{\\text{std}}}\\quad \\htmlClass{nh-i3}{\\frac{x}{\\max |x|}} \\\\ \\htmlClass{nh-i2}{\\frac{x-\\min}{\\max-\\min}}\\end{gathered}",
   "parts": [
    [
     "$\\frac{x-\\text{mean}}{\\text{std}}$",
     "StandardScaler; the std divides by n",
     1
    ],
    [
     "$\\frac{x-\\min}{\\max-\\min}$",
     "MinMaxScaler; 0 to 1 on training data",
     2
    ],
    [
     "$\\frac{x}{\\max |x|}$",
     "MaxAbsScaler; the sign stays",
     3
    ]
   ],
   "tiny": {
    "ask": "Column 1, 1, 9, 9. New value 13. `StandardScaler` gives?",
    "answer": "mean 5, std 4: (13 − 5)/4 = 2"
   },
   "trick": "Two values, equally often: Standard always gives −1 and 1. A value equal to the mean gives 0.",
   "trap": "Dividing by the variance or by n − 1. Trees and Naive Bayes do not need a scaler; distances and weights do.",
   "drill": [
    "6406532128356",
    "6406531852255",
    "6406531862066"
   ]
  },
  {
   "id": "prep-c-encode",
   "concept": [
    "encoding-categories"
   ],
   "tone": 2,
   "title": "Names to numbers",
   "spot": [
    "OneHotEncoder … .shape",
    "LabelEncoder on a list of words",
    "MultiLabelBinarizer(classes=…)"
   ],
   "formula": "\\begin{gathered}\\text{columns}= \\\\ \\htmlClass{nh-i1}{\\text{distinct}}-\\htmlClass{nh-i2}{\\text{dropped}}\\end{gathered}",
   "parts": [
    [
     "$\\text{distinct}$",
     "one-hot: the distinct values of every input column, numbers too, added up",
     1
    ],
    [
     "$\\text{dropped}$",
     "one per input column with `drop='first'`, else 0",
     2
    ]
   ],
   "tiny": {
    "ask": "`LabelEncoder` on pear, nut, pear, egg?",
    "answer": "egg 0, nut 1, pear 2: `[2 1 2 0]`"
   },
   "trick": "Sort the names first: that is the order of the numbers and of the columns. One-hot rows have one 1 per input column; 5 names in 1 column: 80% zeros.",
   "trap": "Numbering by first appearance. An unseen name gets no number: `transform` raises an error.",
   "drill": [
    "6406531852251",
    "6406531043407",
    "6406531852270"
   ]
  },
  {
   "id": "prep-c-image",
   "concept": [
    "image-arrays-and-augmentation"
   ],
   "tone": 3,
   "title": "Image shapes",
   "spot": [
    "Image.fromarray, resize, convert('L')",
    "shape of the flattened image",
    "data augmentation"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{height}\\times\\text{width}} \\\\ \\times\\,\\htmlClass{nh-i2}{\\text{channels}}\\end{gathered}",
   "parts": [
    [
     "$\\text{height}\\times\\text{width}$",
     "from the last `resize((width, height))`: PIL says the width first",
     1
    ],
    [
     "$\\text{channels}$",
     "3 for colour, 1 after `convert('L')`",
     2
    ]
   ],
   "tiny": {
    "ask": "`resize((12, 5))`, `convert('L')`, `flatten()`: shape?",
    "answer": "`(60,)`"
   },
   "trick": "Ignore the original size. Take the last resize, ask if gray, then multiply.",
   "trap": "Resizing, gray and dividing by 255 are not augmentation. Rotating, flipping, cropping and zooming are.",
   "drill": [
    "6406532128358",
    "6406532125953",
    "6406532125952"
   ]
  },
  {
   "id": "prep-c-select",
   "concept": [
    "feature-selection"
   ],
   "tone": 4,
   "title": "Keep k, or pass the limit",
   "spot": [
    "SelectKBest, scores_, pvalues_",
    "argsort()",
    "VarianceThreshold(threshold=…)"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{k\\text{ best scores}} \\\\ \\htmlClass{nh-i2}{\\text{variance}>\\text{limit}}\\end{gathered}",
   "parts": [
    [
     "$k\\text{ best scores}$",
     "`SelectKBest`: the highest scores, so the smallest p-values",
     1
    ],
    [
     "$\\text{variance}>\\text{limit}$",
     "`VarianceThreshold`: divide by n, no target needed",
     2
    ]
   ],
   "tiny": {
    "ask": "Column 0, 0, 0, 1 and threshold 0.2. Does it stay?",
    "answer": "variance 0.1875: no"
   },
   "trick": "With p-values: read the first k numbers of argsort, then count the names from 0.",
   "trap": "Dropping a column with a high spread or a strong link to the target. Those are the good ones.",
   "drill": [
    "6406532128357",
    "6406531043410",
    "640653695966"
   ]
  },
  {
   "id": "prep-c-missing",
   "concept": [
    "filling-missing-values"
   ],
   "tone": 5,
   "title": "Fill the gap",
   "spot": [
    "SimpleImputer … statistics_",
    "KNNImputer(n_neighbors=…)",
    "a ? or nan in a table"
   ],
   "formula": "\\text{fill}=\\frac{\\htmlClass{nh-i1}{\\text{sum of known}}}{\\htmlClass{nh-i2}{\\text{how many}}}",
   "parts": [
    [
     "$\\text{sum of known}$",
     "the whole column, or with KNN only the nearest rows",
     1
    ],
    [
     "$\\text{how many}$",
     "gaps are never counted; with KNN this is `n_neighbors`",
     2
    ]
   ],
   "tiny": {
    "ask": "Column 5, gap, 11, gap, 2. Mean strategy?",
    "answer": "18/3 = 6"
   },
   "trick": "For KNN, compare squared distances: the roots do not change who is nearest. Rows with gaps: add up the shared columns, then times all columns over shared ones.",
   "trap": "Counting the gap: in the divisor, or as a 0 in the distance.",
   "drill": [
    "6406531852247",
    "6406531862073",
    "640653825144"
   ]
  },
  {
   "id": "prep-c-api",
   "concept": [
    "fit-transform-and-the-estimator-api"
   ],
   "tone": 1,
   "title": "fit, transform, predict",
   "spot": [
    "Statement 1 … Statement 2 …",
    "matched pairs",
    "why is preprocessing necessary"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{fit}}\\to\\htmlClass{nh-i2}{\\text{transform}} \\\\ \\text{or }\\htmlClass{nh-i3}{\\text{predict}}\\end{gathered}",
   "parts": [
    [
     "$\\text{fit}$",
     "learn, from training data only; `fit_transform` does both steps there",
     1
    ],
    [
     "$\\text{transform}$",
     "tools: scaler, encoder, imputer, PCA; also for test data",
     2
    ],
    [
     "$\\text{predict}$",
     "models: a classifier or regressor has no `transform`",
     3
    ]
   ],
   "tiny": {
    "ask": "`MinMaxScaler` fitted on 0, 10. `transform` of 12?",
    "answer": "1.2: the old min and max stay"
   },
   "trick": "Ask two things: model or tool? Training or test? The call follows.",
   "trap": "Data that needs work: one city in three spellings, gaps, words, mixed scales. Not: only numbers, or values from 0 to 1.",
   "drill": [
    "6406531852259",
    "640653815215",
    "640653903941"
   ]
  },
  {
   "id": "prep-c-pca",
   "concept": [
    "pca-and-explained-variance"
   ],
   "tone": 2,
   "title": "PCA shares",
   "spot": [
    "explained_variance_ratio_",
    "n_components=…",
    "dimensionality reduction"
   ],
   "formula": "\\text{one line}\\Rightarrow[\\htmlClass{nh-i1}{1}\\;\\;\\htmlClass{nh-i2}{0}]",
   "parts": [
    [
     "$1$",
     "share of component 1 when all points lie on one line",
     1
    ],
    [
     "$0$",
     "share of component 2: nothing is left",
     2
    ]
   ],
   "tiny": {
    "ask": "Points (0, 0), (1, 4), (3, 12). First share?",
    "answer": "slope 4 twice, one line: 1.0"
   },
   "trick": "A tiny X in the question: check two slopes first. The shares come largest first.",
   "trap": "A component is a mix of all old columns, not the best old one. A scaler never makes fewer columns.",
   "drill": [
    "640653815209",
    "640653611173",
    "6406531043411"
   ]
  }
 ]
};
  A.cheat["mp-linear"] = {
 "lookup": [
  [
   "coef_ and intercept_ are printed, “predict …”",
   "Weights × features + intercept, keep the signs",
   "",
   "lin-c-coef"
  ],
  [
   "W₂ is a multiple of W₁, fit_intercept=False",
   "Take one row, replace W₂, divide",
   "",
   "lin-c-coef"
  ],
  [
   "two outputs, two blanks for penalty",
   "Exact 0 is l1; tiny like 3e-04 is l2",
   "",
   "lin-c-ridge"
  ],
  [
   "“correct regarding regularization”",
   "Bias up, variance down, against overfitting",
   "",
   "lin-c-ridge"
  ],
  [
   "“what will be the shape” after PolynomialFeatures",
   "Rows from reshape, then count the columns",
   "",
   "lin-c-poly"
  ],
  [
   "interaction_only=True",
   "Cross out every power; keep the ones",
   "",
   "lin-c-poly"
  ],
  [
   "a list of wishes for SGDRegressor",
   "One wish, one setting; cross out by one number",
   "",
   "lin-c-sgd"
  ],
  [
   "learning_rate='adaptive', true statements",
   "Fixed while it improves, ÷ 5 when stuck",
   "",
   "lin-c-sgd"
  ],
  [
   "“does not fit in memory”, chunksize",
   "One model, partial_fit on every chunk",
   "",
   "lin-c-partial"
  ],
  [
   "“which estimators implement partial_fit”",
   "SGD, MultinomialNB, MiniBatchKMeans, scalers",
   "",
   "lin-c-partial"
  ]
 ],
 "cards": [
  {
   "id": "lin-c-coef",
   "concept": [
    "coefficients-and-intercept"
   ],
   "tone": 1,
   "title": "Read the weights",
   "spot": [
    "coef_ and intercept_",
    "what does the coefficient represent",
    "fit_intercept=False"
   ],
   "formula": "\\hat y=\\htmlClass{nh-i1}{w_1}x_1+\\htmlClass{nh-i1}{w_2}x_2+\\htmlClass{nh-i2}{b}",
   "parts": [
    [
     "$w$",
     "the change for one more unit, others fixed; `coef_`",
     1
    ],
    [
     "$b$",
     "`intercept_`; 0 with `fit_intercept=False`",
     2
    ]
   ],
   "tiny": {
    "ask": "No intercept, rows [1, 3] → 20 and [2, 6] → 40, W₂ = 3W₁. What is W₁?",
    "answer": "W₁ + 9W₁ = 20, so 2"
   },
   "trick": "Write the values under the column names first. A one-hot row has one 1 and the rest 0.",
   "trap": "Forgetting the intercept or the second column. Without an intercept the score is not always lower: check if two columns differ by a constant.",
   "drill": [
    "640653697768",
    "640653611179",
    "6406531043415"
   ]
  },
  {
   "id": "lin-c-ridge",
   "concept": [
    "ridge-lasso-and-elastic-net"
   ],
   "tone": 2,
   "title": "Ridge or Lasso",
   "spot": [
    "alpha=",
    "penalty=",
    "weights that are exactly 0."
   ],
   "formula": "\\begin{gathered}\\text{errors}^2+\\htmlClass{nh-i1}{\\alpha}\\htmlClass{nh-i2}{\\sum w^2}\\\\\\text{errors}^2+\\htmlClass{nh-i1}{\\alpha}\\htmlClass{nh-i3}{\\sum |w|}\\end{gathered}",
   "parts": [
    [
     "$\\alpha$",
     "the strength: larger alpha, smaller weights",
     1
    ],
    [
     "$\\sum w^2$",
     "Ridge, L2: small, but not 0",
     2
    ],
    [
     "$\\sum |w|$",
     "Lasso, L1: some exactly 0; elastic net has both",
     3
    ]
   ],
   "tiny": {
    "ask": "x = 0, 1, 2 and y = 0, 4, 8. Weight for `Ridge(alpha=2)`? For `Lasso(alpha=1)`?",
    "answer": "8 / (2 + 2) = 2, and (8 − 3) / 2 = 2.5"
   },
   "trick": "Read alpha from the object that was fitted. Then count: one weight per feature.",
   "trap": "A second `Ridge(...)` line that nobody fits, and `score()` without data: that is a TypeError.",
   "drill": [
    "6406532125969",
    "640653903948",
    "640653697773"
   ]
  },
  {
   "id": "lin-c-poly",
   "concept": [
    "polynomialfeatures"
   ],
   "tone": 3,
   "title": "Polynomial columns",
   "spot": [
    "PolynomialFeatures(degree=…)",
    "interaction_only=True",
    "X_poly.shape"
   ],
   "formula": "\\htmlClass{nh-i1}{1},\\;\\htmlClass{nh-i2}{a,\\;b},\\;\\htmlClass{nh-i3}{a^2,\\;ab,\\;b^2}",
   "parts": [
    [
     "$1$",
     "the ones; gone with `include_bias=False`",
     1
    ],
    [
     "$a,\\;b$",
     "the features themselves",
     2
    ],
    [
     "$a^2,\\;ab,\\;b^2$",
     "degree 2; `interaction_only=True` keeps only ab",
     3
    ]
   ],
   "tiny": {
    "ask": "One feature, x = 4, `degree=3`. The new row?",
    "answer": "[1, 4, 16, 64]"
   },
   "trick": "Count: $\\binom{n+d}{d}$ with the ones. One feature: d + 1.",
   "trap": "Forgetting the ones, or using the wrong rows: `reshape(-1, 2)` halves the count of numbers.",
   "drill": [
    "6406531043417",
    "640653697762",
    "640653566246"
   ]
  },
  {
   "id": "lin-c-sgd",
   "concept": [
    "sgdregressor-settings"
   ],
   "tone": 4,
   "title": "SGDRegressor settings",
   "spot": [
    "which snippet implements this",
    "after each epoch",
    "adaptive, invscaling, tol"
   ],
   "formula": "\\htmlClass{nh-i1}{w}\\leftarrow w-\\htmlClass{nh-i2}{\\eta}\\cdot \\htmlClass{nh-i3}{(\\hat y-y)}\\cdot x",
   "parts": [
    [
     "$w$",
     "changed after every single row",
     1
    ],
    [
     "$\\eta$",
     "the rate: starts at `eta0`, then follows `learning_rate`",
     2
    ],
    [
     "$(\\hat y-y)$",
     "the error of this one row",
     3
    ]
   ],
   "tiny": {
    "ask": "Weight 2, no intercept yet (0), rate 0.1. The row is x = 1, y = 5. New weight?",
    "answer": "2 − 0.1 · (2 − 5) · 1 = 2.3"
   },
   "trick": "`eta0` is the step, `alpha` the penalty, `max_iter` the epochs, `power_t` only for invscaling.",
   "trap": "`tol` can end training before `max_iter`. `adaptive` does not shrink the rate at every epoch.",
   "drill": [
    "6406532128352",
    "6406531425018",
    "6406531403355"
   ]
  },
  {
   "id": "lin-c-partial",
   "concept": [
    "data-larger-than-memory-and-partial-fit"
   ],
   "tone": 5,
   "title": "Too big for memory",
   "spot": [
    "partial_fit instead of fit",
    "pd.read_csv(…, ____=1024)",
    "data keeps coming"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{chunksize}} \\\\ \\to \\htmlClass{nh-i2}{\\text{partial\\_fit}} \\\\ \\text{one model}\\end{gathered}",
   "parts": [
    [
     "$\\text{chunksize}$",
     "`read_csv` gives one small table per turn",
     1
    ],
    [
     "$\\text{partial\\_fit}$",
     "goes on from the old weights; `fit` starts again",
     2
    ]
   ],
   "tiny": {
    "ask": "`Lasso` or `MaxAbsScaler`: which has `partial_fit`?",
    "answer": "`MaxAbsScaler`"
   },
   "trick": "Ask: can it improve with new rows only? Small steps, counts, or a running mean: yes.",
   "trap": "Trees, forests, `Ridge`, `LinearRegression` and `OneHotEncoder` have only `fit`.",
   "drill": [
    "6406531043423",
    "640653609417",
    "640653563996"
   ]
  }
 ]
};
  A.cheat["mp-eval"] = {
 "lookup": [
  [
   "“how many models will be trained”, cv=loo",
   "The number of rows; forget the columns",
   "",
   "eval-c-folds"
  ],
  [
   "“may be the correct output” of split(X)",
   "Training first, sizes, no row twice",
   "",
   "eval-c-folds"
  ],
  [
   "r2_score with a short list",
   "Mean of y first, then 1 − ratio",
   "",
   "eval-c-r2"
  ],
  [
   "1 − np.var(errors) / np.var(y)",
   "Explained variance, not R²",
   "",
   "eval-c-r2"
  ],
  [
   "“test data has exactly … samples”",
   "Turn each choice into test rows",
   "",
   "eval-c-split"
  ],
  [
   "“effect of the number of samples”",
   "learning_curve",
   "",
   "eval-c-split"
  ],
  [
   "DummyRegressor and a table of features",
   "Use only Y: mean, or sorted middle",
   "",
   "eval-c-dummy"
  ],
  [
   "most_frequent and score",
   "Share of the largest class",
   "",
   "eval-c-dummy"
  ],
  [
   "a blank after scoring=",
   "Numbers or classes? Then: is large good?",
   "",
   "eval-c-score"
  ]
 ],
 "cards": [
  {
   "id": "eval-c-folds",
   "concept": [
    "cross-validation-splitters"
   ],
   "tone": 1,
   "title": "Splits and models",
   "spot": [
    "how many models will be trained",
    "print(train, test)",
    "LeaveOneOut, LeavePOut, KFold"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{models}}=\\htmlClass{nh-i2}{\\text{splits}}\\\\ \\text{leave-one-out: }\\htmlClass{nh-i3}{n}\\end{gathered}",
   "parts": [
    [
     "$\\text{models}$",
     "one new model and one score per split",
     1
    ],
    [
     "$\\text{splits}$",
     "`n_splits`; for repeated folds times `n_repeats`",
     2
    ],
    [
     "$n$",
     "the number of rows, never of columns",
     3
    ]
   ],
   "tiny": {
    "ask": "`LeavePOut(p=2)` on 6 rows. How many splits?",
    "answer": "6 × 5 / 2 = 15"
   },
   "trick": "`LeavePOut(p=2)`: all pairs, n(n − 1)/2. Printed output: training part first, right sizes, no row on both sides. Plain `KFold` tests blocks in order.",
   "trap": "Counting columns, or reading the printed positions as values of `X`. Positions start at 0.",
   "drill": [
    "6406532128341",
    "6406531043419",
    "640653566243"
   ]
  },
  {
   "id": "eval-c-r2",
   "concept": [
    "r-squared-and-error-metrics"
   ],
   "tone": 2,
   "title": "R² and the mean errors",
   "spot": [
    "r2_score(y_true, y_pred)",
    "mean_absolute_error, max_error",
    "range of the metric"
   ],
   "formula": "R^2=\\htmlClass{nh-i3}{1-}\\frac{\\htmlClass{nh-i1}{\\sum (y-\\hat y)^2}}{\\htmlClass{nh-i2}{\\sum (y-\\bar y)^2}}",
   "parts": [
    [
     "$\\sum (y-\\hat y)^2$",
     "your errors, squared and added",
     1
    ],
    [
     "$\\sum (y-\\bar y)^2$",
     "distances from the mean of the true values, squared and added",
     2
    ],
    [
     "$1-$",
     "do not forget it: the ratio is not the answer",
     3
    ]
   ],
   "tiny": {
    "ask": "`y = [1, 2, 3]`, `p = [1, 2, 5]`. R² and MAE?",
    "answer": "1 − 4/2 = −1, and 2/3 = 0.67"
   },
   "trick": "Do the bottom first: the mean of `y`, then the squares. MAE is the average of the errors without signs, `max_error` the largest.",
   "trap": "Thinking R² stops at 0. It goes from minus infinity to 1. With `np.var` of the errors on top it is explained variance, not R².",
   "drill": [
    "6406532128343",
    "6406531425021",
    "6406531043412"
   ]
  },
  {
   "id": "eval-c-split",
   "concept": [
    "splitting-leakage-and-learning-curves"
   ],
   "tone": 3,
   "title": "Split sizes, seeds, bias and variance",
   "spot": [
    "train_test_split(…)",
    "random_state",
    "bias, variance, data snooping"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{train high}}\\text{: bias}\\\\ \\htmlClass{nh-i2}{\\text{gap}}\\text{: variance}\\end{gathered}",
   "parts": [
    [
     "$\\text{train high}$",
     "training error high: the model is too simple; more rows do not help",
     1
    ],
    [
     "$\\text{gap}$",
     "low training error, high test error: overfitting; more rows or regularization help",
     2
    ]
   ],
   "tiny": {
    "ask": "120 rows, `train_size=0.75`. How many test rows?",
    "answer": "30"
   },
   "trick": "Turn every size into test rows: a decimal is a share, a whole number counts rows. Same sizes and same seed give the same rows.",
   "trap": "Thinking `random_state` makes a model better. It only makes the run repeatable.",
   "drill": [
    "6406532128348",
    "6406531852245",
    "640653903940"
   ]
  },
  {
   "id": "eval-c-dummy",
   "concept": [
    "dummy-baselines"
   ],
   "tone": 4,
   "title": "Dummy models",
   "spot": [
    "DummyRegressor, DummyClassifier",
    "strategy=",
    "a table of features you do not need"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{prediction}}=\\htmlClass{nh-i2}{\\text{constant}}\\\\ \\text{from }\\htmlClass{nh-i3}{\\text{train y}}\\end{gathered}",
   "parts": [
    [
     "$\\text{prediction}$",
     "the same for every row; `X` is ignored",
     1
    ],
    [
     "$\\text{constant}$",
     "the mean (default), the median, or the largest class",
     2
    ],
    [
     "$\\text{train y}$",
     "the training target, never the test target",
     3
    ]
   ],
   "tiny": {
    "ask": "`y` has 45 rows of class 1 and 15 of class 0, `most_frequent`. Accuracy?",
    "answer": "45/60 = 0.75"
   },
   "trick": "Cover the features and look at `y` only. If it always says 1, recall is 1 and precision is the share of class 1.",
   "trap": "Taking the median without sorting, or the mean of the test target.",
   "drill": [
    "6406532125945",
    "6406531230939",
    "640653902612"
   ]
  },
  {
   "id": "eval-c-score",
   "concept": [
    "valid-scoring-names"
   ],
   "tone": 5,
   "title": "Scoring names",
   "spot": [
    "scoring='____'",
    "cross_val_score, GridSearchCV",
    "neg_ in the choices"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{score}}\\to \\text{plain name}\\\\ \\htmlClass{nh-i2}{\\text{error}}\\to \\htmlClass{nh-i3}{\\text{neg\\_…}}\\end{gathered}",
   "parts": [
    [
     "$\\text{score}$",
     "good when large: `r2`, `accuracy`, `roc_auc`, `f1`",
     1
    ],
    [
     "$\\text{error}$",
     "good when small: mean absolute error, mean squared error",
     2
    ],
    [
     "$\\text{neg\\_…}$",
     "minus the error, as in `neg_mean_absolute_error`: the largest wins",
     3
    ]
   ],
   "tiny": {
    "ask": "Does `neg_f1` exist as a scoring name?",
    "answer": "No. `f1` is already good when large."
   },
   "trick": "First the model: numbers or classes? Then the sign: is large good?",
   "trap": "`r2` for a classifier, or `mean_squared_error` without `neg_`. `entropy` is a criterion, not a score.",
   "drill": [
    "6406531425029",
    "640653825158",
    "6406531043414"
   ]
  }
 ]
};
  A.cheat["mp-tune"] = {
 "lookup": [
  [
   "“what should the blank contain” in a grid",
   "Find the step that owns the setting: step__setting",
   "",
   "tune-c-names"
  ],
  [
   "“which block runs correctly”, long search code",
   "Check param_grid, cv, refit, then the ranges",
   "",
   "tune-c-names"
  ],
  [
   "“first impute, then scale”",
   "Check the order of the list",
   "",
   "tune-c-pipe"
  ],
  [
   "a pipeline inside a search: true statements",
   "Every fold fits every step again",
   "",
   "tune-c-pipe"
  ],
  [
   "“how many models will be trained”",
   "Combinations × folds, no refit",
   "",
   "tune-c-fits"
  ],
  [
   "“how many combinations”",
   "Multiply inside { }, add between { }; no folds",
   "",
   "tune-c-fits"
  ],
  [
   "“first row of the transformed array”",
   "Sort the categories, then go tool by tool",
   "",
   "tune-c-columns"
  ],
  [
   "“shape” after a ColumnTransformer",
   "Same rows; add the columns of each tool",
   "",
   "tune-c-columns"
  ],
  [
   "n_iter in the code",
   "That is the number of combinations",
   "",
   "tune-c-random"
  ],
  [
   "“ridge / lasso using SGD”",
   "SGDRegressor, l2 or l1, then step__alpha",
   "",
   "tune-c-random"
  ],
  [
   "np.arange passed as alphas",
   "(value − start) / step must be whole; stop is out",
   "",
   "tune-c-ridge"
  ],
  [
   "possible output of best_score_ with neg_…",
   "Take the value that is not above 0",
   "",
   "tune-c-ridge"
  ],
  [
   "FeatureUnion of polynomial features and PCA",
   "Count each part, then add",
   "",
   "tune-c-union"
  ],
  [
   "a gap in the data and a scaler",
   "Fill with the mean of the known, then scale",
   "",
   "tune-c-fill"
  ],
  [
   "“which is (not) a hyperparameter”",
   "Underscore at the end: learned, so no",
   "",
   "tune-c-hyper"
  ]
 ],
 "cards": [
  {
   "id": "tune-c-names",
   "concept": [
    "naming-parameters-in-a-grid"
   ],
   "tone": 1,
   "title": "Names in a grid",
   "spot": [
    "param_grid with a blank",
    "estimator__…",
    "which code block will run?"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{step}}\\;\\htmlClass{nh-i2}{\\_\\,\\_}\\;\\htmlClass{nh-i3}{\\text{setting}}",
   "parts": [
    [
     "$\\text{step}$",
     "the name given in the pipeline; `estimator` for the model inside an ensemble",
     1
    ],
    [
     "$\\_\\,\\_$",
     "two underscores, always",
     2
    ],
    [
     "$\\text{setting}$",
     "a setting that this object really has",
     3
    ]
   ],
   "tiny": {
    "ask": "The step is `('vec', CountVectorizer())`. Name for `min_df`?",
    "answer": "`vec__min_df`"
   },
   "trick": "Find who owns the setting. Then write one prefix for each object you must enter.",
   "trap": "One underscore, or the class name in place of the step name. The search stops with a ValueError.",
   "drill": [
    "6406531852261",
    "640653815228",
    "640653451506"
   ]
  },
  {
   "id": "tune-c-pipe",
   "concept": [
    "pipeline-steps-and-rules"
   ],
   "tone": 2,
   "title": "Order of the steps",
   "spot": [
    "first … then …",
    "fit_transform on a pipeline",
    "scaler inside GridSearchCV"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{fit + transform}} \\\\ \\to \\htmlClass{nh-i2}{\\text{last: fit}}\\end{gathered}",
   "parts": [
    [
     "$\\text{fit + transform}$",
     "every step before the last, in the order of the list",
     1
    ],
    [
     "$\\text{last: fit}$",
     "the last step may be a model; the pipeline can do what it can do",
     2
    ]
   ],
   "tiny": {
    "ask": "Scaler in a pipeline, 80 rows, `cv=4`. How many rows does it learn from in each fold?",
    "answer": "60"
   },
   "trick": "Read the list from first to last as a sentence: fill, then scale, then model.",
   "trap": "Calling `fit_transform` when the last step is a model, or `dropna()` on every gap before an imputer.",
   "drill": [
    "6406532128345",
    "6406531852242",
    "640653902598"
   ]
  },
  {
   "id": "tune-c-fits",
   "concept": [
    "counting-fits-in-a-grid-search"
   ],
   "tone": 3,
   "title": "Count the fits",
   "spot": [
    "how many models will be trained",
    "how many combinations",
    "best_score_"
   ],
   "formula": "\\begin{gathered}\\text{fits}=\\htmlClass{nh-i1}{\\text{combinations}} \\\\ \\times \\htmlClass{nh-i2}{\\text{folds}}\\end{gathered}",
   "parts": [
    [
     "$\\text{combinations}$",
     "multiply inside one dictionary, add the dictionaries of a list",
     1
    ],
    [
     "$\\text{folds}$",
     "`cv`; 5 if it is not written",
     2
    ]
   ],
   "tiny": {
    "ask": "`[{'C': 2 values, 'gamma': 5 values}, {'degree': 3 values}]`, `cv=5`. Fits?",
    "answer": "(10 + 3) × 5 = 65"
   },
   "trick": "Write out every `range`. The stop value is never in it. For trees of a forest, multiply by `n_estimators` too.",
   "trap": "Stopping at the combinations, or adding the final refit: the papers leave it out.",
   "drill": [
    "6406532128344",
    "640653697786",
    "640653697782"
   ]
  },
  {
   "id": "tune-c-columns",
   "concept": [
    "columntransformer-output"
   ],
   "tone": 4,
   "title": "Output of a ColumnTransformer",
   "spot": [
    "first row after preprocessing",
    "X.shape after fit_transform",
    "drop='first'"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{scaled}}+\\htmlClass{nh-i2}{\\text{categories}} \\\\ +\\,\\htmlClass{nh-i3}{\\text{rest}}\\end{gathered}",
   "parts": [
    [
     "$\\text{scaled}$",
     "one column for each input column",
     1
    ],
    [
     "$\\text{categories}$",
     "one-hot: one for each category, sorted; one fewer with `drop='first'`",
     2
    ],
    [
     "$\\text{rest}$",
     "unlisted columns, only with `remainder='passthrough'`",
     3
    ]
   ],
   "tiny": {
    "ask": "3 numbers scaled, one-hot with `drop='first'` on 5 categories. How many columns?",
    "answer": "3 + 4 = 7"
   },
   "trick": "Write the sorted categories first. Then build the row tool by tool, in the order of the list.",
   "trap": "Placing the categories in the order they appear in the data.",
   "drill": [
    "6406532125959",
    "6406531862072",
    "640653815207"
   ]
  },
  {
   "id": "tune-c-random",
   "concept": [
    "randomizedsearchcv"
   ],
   "tone": 5,
   "title": "Random search",
   "spot": [
    "n_iter",
    "param_distributions",
    "by SGD … with RandomizedSearchCV"
   ],
   "formula": "\\text{fits}=\\htmlClass{nh-i1}{\\text{n\\_iter}}\\times \\htmlClass{nh-i2}{\\text{folds}}",
   "parts": [
    [
     "$\\text{n\\_iter}$",
     "how many combinations are drawn; 10 if it is not written",
     1
    ],
    [
     "$\\text{folds}$",
     "`cv`; more folds, more work",
     2
    ]
   ],
   "tiny": {
    "ask": "Three lists of 4 values, `n_iter=9`, `cv=4`. Combinations and fits?",
    "answer": "9 combinations, 36 fits"
   },
   "trick": "Look for `n_iter` before you look at the lists. By SGD: `SGDRegressor` with `penalty='l2'` for ridge, `'l1'` for lasso.",
   "trap": "Multiplying the lists as in a grid search.",
   "drill": [
    "6406532125964",
    "6406531230942",
    "6406531043418"
   ]
  },
  {
   "id": "tune-c-ridge",
   "concept": [
    "ridgecv-and-its-alphas"
   ],
   "tone": 1,
   "title": "Alphas and minus errors",
   "spot": [
    "np.arange as alphas",
    "neg_mean_squared_error",
    "tune ridge"
   ],
   "formula": "\\begin{gathered}\\frac{\\htmlClass{nh-i1}{v}-\\htmlClass{nh-i2}{\\text{start}}}{\\htmlClass{nh-i3}{\\text{step}}}\\ \\text{whole} \\\\ v<\\htmlClass{nh-i4}{\\text{stop}}\\end{gathered}",
   "parts": [
    [
     "$v$",
     "the value you test",
     1
    ],
    [
     "$\\text{start}$",
     "always in the list",
     2
    ],
    [
     "$\\text{step}$",
     "added again and again",
     3
    ],
    [
     "$\\text{stop}$",
     "never in the list",
     4
    ]
   ],
   "tiny": {
    "ask": "Is 0.5 in `np.arange(0.05, 1, 0.15)`?",
    "answer": "Yes: 0.45 / 0.15 = 3 steps"
   },
   "trick": "For a `neg_…` score, look at the sign first: it is never above 0. Closer to 0 is better.",
   "trap": "Counting from zero, or taking the stop value as an alpha.",
   "drill": [
    "6406531230954",
    "640653451482",
    "640653451483"
   ]
  },
  {
   "id": "tune-c-union",
   "concept": [
    "featureunion-column-counts"
   ],
   "tone": 2,
   "title": "Columns of a FeatureUnion",
   "spot": [
    "FeatureUnion",
    "PolynomialFeatures and PCA",
    "shape of X_transformed"
   ],
   "formula": "\\htmlClass{nh-i1}{\\binom{n+d}{d}}\\htmlClass{nh-i2}{-1}+\\htmlClass{nh-i3}{k}",
   "parts": [
    [
     "$\\binom{n+d}{d}$",
     "all polynomial columns of $n$ inputs up to degree $d$",
     1
    ],
    [
     "$-1$",
     "only with `include_bias=False`",
     2
    ],
    [
     "$k$",
     "the columns of the other part, such as `PCA(k)`",
     3
    ]
   ],
   "tiny": {
    "ask": "4 columns, degree 2 without bias, joined with `PCA(3)`. How many columns?",
    "answer": "14 + 3 = 17"
   },
   "trick": "Degree 2: originals + squares + n(n − 1)/2 products. A scaler after it changes no count.",
   "trap": "Forgetting the products of different columns, or the originals.",
   "drill": [
    "6406531852267",
    "6406531252131"
   ]
  },
  {
   "id": "tune-c-fill",
   "concept": [
    "imputing-and-scaling-by-hand"
   ],
   "tone": 3,
   "title": "Fill, then scale",
   "spot": [
    "print(out[3, 0])",
    "SimpleImputer then a scaler",
    "statistics_"
   ],
   "formula": "\\frac{\\htmlClass{nh-i1}{x}-\\htmlClass{nh-i2}{\\min}}{\\htmlClass{nh-i3}{\\max-\\min}}",
   "parts": [
    [
     "$x$",
     "the value; a gap first becomes the mean of the known values",
     1
    ],
    [
     "$\\min$",
     "the smallest value of the filled column",
     2
    ],
    [
     "$\\max-\\min$",
     "the range of the filled column",
     3
    ]
   ],
   "tiny": {
    "ask": "Column 1, gap, 9, 2: mean, then min-max. What is the gap?",
    "answer": "4, then (4 − 1)/8 = 0.375"
   },
   "trick": "Copy the whole column, then do one step at a time. Never work along the row.",
   "trap": "Counting the gap when you divide for the mean, or stopping before the scaling.",
   "drill": [
    "640653825147",
    "640653825149",
    "640653611172"
   ]
  },
  {
   "id": "tune-c-hyper",
   "concept": [
    "parameters-versus-hyperparameters"
   ],
   "tone": 4,
   "title": "You set it, or fit finds it",
   "spot": [
    "which is a hyperparameter",
    "intercept_",
    "a name beside a class"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{you set}}\\to \\text{fit} \\\\ \\to \\htmlClass{nh-i2}{\\text{learned\\_}}\\end{gathered}",
   "parts": [
    [
     "$\\text{you set}$",
     "hyperparameter: typed in the brackets, such as `max_depth`",
     1
    ],
    [
     "$\\text{learned\\_}$",
     "parameter: its name ends in an underscore, such as `coef_`",
     2
    ]
   ],
   "tiny": {
    "ask": "In `LogisticRegression`: `max_iter` or `classes_`, which is the hyperparameter?",
    "answer": "`max_iter`"
   },
   "trick": "Ask: can I type it in the brackets of **this** class?",
   "trap": "Accepting a real setting beside a class that does not have it.",
   "drill": [
    "6406531862085",
    "6406531852262",
    "640653903947"
   ]
  }
 ]
};
  A.cheat["mp-linclass"] = {
 "lookup": [
  [
   "which solver for elastic-net, or L1",
   "saga; pure L1 on small data: liblinear",
   "",
   "cls-c-logreg"
  ],
  [
   "“cannot be used for multinomial”",
   "liblinear",
   "",
   "cls-c-logreg"
  ],
  [
   "C and max_iter in LogisticRegression",
   "C: always a penalty. max_iter: at most",
   "",
   "cls-c-logreg"
  ],
  [
   "blank in SVC(kernel=____)",
   "linear, poly, rbf, sigmoid; nothing else",
   "",
   "cls-c-kernel"
  ],
  [
   "“least overfitting”, several values of C",
   "Take the smallest C",
   "",
   "cls-c-kernel"
  ],
  [
   "“output of support_vectors_”",
   "Closest pair from opposite classes",
   "",
   "cls-c-margin"
  ],
  [
   "LinearSVC and decision_function, shape[1]",
   "Count the classes in y",
   "",
   "cls-c-margin"
  ],
  [
   "Perceptron on four points, then predict",
   "Which side? Return that label from y",
   "",
   "cls-c-perc"
  ],
  [
   "“highest accuracy a perceptron can achieve”",
   "Draw; count the misses of the best line",
   "",
   "cls-c-perc"
  ],
  [
   "“stochastic version of a … model”",
   "Match the loss: hinge, log_loss, perceptron",
   "",
   "cls-c-loss"
  ],
  [
   "data larger than memory, gradient descent",
   "SGDClassifier with partial_fit",
   "",
   "cls-c-loss"
  ],
  [
   "“parameters of the last fit are lost”",
   "warm_start=True",
   "",
   "cls-c-warm"
  ],
  [
   "“probability of each class”",
   "predict_proba(X)",
   "",
   "cls-c-warm"
  ],
  [
   "RidgeClassifier and “no regularization”",
   "alpha=0",
   "",
   "cls-c-ridge"
  ]
 ],
 "cards": [
  {
   "id": "cls-c-logreg",
   "concept": [
    "logisticregression-settings"
   ],
   "tone": 1,
   "title": "LogisticRegression settings",
   "spot": [
    "LogisticRegression(C=…, max_iter=…)",
    "which solver",
    "class_weight='balanced'"
   ],
   "formula": "\\text{weight}=\\frac{\\htmlClass{nh-i1}{n}}{\\htmlClass{nh-i2}{k}\\times\\htmlClass{nh-i3}{n_{class}}}",
   "parts": [
    [
     "$n$",
     "all rows",
     1
    ],
    [
     "$k$",
     "the number of classes",
     2
    ],
    [
     "$n_{class}$",
     "the rows of this class: rare class, large weight",
     3
    ]
   ],
   "tiny": {
    "ask": "`class_weight='balanced'`, 150 rows of class 0 and 50 of class 1. Weight of class 1?",
    "answer": "200 / (2 × 50) = 2"
   },
   "trick": "Solver: L1 or a mix is `saga`; pure L1 on small data also `liblinear`; softmax is anything but `liblinear`.",
   "trap": "“No regularization because `C` is set” and “exactly `max_iter` iterations” are both false. Small `C` is a strong penalty.",
   "drill": [
    "6406531230955",
    "6406532125955",
    "640653902607"
   ]
  },
  {
   "id": "cls-c-kernel",
   "concept": [
    "kernels-gamma-and-c"
   ],
   "tone": 2,
   "title": "Kernel, gamma and C",
   "spot": [
    "kernel = ____",
    "larger values of C",
    "gamma='auto'"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{C\\uparrow}\\;\\text{or}\\;\\htmlClass{nh-i2}{\\gamma\\uparrow} \\\\ \\Rightarrow\\;\\htmlClass{nh-i3}{\\text{bends more}}\\end{gathered}",
   "parts": [
    [
     "$C\\uparrow$",
     "a mistake costs more, so regularization is weaker",
     1
    ],
    [
     "$\\gamma\\uparrow$",
     "only very close points count as similar",
     2
    ],
    [
     "$\\text{bends more}$",
     "too much is overfitting; turn them down for a simple boundary",
     3
    ]
   ],
   "tiny": {
    "ask": "`X` has 8 columns. What is `gamma='auto'`?",
    "answer": "1/8 = 0.125"
   },
   "trick": "Kernels are linear, poly, rbf, sigmoid. Cross out everything else. `degree` counts only for poly.",
   "trap": "Taking `'scale'` or lasso for a kernel, or thinking `C` must lie between two limits. It only has to be above 0.",
   "drill": [
    "6406531252147",
    "640653697779",
    "640653815222"
   ]
  },
  {
   "id": "cls-c-margin",
   "concept": [
    "support-vectors-and-the-margin"
   ],
   "tone": 3,
   "title": "Support vectors",
   "spot": [
    "support_vectors_, support_, n_support_",
    "hard margin",
    "nu in NuSVC"
   ],
   "formula": "\\begin{gathered}\\text{errors}\\le \\htmlClass{nh-i1}{\\nu}\\\\ \\htmlClass{nh-i1}{\\nu}\\le \\htmlClass{nh-i2}{\\text{support vectors}}\\end{gathered}",
   "parts": [
    [
     "$\\nu$",
     "a share of the points, between 0 and 1",
     1
    ],
    [
     "$\\text{support vectors}$",
     "the training points nearest to the boundary; only they hold it",
     2
    ]
   ],
   "tiny": {
    "ask": "`y` has 6 classes. How many columns has `LinearSVC().fit(X, y).decision_function(X)`?",
    "answer": "6, one per class"
   },
   "trick": "Support vectors: try the closest pair from opposite classes, then check that no other point lies inside or on the edge of their gap. Hard margin: separable data only, then every training point is right.",
   "trap": "`support_` is row numbers, `support_vectors_` is points, `n_support_` is counts. A hard margin is not robust to outliers.",
   "drill": [
    "640653903956",
    "640653697763",
    "640653357279"
   ]
  },
  {
   "id": "cls-c-perc",
   "concept": [
    "perceptron"
   ],
   "tone": 4,
   "title": "Perceptron",
   "spot": [
    "Perceptron(tol=None)",
    "highest accuracy a perceptron can achieve",
    "fit loses the old parameters"
   ],
   "formula": "\\text{score}=\\htmlClass{nh-i1}{w\\cdot x}+\\htmlClass{nh-i2}{b}",
   "parts": [
    [
     "$w\\cdot x$",
     "weights times features, added up",
     1
    ],
    [
     "$b$",
     "the intercept; a score under 0 gives the smaller label, over 0 the larger",
     2
    ]
   ],
   "tiny": {
    "ask": "Weights [1, 2], intercept −4, labels 5 and 7. Prediction for (1, 1)?",
    "answer": "1 + 2 − 4 = −1, so 5"
   },
   "trick": "Do not train by hand. If a straight line splits the points, the training points are right; return the label of that side.",
   "trap": "`predict` gives a label from `y`, never the score. With `tol=None` all 1000 passes are made.",
   "drill": [
    "6406531862077",
    "640653902609",
    "640653815216"
   ]
  },
  {
   "id": "cls-c-loss",
   "concept": [
    "sgdclassifier-the-loss-names-the-model"
   ],
   "tone": 5,
   "title": "The loss names the model",
   "spot": [
    "SGDClassifier(loss=…)",
    "stochastic version of …",
    "power_t, eta0, alpha"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{hinge}}\\to\\text{linear SVM}\\\\ \\htmlClass{nh-i2}{\\text{log\\_loss}}\\to\\text{logistic}\\end{gathered}",
   "parts": [
    [
     "$\\text{hinge}$",
     "the default; it asks for a margin. (`perceptron` is the perceptron.)",
     1
    ],
    [
     "$\\text{log\\_loss}$",
     "logistic regression, gives probabilities; old name `log`",
     2
    ]
   ],
   "tiny": {
    "ask": "`learning_rate='invscaling'`, `eta0=1`, `power_t=0.5`. Step size at update 25?",
    "answer": "1 / √25 = 0.2"
   },
   "trick": "Read the word after `loss=`. No word means hinge. A word that is not a real loss raises an error.",
   "trap": "`alpha` is the penalty, not the learning rate. `LogisticRegression` has no solver `sgd`.",
   "drill": [
    "6406531403345",
    "640653903949",
    "640653611184"
   ]
  },
  {
   "id": "cls-c-warm",
   "concept": [
    "warm-start-partial-fit-and-probabilities"
   ],
   "tone": 1,
   "title": "Go on, or start again",
   "spot": [
    "warm_start=____",
    "partial_fit(…, classes=…)",
    "learning curve for 100 epochs"
   ],
   "formula": "\\begin{gathered}\\text{passes}= \\\\ \\htmlClass{nh-i1}{\\text{calls}}\\times \\htmlClass{nh-i2}{\\text{max\\_iter}}\\end{gathered}",
   "parts": [
    [
     "$\\text{calls}$",
     "calls of `fit`; they add up only with `warm_start=True`",
     1
    ],
    [
     "$\\text{max\\_iter}$",
     "passes per call, if nothing stops it earlier",
     2
    ]
   ],
   "tiny": {
    "ask": "`max_iter=2, tol=None, warm_start=True`, and `fit` is called 25 times. Passes in total?",
    "answer": "50"
   },
   "trick": "Learning curve: `max_iter=1`, `warm_start=True`, then log loss of `predict_proba` on the training data.",
   "trap": "Log loss from `predict`. Or no `classes` in the first `partial_fit`. Hinge has no `predict_proba`.",
   "drill": [
    "6406531043422",
    "640653903950",
    "640653563985"
   ]
  },
  {
   "id": "cls-c-ridge",
   "concept": [
    "ridgeclassifier"
   ],
   "tone": 2,
   "title": "RidgeClassifier",
   "spot": [
    "RidgeClassifier(____=0)",
    "regularization rate",
    "choosing the alpha value"
   ],
   "formula": "\\text{errors}^2+\\htmlClass{nh-i1}{\\alpha}\\,\\htmlClass{nh-i2}{\\textstyle\\sum w^2}",
   "parts": [
    [
     "$\\alpha$",
     "the strength of the penalty; 0 switches it off",
     1
    ],
    [
     "$\\sum w^2$",
     "the squared weights; a larger alpha makes them smaller",
     2
    ]
   ],
   "tiny": {
    "ask": "Which has larger weights: `RidgeClassifier(alpha=2)` or `RidgeClassifier(alpha=20)`?",
    "answer": "`alpha=2`"
   },
   "trick": "Find the line that creates a `RidgeClassifier`. Its brake is always called `alpha`. The best value comes from cross-validation.",
   "trap": "`alpha` and `C` work in opposite directions. Larger `alpha`: stronger penalty, smaller weights.",
   "drill": [
    "640653902613",
    "640653611185",
    "640653454888"
   ]
  }
 ]
};
  A.cheat["mp-metrics"] = {
 "lookup": [
  [
   "two lists and f1, precision or recall",
   "Mark TP, FP, FN; then the fraction",
   "",
   "met-c-prf"
  ],
  [
   "“what does metric measure?”",
   "Name each mask: TP, FP or FN",
   "",
   "met-c-prf"
  ],
  [
   "clf.score(X, y) of a classifier",
   "Matches / all rows",
   "",
   "met-c-prf"
  ],
  [
   "“the output of confusion_matrix”",
   "Order of labels, then row totals",
   "",
   "met-c-cm"
  ],
  [
   "a matrix and “recall for class …”",
   "Diagonal cell / its row",
   "",
   "met-c-cm"
  ],
  [
   "a matrix and “precision for class …”",
   "Diagonal cell / its column",
   "",
   "met-c-cm"
  ],
  [
   "“incorrect about the AUC”",
   "Check axes, diagonal, direction",
   "",
   "met-c-roc"
  ],
  [
   "log_loss with probabilities",
   "Sort the names, pick, −ln, mean",
   "",
   "met-c-roc"
  ],
  [
   "“rare”, “imbalanced”, 97% accuracy",
   "Cross out accuracy; look at the small class",
   "",
   "met-c-choose"
  ],
  [
   "“which metric is suitable for …”",
   "Class, number or cluster?",
   "",
   "met-c-choose"
  ],
  [
   "type_of_target of some arrays",
   "Fraction? Over two values? 2D?",
   "",
   "met-c-types"
  ],
  [
   "“can have any combination of …”",
   "Multilabel; over two classes: multiclass too",
   "",
   "met-c-types"
  ],
  [
   "a printed classification report",
   "Row of the class, then the column",
   "",
   "met-c-report"
  ]
 ],
 "cards": [
  {
   "id": "met-c-prf",
   "concept": [
    "precision-recall-and-f1-from-labels"
   ],
   "tone": 1,
   "title": "Precision, recall, F1",
   "spot": [
    "two lists of 0 and 1",
    "f1_score(y_true, y_pred)",
    "masks with & and .sum()"
   ],
   "formula": "\\begin{gathered}F_1= \\\\ \\frac{2\\,\\htmlClass{nh-i1}{TP}}{2\\,\\htmlClass{nh-i1}{TP}+\\htmlClass{nh-i2}{FP}+\\htmlClass{nh-i3}{FN}}\\end{gathered}",
   "parts": [
    [
     "$TP$",
     "found: both lists say 1",
     1
    ],
    [
     "$FP$",
     "false alarms. Precision is TP / (TP + FP)",
     2
    ],
    [
     "$FN$",
     "misses. Recall is TP / (TP + FN)",
     3
    ]
   ],
   "tiny": {
    "ask": "`t = [1,1,1,0]`, `p = [1,0,0,0]`. Precision, recall, F1?",
    "answer": "1, 0.33, 0.5"
   },
   "trick": "Mark only the places with a 1 in either list. Two 0s never count. `score` of a classifier is different: matches / all rows.",
   "trap": "Mixing up precision and recall. Recall never sees a false alarm, precision never sees a miss.",
   "drill": [
    "6406532125961",
    "6406531862068",
    "6406532125951"
   ]
  },
  {
   "id": "met-c-cm",
   "concept": [
    "confusion-matrix"
   ],
   "tone": 2,
   "title": "Row or column?",
   "spot": [
    "confusion_matrix(…, labels=[…])",
    "True label \\ Predicted label",
    "recall for class 2"
   ],
   "formula": "\\begin{gathered}\\text{recall}=\\frac{\\htmlClass{nh-i1}{\\text{cell}}}{\\htmlClass{nh-i2}{\\text{row}}}\\\\[4pt] \\text{precision}=\\frac{\\htmlClass{nh-i1}{\\text{cell}}}{\\htmlClass{nh-i3}{\\text{col}}}\\end{gathered}",
   "parts": [
    [
     "$\\text{cell}$",
     "the diagonal cell of the class",
     1
    ],
    [
     "$\\text{row}$",
     "total of its row: how often it is true",
     2
    ],
    [
     "$\\text{col}$",
     "total of its column: how often it is predicted",
     3
    ]
   ],
   "tiny": {
    "ask": "`[[3, 2], [1, 4]]`. Recall and precision of class 1?",
    "answer": "4/5 = 0.8 and 4/6 = 0.67"
   },
   "trick": "To find the right matrix among four, count each class in the true list. Those are the row totals. Accuracy is the diagonal / all.",
   "trap": "Dividing by the wrong total. If no class is named, check whether the choices are averages over the classes.",
   "drill": [
    "6406531403347",
    "6406531252153",
    "640653902606"
   ]
  },
  {
   "id": "met-c-roc",
   "concept": [
    "roc-auc-and-log-loss"
   ],
   "tone": 3,
   "title": "ROC, AUC, log loss",
   "spot": [
    "TPR against FPR",
    "incorrect about the AUC",
    "log_loss([…], [[…]])"
   ],
   "formula": "\\begin{gathered}\\text{log loss}= \\\\ \\htmlClass{nh-i1}{\\text{mean}}\\big(\\htmlClass{nh-i2}{-\\ln p_{\\text{true}}}\\big)\\end{gathered}",
   "parts": [
    [
     "$\\text{mean}$",
     "over all rows, not the sum",
     1
    ],
    [
     "$-\\ln p_{\\text{true}}$",
     "p of the true class; columns are sorted by name",
     2
    ]
   ],
   "tiny": {
    "ask": "`log_loss([\"b\", \"a\"], [[.4, .6], [.9, .1]])`",
    "answer": "(0.511 + 0.105)/2 = 0.308"
   },
   "trick": "AUC: 1 is perfect, 0.5 is the diagonal, larger is better. FPR goes right, recall goes up. Several labels: binarize first.",
   "trap": "Calling the diagonal a perfect classifier, or giving the first column to the first name in the list.",
   "drill": [
    "640653451478",
    "640653357270",
    "640653451475"
   ]
  },
  {
   "id": "met-c-choose",
   "concept": [
    "imbalanced-classes-and-choosing-a-metric"
   ],
   "tone": 4,
   "title": "One class is rare",
   "spot": [
    "rare disease",
    "imbalanced dataset",
    "very high accuracy of 9…%"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{lazy accuracy}} \\\\ =\\frac{\\htmlClass{nh-i2}{\\text{big class}}}{\\htmlClass{nh-i3}{\\text{all}}}\\end{gathered}",
   "parts": [
    [
     "$\\text{lazy accuracy}$",
     "what you get by always saying the big class",
     1
    ],
    [
     "$\\text{big class}$",
     "rows of the most common class",
     2
    ],
    [
     "$\\text{all}$",
     "all rows",
     3
    ]
   ],
   "tiny": {
    "ask": "15 of 300 parts are broken. Always say “fine”: accuracy and recall?",
    "answer": "0.95 and 0"
   },
   "trick": "Rare class: take precision, recall and F1. To balance: up-sample the small class, down-sample the big one, or make synthetic rows.",
   "trap": "“Remove all …” is always wrong. MAE and R² are for numbers, silhouette and inertia for clusters.",
   "drill": [
    "6406531425019",
    "640653903953",
    "6406531252159"
   ]
  },
  {
   "id": "met-c-types",
   "concept": [
    "multiclass-and-multilabel-targets"
   ],
   "tone": 5,
   "title": "What type is the target?",
   "spot": [
    "type_of_target(…)",
    "any combination of these",
    "inherently multiclass"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{fraction?}}\\to\\htmlClass{nh-i2}{\\text{over 2?}} \\\\ \\to\\htmlClass{nh-i3}{\\text{2D?}}\\end{gathered}",
   "parts": [
    [
     "$\\text{fraction?}$",
     "yes: `continuous`",
     1
    ],
    [
     "$\\text{over 2?}$",
     "more than two different values: `multiclass`",
     2
    ],
    [
     "$\\text{2D?}$",
     "then add `-multioutput`; two values: `multilabel-indicator`. In 1D: `binary`",
     3
    ]
   ],
   "tiny": {
    "ask": "`type_of_target(np.array([[3, 4], [4, 5]]))`",
    "answer": "`multiclass-multioutput`"
   },
   "trick": "Multiclass: how many classes exist? Multilabel: can one item have several at once? KNN and trees are multiclass by themselves.",
   "trap": "Calling 2.0 and 3.0 continuous. Whole numbers are labels, also when they are written as floats.",
   "drill": [
    "6406531252137",
    "6406531230943",
    "640653815204"
   ]
  },
  {
   "id": "met-c-report",
   "concept": [
    "reading-classification-report"
   ],
   "tone": 1,
   "title": "Read the report",
   "spot": [
    "classification_report(y_test, y_pred)",
    "support",
    "macro avg"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{f1\\_score()}} \\\\ =\\htmlClass{nh-i2}{\\text{f1 of class 1}}\\end{gathered}",
   "parts": [
    [
     "$\\text{f1\\_score()}$",
     "called with `y_test` and `y_pred`, nothing else set",
     1
    ],
    [
     "$\\text{f1 of class 1}$",
     "row of class 1, column f1-score; not an average",
     2
    ]
   ],
   "tiny": {
    "ask": "Class 0 has support 25, the total is 90. How many true rows of class 1?",
    "answer": "65"
   },
   "trick": "“How many points belong to class 1” is the support of class 1. Rows: the classes, accuracy, macro avg, weighted avg.",
   "trap": "Taking the macro average or the total. Squared error and log loss are not in the report.",
   "drill": [
    "6406531230968",
    "6406531230967",
    "6406531852244"
   ]
  }
 ]
};
  A.cheat["mp-knn"] = {
 "lookup": [
  [
   "“what is the output”, KNeighborsClassifier",
   "Squares added per row, k smallest, count labels",
   "",
   "knn-c-vote"
  ],
  [
   "KNeighborsRegressor",
   "Same k rows, then the mean of y",
   "",
   "knn-c-vote"
  ],
  [
   "“which variant of naive Bayes”",
   "Look at one feature value: range, count, yes/no, name?",
   "",
   "knn-c-variants"
  ],
  [
   "two statements, one on dependent features",
   "They do harm: “impact” true, “not impact” false",
   "",
   "knn-c-variants"
  ],
  [
   "“smooth” or “complex” boundary",
   "Fewer neighbours: complex. More: smooth",
   "",
   "knn-c-choose"
  ],
  [
   "two KNN models, one with a scaler",
   "Does the scaler change the columns at all?",
   "",
   "knn-c-choose"
  ],
  [
   "classes_, effective_metric_",
   "Count different labels; read p",
   "",
   "knn-c-store"
  ],
  [
   "“quick results in testing”, “bottleneck”",
   "KNN: it searches all rows at prediction",
   "",
   "knn-c-store"
  ],
  [
   "class_prior_, “prior probability”",
   "Rows of the class ÷ all rows, from y only",
   "",
   "knn-c-prior"
  ],
  [
   "GaussianNB and very different variances",
   "Small variance: sharp peak, can dominate",
   "",
   "knn-c-prior"
  ],
  [
   "RadiusNeighborsClassifier",
   "All inside the radius vote; not 5",
   "",
   "knn-c-radius"
  ]
 ],
 "cards": [
  {
   "id": "knn-c-vote",
   "concept": [
    "knn-votes-and-averages"
   ],
   "tone": 1,
   "title": "Nearest rows, then vote",
   "spot": [
    "KNeighborsClassifier … predict",
    "KNeighborsRegressor … predict",
    "n_neighbors=3"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{k nearest}} \\\\ \\to \\htmlClass{nh-i2}{\\text{vote}}\\;\\text{or}\\;\\htmlClass{nh-i3}{\\text{mean}}\\end{gathered}",
   "parts": [
    [
     "$\\text{k nearest}$",
     "rows with the smallest squared gaps, added; no root needed to compare",
     1
    ],
    [
     "$\\text{vote}$",
     "classifier: the most common label of these k rows",
     2
    ],
    [
     "$\\text{mean}$",
     "regressor: add their targets, divide by k",
     3
    ]
   ],
   "tiny": {
    "ask": "`y` of the 3 nearest rows: 4, 1, 4. Classifier? Regressor?",
    "answer": "`[4]` and `[3.]`"
   },
   "trick": "One line per row: squares added, label. Tick the k smallest, then count.",
   "trap": "Stopping at the nearest point, or counting all of `y`.",
   "drill": [
    "6406532125947",
    "6406532128349",
    "6406531043421"
   ]
  },
  {
   "id": "knn-c-variants",
   "concept": [
    "naive-bayes-variants-and-assumptions"
   ],
   "tone": 2,
   "title": "Which naive Bayes?",
   "spot": [
    "which variant is most suitable",
    "two dependent features",
    "which statement is incorrect"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{P(x_1,x_2\\mid y)} \\\\ =\\htmlClass{nh-i2}{P(x_1\\mid y)}\\,\\htmlClass{nh-i3}{P(x_2\\mid y)}\\end{gathered}",
   "parts": [
    [
     "$P(x_1,x_2\\mid y)$",
     "chance of the whole row, given the class",
     1
    ],
    [
     "$P(x_1\\mid y)$",
     "one feature. Any number: Gaussian. Count: Multinomial. Yes/no: Bernoulli. Name: Categorical. Rare class: Complement",
     2
    ],
    [
     "$P(x_2\\mid y)$",
     "multiplied as if independent, so a copied feature counts twice",
     3
    ]
   ],
   "tiny": {
    "ask": "Columns: blood sugar, body mass. Target: yes or no. Which one?",
    "answer": "`GaussianNB`: the features decide, not the target"
   },
   "trick": "In a pair of statements, look for the word **not**. Dependent features do harm. In “incorrect” questions look for always and cannot.",
   "trap": "Thinking dependent features are harmless because each one is calculated separately.",
   "drill": [
    "6406532125944",
    "6406531043437",
    "6406531252138"
   ]
  },
  {
   "id": "knn-c-choose",
   "concept": [
    "choosing-k-and-scaling-for-knn"
   ],
   "tone": 3,
   "title": "How many neighbours, which scale",
   "spot": [
    "smooth or complex boundary",
    "overfit, underfit, noise",
    "scaler with a KNN"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{few: jagged}}\\\\ \\htmlClass{nh-i2}{\\text{many: smooth}}\\end{gathered}",
   "parts": [
    [
     "$\\text{few}$",
     "one odd point can win the vote: complex, overfit, sensitive to noise",
     1
    ],
    [
     "$\\text{many}$",
     "odd points are outvoted: simple, risk of underfitting",
     2
    ]
   ],
   "tiny": {
    "ask": "A column runs from 0 to 1. What does `MinMaxScaler` make of 0.35?",
    "answer": "0.35: nothing changes"
   },
   "trick": "Say “more voters, calmer line”. For a scaler, look at the smallest and largest value of each column.",
   "trap": "“More neighbours always generalise better”: false. One old key had smooth and jagged the wrong way round.",
   "drill": [
    "6406531230948",
    "640653815223",
    "640653697778"
   ]
  },
  {
   "id": "knn-c-store",
   "concept": [
    "knn-attributes-and-cost"
   ],
   "tone": 4,
   "title": "What a fitted KNN holds",
   "spot": [
    "len(knn.classes_)",
    "effective_metric_ with p",
    "kneighbors, kneighbors_graph",
    "slow at prediction"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{fit: store}}\\\\ \\htmlClass{nh-i2}{\\text{predict: search}}\\end{gathered}",
   "parts": [
    [
     "$\\text{fit}$",
     "quick. `classes_`: each different label once. `effective_metric_`: `p=1` manhattan, `p=2` or no `p` euclidean",
     1
    ],
    [
     "$\\text{predict}$",
     "slow: searches all rows. `kneighbors` returns distances first, then row numbers",
     2
    ]
   ],
   "tiny": {
    "ask": "`y = [5, 5, 2, 5]`, `n_neighbors=3`. `len(knn.classes_)`?",
    "answer": "2"
   },
   "trick": "Cross out the repeated labels. In `kneighbors_graph(X)` each training point finds itself first, so the diagonal is all ones.",
   "trap": "More neighbours than rows is an error only at `predict`, not at `fit`.",
   "drill": [
    "6406531252140",
    "640653902615",
    "640653357276"
   ]
  },
  {
   "id": "knn-c-prior",
   "concept": [
    "priors-and-likelihoods"
   ],
   "tone": 5,
   "title": "Prior, posterior, peak",
   "spot": [
    "class_prior_",
    "predict_proba contains …",
    "features with very large variance",
    "Poisson from a table"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{prior}}= \\\\ \\frac{\\htmlClass{nh-i2}{\\text{rows of the class}}}{\\htmlClass{nh-i3}{\\text{all rows}}}\\end{gathered}",
   "parts": [
    [
     "$\\text{prior}$",
     "`class_prior_`; `predict_proba` gives the posterior: prior × likelihood, divided by the sum",
     1
    ],
    [
     "$\\text{rows of the class}$",
     "count them in `y`; the features do not matter",
     2
    ],
    [
     "$\\text{all rows}$",
     "every row, not the number of classes",
     3
    ]
   ],
   "tiny": {
    "ask": "`y` has 6 “no” and 14 “yes”. What is `class_prior_[1]`?",
    "answer": "0.7: sorted, yes is second"
   },
   "trick": "Small variance: tall, sharp peak, so that column can dominate. Poisson λ: add value × rows, divide by all rows.",
   "trap": "`GaussianNB` needs no scaling. Saying that large variance dominates is the KNN habit.",
   "drill": [
    "6406532128346",
    "6406531230944",
    "640653825126"
   ]
  },
  {
   "id": "knn-c-radius",
   "concept": [
    "neighbours-within-a-radius"
   ],
   "tone": 1,
   "title": "Inside the radius",
   "spot": [
    "RadiusNeighborsClassifier",
    "in the range of some radius",
    "sensitive to outliers?"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{distance}}\\le \\htmlClass{nh-i2}{\\text{radius}} \\\\ \\to \\htmlClass{nh-i3}{\\text{votes}}\\end{gathered}",
   "parts": [
    [
     "$\\text{distance}$",
     "Euclidean, or Manhattan with `p=1`",
     1
    ],
    [
     "$\\text{radius}$",
     "fixed by you; the number of neighbours is not",
     2
    ],
    [
     "$\\text{votes}$",
     "all points inside, nobody outside",
     3
    ]
   ],
   "tiny": {
    "ask": "`radius=2`, points 1, 4, 5, 9, new point 3.5. Who votes?",
    "answer": "4 and 5: gaps 0.5 and 1.5"
   },
   "trick": "Write each gap and compare it with the radius. Then count labels as in KNN.",
   "trap": "“Only 5 neighbours” belongs to KNN. The papers' answer on outliers: not sensitive.",
   "drill": [
    "640653903957",
    "640653357274"
   ]
  }
 ]
};
  A.cheat["mp-trees"] = {
 "lookup": [
  [
   "“the split will (NOT) be done at node N”",
   "Check the node, then the smaller child",
   "",
   "trees-c-split"
  ],
  [
   "two trees with other min_samples values: depth?",
   "Larger minimums: same depth or less",
   "",
   "trees-c-split"
  ],
  [
   "“which are hyperparameters”",
   "Could you write it in the brackets before fit?",
   "",
   "trees-c-params"
  ],
  [
   "print(clf.n_features_in_)",
   "Count the columns of X",
   "",
   "trees-c-params"
  ],
  [
   "“how will the output change”, max_depth",
   "Is it X_train? Deeper: same or up",
   "",
   "trees-c-depth"
  ],
  [
   "“maximum number of leaf nodes”",
   "2 to the power max_depth",
   "",
   "trees-c-depth"
  ],
  [
   "four values of ccp_alpha",
   "Sort them; the smallest overfits the most",
   "",
   "trees-c-prune"
  ],
  [
   "“which tree is more likely to overfit”",
   "Find the one without a limit",
   "",
   "trees-c-prune"
  ],
  [
   "“correct statements”, numbered 1 to 5",
   "Mark each true or false, then find the set",
   "",
   "trees-c-traits"
  ],
  [
   "“low bias, high variance”",
   "That is a tree that grows freely",
   "",
   "trees-c-traits"
  ]
 ],
 "cards": [
  {
   "id": "trees-c-split",
   "concept": [
    "when-a-node-may-split"
   ],
   "tone": 1,
   "title": "May this node split?",
   "spot": [
    "min_samples_split, min_samples_leaf",
    "“will the split be made at node N?”",
    "depth(clf1) ? depth(clf2)"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{node} \\ge \\text{min split}} \\\\ \\htmlClass{nh-i2}{\\text{each child} \\ge \\text{min leaf}}\\end{gathered}",
   "parts": [
    [
     "$\\text{node} \\ge \\text{min split}$",
     "check 1: samples in the node against `min_samples_split`",
     1
    ],
    [
     "$\\text{each child} \\ge \\text{min leaf}$",
     "check 2: the smaller child against `min_samples_leaf`",
     2
    ]
   ],
   "tiny": {
    "ask": "Limits 5 and 2. Node of 6, children 5 and 1. Split?",
    "answer": "No: 1 < 2"
   },
   "trick": "Look at the smaller child first. It fails most often. For two trees: larger minimums mean the same depth or less.",
   "trap": "Passing the node and forgetting the small child. Or missing the word NOT.",
   "drill": [
    "6406531862086",
    "6406531043438",
    "640653902617"
   ]
  },
  {
   "id": "trees-c-params",
   "concept": [
    "tree-parameters-and-attributes"
   ],
   "tone": 2,
   "title": "Set it or read it",
   "spot": [
    "“most accurate” about parameters",
    "n_features_in_, tree_.…",
    "“hyperparameters in a decision tree”"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{settings}} \\to \\htmlClass{nh-i2}{\\text{fit}} \\\\ \\to \\htmlClass{nh-i3}{\\text{attributes}}\\end{gathered}",
   "parts": [
    [
     "$\\text{settings}$",
     "you choose them: `max_depth`, `criterion`, `max_features`",
     1
    ],
    [
     "$\\text{fit}$",
     "builds the tree inside these limits",
     2
    ],
    [
     "$\\text{attributes}$",
     "facts you read: `n_features_in_`, `tree_.max_depth`, `tree_.node_count`",
     3
    ]
   ],
   "tiny": {
    "ask": "A tree has 4 splits and 5 leaves. `tree_.node_count`?",
    "answer": "9"
   },
   "trick": "Cut every statement in two and test each half. “Always” and “guarantees” are warning signs, not proof: “a split always makes 2 children” is true.",
   "trap": "`tree_.impurity` is a list, one value per node. Large leaves are allowed: a pure node is never split.",
   "drill": [
    "640653815226",
    "640653357282",
    "6406531043424"
   ]
  },
  {
   "id": "trees-c-depth",
   "concept": [
    "depth-leaves-and-training-score"
   ],
   "tone": 3,
   "title": "Depth and the training score",
   "spot": [
    "score(X_train, y_train)",
    "“if we increase max_depth”",
    "maximum number of leaf nodes"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{leaves} \\le 2^{d}} \\\\ \\text{deeper: }\\htmlClass{nh-i2}{\\text{train score} \\uparrow}\\end{gathered}",
   "parts": [
    [
     "$\\text{leaves} \\le 2^{d}$",
     "d is `max_depth`; every split makes exactly 2 children",
     1
    ],
    [
     "$\\text{train score} \\uparrow$",
     "same or better, only on training rows; test rows have no such rule",
     2
    ]
   ],
   "tiny": {
    "ask": "A balanced tree with `max_depth=8`: how many leaves?",
    "answer": "256"
   },
   "trick": "Read the brackets of `score` first. Then ask: deeper or shallower?",
   "trap": "Counting the root as level 1, or using overfitting to explain a training score.",
   "drill": [
    "6406531043429",
    "6406531043425",
    "640653903960"
   ]
  },
  {
   "id": "trees-c-prune",
   "concept": [
    "pruning-against-overfitting"
   ],
   "tone": 4,
   "title": "Stop the overfitting",
   "spot": [
    "ccp_alpha = 0.0, 0.03, …",
    "“likely to overfit the most”",
    "“may NOT help”"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\alpha \\uparrow} \\;\\Rightarrow \\\\ \\htmlClass{nh-i2}{\\text{leaves, depth}\\downarrow}\\end{gathered}",
   "parts": [
    [
     "$\\alpha \\uparrow$",
     "`ccp_alpha` goes up: more branches are cut; 0 cuts nothing",
     1
    ],
    [
     "$\\text{leaves, depth} \\downarrow$",
     "the tree gets smaller or stays, and overfits less",
     2
    ]
   ],
   "tiny": {
    "ask": "Alphas 0.2, 0.0, 0.05. Which tree has the most leaves?",
    "answer": "The one with 0.0"
   },
   "trick": "Find the tree that nothing stops. That one overfits.",
   "trap": "Turning every number up. The minimums and alpha go up, but `max_depth` and `max_leaf_nodes` go down.",
   "drill": [
    "640653697783",
    "640653566266",
    "640653695992"
   ]
  },
  {
   "id": "trees-c-traits",
   "concept": [
    "properties-of-decision-trees"
   ],
   "tone": 5,
   "title": "Facts about trees",
   "spot": [
    "“Decision Trees are prone to”",
    "a list of numbered statements",
    "parametric, clustering, interpret"
   ],
   "formula": "\\begin{gathered}\\text{free tree:} \\\\ \\htmlClass{nh-i1}{\\text{bias }\\downarrow}\\;\\; \\htmlClass{nh-i2}{\\text{variance }\\uparrow}\\end{gathered}",
   "parts": [
    [
     "$\\text{bias} \\downarrow$",
     "low: it can follow every training row",
     1
    ],
    [
     "$\\text{variance} \\uparrow$",
     "high: other rows give another tree, so it overfits",
     2
    ]
   ],
   "tiny": {
    "ask": "Can `DecisionTreeRegressor` be fitted without `y`?",
    "answer": "No, a TypeError"
   },
   "trick": "Four facts: non-parametric, easy to read, needs labels, overfits when free.",
   "trap": "“Underfits if it grows freely” is false. Only a very shallow tree underfits.",
   "drill": [
    "640653903961",
    "640653451503"
   ]
  }
 ]
};
  A.cheat["mp-ensembles"] = {
 "lookup": [
  [
   "“70% of the data”, “with replacement”",
   "max_samples=0.7, bootstrap=True",
   "",
   "ens-c-bag"
  ],
  [
   "BaggingClassifier code: “which statement is correct?”",
   "Sort: setting of the bag, or of the model inside?",
   "",
   "ens-c-bag"
  ],
  [
   "predict_proba printed for each model",
   "Soft: add the columns. Hard: count the picks",
   "",
   "ens-c-vote"
  ],
  [
   "weights in a VotingClassifier",
   "One number per model: how much it counts",
   "",
   "ens-c-vote"
  ],
  [
   "“diversity among the trees”, “tree correlation”",
   "Look at max_features and bootstrap",
   "",
   "ens-c-forest"
  ],
  [
   "pairs of forest settings and meanings",
   "Say each name in words, then compare",
   "",
   "ens-c-forest"
  ],
  [
   "“AdaBoost is overfitting”",
   "Lower learning_rate",
   "",
   "ens-c-boost"
  ],
  [
   "two statements on bagging and boosting",
   "Check order first, then bias or variance",
   "",
   "ens-c-boost"
  ]
 ],
 "cards": [
  {
   "id": "ens-c-bag",
   "concept": [
    "bagging-and-max-samples"
   ],
   "tone": 1,
   "title": "Settings of a bag",
   "spot": [
    "BaggingClassifier(…)",
    "max_samples, bootstrap",
    "“80% of the data”, “with replacement”"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{0.5: share}}\\quad \\htmlClass{nh-i2}{\\text{50: count}}\\\\ \\htmlClass{nh-i3}{\\text{repeats?}}\\end{gathered}",
   "parts": [
    [
     "$0.5$",
     "with a point: that part of the rows, for **each** model; `1.0` is all",
     1
    ],
    [
     "$50$",
     "a whole number: exactly 50 rows; `max_features=1` is one feature",
     2
    ],
    [
     "$\\text{repeats?}$",
     "`bootstrap=True` (default): a row may come twice; `False`: never",
     3
    ]
   ],
   "tiny": {
    "ask": "500 rows, `max_samples=0.3`, `n_estimators=20`. Rows per model?",
    "answer": "150, for each of the 20 models"
   },
   "trick": "Sort the numbers first: `n_estimators`, `max_samples` belong to the bag; `n_neighbors`, `weights`, `max_depth` to the model inside.",
   "trap": "Expecting an out-of-bag test without `oob_score=True`, or reading `n_jobs=-1` as one job. It means all cores.",
   "drill": [
    "6406531852268",
    "6406531043439",
    "640653454906"
   ]
  },
  {
   "id": "ens-c-vote",
   "concept": [
    "hard-and-soft-voting"
   ],
   "tone": 2,
   "title": "Hard or soft voting",
   "spot": [
    "voting='soft'",
    "predict_proba printed for three models",
    "weights=[…]"
   ],
   "formula": "\\bar p=\\frac{\\sum \\htmlClass{nh-i1}{w_i}\\,\\htmlClass{nh-i2}{p_i}}{\\htmlClass{nh-i3}{\\sum w_i}}",
   "parts": [
    [
     "$w_i$",
     "how much model i counts; 1 if there are no `weights`",
     1
    ],
    [
     "$p_i$",
     "the probability model i gives this class",
     2
    ],
    [
     "$\\sum w_i$",
     "the sum of the weights, not the number of models",
     3
    ]
   ],
   "tiny": {
    "ask": "Class 1 gets 0.6, 0.6 and 0.1. Hard? Soft?",
    "answer": "Hard: class 1 (2 to 1). Soft: class 0 (average 0.433)"
   },
   "trick": "No weights: add each column and compare the sums. You need not divide.",
   "trap": "Counting votes when the code says `'soft'`. And soft needs `predict_proba` from every model: `SVC(probability=True)`.",
   "drill": [
    "640653697784",
    "6406532128342",
    "6406531252144"
   ]
  },
  {
   "id": "ens-c-forest",
   "concept": [
    "random-forest-settings"
   ],
   "tone": 3,
   "title": "Settings of a forest",
   "spot": [
    "RandomForestClassifier(…)",
    "“diversity among the trees”",
    "max_features, min_samples_leaf"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{rows per tree}}\\\\ +\\;\\htmlClass{nh-i2}{\\text{columns per split}}\\end{gathered}",
   "parts": [
    [
     "$\\text{rows per tree}$",
     "random: `bootstrap=True`, and `max_samples` for how many",
     1
    ],
    [
     "$\\text{columns per split}$",
     "random: `max_features`: lower means trees differ more, higher means more alike",
     2
    ]
   ],
   "tiny": {
    "ask": "`max_features=None` with 7 features. How many does each split look at?",
    "answer": "All 7, so the trees look alike"
   },
   "trick": "Different trees: look for both sources. Less overfitting: look for `min_samples_leaf` up or `max_depth` down.",
   "trap": "`max_samples` or `oob_score` with `bootstrap=False` in a forest: a ValueError. More trees do not cure overfitting.",
   "drill": [
    "6406532128351",
    "640653611194",
    "6406531862075"
   ]
  },
  {
   "id": "ens-c-boost",
   "concept": [
    "boosting"
   ],
   "tone": 4,
   "title": "Bagging against boosting",
   "spot": [
    "AdaBoostClassifier, learning_rate",
    "“sequentially”, “in parallel”",
    "“reduces bias / variance”"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{bagging: variance}\\downarrow}\\\\ \\htmlClass{nh-i2}{\\text{boosting: bias}\\downarrow}\\end{gathered}",
   "parts": [
    [
     "$\\text{bagging}$",
     "independent models, in parallel, then an average",
     1
    ],
    [
     "$\\text{boosting}$",
     "one after another, each on the errors so far; `learning_rate` shrinks each step",
     2
    ]
   ],
   "tiny": {
    "ask": "A weak model has weight 1.1 with `learning_rate=1`. And with 0.5, if it is the first one?",
    "answer": "0.55"
   },
   "trick": "It overfits: lower `learning_rate` or shallower base trees. Never more trees or a larger rate.",
   "trap": "Believing “always”. Or giving a regressor `'gini'` or `'log_loss'`: it takes `squared_error`, `absolute_error`, `huber`, `quantile`.",
   "drill": [
    "6406532125963",
    "6406532125946",
    "6406531425028"
   ]
  }
 ]
};
  A.cheat["mp-neural"] = {
 "lookup": [
  [
   "“how many weights”, `coefs_[i].shape`",
   "Write the row: features, tuple, outputs",
   "",
   "net-c-layers"
  ],
  [
   "“2 hidden layers with …” statements",
   "One number in the tuple = one hidden layer",
   "",
   "net-c-layers"
  ],
  [
   "“increase alpha to control overfitting”",
   "Stronger L2 penalty, simpler model",
   "",
   "net-c-settings"
  ],
  [
   "“which code snippet is correct”",
   "Check class, names, quotes, brackets",
   "",
   "net-c-settings"
  ],
  [
   "`print(m.out_activation_)`",
   "Ignore the argument; look at the class and at y",
   "",
   "net-c-output"
  ],
  [
   "“introduce non-linearity”",
   "The activation function",
   "",
   "net-c-output"
  ],
  [
   "“features with varying scales”, pixels",
   "Scale them: faster and more accurate",
   "",
   "net-c-scale"
  ],
  [
   "`score` after `predict_proba`",
   "Bigger column per row, compare with y, right ÷ all",
   "",
   "net-c-scale"
  ]
 ],
 "cards": [
  {
   "id": "net-c-layers",
   "concept": [
    "layer-sizes-and-weight-shapes"
   ],
   "tone": 1,
   "title": "Count the network",
   "spot": [
    "`hidden_layer_sizes=(…)`",
    "`n_layers_`",
    "`coefs_`",
    "ignore bias"
   ],
   "formula": "\\htmlClass{nh-i1}{\\textstyle\\sum n_i\\, n_{i+1}}\\;\\htmlClass{nh-i2}{+\\;\\text{biases}}",
   "parts": [
    [
     "$n_i n_{i+1}$",
     "neighbours in the row: features, tuple, outputs",
     1
    ],
    [
     "$+\\;\\text{biases}$",
     "one per hidden and output neuron, only if they are asked",
     2
    ]
   ],
   "tiny": {
    "ask": "X has 6 columns, tuple `(2,)`, y is one number. Weights without bias?",
    "answer": "6 × 2 + 2 × 1 = 14"
   },
   "trick": "`coefs_[i]` joins size i to the next size, counted from 0. `n_layers_` is the tuple's length + 2.",
   "trap": "Reading `(5, 3)` as five layers of three. Or believing “always” and “guarantees”.",
   "drill": [
    "6406532128350",
    "640653357289",
    "640653695996"
   ]
  },
  {
   "id": "net-c-settings",
   "concept": [
    "alpha-early-stopping-and-other-settings"
   ],
   "tone": 2,
   "title": "Hold it back",
   "spot": [
    "`alpha`",
    "`early_stopping`",
    "`max_iter`",
    "fill the blank"
   ],
   "formula": "\\text{loss}+\\htmlClass{nh-i1}{\\tfrac{\\alpha}{2n}}\\,\\htmlClass{nh-i2}{\\textstyle\\sum w^2}",
   "parts": [
    [
     "$\\alpha$",
     "bigger: smaller weights, simpler model, less overfitting",
     1
    ],
    [
     "$\\sum w^2$",
     "squared weights, so the penalty is L2, never L1",
     2
    ]
   ],
   "tiny": {
    "ask": "Does `MLPClassifier(max_iter='50')` train?",
    "answer": "No. `'50'` is text, so `fit` stops with an error."
   },
   "trick": "Early stopping watches the score on kept rows. `max_iter` only limits the iterations.",
   "trap": "Calling `alpha` the learning rate. That is `learning_rate_init`.",
   "drill": [
    "6406531043435",
    "640653611199",
    "6406531425013"
   ]
  },
  {
   "id": "net-c-output",
   "concept": [
    "activations-and-the-output-layer"
   ],
   "tone": 3,
   "title": "Output function",
   "spot": [
    "`out_activation_`",
    "`activation='logistic'`",
    "non-linearity"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i2}{2\\to\\text{logistic}}\\\\ \\htmlClass{nh-i3}{3{+}\\to\\text{softmax}}\\\\ \\htmlClass{nh-i1}{\\text{else}\\to\\text{identity}}\\end{gathered}",
   "parts": [
    [
     "$\\text{identity}$",
     "y holds numbers (`MLPRegressor`): the sum comes out unchanged",
     1
    ],
    [
     "$\\text{logistic}$",
     "2 classes: one output neuron, the probability of class 1",
     2
    ],
    [
     "$\\text{softmax}$",
     "3 or more classes: one neuron per class, the row adds up to 1",
     3
    ]
   ],
   "tiny": {
    "ask": "`MLPClassifier(activation='relu')`, y has 5 classes. `out_activation_`?",
    "answer": "`softmax`"
   },
   "trick": "`activation` is for the hidden layers. It is what makes the network non-linear.",
   "trap": "Copying the `activation` argument into the answer.",
   "drill": [
    "640653695999",
    "640653357290",
    "640653609431"
   ]
  },
  {
   "id": "net-c-scale",
   "concept": [
    "mlp-estimators-scaling-and-score"
   ],
   "tone": 4,
   "title": "Scale and score",
   "spot": [
    "varying scales",
    "pixels 0 to 255",
    "`predict_proba` and y"
   ],
   "formula": "\\htmlClass{nh-i1}{\\tfrac{x-\\min}{\\max-\\min}}\\qquad \\htmlClass{nh-i2}{\\tfrac{\\text{right}}{\\text{all}}}",
   "parts": [
    [
     "$\\tfrac{x-\\min}{\\max-\\min}$",
     "`MinMaxScaler`: from 0 to 1. `StandardScaler` has no such limits",
     1
    ],
    [
     "$\\tfrac{\\text{right}}{\\text{all}}$",
     "`score` of a classifier",
     2
    ]
   ],
   "tiny": {
    "ask": "Predicted `[1 0 0 1 1]`, true `[1 0 1 1 1]`. `score`?",
    "answer": "4 of 5 = 0.8"
   },
   "trick": "Networks are `MLPClassifier` and `MLPRegressor`. Both need y, so no clustering.",
   "trap": "Choosing `SGDClassifier` as a network. It is a linear model.",
   "drill": [
    "6406531230952",
    "640653697794",
    "640653566270"
   ]
  }
 ]
};
  A.cheat["mp-cluster"] = {
 "lookup": [
  [
   "“helpful to find a good value for k”",
   "Elbow and silhouette. Not k-fold, not grid search",
   "",
   "cluster-c-k"
  ],
  [
   "an elbow plot, or inertia for many k",
   "Take the last k that still saves a lot",
   "",
   "cluster-c-k"
  ],
  [
   "a silhouette score below 0",
   "Rows probably sit in the wrong cluster",
   "",
   "cluster-c-k"
  ],
  [
   "a dendrogram: “most similar to”",
   "Follow the leaf up to its lowest join",
   "",
   "cluster-c-tree"
  ],
  [
   "“linkage”, “agglomerative”, “divisive”",
   "Bottom-up merges; linkage compares two clusters",
   "",
   "cluster-c-tree"
  ],
  [
   "“which labels_ output is possible”",
   "Group the rows, then match which numbers are equal",
   "",
   "cluster-c-move"
  ],
  [
   "KMeans on very few rows",
   "Compare rows with n_clusters: too few is a ValueError",
   "",
   "cluster-c-move"
  ],
  [
   "n_clusters, n_init and max_iter in one call",
   "How many centroids, how often, how long",
   "",
   "cluster-c-start"
  ],
  [
   "“advantage of k-means++”",
   "It helps to avoid poor local optima; no guarantee",
   "",
   "cluster-c-start"
  ],
  [
   "“inertia will be zero”",
   "Answer: the number of different rows",
   "",
   "cluster-c-inertia"
  ],
  [
   "what inertia_ holds",
   "Squared distances to the own centre, added",
   "",
   "cluster-c-inertia"
  ],
  [
   "“segment customers”, no target column",
   "Take the clustering method in the list",
   "",
   "cluster-c-pick"
  ],
  [
   "connectivity-, density-, centroid-based",
   "Hierarchical, DBSCAN, K-means",
   "",
   "cluster-c-pick"
  ]
 ],
 "cards": [
  {
   "id": "cluster-c-k",
   "concept": [
    "choosing-k-elbow-and-silhouette"
   ],
   "tone": 1,
   "title": "Choose k",
   "spot": [
    "elbow chart",
    "good value for k",
    "silhouette score of …"
   ],
   "formula": "s=\\frac{\\htmlClass{nh-i2}{b}-\\htmlClass{nh-i1}{a}}{\\max(\\htmlClass{nh-i1}{a},\\htmlClass{nh-i2}{b})}",
   "parts": [
    [
     "$a$",
     "mean distance to the other points of its own cluster",
     1
    ],
    [
     "$b$",
     "mean distance to the points of the next cluster; needs k of 2 or more",
     2
    ]
   ],
   "tiny": {
    "ask": "$a = 3$, $b = 12$. Silhouette?",
    "answer": "(12 − 3)/12 = 0.75"
   },
   "trick": "Write what each extra cluster saves. The elbow is the last big saving. For the silhouette, take the highest value.",
   "trap": "Taking the lowest inertia. It nearly always falls, so the largest k looks best.",
   "drill": [
    "6406531403358",
    "640653697787",
    "640653611197"
   ]
  },
  {
   "id": "cluster-c-tree",
   "concept": [
    "hierarchical-clustering-and-linkage"
   ],
   "tone": 2,
   "title": "Hierarchical clustering",
   "spot": [
    "dendrogram",
    "bottom-up, top-down",
    "linkage=…"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{single min}}\\\\\\htmlClass{nh-i2}{\\text{complete max}}\\\\\\htmlClass{nh-i3}{\\text{average}}\\end{gathered}",
   "parts": [
    [
     "$\\text{single min}$",
     "the closest pair of points, one from each cluster",
     1
    ],
    [
     "$\\text{complete max}$",
     "the farthest pair",
     2
    ],
    [
     "$\\text{average}$",
     "the mean over all pairs",
     3
    ]
   ],
   "tiny": {
    "ask": "{0, 4} and {7, 10}. Single and complete distance?",
    "answer": "Single 3 (4 to 7), complete 10 (0 to 10)"
   },
   "trick": "Agglomerative = merge upwards. A metric compares two points, a linkage two clusters. Low join = similar.",
   "trap": "Reading similarity from left to right in a dendrogram, or calling complete linkage the average.",
   "drill": [
    "6406532128366",
    "640653357285",
    "6406531252149"
   ]
  },
  {
   "id": "cluster-c-move",
   "concept": [
    "assigning-points-and-moving-centroids"
   ],
   "tone": 3,
   "title": "Two moves of K-means",
   "spot": [
    "labels_",
    "predict([[…]])",
    "true statements on K-means"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{join the nearest}} \\\\ \\to \\htmlClass{nh-i2}{\\text{mean}}\\end{gathered}",
   "parts": [
    [
     "$\\text{join the nearest}$",
     "every row gets the number of its nearest centroid; `predict` does only this",
     1
    ],
    [
     "$\\text{mean}$",
     "every centroid moves to the mean of its rows; then repeat",
     2
    ]
   ],
   "tiny": {
    "ask": "Centroids (0, 0) and (6, 6). Where does (2, 3) go?",
    "answer": "To (0, 0): 4 + 9 = 13 against 16 + 9 = 25"
   },
   "trick": "Match only which rows share a number. `labels_` has one number per row, `cluster_centers_` one row per cluster.",
   "trap": "More clusters than rows: a ValueError, not fewer clusters. And K-means never finds k.",
   "drill": [
    "640653697788",
    "640653902624",
    "6406531043433"
   ]
  },
  {
   "id": "cluster-c-start",
   "concept": [
    "starting-centroids-and-kmeans-settings"
   ],
   "tone": 4,
   "title": "Start and settings",
   "spot": [
    "init='random'",
    "n_init=10",
    "max_iter"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{n\\_clusters}}\\;\\text{centroids,} \\\\ \\htmlClass{nh-i2}{\\text{n\\_init}}\\;\\text{times}\\end{gathered}",
   "parts": [
    [
     "$\\text{n\\_clusters}$",
     "centroids in each start",
     1
    ],
    [
     "$\\text{n\\_init}$",
     "fresh starts; the run with the lowest inertia is kept",
     2
    ]
   ],
   "tiny": {
    "ask": "`KMeans(9, n_init=2, max_iter=30)`. How many runs?",
    "answer": "2. Each has 9 centroids and at most 30 rounds"
   },
   "trick": "`max_iter` is the limit inside one run. The name is `'k-means++'`, with the hyphen. There is no learning rate.",
   "trap": "“Guarantees the best result.” `k-means++` only makes a poor local optimum less likely.",
   "drill": [
    "6406532125948",
    "640653902628",
    "6406531252145"
   ]
  },
  {
   "id": "cluster-c-inertia",
   "concept": [
    "inertia"
   ],
   "tone": 5,
   "title": "Inertia",
   "spot": [
    "inertia_",
    "sum of squared error",
    "zero inertia"
   ],
   "formula": "\\text{inertia}=\\htmlClass{nh-i1}{\\sum}\\htmlClass{nh-i2}{\\text{distance}}\\htmlClass{nh-i3}{^2}",
   "parts": [
    [
     "$\\sum$",
     "add over all rows of all clusters",
     1
    ],
    [
     "$\\text{distance}$",
     "from a row to its own centroid, not between centroids",
     2
    ],
    [
     "$^2$",
     "square first, then add",
     3
    ]
   ],
   "tiny": {
    "ask": "One cluster: 1, 2, 6. Inertia?",
    "answer": "Centroid 3. 4 + 1 + 9 = 14"
   },
   "trick": "For zero, count the different rows of the data, not the groups in the plot.",
   "trap": "Forgetting to square, or dividing by the number of rows. Inertia is a sum.",
   "drill": [
    "6406531043432",
    "640653903967",
    "640653566268"
   ]
  },
  {
   "id": "cluster-c-pick",
   "concept": [
    "picking-a-clustering-method"
   ],
   "tone": 1,
   "title": "Which method?",
   "spot": [
    "no labels",
    "segment, group",
    "…-based clustering"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{no y}}\\to\\text{clustering}\\\\\\htmlClass{nh-i2}{y}\\to\\text{supervised}\\end{gathered}",
   "parts": [
    [
     "$\\text{no y}$",
     "no target: no column holds the answer: K-means, hierarchical, DBSCAN, Gaussian mixture",
     1
    ],
    [
     "$y$",
     "the target: a column holds the answer: classification or regression",
     2
    ]
   ],
   "tiny": {
    "ask": "Curved groups with stray points. Which family?",
    "answer": "Density-based, for example DBSCAN"
   },
   "trick": "Centre: K-means. Closeness: hierarchical. Crowd: DBSCAN. Typical value and spread: Gaussian mixture.",
   "trap": "Choosing a classifier because the question talks about groups. Ask which column is `y`.",
   "drill": [
    "640653815231",
    "640653695995",
    "640653609429"
   ]
  }
 ]
};
  A.cheat["mp-text"] = {
 "lookup": [
  [
   "“what is X.shape” with CountVectorizer",
   "Rows = texts; list the different words, 2+ characters",
   "",
   "text-c-count"
  ],
  [
   "output of vocabulary_ or get_feature_names_out()",
   "Sort the words: a dictionary, or a plain array",
   "",
   "text-c-count"
  ],
  [
   "ngram_range in the code",
   "Words and pairs, each different one once",
   "",
   "text-c-tfidf"
  ],
  [
   "min_df, max_df or IDF statements",
   "Count the texts that contain the word",
   "",
   "text-c-tfidf"
  ],
  [
   "a p-value from adfuller",
   "Below 0.05: stationary",
   "",
   "text-c-steady"
  ],
  [
   "a climb and growing swings",
   "Log first, then difference",
   "",
   "text-c-steady"
  ],
  [
   "order=(…) in ARIMA",
   "Past values, differences, past errors",
   "",
   "text-c-arima"
  ],
  [
   "additive or multiplicative",
   "Swings grow with the level: multiply",
   "",
   "text-c-arima"
  ],
  [
   "“which code computes cosine similarity”",
   "Test it with (3, 4) twice: it must give 1",
   "",
   "text-c-cosine"
  ],
  [
   "a missing rating and a similarity matrix",
   "Σ similarity × rating ÷ Σ similarity",
   "",
   "text-c-rating"
  ],
  [
   "an item that nobody has rated",
   "Content-based filtering",
   "",
   "text-c-cold"
  ],
  [
   "SVD on a user–item matrix",
   "It reduces the dimension",
   "",
   "text-c-cold"
  ]
 ],
 "cards": [
  {
   "id": "text-c-count",
   "concept": [
    "countvectorizer"
   ],
   "tone": 1,
   "title": "Shape of a count matrix",
   "spot": [
    "X.shape",
    "vocabulary_",
    "get_feature_names_out()",
    "sum of X"
   ],
   "formula": "\\begin{gathered}\\text{shape}=(\\htmlClass{nh-i1}{\\text{texts}}, \\\\ \\htmlClass{nh-i2}{\\text{different words}})\\end{gathered}",
   "parts": [
    [
     "$\\text{texts}$",
     "one row for each text in the list",
     1
    ],
    [
     "$\\text{different words}$",
     "2 or more characters, lowercase, each once, sorted by alphabet",
     2
    ]
   ],
   "tiny": {
    "ask": "`['I see a sea', 'See the sea']`: shape?",
    "answer": "(2, 3): sea, see, the"
   },
   "trick": "Write the different words in alphabetical order and number them from 0. That is `vocabulary_`. For the sum of all cells, count every kept word, repeats too.",
   "trap": "Counting `a` or `I`, or reading the numbers in `vocabulary_` as counts. Only HashingVectorizer stores no vocabulary.",
   "drill": [
    "6406531852271",
    "6406531403360",
    "640653903959"
   ]
  },
  {
   "id": "text-c-tfidf",
   "concept": [
    "tfidfvectorizer"
   ],
   "tone": 2,
   "title": "Pairs, zeros, IDF",
   "spot": [
    "ngram_range=(1, 2)",
    "how many values are 0",
    "min_df, max_df",
    "smooth_idf"
   ],
   "formula": "\\text{idf}=\\ln\\frac{1+\\htmlClass{nh-i1}{n}}{1+\\htmlClass{nh-i2}{df}}\\htmlClass{nh-i3}{+1}",
   "parts": [
    [
     "$n$",
     "the number of texts",
     1
    ],
    [
     "$df$",
     "the number of texts that contain the term, not the number of hits",
     2
    ],
    [
     "$+1$",
     "why a term in every text has 1, not 0",
     3
    ]
   ],
   "tiny": {
    "ask": "`['red hot tea']`, `ngram_range=(1, 2)`: columns?",
    "answer": "3 words + 2 pairs = 5"
   },
   "trick": "Columns: different words, then different pairs, each once. Zeros: rows × columns − filled cells.",
   "trap": "Giving a shared pair two columns. `min_df=k` drops fewer than k, `max_df=k` drops more than k: exactly k stays.",
   "drill": [
    "6406532128360",
    "6406531425022",
    "6406532125954"
   ]
  },
  {
   "id": "text-c-steady",
   "concept": [
    "stationarity-and-the-adf-test"
   ],
   "tone": 3,
   "title": "Read the ADF test",
   "spot": [
    "adfuller",
    "p-value of a series",
    "trend and growing variance"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{p<0.05} \\\\ \\Rightarrow\\;\\htmlClass{nh-i2}{\\text{stationary}}\\end{gathered}",
   "parts": [
    [
     "$p<0.05$",
     "the claim “unit root, not stationary” is rejected",
     1
    ],
    [
     "$\\text{stationary}$",
     "same average and same spread all the time",
     2
    ]
   ],
   "tiny": {
    "ask": "ADF gives p = 0.08, level 5%. Stationary?",
    "answer": "No: 0.08 is not below 0.05. Difference it."
   },
   "trick": "Not steady? Growing swings: log. Climb: difference. Both: log first.",
   "trap": "Reading a small p-value as “not stationary”. Scaling cures neither a climb nor growing swings.",
   "drill": [
    "6406532128364",
    "6406531403351",
    "6406531852256"
   ]
  },
  {
   "id": "text-c-arima",
   "concept": [
    "lags-arima-and-decomposition"
   ],
   "tone": 4,
   "title": "ARIMA and the parts",
   "spot": [
    "order=(1, 1, 1)",
    "multiplicative model",
    "resample",
    "model_fit.summary()"
   ],
   "formula": "\\text{order}=(\\htmlClass{nh-i1}{p},\\,\\htmlClass{nh-i2}{d},\\,\\htmlClass{nh-i3}{q})",
   "parts": [
    [
     "$p$",
     "how many past values are used",
     1
    ],
    [
     "$d$",
     "how many times the series is differenced",
     2
    ],
    [
     "$q$",
     "how many past errors are used",
     3
    ]
   ],
   "tiny": {
    "ask": "Trend 50, season factor 1.2, residual 1. Value?",
    "answer": "50 × 1.2 × 1 = 60"
   },
   "trick": "`res = model.fit()`, then `res.summary()`. Growing swings: trend × season × residual. Equal swings: add them. `resample` changes the time step.",
   "trap": "Taking `d` for the forecast length. Fitting a series with gaps: fill or drop the NaN first.",
   "drill": [
    "6406532125949",
    "6406531425014",
    "6406531852263"
   ]
  },
  {
   "id": "text-c-cosine",
   "concept": [
    "cosine-similarity"
   ],
   "tone": 5,
   "title": "Cosine similarity",
   "spot": [
    "similarity matrix with X and Y",
    "which code computes cosine",
    "semantic similarity"
   ],
   "formula": "\\cos=\\frac{\\htmlClass{nh-i1}{a\\cdot b}}{\\htmlClass{nh-i2}{\\|a\\|\\,\\|b\\|}}",
   "parts": [
    [
     "$a\\cdot b$",
     "multiply the pairs, then add",
     1
    ],
    [
     "$\\|a\\|\\,\\|b\\|$",
     "both lengths, multiplied; a length is the root of the sum of squares",
     2
    ]
   ],
   "tiny": {
    "ask": "(0, 3) and (3, 4)?",
    "answer": "12 / (3 × 5) = 0.80"
   },
   "trick": "Test any code with (3, 4) twice: only the right one gives 1.",
   "trap": "No square root, or only one length below the line. “Truncated” means cut, not rounded.",
   "drill": [
    "6406532128365",
    "6406531403371",
    "6406531852257"
   ]
  },
  {
   "id": "text-c-rating",
   "concept": [
    "predicting-a-missing-rating"
   ],
   "tone": 1,
   "title": "Predict a missing rating",
   "spot": [
    "missing rating",
    "user-user collaborative filtering",
    "similarity matrix"
   ],
   "formula": "\\hat r=\\frac{\\sum \\htmlClass{nh-i1}{s}\\cdot \\htmlClass{nh-i2}{r}}{\\sum \\htmlClass{nh-i1}{s}}",
   "parts": [
    [
     "$s$",
     "similarity between you and each user who has a rating",
     1
    ],
    [
     "$r$",
     "what that user gave to the item",
     2
    ]
   ],
   "tiny": {
    "ask": "Similarities 0.6 and 0.2, ratings 5 and 1?",
    "answer": "(3.0 + 0.2) / 0.8 = 4"
   },
   "trick": "First fill the hole in your row of the similarity matrix. Then two sums and one division.",
   "trap": "Not dividing by the sum of the similarities. The result must lie between the ratings you used.",
   "drill": [
    "6406531425034",
    "6406531403372"
   ]
  },
  {
   "id": "text-c-cold",
   "concept": [
    "content-cold-start-and-matrix-factorization"
   ],
   "tone": 2,
   "title": "New item, few numbers",
   "spot": [
    "newly launched, no ratings",
    "SVD on a user–item matrix"
   ],
   "formula": "\\begin{gathered}\\htmlClass{nh-i1}{\\text{no ratings}} \\\\ \\to \\htmlClass{nh-i2}{\\text{content-based}}\\end{gathered}",
   "parts": [
    [
     "$\\text{no ratings}$",
     "a new item: a cold start",
     1
    ],
    [
     "$\\text{content-based}$",
     "compares descriptions such as genre and cast",
     2
    ]
   ],
   "tiny": {
    "ask": "`R` has 60 users and 25 films. Shape after `TruncatedSVD(3)`?",
    "answer": "(60, 3): all users, 3 numbers each"
   },
   "trick": "SVD on users × items: fewer dimensions. Every user stays and keeps only a few numbers.",
   "trap": "Picking collaborative filtering or matrix factorization for an item without ratings.",
   "drill": [
    "6406531862061",
    "6406531862062"
   ]
  }
 ]
};
})();
