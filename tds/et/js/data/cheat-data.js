/* Cheat sheet for TDS End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["td-dev"] = {
 "lookup": [
  [
   "\"save and upload my work\"",
   "`git add`, then `git commit`, then `git push`",
   "",
   "git-commands-and-history"
  ],
  [
   "\"discard uncommitted changes\"",
   "`git checkout -- .` for unstaged edits in tracked files",
   "",
   "git-commands-and-history"
  ],
  [
   "A password or token is in old commits",
   "Rewrite history with `git filter-branch`, warn the team, force push, cancel the secret",
   "",
   "git-commands-and-history"
  ],
  [
   "The same line changed on two branches",
   "Answer merge conflict, resolved by hand",
   "",
   "branches-merges-and-teamwork"
  ],
  [
   "\"bring main's updates into my branch\"",
   "Stay on your branch and run `git pull origin main`",
   "",
   "branches-merges-and-teamwork"
  ],
  [
   "\"same dependencies for the whole team\"",
   "Run `uv lock` and commit `uv.lock`",
   "",
   "editors-environments-and-dependencies"
  ],
  [
   "An unsafe library whose new version breaks code",
   "Judge the severity, test in staging, plan the move",
   "",
   "editors-environments-and-dependencies"
  ],
  [
   "Find a phrase inside a file",
   "`grep \"phrase\" file`",
   "",
   "shell-commands-and-files"
  ],
  [
   "`try` and `finally` with no error",
   "Skip `except`; `finally` comes last",
   "",
   "python-behaviour-and-testing"
  ]
 ],
 "cards": [
  {
   "id": "git-commands-and-history",
   "concept": [
    "git-commands-and-history"
   ],
   "title": "Match the verb to one Git command",
   "idea": "Work moves from disk to staged copy to commit to GitHub. Find the stage the question names, then choose the command that acts there.",
   "spot": [
    "Which Git command",
    "discard, undo or remove from history",
    "correct sequence to upload"
   ],
   "keys": [
    [
     "`git status`",
     "which files changed, no line detail"
    ],
    [
     "`git diff`",
     "changed lines; add `HEAD` to compare exactly with the last commit"
    ],
    [
     "`git log`",
     "list of past commits"
    ],
    [
     "`git pull`",
     "fetch and merge others' commits"
    ],
    [
     "`git clean -fd`",
     "deletes untracked files and folders only"
    ],
    [
     "`git filter-branch`",
     "rebuilds commits, so it can drop a leaked file everywhere"
    ]
   ],
   "tiny": {
    "ask": "You edited the tracked file `notes.md`, staged nothing, and created `draft.txt`. What does `git restore .` leave behind?",
    "answer": "`draft.txt` stays, because the command restores tracked files only; the edit in `notes.md` is lost."
   },
   "trick": "For an undo, ask in order: is it staged, is it committed, is it pushed? Each yes rules out the milder commands.",
   "trap": "Using `git reset --hard origin/main` to drop local edits: it also drops commits you have not pushed.",
   "tone": 1,
   "drill": [
    "6406531862206",
    "6406531862228",
    "6406531431644",
    "6406531252403",
    "6406531252416"
   ]
  },
  {
   "id": "branches-merges-and-teamwork",
   "concept": [
    "branches-merges-and-teamwork"
   ],
   "title": "Branch, update, review, then merge",
   "idea": "Work happens on its own branch and reaches `main` through a reviewed pull request. Git merges separate edits alone but stops when both sides changed the same line.",
   "spot": [
    "two people edit the same line",
    "new feature or experiment",
    "purpose of a pull request"
   ],
   "keys": [
    [
     "New branch",
     "`git branch x` then `git checkout x`"
    ],
    [
     "Conflict",
     "edit the file by hand, `git add`, `git commit`"
    ],
    [
     "Pull request",
     "teammates comment and approve before the merge"
    ],
    [
     "Squash",
     "many small commits become one"
    ],
    [
     "Urgent fix",
     "hotfix branch with tests, approval and a rollback plan"
    ]
   ],
   "tiny": {
    "ask": "On separate branches, Asha edits line 3 and Ravi edits line 90 of one long file. Does the merge conflict?",
    "answer": "No. The edits are far apart, so Git combines them itself."
   },
   "trick": "In a teamwork question, look for the choice with both an isolated branch and a human review.",
   "trap": "Believing Git keeps the newer edit. It never uses time to settle a conflict.",
   "tone": 2,
   "drill": [
    "6406531862229",
    "6406531862230",
    "6406531862231",
    "6406531862232",
    "6406531431635",
    "6406531431652"
   ]
  },
  {
   "id": "editors-environments-and-dependencies",
   "concept": [
    "editors-environments-and-dependencies"
   ],
   "title": "Choose the answer that saves everything",
   "idea": "A result repeats only if packages, data, code and setup are all kept. For a risky upgrade, weigh the danger and test before you move.",
   "spot": [
    "reproducible across machines",
    "long-term reruns",
    "vulnerable version with breaking changes"
   ],
   "keys": [
    [
     "`uv lock`",
     "writes `uv.lock`; commit it"
    ],
    [
     "`uv sync`",
     "installs what the lock file says"
    ],
    [
     "`uv version`",
     "shows or sets the project's own version, not your dependency pins"
    ],
    [
     "`.venv`",
     "tied to one machine, do not share"
    ],
    [
     "Container",
     "keeps the system setup along with the packages"
    ],
    [
     "Usual IDE features",
     "completion, Git, terminal, debugger; security scanning is normally added"
    ]
   ],
   "tiny": {
    "ask": "`pyproject.toml` allows `mapper>=1.2`, the committed `uv.lock` says 1.4, and 2.0 is the newest release. What does `uv sync` install?",
    "answer": "1.4, because the lock still satisfies the range and `uv` follows it."
   },
   "trick": "Drop choices with extremes: no testing, never upgrade, rewrite it all. The planned, tested choice remains.",
   "trap": "Accepting a notebook saved with its outputs as reproducible. It shows old results but cannot rebuild them.",
   "tone": 3,
   "drill": [
    "6406531862217",
    "6406531862218",
    "6406531431641",
    "6406531252409"
   ]
  },
  {
   "id": "shell-commands-and-files",
   "concept": [
    "shell-commands-and-files"
   ],
   "title": "Text, number or file name?",
   "idea": "Decide what you are matching. Text inside a file needs `grep`, a numeric limit on a column needs `awk`, and a file's name needs `find`.",
   "spot": [
    "search records for a phrase",
    "readings above or below a limit",
    "large log file"
   ],
   "keys": [
    [
     "`grep -i`",
     "ignore upper and lower case"
    ],
    [
     "`grep -r`",
     "search every file in a folder"
    ],
    [
     "`$3` in `awk`",
     "third column of the line"
    ],
    [
     "`||` and `&&`",
     "or, and"
    ],
    [
     "`head`, `tail`",
     "only the first or last lines"
    ],
    [
     "`uniq -c`",
     "counts equal lines that are next to each other"
    ]
   ],
   "tiny": {
    "ask": "`fruit.txt` has three lines: fig, plum, fig. What does `uniq -c fruit.txt` show for fig?",
    "answer": "Two separate rows, each with count 1, because the figs are not neighbours. Sort first to get 2."
   },
   "trick": "Read a pipe left to right and say what each stage passes on: filter, group, count, rank, cut.",
   "trap": "Choosing `find -name` to search for words inside a file. It checks names only.",
   "tone": 4,
   "drill": [
    "6406531431653",
    "6406531252417"
   ]
  },
  {
   "id": "python-behaviour-and-testing",
   "concept": [
    "python-behaviour-and-testing"
   ],
   "title": "Skip except, never skip finally",
   "idea": "Python enters `try` first. An error sends it to a matching `except`, no error sends it to `else`, and `finally` runs in both cases.",
   "spot": [
    "order of execution",
    "if no exception occurs",
    "`try` with `finally`"
   ],
   "keys": [
    [
     "No error",
     "`try`, `else` if written, `finally`"
    ],
    [
     "Error that matches",
     "`try` up to the error, `except`, `finally`"
    ],
    [
     "Error with no match",
     "`try` up to the error, `finally`, then the error continues"
    ]
   ],
   "tiny": {
    "ask": "A function has `return 1` inside `try` and `print(\"bye\")` inside `finally`. What happens on a call?",
    "answer": "It prints bye, then returns 1, because `finally` runs before the function leaves."
   },
   "trick": "Cross out `except` when there is no error and cross out `else` when there is one, then read downwards.",
   "trap": "Listing `except` in the order just because it is written in the code.",
   "tone": 5,
   "drill": [
    "6406531252401"
   ]
  }
 ]
};
  A.cheat["td-deploy"] = {
 "lookup": [
  [
   "\"open the app in the browser on port ...\"",
   "Use `docker run -p`, laptop port on the left",
   "",
   "docker-and-containers"
  ],
  [
   "\"the container stopped, find out why\"",
   "Get the ID with `docker ps -a`, then use `docker logs`",
   "",
   "docker-and-containers"
  ],
  [
   "Several similar `st.` names",
   "Choose the plain noun and reject added verbs",
   "",
   "web-apps-with-streamlit"
  ],
  [
   "A counter in a Streamlit script",
   "Check whether a line resets it on each rerun",
   "",
   "web-apps-with-streamlit"
  ],
  [
   "A three-digit HTTP code",
   "A first digit of 4 points at the request, 5 at the server",
   "",
   "requests-caching-and-cors"
  ],
  [
   "\"updates every ... but is read constantly\"",
   "Set the TTL to the update interval and invalidate on change",
   "",
   "requests-caching-and-cors"
  ],
  [
   "\"goes live automatically once tests pass\"",
   "Answer continuous deployment",
   "",
   "releasing-monitoring-and-securing"
  ],
  [
   "A password or setting written in the code",
   "Move it to an environment variable",
   "",
   "releasing-monitoring-and-securing"
  ],
  [
   "Many locations, low delay, weak links",
   "Choose edge computing with local inference",
   "",
   "serverless-edge-and-browser-runtimes"
  ]
 ],
 "cards": [
  {
   "id": "releasing-monitoring-and-securing",
   "concept": [
    "releasing-monitoring-and-securing"
   ],
   "title": "Name the worry, then the practice",
   "idea": "Each release term answers one worry: leaked secrets, unwanted users, slow replies or risky updates. Find the worry and the term follows.",
   "spot": [
    "secrets or settings and code",
    "goes live after tests",
    "slow or uneven response times"
   ],
   "formula": "\\htmlClass{nh-i1}{T} = (\\htmlClass{nh-i2}{n} + 1) \\times \\htmlClass{nh-i3}{m}",
   "parts": [
    [
     "$T$",
     "reply time when requests are served one by one",
     1
    ],
    [
     "$n$",
     "requests ahead in the queue",
     2
    ],
    [
     "$m$",
     "model time for one request",
     3
    ]
   ],
   "keys": [
    [
     "Environment variables",
     "Hold configuration and secrets outside the code"
    ],
    [
     "Authentication",
     "Checks who the user is"
    ],
    [
     "Access control",
     "Limits what that user may do"
    ],
    [
     "Monitoring an ML API",
     "Inference time, queue depth, resource use and error rate together"
    ],
    [
     "Choosing a model to deploy",
     "Interpretable, and scales in production"
    ],
    [
     "Version control",
     "Tracks changes, so a bad release can be rolled back"
    ]
   ],
   "tables": [
    {
     "title": "Three continuous practices",
     "head": [
      "Term",
      "After tests pass"
     ],
     "rows": [
      [
       "Integration",
       "Code is merged, with no release step"
      ],
      [
       "Delivery",
       "Ready to release, a person approves"
      ],
      [
       "Deployment",
       "Goes live automatically"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "An API serves one request at a time at 0.2 s each. If 20 are waiting ahead, how long does a new request take?",
    "answer": "4.2 s: 20 × 0.2 = 4 s of waiting, plus its own 0.2 s."
   },
   "trick": "For monitoring, take the option that joins model, queue, resources and errors. For release, look for tests followed by automation.",
   "trap": "Reading continuous deployment as release without tests, or as release to many platforms.",
   "tone": 1,
   "drill": [
    "6406531862209",
    "6406531431646",
    "640653903996",
    "640653903997",
    "640653903998",
    "640653903999"
   ]
  },
  {
   "id": "web-apps-with-streamlit",
   "concept": [
    "web-apps-with-streamlit"
   ],
   "title": "Match the call to what it draws",
   "idea": "Streamlit calls carry the plain name of the item they put on the page. Any interaction runs the script again, and each widget hands back its current value.",
   "spot": [
    "a list of `st.` names",
    "a widget described or pictured",
    "build versus host"
   ],
   "keys": [
    [
     "`st.text`",
     "Shows text"
    ],
    [
     "`st.text_input`",
     "Asks for text, returns a string"
    ],
    [
     "`st.button`",
     "Triggers an action, `True` for one run"
    ],
    [
     "`st.selectbox`",
     "Drop-down, returns one item"
    ],
    [
     "`st.multiselect`",
     "Several picks, returns a list"
    ],
    [
     "Streamlit and Heroku",
     "Streamlit builds the app, Heroku hosts it"
    ]
   ],
   "tiny": {
    "ask": "What does `st.selectbox(\"Drink\", [\"Tea\", \"Coffee\", \"Milk\"], index=2)` show when the page loads?",
    "answer": "Milk, because positions count from 0."
   },
   "trick": "Reject names with an extra verb such as add, insert, display or make. The real call is usually the bare noun.",
   "trap": "Mixing up `st.text`, which displays, with `st.text_input`, which collects.",
   "tone": 2,
   "drill": [
    "640653816291",
    "640653816304",
    "640653697825",
    "640653697828",
    "640653611104",
    "640653566168"
   ]
  },
  {
   "id": "docker-and-containers",
   "concept": [
    "docker-and-containers"
   ],
   "title": "Turn the verb into a Docker command",
   "idea": "Build makes an image, run starts a container from it, and logs shows what went wrong. Docker's gain is consistent behaviour, because the dependencies travel with the app.",
   "spot": [
    "a port the browser must reach",
    "a container that crashed",
    "a Dockerfile line to explain"
   ],
   "keys": [
    [
     "`docker build -t name .`",
     "Makes the image, starts nothing"
    ],
    [
     "`docker run -p host:container name`",
     "Starts it with a reachable port"
    ],
    [
     "`docker logs <id>`",
     "Shows output and errors"
    ],
    [
     "`docker ps -a`",
     "Lists stopped containers too"
    ],
    [
     "`docker push`",
     "Uploads the image to a registry"
    ]
   ],
   "tables": [
    {
     "title": "Dockerfile lines",
     "head": [
      "Line",
      "Effect"
     ],
     "rows": [
      [
       "`FROM`",
       "Chooses the base image"
      ],
      [
       "`COPY`",
       "Brings files in, installs nothing"
      ],
      [
       "`RUN`",
       "Executes during the build, such as `pip install`"
      ],
      [
       "`EXPOSE`",
       "Documents the port, opens nothing"
      ],
      [
       "`CMD`",
       "Starts the app when the container runs"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "After `docker run -d -p 7000:3000 blog`, which address do you open on the laptop?",
    "answer": "`localhost:7000`, because the left number belongs to the laptop."
   },
   "trick": "Fix the right number first: it is the port the app listens on. The other number goes on the left.",
   "trap": "Expecting edited code to appear without building the image again.",
   "tone": 3,
   "drill": [
    "6406531862234",
    "6406531862235",
    "6406531862236",
    "6406531862237",
    "6406531862238",
    "6406531252418"
   ]
  },
  {
   "id": "requests-caching-and-cors",
   "concept": [
    "requests-caching-and-cors"
   ],
   "title": "Read the code, the method or the clock",
   "idea": "A status code says whose problem it is, and a method says whether state changes. A cache stays useful when its lifetime follows the data's update rate.",
   "spot": [
    "a three-digit HTTP code",
    "safe or read-only method",
    "data refreshed on a schedule"
   ],
   "keys": [
    [
     "`GET`",
     "Reads only, so it is safe"
    ],
    [
     "`PUT` and `DELETE`",
     "Change state, but a repeat ends the same"
    ],
    [
     "`POST`",
     "Creates or submits; a repeat may create again"
    ],
    [
     "TTL",
     "How long a stored copy may be reused"
    ],
    [
     "Invalidation",
     "Removing the copy when the data changes"
    ],
    [
     "CORS",
     "Browser rule, relaxed by a header from the API's server"
    ]
   ],
   "tables": [
    {
     "title": "Status codes",
     "head": [
      "Code",
      "Meaning"
     ],
     "rows": [
      [
       "`400`",
       "Malformed request"
      ],
      [
       "`401`",
       "Missing or bad credentials"
      ],
      [
       "`403`",
       "Identified but not permitted"
      ],
      [
       "`404`",
       "Not found"
      ],
      [
       "`429`",
       "Rate limit passed, slow down"
      ],
      [
       "`500`",
       "Failure inside the server"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A copy is cached at 2:05 with a 15-minute TTL. The data changes at 2:12 and nothing clears the cache. When does the old copy expire?",
    "answer": "2:20, because the TTL runs from 2:05, not from the change."
   },
   "trick": "For caching, pick the option with both an expiry tied to updates and a clear on change.",
   "trap": "Calling `PUT` safe because repeating it is harmless; it still modifies the server.",
   "tone": 4,
   "drill": [
    "6406531862207",
    "6406531862212",
    "6406531252400"
   ]
  },
  {
   "id": "serverless-edge-and-browser-runtimes",
   "concept": [
    "serverless-edge-and-browser-runtimes"
   ],
   "title": "Let the constraint choose the place",
   "idea": "The scenario names one hard limit, such as delay, a weak link or uneven traffic. That limit picks where the code runs.",
   "spot": [
    "many sites with low latency",
    "short jobs with uneven traffic",
    "Python inside a web page"
   ],
   "keys": [
    [
     "Edge",
     "Model runs at each site and syncs data later"
    ],
    [
     "Serverless",
     "Provider starts a function on demand; a first call can be slow"
    ],
    [
     "Browser runtime",
     "Pyodide runs Python in the page through WebAssembly"
    ],
    [
     "Central cloud",
     "Shared data with steady internet"
    ]
   ],
   "tiny": {
    "ask": "A receipt-resizing job runs for two seconds, a few times on some days and hundreds on others. Where should it run?",
    "answer": "A serverless function, because it starts only when called and suits uneven load."
   },
   "trick": "Many sites, fast answers and unreliable links together mean edge, with local inference and a spare.",
   "trap": "Sending everything to a central cloud when the site must keep working through a dropped link.",
   "tone": 5,
   "drill": [
    "6406531431654"
   ]
  }
 ]
};
  A.cheat["td-llm"] = {
 "lookup": [
  [
   "\"Which statements are TRUE\" about an LLM",
   "Mark false anything that needs live data or news after training",
   "",
   "what-language-models-can-do"
  ],
  [
   "A list of tasks, one of them extraction",
   "Choose the one whose output already sits in the text",
   "",
   "what-language-models-can-do"
  ],
  [
   "\"Computational cost\" with select-all",
   "Tick token density, context use and reasoning; skip security and location",
   "",
   "what-language-models-can-do"
  ],
  [
   "\"Ethical concern\"",
   "Choose misinformation over price or ease of use",
   "",
   "what-language-models-can-do"
  ],
  [
   "Short vague prompts beside one detailed prompt",
   "Count case, facts, outputs and limit",
   "",
   "prompts-and-system-prompts"
  ],
  [
   "An assistant for health or legal work",
   "Choose analysis with stated limits and a human decision",
   "",
   "prompts-and-system-prompts"
  ],
  [
   "What in a system prompt shapes the reply most",
   "Choose domain and expertise over format or length",
   "",
   "prompts-and-system-prompts"
  ],
  [
   "Chains of arrows starting from a query",
   "Strike no retrieval, keyword-only and late chunking, then check coverage",
   "",
   "retrieval-augmented-generation"
  ],
  [
   "\"Advantage\" of RAG over an older system",
   "Choose joining current sources to adapt decisions",
   "",
   "retrieval-augmented-generation"
  ]
 ],
 "cards": [
  {
   "id": "what-language-models-can-do",
   "concept": [
    "what-language-models-can-do"
   ],
   "title": "Judge each claim by what the model has",
   "idea": "An LLM has patterns learned from vast text plus whatever is in its prompt. A claim that needs anything else is false unless a tool supplies it.",
   "spot": [
    "which statements are true of LLMs",
    "an example of extraction, summarising or generation",
    "what drives computing cost"
   ],
   "keys": [
    [
     "Primary trait",
     "Trained on vast text to produce human-like text; not hand-coded rules"
    ],
    [
     "Main ethical concern",
     "Convincing misinformation; price and ease of use are practical matters"
    ],
    [
     "False by default",
     "Knows events after training, or sees live private data"
    ],
    [
     "True if well prompted",
     "Can assess the method of a study placed before it"
    ],
    [
     "Raises model cost",
     "Dense terms, long context, hard reasoning"
    ],
    [
     "Not model cost",
     "Compliance work, security steps, office location"
    ]
   ],
   "tables": [
    {
     "title": "Name the task by its output",
     "head": [
      "Task",
      "Output",
      "Example"
     ],
     "rows": [
      [
       "Extraction",
       "Pieces already in the text",
       "Pull due dates from bills"
      ],
      [
       "Summarising",
       "Shorter wording",
       "Cut a report to five lines"
      ],
      [
       "Translation",
       "Same meaning, new language",
       "Tamil notice into Hindi"
      ],
      [
       "Generation",
       "New text",
       "Write a slogan"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A shop uses an LLM to list every product name found in customer emails. Which task is this?",
    "answer": "Extraction, because the names are already in the emails."
   },
   "trick": "For each claim ask: is it in the training text or in the prompt? If neither, mark it false.",
   "trap": "In a select-all question, ticking security or location as model cost because they cost money in real life.",
   "tone": 1,
   "drill": [
    "6406531431649",
    "6406531252413",
    "640653904006",
    "640653904012",
    "640653904016",
    "640653904023"
   ]
  },
  {
   "id": "prompts-and-system-prompts",
   "concept": [
    "prompts-and-system-prompts"
   ],
   "title": "Tick the brief, not the tone",
   "idea": "The right prompt or reply meets every demand in the scenario. Bare topics, single goals and extremes lose.",
   "spot": [
    "which prompt gives the most useful result",
    "which system prompt best supports",
    "which reply is best"
   ],
   "keys": [
    [
     "User prompt",
     "Case, facts, outputs wanted, a limit"
    ],
    [
     "System prompt",
     "Sets role, expertise, style and rules; domain and expertise shape the reply most"
    ],
    [
     "Teaching bot",
     "Asks guiding questions and holds back the full solution"
    ],
    [
     "Several goals",
     "Weighs all of them and shows trade-offs"
    ],
    [
     "Health or legal help",
     "Analyses, states limits, a human decides"
    ],
    [
     "Reply to a manager",
     "Options with numbers, then asks about their limits"
    ]
   ],
   "tiny": {
    "ask": "Which is better for a baker: \"Give cake tips\" or \"My 1 kg eggless cake sinks after 40 minutes at 180 °C; list three likely causes and a test for each\"?",
    "answer": "The second: it gives the case, the facts and the exact output."
   },
   "trick": "Count ticks for each option. Treat \"only\", \"exclusively\", \"regardless\" or \"avoid entirely\" as a warning, and strike the option if that word drops a demand in the brief.",
   "trap": "Choosing the longest option for its length. Extra words that meet no demand earn nothing.",
   "tone": 2,
   "drill": [
    "6406531431648",
    "6406531431650",
    "6406531431670",
    "6406531431671",
    "6406531252412",
    "6406531252414"
   ]
  },
  {
   "id": "retrieval-augmented-generation",
   "concept": [
    "retrieval-augmented-generation"
   ],
   "title": "Fix the order, then check coverage",
   "idea": "RAG embeds the query, fetches chunks close in meaning, and passes their text to the LLM. In a business scenario, the right flow also joins every source named and weighs the options.",
   "spot": [
    "which sequence describes the RAG system",
    "advantage of RAG over ERP or keyword search",
    "chunks, embeddings, FAISS or Weaviate"
   ],
   "keys": [
    [
     "Embedding model",
     "Turns chunks and queries into vectors that stand for meaning"
    ],
    [
     "Vector database",
     "Stores the vectors and finds the nearest ones"
    ],
    [
     "Retriever",
     "Fetches chunks by semantic similarity"
    ],
    [
     "LLM's input",
     "The question plus the text of the chunks, not vectors"
    ],
    [
     "Advantage",
     "Joins current facts from many sources to adapt a decision"
    ],
    [
     "Limit",
     "Reduces invented facts but does not end them"
    ]
   ],
   "tables": [
    {
     "title": "Which step failed?",
     "head": [
      "What you see",
      "Fault",
      "Fix"
     ],
     "rows": [
      [
       "Right passage never fetched",
       "Retrieval",
       "Improve chunks or search"
      ],
      [
       "Passage fetched, answer disagrees",
       "LLM's writing",
       "Tighten the prompt and check the answer"
      ],
      [
       "Old fact fetched",
       "Outdated index",
       "Replace its chunks and vectors"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A seed shop's RAG bot gets a question. Put in order: LLM writes, query is embedded, chunks are fetched.",
    "answer": "Query is embedded, chunks are fetched, LLM writes. The search needs a vector and the writing needs the passages."
   },
   "trick": "Find the retrieval step. The query must come before it, the LLM's answer after it, and file splitting must not sit between query and answer.",
   "trap": "Choosing lower cost, simpler upkeep or less storage as the advantage. RAG adds parts to run.",
   "tone": 3,
   "drill": [
    "6406531431669",
    "6406531431672",
    "6406531252437"
   ]
  }
 ]
};
  A.cheat["td-source"] = {
 "lookup": [
  [
   "\"construct\" or \"build\" an API URL",
   "Answer `urllib`, not `requests`",
   "",
   "apis-and-web-libraries"
  ],
  [
   "Web data straight into Excel",
   "Answer Power Query, shown as New Query or Get Data",
   "",
   "apis-and-web-libraries"
  ],
  [
   "A slow API call, or load time of each file",
   "Open the Network tab",
   "",
   "browser-developer-tools"
  ],
  [
   "Where cookies can be seen",
   "Application, and Network headers too if several answers are allowed",
   "",
   "browser-developer-tools"
  ],
  [
   "\"NOT a method\" of the soup object",
   "Choose `get()`",
   "",
   "scraping-pages-with-beautiful-soup"
  ],
  [
   "Code blocks that differ by one line",
   "Check imports, names, table index, then `[0]` after `read_html`",
   "",
   "scraping-pages-with-beautiful-soup"
  ],
  [
   "HTML with two similar values to separate",
   "Find the class on the named tag that only one value has",
   "",
   "scraping-pages-with-beautiful-soup"
  ],
  [
   "A PDF table that must become a CSV",
   "Use `tabula.convert_into` and set `pages`",
   "",
   "tables-out-of-files"
  ],
  [
   "Status 429, or a list of scraping habits",
   "Wait `Retry-After`, double, stay slower, and get consent for personal data",
   "",
   "scraping-responsibly"
  ]
 ],
 "cards": [
  {
   "id": "scraping-pages-with-beautiful-soup",
   "concept": [
    "scraping-pages-with-beautiful-soup"
   ],
   "title": "Match tag and class, then trace the types",
   "idea": "A selector works only if the named tag itself carries the class. A code block works only if each line receives the type it expects.",
   "spot": [
    "HTML snippet with a selector to choose",
    "Which block runs without errors",
    "Which is, or is not, a Beautiful Soup method"
   ],
   "keys": [
    [
     "`find()`",
     "first match by name, id or class, else `None`"
    ],
    [
     "`find_all()`",
     "list of all matches, else `[]`"
    ],
    [
     "`prettify()`",
     "returns the HTML indented for reading"
    ],
    [
     "`get()`",
     "the exam's answer for not a soup method, though in real code `tag.get('href')` does read an attribute"
    ],
    [
     "`pd.read_html()`",
     "list of DataFrames, even for one table"
    ],
    [
     "`isin(['X'])`",
     "keeps cells equal to X, not cells that contain X"
    ]
   ],
   "tiny": {
    "ask": "HTML: `<b class=\"price sale\">70</b><b class=\"price\">95</b><i class=\"sale\">5</i>`. How many tags does `soup.find_all('b', 'sale')` return?",
    "answer": "1. Only the first `<b>` has the class `sale`, and the `<i>` is a different tag."
   },
   "trick": "Compare the code choices line by line. Check imports, names, the table index, `str(...)` and `[0]`, and strike a choice at its first failure.",
   "trap": "Using the list from `read_html` as a DataFrame, or passing an id as the plain second argument.",
   "tone": 1,
   "drill": [
    "640653611119",
    "640653611073",
    "640653611091",
    "640653563919",
    "640653566183",
    "640653563873"
   ]
  },
  {
   "id": "browser-developer-tools",
   "concept": [
    "browser-developer-tools"
   ],
   "title": "Turn the symptom into a tab",
   "idea": "Ask whether the thing travelled, was saved, is drawn on the page or is running. Each answer leads to its own tab.",
   "spot": [
    "Slow request, API call or load time",
    "Where cookies are found",
    "Memory leak or JavaScript error"
   ],
   "tables": [
    {
     "title": "Symptom to tab",
     "head": [
      "You need",
      "Tab"
     ],
     "rows": [
      [
       "API calls, status codes, load time",
       "Network"
      ],
      [
       "Live HTML and CSS",
       "Elements"
      ],
      [
       "Saved cookies, local storage",
       "Application"
      ],
      [
       "Errors and printed messages",
       "Console"
      ],
      [
       "Breakpoints in a script",
       "Sources"
      ],
      [
       "Leaks, heap snapshots",
       "Memory"
      ],
      [
       "Freezing scrolls or clicks",
       "Performance"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A form's submit button gets a 500 reply from the server. Which tab shows that status code?",
    "answer": "Network, because it lists every request with its status."
   },
   "trick": "Words such as request, response, load or API point to Network.",
   "trap": "Marking only Application for cookies when several answers are allowed. Network headers show them too.",
   "tone": 2,
   "drill": [
    "6406531431637",
    "6406531252404",
    "6406531252408",
    "640653816295",
    "640653816301",
    "640653816302"
   ]
  },
  {
   "id": "apis-and-web-libraries",
   "concept": [
    "apis-and-web-libraries"
   ],
   "title": "Let the verb choose the library",
   "idea": "Constructing, fetching and parsing are three jobs with three libraries. Excel does its web import through Power Query.",
   "spot": [
    "Which library constructs, fetches or parses",
    "Which Excel feature gets web data",
    "What format an API returns"
   ],
   "keys": [
    [
     "`urllib`",
     "constructs the URL"
    ],
    [
     "`requests`",
     "sends the URL and gets the reply"
    ],
    [
     "`BeautifulSoup`",
     "parses HTML, cannot download"
    ],
    [
     "`wikipedia`",
     "extracts Wikipedia articles"
    ],
    [
     "Power Query",
     "Excel web import, under New Query or Get Data"
    ],
    [
     "JSON",
     "usual API reply, including the BBC weather location API"
    ]
   ],
   "tiny": {
    "ask": "A script already holds a page's HTML as a string and needs every link in it. Which library does it need next?",
    "answer": "`BeautifulSoup`, because the download is done and only parsing is left."
   },
   "trick": "Order the jobs as build, send, parse, then find the question's verb in that line.",
   "trap": "Calling the API's output CSV because the data was later saved as CSV.",
   "tone": 3,
   "drill": [
    "640653903995",
    "640653904008",
    "640653611092",
    "640653611106",
    "640653611117",
    "640653563881"
   ]
  },
  {
   "id": "tables-out-of-files",
   "concept": [
    "tables-out-of-files"
   ],
   "title": "PDF to CSV means convert_into",
   "idea": "`tabula.convert_into` takes the PDF path and the output path and writes the file. Use `read_pdf` only when you want DataFrames in Python.",
   "spot": [
    "A table downloaded as a PDF",
    "Which `tabula` method gives a CSV"
   ],
   "keys": [
    [
     "`convert_into`",
     "writes one file, returns `None`"
    ],
    [
     "`read_pdf`",
     "returns a list of DataFrames, writes nothing"
    ],
    [
     "`convert_into_by_batch`",
     "a folder of PDFs, one output file each"
    ],
    [
     "`pages`",
     "only page 1 unless you set it, `'all'` for every page"
    ],
    [
     "Scanned PDF",
     "needs OCR before `tabula`"
    ]
   ],
   "tiny": {
    "ask": "A four-page PDF has a table on every page. `tabula.read_pdf('bus.pdf')` runs without an error. Which pages were read?",
    "answer": "Page 1 only, because `pages` was not set."
   },
   "trick": "Say it as a sentence: convert the PDF into a CSV. The method name is in the sentence.",
   "trap": "Picking a method name that ends in a file type. The type belongs in `output_format`.",
   "tone": 4,
   "drill": [
    "640653611080",
    "640653566144",
    "640653454791",
    "640653356403"
   ]
  },
  {
   "id": "scraping-responsibly",
   "concept": [
    "scraping-responsibly"
   ],
   "title": "Slow down, never dodge",
   "idea": "A 429 is the server asking for fewer requests. The ethical reply waits longer and stays slower, and personal data needs consent.",
   "spot": [
    "Status 429 or Too Many Requests",
    "Which practice is ethical or unethical"
   ],
   "formula": "\\htmlClass{nh-i1}{w_n} = \\htmlClass{nh-i2}{r} \\times 2^{\\htmlClass{nh-i3}{n}-1}",
   "parts": [
    [
     "$w_n$",
     "wait after the nth 429, in seconds",
     1
    ],
    [
     "$r$",
     "the Retry-After value, in seconds",
     2
    ],
    [
     "$n$",
     "number of 429 replies in a row",
     3
    ]
   ],
   "keys": [
    [
     "`Retry-After`",
     "header that gives the first wait"
    ],
    [
     "Exponential backoff",
     "double the wait after each further 429"
    ],
    [
     "`robots.txt`",
     "the site's file of paths bots may or may not visit"
    ],
    [
     "Personal data",
     "needs consent, even when publicly visible"
    ]
   ],
   "tiny": {
    "ask": "Retry-After is 20 s and three requests in a row get 429. With doubling, what is the total wait before the fourth request?",
    "answer": "140 s, since $20 + 40 + 80 = 140$."
   },
   "trick": "Strike every choice that hides the scraper or ignores the limit. The one that sends fewer requests is left.",
   "trap": "Accepting new IP addresses or human-like automation as a fix. Both evade the limit.",
   "tone": 5,
   "drill": [
    "6406531431643",
    "640653903992"
   ]
  }
 ]
};
  A.cheat["td-prep"] = {
 "lookup": [
  [
   "A timestamp with +0000 or +0530 and four format strings",
   "Pick `%d/%b/%Y:%H:%M:%S %z`, with matching slashes, colons and space",
   "",
   "parsing-server-logs"
  ],
  [
   "\"between\" two times, the second ending in :59",
   "Use `<=` with the end time's own hour",
   "",
   "parsing-server-logs"
  ],
  [
   "A column with labels and \"one hot encoding\"",
   "Name the new columns `Column_Label`",
   "",
   "types-encoding-gaps-and-outliers"
  ],
  [
   "Quartiles given, \"which values are outliers\"",
   "Find the IQR, then step 1.5 IQR out from each quartile",
   "",
   "types-encoding-gaps-and-outliers"
  ],
  [
   "Several unfamiliar Excel function names",
   "Recall the real name; if absent, choose \"None of these\"",
   "",
   "cleaning-in-spreadsheets"
  ],
  [
   "One firm spelled many ways, revenue on each row",
   "Cluster the names, then sum per name",
   "",
   "cleaning-with-openrefine"
  ],
  [
   "\"does not belong\" in a privacy or ARX list",
   "Recite the four kinds, five types or four tools",
   "",
   "anonymising-data"
  ],
  [
   "\"late-arriving\" or \"updated\" records",
   "Lookback window plus deduplication by ID and update time",
   "",
   "pipelines-formats-and-data-quality"
  ],
  [
   "Data bigger than RAM, a total or mean wanted",
   "Read with `chunksize`, keep sums and counts, combine at the end",
   "",
   "data-larger-than-memory"
  ]
 ],
 "cards": [
  {
   "id": "parsing-server-logs",
   "concept": [
    "parsing-server-logs"
   ],
   "title": "Cut, convert, then test each condition",
   "idea": "Quotes enclose the request and brackets enclose the time. Convert both time and status before filtering, and check every condition the question states.",
   "spot": [
    "A log line with [..] and a quoted request",
    "\"between 14:00 and ...:59\"",
    "\"successful\" requests or actions"
   ],
   "keys": [
    [
     "Action",
     "`request.split(\" \")[0]`, plus `.strip('\"')` if a quote is attached"
    ],
    [
     "`%b`, `%m`, `%M`",
     "Short month name, month number, minute"
    ],
    [
     "`%H`, `%I`",
     "24-hour clock, 12-hour clock"
    ],
    [
     "`t.weekday()`",
     "Monday is 0, Sunday is 6"
    ],
    [
     "Status groups",
     "2xx success, 3xx redirect, 4xx client error, 5xx server error"
    ],
    [
     "Essential fields",
     "Only those named by a condition in the question"
    ]
   ],
   "tiny": {
    "ask": "A log prints `[09/Sep/2025:19:15:00 +0000]`. Is it inside a 00:00 to 01:59 IST window on 10 September?",
    "answer": "Yes. Adding 5:30 gives 00:45 on 10 September."
   },
   "trick": "Test one condition across all choices, starting with the time, and strike out failures. Then move to action, category and status.",
   "trap": "Using `<= 21` for a window that ends at 20:59, or `== 200` for success.",
   "tone": 1,
   "drill": [
    "6406531431658",
    "6406531431659",
    "6406531431660",
    "6406531431661",
    "6406531431662",
    "6406531431663"
   ]
  },
  {
   "id": "types-encoding-gaps-and-outliers",
   "concept": [
    "types-encoding-gaps-and-outliers"
   ],
   "title": "Name the type, then encode or fill",
   "idea": "The column's type settles the treatment. Labels take the mode and an encoding; numbers take the mean or median and the fence test.",
   "spot": [
    "\"ordinal\", \"nominal\", \"one hot\"",
    "Missing values in a named column",
    "\"normalization\" or \"outlier\""
   ],
   "formula": "\\htmlClass{nh-i1}{Q_1} - 1.5\\,\\htmlClass{nh-i2}{IQR} \\;\\le\\; x \\;\\le\\; \\htmlClass{nh-i3}{Q_3} + 1.5\\,\\htmlClass{nh-i2}{IQR}",
   "parts": [
    [
     "$Q_1$",
     "first quartile, where the lower fence starts",
     1
    ],
    [
     "$IQR$",
     "third quartile minus first quartile",
     2
    ],
    [
     "$Q_3$",
     "third quartile, where the upper fence starts",
     3
    ]
   ],
   "keys": [
    [
     "One-hot name",
     "`Column_Label`, joined by an underscore"
    ],
    [
     "Discrete, continuous",
     "Counted, measured"
    ],
    [
     "Gap in labels",
     "Mode"
    ],
    [
     "Gap in numbers",
     "Mean; median if there are extremes"
    ],
    [
     "Gap in text to analyse",
     "Drop those rows with `dropna(subset=[...])`"
    ],
    [
     "Normalising",
     "Common range, same shape, outliers stay"
    ]
   ],
   "tiny": {
    "ask": "With $Q_1 = 40$ and $Q_3 = 60$, is 88 an outlier?",
    "answer": "No. The IQR is 20, so the upper fence is $60 + 30 = 90$, and 88 is below it."
   },
   "trick": "For encoding width, subtract the original column and add its number of labels: 6 columns with a 4-label one become 9.",
   "trap": "Saying normalisation gives every column the same distribution.",
   "tone": 2,
   "drill": [
    "6406531862222",
    "640653904001",
    "640653904014",
    "640653904017",
    "640653611083",
    "640653611124"
   ]
  },
  {
   "id": "cleaning-in-spreadsheets",
   "concept": [
    "cleaning-in-spreadsheets"
   ],
   "title": "Pick the function Excel really has",
   "idea": "Choices mix real names with invented ones. Match the job to the true name, and accept \"None of these\" when no true name is offered.",
   "spot": [
    "\"Which Excel function ...\"",
    "\"Text to Columns\"",
    "Leading zeros in codes"
   ],
   "keys": [
    [
     "`TRIM`",
     "Removes extra spaces, leaves one between words"
    ],
    [
     "`WEEKNUM`, `ISOWEEKNUM`",
     "Week number from a date"
    ],
    [
     "`PROPER`",
     "First letter of each word capital"
    ],
    [
     "Find and Replace",
     "Ctrl+H, swaps an old name for a new one"
    ],
    [
     "No delimiter ticked",
     "No split and no error"
    ],
    [
     "Unusual separator",
     "Type the single character in Other"
    ]
   ],
   "tiny": {
    "ask": "Which Excel function turns `asha RAO` into `Asha Rao`?",
    "answer": "`PROPER`, since it capitalises each word and lowers the rest."
   },
   "trick": "Say the true function name before reading the choices.",
   "trap": "Setting Text format after the split: the zeros are already gone.",
   "tone": 3,
   "drill": [
    "6406531252399",
    "640653816292",
    "640653697829",
    "640653611116",
    "640653611129",
    "640653611081"
   ]
  },
  {
   "id": "cleaning-with-openrefine",
   "concept": [
    "cleaning-with-openrefine"
   ],
   "title": "Cluster the spellings, then sum the rows",
   "idea": "Trim, change case and cluster to give each entity one name. Every row survives, so totals per name are a separate step.",
   "spot": [
    "The same company in several spellings",
    "\"groups similar text values\"",
    "\"export\" or \"replay\" cleaning steps"
   ],
   "keys": [
    [
     "Case order",
     "`value.toLowercase()` then `value.toTitlecase()`"
    ],
    [
     "`value.trim()`",
     "Removes outer spaces"
    ],
    [
     "Text facet",
     "Distinct values with counts"
    ],
    [
     "Extract, Apply",
     "Save steps as JSON, run them on another project"
    ],
    [
     "Source file",
     "Never changed"
    ],
    [
     "Mixed dates",
     "`if` with one `toDate` pattern per format"
    ]
   ],
   "tiny": {
    "ask": "A column has 12 rows and 7 distinct names. You merge 4 of those spellings into one. How many names and rows remain?",
    "answer": "4 names and 12 rows: $7 - 4 + 1 = 4$, and merging deletes no row."
   },
   "trick": "Compare the grand total before and after cleaning. It must not change.",
   "trap": "Believing saved steps clean new files automatically. You must apply the JSON.",
   "tone": 4,
   "drill": [
    "6406531862240",
    "6406531862241",
    "6406531862242",
    "6406531862243",
    "6406531862244",
    "6406531431638"
   ]
  },
  {
   "id": "pipelines-formats-and-data-quality",
   "concept": [
    "pipelines-formats-and-data-quality"
   ],
   "title": "Choose the checked, recorded middle path",
   "idea": "A safe pipeline tests data on entry, removes repeats by ID and writes down assumptions. The format follows from who or what reads the file.",
   "spot": [
    "Late or updated records",
    "\"validate\", \"version\", \"lineage\"",
    "\"Which format\" for storage or sharing"
   ],
   "keys": [
    [
     "Late data",
     "Lookback window plus latest row per unique ID"
    ],
    [
     "API input",
     "Check types, required fields, ranges; fail fast with a clear error"
    ],
    [
     "Missing time zone",
     "Infer from evidence, document, flag"
    ],
    [
     "Changing rules",
     "Git, unit tests, sample run before production"
    ],
    [
     "Currency",
     "Keep the original amount and the rate"
    ],
    [
     "Lineage",
     "Source IDs, versions, timestamps, quality metrics, dependencies"
    ]
   ],
   "tables": [
    {
     "title": "Format by use",
     "head": [
      "Format",
      "Use it for"
     ],
     "rows": [
      [
       "Parquet",
       "Large numeric data"
      ],
      [
       "CSV",
       "Small tables for Excel users"
      ],
      [
       "JSON",
       "Nested records and API replies"
      ],
      [
       "Pickle",
       "Your own Python objects"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Order 88 appears twice: ₹500 updated 3 May and ₹450 updated 5 May. Which amount is counted?",
    "answer": "₹450 only, because the newest update per ID replaces the older row."
   },
   "trick": "Strike out choices that accept all, reject all, assume silently or reprocess everything.",
   "trap": "Using a lookback window without deduplication, which counts reloaded rows twice.",
   "tone": 5,
   "drill": [
    "6406531862205",
    "6406531862210",
    "6406531862211",
    "6406531862213",
    "6406531862214",
    "6406531862215"
   ]
  },
  {
   "id": "anonymising-data",
   "concept": [
    "anonymising-data"
   ],
   "title": "Recite the list, find the impostor",
   "idea": "Many questions hide one false member among true ones. The rest test whether you reduce fields and risk without destroying the data's use.",
   "spot": [
    "\"not available\", \"cannot be used\", \"does not belong\"",
    "\"data minimization\" or PII",
    "\"one-time\" anonymisation"
   ],
   "keys": [
    [
     "Attribute kinds",
     "Identifying, quasi-identifying, sensitive, insensitive"
    ],
    [
     "ARX types",
     "String, Integer, Decimal, Date/Time, Ordinal"
    ],
    [
     "Tools",
     "ARX, Amnesia, Anonimatron, sdcMicro"
    ],
    [
     "k",
     "Size of the smallest group with the same released quasi-identifiers"
    ],
    [
     "l-diversity",
     "Each group holds at least l different sensitive values"
    ],
    [
     "Static, dynamic",
     "One fixed release, repeated queries on live data"
    ]
   ],
   "tiny": {
    "ask": "Rows sharing the same age band and short pincode form groups of 5, 4 and 3. What is k?",
    "answer": "3, because the smallest group sets k."
   },
   "trick": "For minimisation, look for all four parts: needed fields only, anonymise or aggregate, access control, documented retention.",
   "trap": "Accepting \"non-identifying\" as a kind or \"Continuous\" as an ARX type.",
   "tone": 1,
   "drill": [
    "6406531862220",
    "640653611127",
    "640653563890",
    "640653563891",
    "640653563928",
    "640653566191"
   ]
  },
  {
   "id": "data-larger-than-memory",
   "concept": [
    "data-larger-than-memory"
   ],
   "title": "Stream pieces, keep only summaries",
   "idea": "Memory holds one piece and a small running result. Aggregate each piece, combine the results and aggregate again.",
   "spot": [
    "\"exceeds available RAM\"",
    "\"100GB\" log file",
    "Files arriving continuously"
   ],
   "keys": [
    [
     "Group totals",
     "`chunksize`, aggregate, `pd.concat`, aggregate again"
    ],
    [
     "Huge log, few matches",
     "Memory-mapped file with a generator expression"
    ],
    [
     "Arriving CSV files",
     "Generator that reads each file in chunks"
    ],
    [
     "Median",
     "Cannot be built from chunk medians"
    ]
   ],
   "tiny": {
    "ask": "Chunk A has sum 120 over 4 rows. Chunk B has sum 60 over 1 row. What is the overall mean?",
    "answer": "36, from $180 / 5$. Averaging the means 30 and 60 wrongly gives 45."
   },
   "trick": "Ask what sits in RAM at the worst moment. If it is every row, reject the choice.",
   "trap": "Choosing `df.sample()` after a full load: the memory is already used.",
   "tone": 2,
   "drill": [
    "6406531431640",
    "6406531431645",
    "6406531431667"
   ]
  }
 ]
};
  A.cheat["td-analysis"] = {
 "lookup": [
  [
   "\"Range of subjectivity\"",
   "Answer 0 to 1; keep −1 to +1 for polarity",
   "",
   "sentiment-analysis"
  ],
  [
   "Outputs of the Excel sentiment add-in",
   "Answer Sentiment and Score",
   "",
   "sentiment-analysis"
  ],
  [
   "Three or more class names and a list of Keras losses",
   "Pick `categorical_crossentropy`",
   "",
   "models-losses-and-metrics"
  ],
  [
   "K smaller than the best K",
   "Mark low bias, high variance, overfit",
   "",
   "models-losses-and-metrics"
  ],
  [
   "\"Total per\" or \"average for each\" in pandas",
   "Group, pick the column, then `sum()` or `mean()`",
   "",
   "pandas-scipy-and-sql"
  ],
  [
   "A p-value below the significance level",
   "Say the link is statistically significant",
   "",
   "correlation-and-regression"
  ],
  [
   "Lag, difference order and moving average in one sentence",
   "Fill `order=(p, d, q)` by name",
   "",
   "time-series"
  ],
  [
   "Statistics, outliers and correlations in one report",
   "Pick `pandas_profiling`",
   "",
   "exploring-and-profiling-data"
  ],
  [
   "k-means result depends on starting centroids",
   "Pick `n_init`",
   "",
   "clustering"
  ]
 ],
 "cards": [
  {
   "id": "sentiment-analysis",
   "concept": [
    "sentiment-analysis"
   ],
   "title": "Match the score to its tool and range",
   "idea": "TextBlob returns polarity for tone and subjectivity for opinion. The Excel Azure Machine Learning add-in returns Sentiment and Score.",
   "spot": [
    "TextBlob, polarity or subjectivity",
    "Range of a score",
    "Azure Machine Learning in Excel"
   ],
   "keys": [
    [
     "Polarity",
     "−1 negative to +1 positive"
    ],
    [
     "Subjectivity",
     "0 fact to 1 opinion"
    ],
    [
     "TextBlob `sentiment`",
     "polarity, subjectivity"
    ],
    [
     "Excel add-in output",
     "Sentiment (a word), Score (a number)"
    ],
    [
     "Add-in input box",
     "text column, with its heading if headers is ticked"
    ],
    [
     "Add-in output box",
     "one empty cell where results begin"
    ]
   ],
   "tiny": {
    "ask": "A review scores polarity 0.7 and subjectivity 0.2. How does it read?",
    "answer": "Positive and mostly factual: 0.7 is above 0 on tone, and 0.2 is near the fact end."
   },
   "trick": "If a range includes negatives, it can only be polarity.",
   "trap": "Giving subjectivity the −1 to +1 range, or calling low subjectivity negative.",
   "tone": 1,
   "drill": [
    "640653816300",
    "640653697820",
    "640653611071",
    "640653611089",
    "640653611093",
    "640653611094"
   ]
  },
  {
   "id": "models-losses-and-metrics",
   "concept": [
    "models-losses-and-metrics"
   ],
   "title": "Let the target pick the loss",
   "idea": "Count the classes to choose the loss. Then compare training and test scores to name the fault, and measure by class or segment before fixing it.",
   "spot": [
    "Keras loss for named classes",
    "K guessed too small or too large",
    "Good overall, poor for one group"
   ],
   "formula": "F_1 = \\frac{2\\,\\htmlClass{nh-i1}{TP}}{2\\,\\htmlClass{nh-i1}{TP} + \\htmlClass{nh-i2}{FP} + \\htmlClass{nh-i3}{FN}}",
   "parts": [
    [
     "$TP$",
     "real cases that were flagged",
     1
    ],
    [
     "$FP$",
     "false alarms",
     2
    ],
    [
     "$FN$",
     "real cases that were missed",
     3
    ]
   ],
   "keys": [
    [
     "Small K",
     "low bias, high variance, overfits"
    ],
    [
     "Large K",
     "high bias, low variance, underfits"
    ],
    [
     "`classification_report`",
     "precision, recall, F1, support per class"
    ],
    [
     "`class_weight`",
     "handles imbalanced classes in trees"
    ],
    [
     "Fast and accurate detection",
     "cascaded classifiers with early rejection"
    ],
    [
     "PyCaret",
     "low-code machine learning library"
    ]
   ],
   "tables": [
    {
     "title": "Target to Keras loss",
     "head": [
      "Target",
      "Loss"
     ],
     "rows": [
      [
       "A number",
       "`mean_squared_error` or `mean_absolute_error`"
      ],
      [
       "Two classes",
       "`binary_crossentropy`"
      ],
      [
       "Three or more, one-hot or not stated",
       "`categorical_crossentropy`"
      ],
      [
       "Three or more, integer labels",
       "`sparse_categorical_crossentropy`"
      ],
      [
       "Several tags true at once",
       "`binary_crossentropy`"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A network sorts parcels into five one-hot encoded sizes. Which Keras loss fits?",
    "answer": "`categorical_crossentropy`, because there are more than two exclusive classes."
   },
   "trick": "For KNN, small K means overfit, so mark low bias and high variance along with it.",
   "trap": "Marking only one effect of a small K when several choices can be right.",
   "tone": 2,
   "drill": [
    "6406531862216",
    "6406531431655",
    "640653816307",
    "640653611085",
    "640653611100",
    "640653611111"
   ]
  },
  {
   "id": "pandas-scipy-and-sql",
   "concept": [
    "pandas-scipy-and-sql"
   ],
   "title": "Group, pick the column, then calculate",
   "idea": "Describe the answer's shape first: per group, per column, a list of values or some rows. For storage and speed, match the matrix type or index to the data and the query.",
   "spot": [
    "Total or average per group",
    "Different or non-missing values",
    "Mostly-zero matrix, or slow joins with dates"
   ],
   "keys": [
    [
     "`df.count()`",
     "filled cells per column"
    ],
    [
     "`df.isnull().sum()`",
     "missing cells per column"
    ],
    [
     "`value_counts()`",
     "how often each value occurs"
    ],
    [
     "`csr_matrix` (SciPy)",
     "stores only the non-zero values and their positions"
    ],
    [
     "Joins plus dates in MySQL",
     "composite and covering indexes, partition by date range"
    ],
    [
     "Libraries",
     "pandas for tables, numpy for arrays, requests for downloads"
    ]
   ],
   "tables": [
    {
     "title": "Different values",
     "head": [
      "Call",
      "Gives"
     ],
     "rows": [
      [
       "`unique()`",
       "the values"
      ],
      [
       "`nunique()`",
       "how many"
      ],
      [
       "`value_counts()`",
       "each value with its tally"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Columns are `dept` and `salary`. Which call gives the highest salary in each department?",
    "answer": "`df.groupby('dept')['salary'].max()`: group by department, then take the salary maximum."
   },
   "trick": "The word after per or each goes inside `groupby`; the measured column goes in the brackets.",
   "trap": "Picking the column before `groupby('name')`, which raises a `KeyError`, or counting words before filtering rows.",
   "tone": 3,
   "drill": [
    "6406531862223",
    "6406531862225",
    "6406531862226",
    "6406531431636",
    "6406531431639",
    "6406531252402"
   ]
  },
  {
   "id": "correlation-and-regression",
   "concept": [
    "correlation-and-regression"
   ],
   "title": "Separate strength, effect and significance",
   "idea": "Use r for a straight-line link, slope for the change in y per x, and the p-value for significance. Regression explains one dependent variable by one or more independent ones.",
   "spot": [
    "Linear relationship between two numbers",
    "Coefficient near +1 or −1",
    "p-value compared with 0.05"
   ],
   "formula": "\\htmlClass{nh-i1}{b} = \\frac{\\sum (\\htmlClass{nh-i2}{x} - \\bar{x})(\\htmlClass{nh-i3}{y} - \\bar{y})}{\\sum (x - \\bar{x})^2}",
   "parts": [
    [
     "$b$",
     "slope, change in y per unit of x",
     1
    ],
    [
     "$x$",
     "independent variable",
     2
    ],
    [
     "$y$",
     "dependent variable",
     3
    ]
   ],
   "keys": [
    [
     "r near ±1",
     "strong; the sign gives direction"
    ],
    [
     "p below 0.05",
     "statistically significant"
    ],
    [
     "Slope in Excel",
     "`SLOPE(y, x)` or a linear trendline on a scatter chart"
    ],
    [
     "ToolPak Correlation",
     "input columns only, no target"
    ],
    [
     "Chi-square",
     "two category columns"
    ],
    [
     "ANOVA",
     "means across three or more groups"
    ]
   ],
   "tiny": {
    "ask": "Price and demand have r = −0.92 with p = 0.01. Describe the link.",
    "answer": "Strong, negative and statistically significant: r is near −1 and p is below 0.05."
   },
   "trick": "Ignore the sign to judge strength, then use the sign for direction.",
   "trap": "Calling a large negative r weak, or giving `SLOPE` the x range first.",
   "tone": 4,
   "drill": [
    "6406531252406",
    "640653903989",
    "640653904018",
    "640653816290",
    "640653816298",
    "640653697823"
   ]
  },
  {
   "id": "time-series",
   "concept": [
    "time-series"
   ],
   "title": "Write (p, d, q) before reading numbers",
   "idea": "p counts past values, d counts differencing and q counts past errors. For choosing a tool, forecasting means ARIMA in Python or Forecast Sheet in Excel.",
   "spot": [
    "Lag, difference order and moving average given",
    "Future trend from past data",
    "Autocorrelation plot"
   ],
   "formula": "\\text{order} = (\\htmlClass{nh-i1}{p}, \\htmlClass{nh-i2}{d}, \\htmlClass{nh-i3}{q})",
   "parts": [
    [
     "$p$",
     "autoregressive lags, past values",
     1
    ],
    [
     "$d$",
     "times the series is differenced",
     2
    ],
    [
     "$q$",
     "moving average terms, past errors",
     3
    ]
   ],
   "keys": [
    [
     "Autocorrelation axes",
     "lag across, correlation up"
    ],
    [
     "Bar at lag 0",
     "always 1"
    ],
    [
     "Bar outside the band",
     "significant at that lag"
    ],
    [
     "Tall bar at lag 7, daily data",
     "weekly pattern"
    ],
    [
     "`trend`",
     "a separate argument for a constant or time trend"
    ]
   ],
   "tiny": {
    "ask": "Which order has 2 autoregressive lags, 1 moving average term and no differencing?",
    "answer": "`order=(2, 0, 1)`, since p = 2, d = 0 and q = 1."
   },
   "trick": "Read the name ARIMA left to right: AR is p, I is d, MA is q.",
   "trap": "Filling the slots in the order the sentence lists them.",
   "tone": 5,
   "drill": [
    "640653904004",
    "640653904021",
    "640653816294",
    "640653697819",
    "640653611113",
    "640653563889"
   ]
  },
  {
   "id": "exploring-and-profiling-data",
   "concept": [
    "exploring-and-profiling-data"
   ],
   "title": "Name the stage by its purpose",
   "idea": "Discovery is about the problem, profiling is about data quality and structure, and analysis is about insights. `pandas_profiling` reports statistics, correlations and outliers in one go.",
   "spot": [
    "Purpose of discovery, profiling or analysis",
    "Descriptive statistics with correlation",
    "Library for exploratory analysis"
   ],
   "keys": [
    [
     "Discovery",
     "understand the problem context"
    ],
    [
     "Profiling",
     "assess quality and structure"
    ],
    [
     "Preparation",
     "make the data usable"
    ],
    [
     "Analysis",
     "extract insights and patterns"
    ],
    [
     "`df.describe()`",
     "basic numeric statistics, no correlations"
    ],
    [
     "`pandas_profiling`",
     "full report; now named `ydata_profiling`"
    ]
   ],
   "tiny": {
    "ask": "A check finds that 9% of phone numbers are blank. Which stage is this?",
    "answer": "Profiling, because it assesses data quality."
   },
   "trick": "Reject any choice that says profiling cleans data, predicts or builds a model.",
   "trap": "Saying discovery makes the data free of errors; it only builds understanding.",
   "tone": 1,
   "drill": [
    "640653904005",
    "640653904013",
    "640653904024",
    "640653611084",
    "640653563875",
    "640653566148"
   ]
  },
  {
   "id": "pivot-tables",
   "concept": [
    "pivot-tables"
   ],
   "title": "Change the sum in Value Field Settings",
   "idea": "A pivot table summarises rows by group in Excel. Its calculation is set under Summarize Values By.",
   "spot": [
    "Summarise data quickly in Excel",
    "Totals at several levels",
    "Change the Values calculation"
   ],
   "keys": [
    [
     "Path",
     "Value Field Settings, then Summarize Values By"
    ],
    [
     "Show Values As",
     "shows results as percentages or ranks"
    ],
    [
     "All-number field",
     "starts as Sum"
    ],
    [
     "Field with a text cell",
     "starts as Count"
    ],
    [
     "Grand Total average",
     "uses the raw rows"
    ]
   ],
   "tiny": {
    "ask": "One shop has 1 sale of ₹90 and another has 2 sales of ₹30 each. What Grand Total average does the pivot show?",
    "answer": "₹50, because 150 / 3 uses every row, not the mean of 90 and 30."
   },
   "trick": "Check the spelling pivot, then look for the words Summarize Values By.",
   "trap": "Choosing cell formatting or an invented menu command to change the calculation.",
   "tone": 2,
   "drill": [
    "640653816306",
    "640653697830",
    "640653611082",
    "640653566146",
    "640653563931",
    "640653454793"
   ]
  },
  {
   "id": "clustering",
   "concept": [
    "clustering"
   ],
   "title": "Cure a bad start with n_init",
   "idea": "k-means stops when nothing moves, which can be a local optimum. `n_init` runs several starts and keeps the lowest within-cluster sum of squares.",
   "spot": [
    "Sensitive to initial centroids",
    "True or false claim about k-means",
    "A `KMeans` parameter to choose"
   ],
   "keys": [
    [
     "`n_init`",
     "number of separate starts"
    ],
    [
     "`init`",
     "how a start is chosen"
    ],
    [
     "`max_iter`",
     "limit on rounds in one run"
    ],
    [
     "`n_clusters`",
     "k, which you choose"
    ],
    [
     "`random_state`",
     "repeats the same result"
    ],
    [
     "Learning type",
     "unsupervised, no labels"
    ]
   ],
   "tiny": {
    "ask": "Will raising `max_iter` rescue a run that has already settled on a poor grouping?",
    "answer": "No, nothing moves any more; more starts through `n_init` can help."
   },
   "trick": "In a false-claim question, look first for guaranteed or global optimum.",
   "trap": "Choosing `init` because its name matches initial; the restarts come from `n_init`.",
   "tone": 3,
   "drill": [
    "640653816297",
    "640653697827",
    "640653611118",
    "640653563897",
    "640653566182",
    "640653563920"
   ]
  }
 ]
};
  A.cheat["td-geo"] = {
 "lookup": [
  [
   "\"most connected\" node",
   "Choose degree centrality",
   "",
   "network-analysis-and-kumu"
  ],
  [
   "A node that joins two separate groups",
   "Choose betweenness centrality",
   "",
   "network-analysis-and-kumu"
  ],
  [
   "Column names for Kumu connections",
   "Choose `from`, `to` in that order",
   "",
   "network-analysis-and-kumu"
  ],
  [
   "Best routes for a fleet of vehicles",
   "Choose NetworkX or OR-Tools",
   "",
   "network-analysis-and-kumu"
  ],
  [
   "Address in, coordinates out",
   "Choose Nominatim and `geocode`",
   "",
   "geocoding-and-distance"
  ],
  [
   "Why use Haversine",
   "Choose great-circle distance between coordinates",
   "",
   "geocoding-and-distance"
  ],
  [
   "A gap where two points must become km",
   "Write `geopy.distance.distance(p, q).km`",
   "",
   "geocoding-and-distance"
  ],
  [
   "Distance between geometric objects",
   "Choose Shapely, and GeoPandas too if several choices can be right",
   "",
   "spatial-data-and-libraries"
  ],
  [
   "Filter districts and save a new shapefile without code",
   "Choose QGIS",
   "",
   "spatial-data-and-libraries"
  ]
 ],
 "cards": [
  {
   "id": "network-analysis-and-kumu",
   "concept": [
    "network-analysis-and-kumu"
   ],
   "title": "Match the cue word to the measure or tool",
   "idea": "A network is a list of links. The wording tells you whether to count links, find a bridge, draw the picture or search for a route.",
   "spot": [
    "most connected, bridge, or reaches everyone fastest",
    "Kumu columns or a Kumu feature",
    "optimise routes for vehicles"
   ],
   "keys": [
    [
     "Kumu",
     "Browser tool that visualises complex network data"
    ],
    [
     "`from`, `to`",
     "Kumu's default connection columns, in that order"
    ],
    [
     "Focus filters",
     "Highlight parts of the map by element properties"
    ],
    [
     "Decorations",
     "Colour or size elements by a field"
    ],
    [
     "scikit-network",
     "Python library for large graphs such as social networks"
    ],
    [
     "NetworkX, OR-Tools",
     "Search for the best route; OR-Tools also handles many vehicles"
    ]
   ],
   "tables": [
    {
     "title": "Four centralities",
     "head": [
      "Measure",
      "High score means",
      "Cue"
     ],
     "rows": [
      [
       "Degree",
       "Most direct links",
       "most connected"
      ],
      [
       "Betweenness",
       "On the most shortest paths",
       "bridge, bottleneck"
      ],
      [
       "Closeness",
       "Short average distance to all",
       "reaches all fastest"
      ],
      [
       "Eigenvector",
       "Neighbours are well linked",
       "important contacts"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A clerk has only two contacts, yet every message between two offices passes through her. Which centrality is high?",
    "answer": "Betweenness, because she sits on every shortest path between the offices."
   },
   "trick": "To find degree from a from-to sheet, count the rows that contain the node in either column. The total must be twice the number of rows.",
   "trap": "Picking a map app or QGIS for route optimisation. They show a route but do not optimise a fleet.",
   "tone": 1,
   "drill": [
    "6406531252419",
    "640653904027",
    "640653904028",
    "640653697813",
    "640653611076",
    "640653611077"
   ]
  },
  {
   "id": "geocoding-and-distance",
   "concept": [
    "geocoding-and-distance"
   ],
   "title": "Geocode first, then measure the great circle",
   "idea": "Nominatim converts between names and points. Haversine or geopy converts two points into a surface distance.",
   "spot": [
    "address to latitude and longitude",
    "Haversine and its advantage",
    "a gap in `geopy` or `Nominatim` code"
   ],
   "formula": "d = 2\\htmlClass{nh-i1}{R}\\arcsin\\sqrt{\\sin^2\\frac{\\htmlClass{nh-i2}{\\Delta\\phi}}{2} + \\cos\\phi_1\\cos\\phi_2\\sin^2\\frac{\\htmlClass{nh-i3}{\\Delta\\lambda}}{2}}",
   "parts": [
    [
     "$R$",
     "Earth's radius, about 6371 km",
     1
    ],
    [
     "$\\Delta\\phi$",
     "difference in latitude, in radians",
     2
    ],
    [
     "$\\Delta\\lambda$",
     "difference in longitude, in radians",
     3
    ]
   ],
   "keys": [
    [
     "`Nominatim(user_agent=...)`",
     "Creates the locator; run it before any lookup"
    ],
    [
     "`geocode`",
     "Name to coordinates"
    ],
    [
     "`reverse`",
     "Coordinates to place; `.raw` holds the `type`"
    ],
    [
     "Type for every point",
     "The course marks this claim true, but `reverse` can return `None`, for example far out at sea"
    ],
    [
     "`.km`",
     "Turns the Distance object into a number; no brackets"
    ]
   ],
   "tiny": {
    "ask": "Two lighthouses share a longitude and sit at latitudes 10° and 13°. About how many km does Haversine give?",
    "answer": "About 334 km, since 3 degrees of latitude at about 111.2 km each is 333.6."
   },
   "trick": "In `geopy.distance.…(p, q).km`, a function such as `distance` or `geodesic` must follow the module name before the brackets.",
   "trap": "Saying Haversine gives road length, travel time or height. It uses only latitude and longitude.",
   "tone": 2,
   "drill": [
    "6406531431656",
    "6406531252420",
    "640653903993",
    "640653816303",
    "640653697824",
    "640653611090"
   ]
  },
  {
   "id": "spatial-data-and-libraries",
   "concept": [
    "spatial-data-and-libraries"
   ],
   "title": "Sort library, app, data and format",
   "idea": "First decide what kind of thing each name is. Then match the job: tables of shapes, geometry, web map or desktop GIS.",
   "spot": [
    "which Python libraries suit geospatial work",
    "distance or overlap of geometric objects",
    "GIS purpose or geospatial file format"
   ],
   "keys": [
    [
     "GIS",
     "Software to analyse and visualise spatial data"
    ],
    [
     "GeoPandas",
     "Python tables with a geometry column"
    ],
    [
     "Shapely",
     "Python geometry: distance, area, overlap"
    ],
    [
     "Folium, Contextily",
     "Python web maps; background tiles under a plot"
    ],
    [
     "QGIS, OpenStreetMap",
     "A desktop app; an open map data source"
    ],
    [
     "Shapefile `.shp`",
     "The geospatial format; CSV, JSON and XML are general"
    ]
   ],
   "tiny": {
    "ask": "A Python script must find the area shared by a flood zone and a ward. Shapely or Folium?",
    "answer": "Shapely, because it computes with shapes while Folium only shows them on a map."
   },
   "trick": "If several choices can be right, test each name twice: is it a Python library, and does it do this job? GeoPandas and Shapely both pass for distance between shapes.",
   "trap": "Counting QGIS or OpenStreetMap as a Python library.",
   "tone": 3,
   "drill": [
    "6406531431642",
    "6406531252405",
    "640653904003",
    "640653904026",
    "640653816296",
    "640653697814"
   ]
  }
 ]
};
  A.cheat["td-visual"] = {
 "lookup": [
  [
   "\"detect outliers\" in one column",
   "Choose the box plot, called Box and Whisker in Excel",
   "",
   "choosing-a-chart"
  ],
  [
   "\"categorical data\" to be charted",
   "Choose the bar chart",
   "",
   "choosing-a-chart"
  ],
  [
   "\"statistical visualization\" in Python",
   "Choose Seaborn",
   "",
   "choosing-a-chart"
  ],
  [
   "A Tableau extension that writes text",
   "Choose Quill",
   "",
   "narrative-comic-and-dashboard-tools"
  ],
  [
   "Excel text that must change with the data",
   "Choose the linked text box",
   "",
   "narrative-comic-and-dashboard-tools"
  ],
  [
   "Animated charts made in a browser",
   "Choose Flourish",
   "",
   "narrative-comic-and-dashboard-tools"
  ],
  [
   "Two categories of Tableau fields",
   "Answer dimensions and measures",
   "",
   "tableau"
  ],
  [
   "A Tableau IF expression to judge",
   "Check each THEN, one-word ELSEIF and the closing END",
   "",
   "tableau"
  ],
  [
   "\"conclusion\" of a data story",
   "Pick summary plus action, with no new data",
   "",
   "telling-a-data-story"
  ]
 ],
 "cards": [
  {
   "id": "narrative-comic-and-dashboard-tools",
   "concept": [
    "narrative-comic-and-dashboard-tools"
   ],
   "title": "Match the tool to its output",
   "idea": "Each tool has one main output. Name the output the question wants and the tool follows.",
   "spot": [
    "Quill, Comicgen or Flourish is named",
    "text that updates with the data",
    "a true or false claim about what a tool can do"
   ],
   "keys": [
    [
     "Quill",
     "Tableau extension that writes a summary; single comments can be switched on or off"
    ],
    [
     "Comicgen",
     "Makes comic characters with a chosen emotion and pose"
    ],
    [
     "Flourish",
     "Browser-based charts, including animated bars"
    ],
    [
     "Google Data Studio",
     "Dashboards for small projects; now called Looker Studio"
    ],
    [
     "Linked text box",
     "Excel box that shows a cell's current text"
    ],
    [
     "Conditional formatting",
     "Colours cells by a rule; writes no text"
    ]
   ],
   "tiny": {
    "ask": "A teacher wants a cartoon figure with a worried face beside a marks chart. Which tool makes it?",
    "answer": "Comicgen, because it generates characters with a chosen emotion and pose."
   },
   "trick": "Underline the output word: summary, comic, animated or dashboard. It names the tool.",
   "trap": "Marking a claim true because it says a tool cannot do something. Quill does work with Tableau, and Flourish does animate.",
   "tone": 1,
   "drill": [
    "640653904019",
    "640653611069",
    "640653611072",
    "640653611088",
    "640653611102",
    "640653611103"
   ]
  },
  {
   "id": "tableau",
   "concept": [
    "tableau"
   ],
   "title": "Sort the field, size the container, check END",
   "idea": "Dimensions split the view and measures are aggregated in each split. Worksheets go into dashboards, both go into stories, and the workbook file holds all three.",
   "spot": [
    "dimension, measure, blue or green",
    "worksheet, dashboard, story or workbook",
    "an IF expression or a join diagram"
   ],
   "keys": [
    [
     "Dimension",
     "A grouping field; it splits the marks"
    ],
    [
     "Measure",
     "A numeric field; aggregated on entry, usually by SUM"
    ],
    [
     "Blue",
     "Discrete; gives headers"
    ],
    [
     "Green",
     "Continuous; gives an axis"
    ],
    [
     "Workbook",
     "The file with sheets, dashboards and stories"
    ],
    [
     "`ELSEIF`",
     "One word; shares the END of its IF"
    ]
   ],
   "tables": [
    {
     "title": "Left ids A, B, C joined to right ids A, A, D",
     "head": [
      "Join",
      "Keeps",
      "Rows"
     ],
     "rows": [
      [
       "Inner",
       "Matches only",
       "2"
      ],
      [
       "Left",
       "Matches, B, C",
       "4"
      ],
      [
       "Right",
       "Matches, D",
       "3"
      ],
      [
       "Full outer",
       "Matches, B, C, D",
       "5"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Is `IF [Stock] = 0 THEN 'Empty' ELSE 'Available' END` valid in Tableau?",
    "answer": "Yes. The test has a THEN, a single `=` tests equality, and END closes the IF."
   },
   "trick": "In an IF, check three things: THEN after every test, ELSEIF as one word, END at the close.",
   "trap": "Calling a missing ELSE an error. It is optional, and an unmatched row gives Null.",
   "tone": 2,
   "drill": [
    "640653816305",
    "640653697826",
    "640653611086",
    "640653611101",
    "640653611125",
    "640653611087"
   ]
  },
  {
   "id": "choosing-a-chart",
   "concept": [
    "choosing-a-chart"
   ],
   "title": "Turn the need into a chart",
   "idea": "Ask what the reader must see, then how many number columns are involved. A box plot marks a value as an outlier when it lies beyond a fence.",
   "spot": [
    "detect or identify outliers",
    "best represented by",
    "a Python library for statistical charts"
   ],
   "formula": "x > \\htmlClass{nh-i1}{Q_3} + 1.5 \\times (\\htmlClass{nh-i1}{Q_3} - \\htmlClass{nh-i2}{Q_1})",
   "parts": [
    [
     "$Q_3$",
     "upper quartile, the top of the box",
     1
    ],
    [
     "$Q_1$",
     "lower quartile, the bottom of the box",
     2
    ]
   ],
   "keys": [
    [
     "Box plot",
     "Outliers in one number column"
    ],
    [
     "Bar chart",
     "An amount for each category"
    ],
    [
     "Line chart",
     "Change over ordered time"
    ],
    [
     "Scatter plot",
     "Two numbers together"
    ],
    [
     "Pie chart",
     "A few shares of one whole"
    ],
    [
     "Seaborn",
     "Python library for exploratory statistical charts"
    ]
   ],
   "tiny": {
    "ask": "A box plot has $Q_1 = 40$ and $Q_3 = 60$. Is 88 drawn as a dot?",
    "answer": "No. The IQR is 20, so the upper fence is $60 + 30 = 90$, and 88 is inside it."
   },
   "trick": "If the choices include Box and Whisker and the need is outliers in one column, take it.",
   "trap": "Picking a histogram for categories. Its bars cover number ranges, not names.",
   "tone": 3,
   "drill": [
    "6406531862208",
    "640653904009",
    "640653904020",
    "640653611105",
    "640653566169",
    "640653563914"
   ]
  },
  {
   "id": "telling-a-data-story",
   "concept": [
    "telling-a-data-story"
   ],
   "title": "Pick the choice that serves the audience",
   "idea": "A data story joins analysis, visuals and narrative so that people understand an insight and can act on it. Each part has one job.",
   "spot": [
    "goal or purpose of data storytelling",
    "role of context, emotion or conclusion",
    "elements combined in a data story"
   ],
   "keys": [
    [
     "Goal",
     "Insights that are engaging and easy to understand"
    ],
    [
     "Context",
     "Shows why the number matters to this audience"
    ],
    [
     "Emotion",
     "Comes from the effect on real people"
    ],
    [
     "Conclusion",
     "Sums up the finding and suggests an action"
    ]
   ],
   "tiny": {
    "ask": "A story on bus delays ends with a new chart of fuel prices. What is wrong?",
    "answer": "The ending adds new data. It should sum up the delays and suggest an action."
   },
   "trick": "Cross out choices about collecting, storing or modelling data, then any that drop visuals or pile on raw data.",
   "trap": "Choosing the most technical answer. A story is judged by what the audience understands.",
   "tone": 4,
   "drill": [
    "640653903990",
    "640653903994",
    "640653904002",
    "640653904007",
    "640653904011",
    "640653904025"
   ]
  }
 ]
};
})();
