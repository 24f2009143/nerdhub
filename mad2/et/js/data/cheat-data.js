/* Cheat sheet for MAD 2 End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["md2-js-basics"] = {
 "lookup": [
  [
   "`array[idx + 1]` inside `reduce`",
   "Check the last index: a missing item makes the sum `NaN` unless there is a fallback.",
   "",
   "map-filter-reduce-and-sort-tracing"
  ],
  [
   "`reduce` with nothing after the callback",
   "Start the accumulator at item 0 and the index at 1.",
   "",
   "map-filter-reduce-and-sort-tracing"
  ],
  [
   "`sort()` on numbers with empty brackets",
   "Order the items as text, and change the original array too.",
   "",
   "map-filter-reduce-and-sort-tracing"
  ],
  [
   "`map` with `{ }` and no `return`",
   "Write `undefined` once per item.",
   "",
   "map-filter-reduce-and-sort-tracing"
  ],
  [
   "`NaN` or `null` beside `==` or `===`",
   "`NaN` gives `false` every time; `null` loosely equals only itself and `undefined`.",
   "",
   "core-javascript-execution-tracing"
  ],
  [
   "One outer function called twice, results stored in two names",
   "Draw one box per outer call and update only the box being used.",
   "",
   "core-javascript-execution-tracing"
  ],
  [
   "`{ ...obj }`, then a write two levels down",
   "Change the original as well, since the inner object is shared.",
   "",
   "core-javascript-execution-tracing"
  ],
  [
   "`setTimeout` or stored callbacks in a `var` loop",
   "Use the value that ended the loop for every callback.",
   "",
   "core-javascript-execution-tracing"
  ],
  [
   "Statements about GraphQL, CDN, SSE or WebSocket",
   "Test each one alone; reject \"GET only\", \"single source\" and \"two-way SSE\".",
   "",
   "core-javascript-execution-tracing"
  ]
 ],
 "cards": [
  {
   "id": "map-filter-reduce-and-sort-tracing",
   "concept": [
    "map-filter-reduce-and-sort-tracing"
   ],
   "title": "Write the result after every method",
   "idea": "Run the chain from left to right and write each returned array in full. For `reduce`, make a small table of index, item and accumulator.",
   "spot": [
    "`.map(...)`, `.filter(...)` or `.slice(...)` in a chain",
    "`reduce` with `idx` or `array` in the callback",
    "`sort` with or without a comparator"
   ],
   "keys": [
    [
     "`map`",
     "one output per item; braces without `return` give `undefined`"
    ],
    [
     "`filter`",
     "keeps the original item when the callback is truthy"
    ],
    [
     "`find`",
     "the first matching item, or `undefined`"
    ],
    [
     "`forEach`",
     "always returns `undefined`"
    ],
    [
     "`sort`",
     "changes the array it is called on; text order by default"
    ],
    [
     "Index out of range",
     "`undefined`, which turns a sum into `NaN`"
    ]
   ],
   "tables": [
    {
     "title": "The start value of reduce",
     "head": [
      "What to check",
      "Start given",
      "No start"
     ],
     "rows": [
      [
       "First accumulator",
       "the start value",
       "item 0"
      ],
      [
       "First index",
       "0",
       "1"
      ],
      [
       "Callback runs",
       "once per item",
       "one time fewer"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "What does `[10, 9, 1].sort().map(x => x + 1)` give?",
    "answer": "`[2, 11, 10]`: text order is 1, 10, 9, then each number gains 1."
   },
   "trick": "If the callback reads `array[idx + 1]`, test the last index first; if it reads `array[idx - 1]`, test index 0. A missing item with no `|| 0` makes the sum `NaN`.",
   "trap": "Missing the start value after the callback, or assuming plain `sort()` puts numbers in number order.",
   "tone": 1,
   "drill": [
    "6406532128288",
    "6406531852198",
    "6406531231433",
    "6406531252570",
    "6406531252576",
    "6406531252577"
   ]
  },
  {
   "id": "core-javascript-execution-tracing",
   "concept": [
    "core-javascript-execution-tracing"
   ],
   "title": "Track types, owners and shared objects",
   "idea": "For each line, ask which types meet, which scope owns the name, and which object is changed. For a theory statement, distrust words such as \"only\" and \"always\" and check the fact.",
   "spot": [
    "`typeof`, `==` or `+` on mixed types",
    "A function that returns a function, called several times",
    "`{ ...obj }` followed by a nested write"
   ],
   "keys": [
    [
     "`typeof`",
     "`NaN` is `\"number\"`; `null` and arrays are `\"object\"`"
    ],
    [
     "`NaN`",
     "equal to nothing under `==` or `===`, itself included"
    ],
    [
     "Hoisting",
     "function declarations work early; `var` is `undefined`; `let` and `const` throw"
    ],
    [
     "Closure",
     "one private variable per call to the outer function"
    ],
    [
     "GraphQL",
     "client picks the fields; mutations change data; can combine many sources"
    ],
    [
     "CDN",
     "content comes from a server near the user"
    ]
   ],
   "tables": [
    {
     "title": "Three ways to get updates",
     "head": [
      "Way",
      "Who can send",
      "Connection"
     ],
     "rows": [
      [
       "WebSocket",
       "both sides",
       "starts as HTTP `GET` with an upgrade, stays open"
      ],
      [
       "Server-sent events",
       "server to client",
       "one HTTP connection, stays open"
      ],
      [
       "Short polling",
       "server answers when asked",
       "a new request at each interval"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "With `const make = s => () => (s *= 2); const a = make(3), b = make(5);`, what does `console.log(a(), a(), b())` print?",
    "answer": "`6 12 10`: `a` keeps its own `s` between calls, and `b` has a separate one."
   },
   "trick": "Count the calls to the outer function: that is the number of private variables. Count the object literals: each one makes one new object, and a spread inside it adds no second one.",
   "trap": "Resetting a closure's variable on every inner call, or treating a nested object as copied after one spread.",
   "tone": 2,
   "drill": [
    "6406532128294",
    "6406532128296",
    "6406532128301",
    "6406532128304",
    "6406531433183",
    "6406531433198"
   ]
  }
 ]
};
  A.cheat["md2-js-adv"] = {
 "lookup": [
  [
   "A method saved in a variable, then called with plain brackets",
   "Non-strict method: use `window` (a global `var` of that name, otherwise `undefined`). Class method or strict code: `this` is `undefined`, so reading `this.x` throws a TypeError",
   "",
   "dynamic-vs-lexical-this-resolution"
  ],
  [
   "An arrow written directly as an object's property",
   "Skip the object and use the outer `this`",
   "",
   "dynamic-vs-lexical-this-resolution"
  ],
  [
   "`bind(obj, 2)` and a later call with more arguments",
   "Fill the first parameter with 2, then add the later arguments",
   "",
   "dynamic-vs-lexical-this-resolution"
  ],
  [
   "Two pairs of brackets, as in `o.f()()`",
   "Read the first call to get `this` for a returned arrow",
   "",
   "dynamic-vs-lexical-this-resolution"
  ],
  [
   "`__proto__` compared with a `prototype`",
   "Count the steps: one for its own class, two for the parent",
   "",
   "inheritance-super-and-prototype-chain"
  ],
  [
   "`super(...)` with fewer values than the parent takes",
   "Set the missing ones to `undefined`; arithmetic on them gives `NaN`",
   "",
   "inheritance-super-and-prototype-chain"
  ],
  [
   "`delete` on an instance, then the same method call",
   "Remove only the instance's own version, then look on the prototype",
   "",
   "inheritance-super-and-prototype-chain"
  ],
  [
   "An outer variable changes before the returned function runs",
   "Use the changed value",
   "",
   "closures-copying-and-object-mutation"
  ],
  [
   "A spread copy, then a change to a nested array or object",
   "Apply the change to both objects",
   "",
   "closures-copying-and-object-mutation"
  ]
 ],
 "cards": [
  {
   "id": "dynamic-vs-lexical-this-resolution",
   "concept": [
    "dynamic-vs-lexical-this-resolution"
   ],
   "title": "Name the object behind `this` before computing",
   "idea": "For a regular function, read the call. For an arrow, move out to the nearest regular function and read that call; with none, use `window`.",
   "spot": [
    "`this.x` inside an object's method",
    "`call`, `apply` or `bind`",
    "a method stored in a variable, then called"
   ],
   "keys": [
    [
     "Plain call",
     "`this` is `window`; in strict code it is `undefined`"
    ],
    [
     "`call` / `apply`",
     "run now; separate arguments / one array"
    ],
    [
     "`bind`",
     "returns a function; `typeof` gives `function`"
    ],
    [
     "Global `var`",
     "readable as `this.x` on `window`; `let` and `const` are not"
    ],
    [
     "Bare `x`",
     "a variable or parameter, never the object's property"
    ],
    [
     "Listener using `function`",
     "`this` is the element it is attached to"
    ]
   ],
   "tables": [
    {
     "title": "Property missing on `this`",
     "head": [
      "Code",
      "Result"
     ],
     "rows": [
      [
       "`this.x`",
       "`undefined`"
      ],
      [
       "`this.x + 1`",
       "`NaN`"
      ],
      [
       "`this.x + ' kg'`",
       "`undefined kg`"
      ],
      [
       "`this.x()`",
       "`TypeError`"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Non-strict browser script: `var t = 3; const o = { t: 8, f() { return () => this.t; } }; const g = o.f;` What do `o.f()()` and `g()()` return?",
    "answer": "8 and 3: the arrow uses the `this` of `f`, which is `o` in the first call and `window` in the second."
   },
   "trick": "Circle every `=>` first. For those functions, ignore the dot, `call` and `bind` when finding `this`.",
   "trap": "Treating an object literal's braces as a scope that gives an arrow its `this`.",
   "tone": 1,
   "drill": [
    "6406532128287",
    "6406532128302",
    "6406531852185",
    "6406531852199",
    "6406531852205",
    "6406531433194"
   ]
  },
  {
   "id": "inheritance-super-and-prototype-chain",
   "concept": [
    "inheritance-super-and-prototype-chain"
   ],
   "title": "Search upwards and stop at the first match",
   "idea": "Look on the object, then its class, then the parent class. An inherited method still works on the object that made the call.",
   "spot": [
    "`extends` and `super`",
    "`__proto__`, `prototype` or `instanceof`",
    "`delete` on an object's method"
   ],
   "keys": [
    [
     "`d.__proto__`",
     "the `prototype` of its own class"
    ],
    [
     "`d.__proto__.__proto__`",
     "the parent class's `prototype`"
    ],
    [
     "No child constructor",
     "the parent gets all the arguments"
    ],
    [
     "No `super()` in a child constructor",
     "`ReferenceError` on `new`"
    ],
    [
     "`super.m()`",
     "the parent's `m`, with the same `this`"
    ],
    [
     "`hasOwnProperty`",
     "ignores inherited properties"
    ]
   ],
   "tiny": {
    "ask": "`class A { constructor(x, y) { this.x = x; this.y = y; } }` and `class B extends A { constructor(p) { super(p); } }`. What is `new B(4, 5).y`?",
    "answer": "`undefined`: `B` passes only `p`, so `A` gets no second argument."
   },
   "trick": "Draw instance → child prototype → parent prototype → `Object.prototype` → `null`, then count one step per `__proto__`.",
   "trap": "Expecting `delete obj.m` to remove a method that lives on the prototype.",
   "tone": 2,
   "drill": [
    "6406532128297",
    "6406531252563",
    "6406531040179",
    "6406531043845",
    "640653902536",
    "640653816638"
   ]
  },
  {
   "id": "closures-copying-and-object-mutation",
   "concept": [
    "closures-copying-and-object-mutation"
   ],
   "title": "Ask what is shared: a variable or a nested object",
   "idea": "An inner function sees later changes to outer variables. A spread or rest copy has its own top level, but its nested objects belong to both.",
   "spot": [
    "a function returns another function",
    "`...` in an object or in destructuring",
    "statements about closures or long polling"
   ],
   "keys": [
    [
     "Closure",
     "a function plus the variables around where it was written"
    ],
    [
     "Separate outer calls",
     "separate variables"
    ],
    [
     "`const` object",
     "contents can change; the name cannot be reassigned"
    ],
    [
     "`{ a: b }` in destructuring",
     "reads property `a` into variable `b`"
    ],
    [
     "`structuredClone`",
     "copies nested plain data too"
    ],
    [
     "Long polling",
     "the server holds one request until it has data"
    ]
   ],
   "tiny": {
    "ask": "`let n = 1; const f = () => n * 10; n = 5;` What does `f()` return?",
    "answer": "50: `f` reads `n` when it runs, and `n` is 5 by then."
   },
   "trick": "For copies, count the dots on the changed path: `b.x = ...` is safe after a spread, `b.x.y = ...` reaches the original.",
   "trap": "Listing a property in the rest object after it was pulled out under a new name.",
   "tone": 3,
   "drill": [
    "6406532128298",
    "6406531040177",
    "6406531040192",
    "6406531043837",
    "640653902535",
    "640653609031"
   ]
  }
 ]
};
  A.cheat["md2-async"] = {
 "lookup": [
  [
   "`setTimeout(..., 0)` next to `Promise.resolve().then(...)`",
   "Plain logs first, then the promise callback, then the timer",
   "",
   "microtask-vs-macrotask-ordering"
  ],
  [
   "`for (var ...)` with a timer inside",
   "Print the value that ended the loop, once per pass; the time is the longest delay",
   "",
   "microtask-vs-macrotask-ordering"
  ],
  [
   "Two intervals that write to the same place",
   "List the runs at each due time; the last writer stays visible",
   "",
   "microtask-vs-macrotask-ordering"
  ],
  [
   "`resolve(...)` followed by `reject(...)`",
   "Take the first call that runs and ignore the other",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "Parameters named `(reject, resolve)` or `(a, b)`",
   "Ignore the names: first fulfils, second rejects",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "`throw new Error(5)` and later `e.message * 2`",
   "The message is a string: `*` gives 10, `+ 2` would give `52`",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "An array filled inside `.then`, logged below the chain",
   "The plain log runs first, so it shows the array still unfilled",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "Arrange the steps of a heavy job for many users",
   "Queue the job, save the result, then call the callback URL",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "An async function called between two plain logs",
   "Print its body up to `await`, then the caller's logs, then the rest",
   "",
   "async-function-execution-tracing"
  ]
 ],
 "cards": [
  {
   "id": "promise-resolution-catch-and-finally",
   "concept": [
    "promise-resolution-catch-and-finally"
   ],
   "title": "Track state and value at every link",
   "idea": "Each link receives a state and a value. Run only the handler that matches the state, then write down the new pair.",
   "spot": [
    "`.then` and `.catch` in one chain",
    "`resolve` and `reject` both called",
    "what `.finally` does"
   ],
   "keys": [
    [
     "`return x` or no `return`",
     "fulfilled with `x`, or with `undefined`"
    ],
    [
     "`throw e` or `return Promise.reject(e)`",
     "rejected with `e`"
    ],
    [
     "`return Promise.resolve(x)`",
     "next link gets `x`, not a promise"
    ],
    [
     "Second settling call",
     "ignored, but the function's other lines still run"
    ],
    [
     "`.finally`",
     "runs either way, gets no value, plain return is dropped"
    ],
    [
     "Producer faster than consumer",
     "messages pile up in the queue first"
    ]
   ],
   "tiny": {
    "ask": "What prints? `Promise.reject(4).catch(n => n + 1).finally(() => 90).then(n => console.log(n * 2))`",
    "answer": "10: the catch returns 5, `.finally` cannot replace it, and 5 × 2 = 10."
   },
   "trick": "Cross out every handler that does not match the current state before you compute any value.",
   "trap": "Keeping the chain rejected after a `.catch` that returned normally. The next `.then` does run.",
   "tone": 1,
   "drill": [
    "6406532128289",
    "6406531852187",
    "6406531852197",
    "6406531415054",
    "6406531433171",
    "6406531433184"
   ]
  },
  {
   "id": "microtask-vs-macrotask-ordering",
   "concept": [
    "microtask-vs-macrotask-ordering"
   ],
   "title": "Label each log: now, microtask, timer",
   "idea": "Write all plain logs first, then promise callbacks in queue order, then timers by due time. A delay counts from the moment the timer is set.",
   "spot": [
    "`setTimeout` with 0 beside a promise",
    "timers set inside a loop",
    "two `setInterval` calls on one target"
   ],
   "formula": "\\htmlClass{nh-i1}{T} = \\htmlClass{nh-i2}{n} \\times \\htmlClass{nh-i3}{p}",
   "parts": [
    [
     "$T$",
     "time at which a cleared interval stops",
     1
    ],
    [
     "$n$",
     "number of the run that clears it",
     2
    ],
    [
     "$p$",
     "period of the interval",
     3
    ]
   ],
   "keys": [
    [
     "`new Promise(fn)`",
     "`fn` runs now, as plain code"
    ],
    [
     "`var` in the loop",
     "every timer prints the value that ended the loop"
    ],
    [
     "`let` in the loop",
     "each timer prints its own value"
    ],
    [
     "Loop of timers",
     "total is the longest delay"
    ],
    [
     "Timer inside a timer",
     "add the two delays"
    ],
    [
     "Two intervals due together",
     "the shorter one usually runs last, so its value stays"
    ]
   ],
   "tiny": {
    "ask": "What prints, and when is it done? `for (var j = 1; j < 6; j += 2) setTimeout(() => console.log(j), j * 400);`",
    "answer": "7 three times, done at 2 s: the loop ends at 7, and the longest delay is 5 × 400 ms."
   },
   "trick": "For a `var` loop, find the first value that fails the test and print it once per pass.",
   "trap": "Adding up the delays of timers set in a loop. They all wait side by side.",
   "tone": 2,
   "drill": [
    "6406531231442",
    "6406531040178",
    "6406531043844",
    "640653902550",
    "640653902552",
    "640653695926"
   ]
  },
  {
   "id": "async-function-execution-tracing",
   "concept": [
    "async-function-execution-tracing"
   ],
   "title": "Split the async body at await",
   "idea": "The part above the first `await` prints during the call. The part below it prints after the caller's plain code, and a `.then` on the call comes after the return.",
   "spot": [
    "`async function` called between logs",
    "`await` before a log",
    "a false statement about `async` or `await`"
   ],
   "keys": [
    [
     "Result of the call",
     "always a promise"
    ],
    [
     "`await`",
     "pauses only its own function"
    ],
    [
     "Where `await` is allowed",
     "inside an async function, by the exam's rule"
    ],
    [
     "`throw` in the body",
     "rejects the call's promise"
    ],
    [
     "Awaited rejection, no `try`",
     "the rest of the body is skipped"
    ],
    [
     "\"Runs synchronously, only `await` is asynchronous\"",
     "marked false in this exam"
    ]
   ],
   "tables": [
    {
     "title": "Total time for waits of 1 s and 4 s",
     "head": [
      "Code shape",
      "Total"
     ],
     "rows": [
      [
       "`await nap(1000); await nap(4000);`",
       "5 s"
      ],
      [
       "both started first, then awaited",
       "4 s"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "What prints? `async function f() { console.log('a'); await null; console.log('b'); } f(); Promise.resolve().then(() => console.log('c')); console.log('d');`",
    "answer": "a, d, b, c: a and d are plain code, and the rest of `f` was queued before the `.then` callback."
   },
   "trick": "Draw a line under the first `await`. Nothing below it can print before the caller's last plain log.",
   "trap": "Moving the first log of the body to after the caller's logs. The call prints it at once.",
   "tone": 3,
   "drill": [
    "6406531433182",
    "6406531040180",
    "6406531040199",
    "6406531043841",
    "6406531043846",
    "640653695911"
   ]
  }
 ]
};
  A.cheat["md2-dom-web"] = {
 "lookup": [
  [
   "Nested elements, some listeners with `true`",
   "Log the capture ones outside in, then the rest inside out",
   "",
   "event-bubbling-capturing-and-dom-apis"
  ],
  [
   "An object assigned to a second name, then changed",
   "Treat both names as one object unless it was copied",
   "",
   "event-bubbling-capturing-and-dom-apis"
  ],
  [
   "An arrow function using `this` inside an object",
   "Take `this` from the surrounding code: inside a method it is that method's `this`; at top level it is `window` (a top-level `var` or a built-in such as `name`, else `undefined`)",
   "",
   "event-bubbling-capturing-and-dom-apis"
  ],
  [
   "A `get` property that returns text or a number, followed by brackets",
   "Mark it as a TypeError",
   "",
   "event-bubbling-capturing-and-dom-apis"
  ],
  [
   "\"The page is refreshed\" with a stored list",
   "Count the first load plus the refreshes",
   "",
   "localstorage-and-sessionstorage-behavior"
  ],
  [
   "A stored number with `+ 1` and no `Number()`",
   "Join as text whenever the value came from `getItem`; with a numeric fallback such as `|| 0`, the first run still adds",
   "",
   "localstorage-and-sessionstorage-behavior"
  ],
  [
   "Several import lines for one exporting file",
   "Braces for named exports, bare name for the default",
   "",
   "es-modules-commonjs-and-script-tags"
  ],
  [
   "`default-src 'self'` with no `script-src`, and a script from another site",
   "It is blocked and an error shows in the console",
   "",
   "es-modules-commonjs-and-script-tags"
  ],
  [
   "A script in `<head>` gets `null` from `getElementById`",
   "Add `defer` (works only with `src`) or move the tag to the end of `<body>`",
   "",
   "es-modules-commonjs-and-script-tags"
  ]
 ],
 "cards": [
  {
   "id": "event-bubbling-capturing-and-dom-apis",
   "concept": [
    "event-bubbling-capturing-and-dom-apis"
   ],
   "title": "Trace the click or the name, then write the log",
   "idea": "For clicks, run the capture listeners on the way down and the others on the way up. For any other script, ask which object, variable or `this` each name reaches at that line.",
   "spot": [
    "nested elements with `addEventListener`",
    "`What will be the output on console`",
    "`this`, `get`, `set` or a second object in a short script"
   ],
   "keys": [
    [
     "`b = a`",
     "one object with two names, so a change through `b` shows in `a`"
    ],
    [
     "Loop copy or `{ ...a }`",
     "a new outer object, but nested objects stay shared"
    ],
    [
     "`const i` with `i++`",
     "the first pass runs, then a TypeError"
    ],
    [
     "`get` property",
     "read it without brackets, because `obj.name()` calls the returned text and throws a TypeError"
    ],
    [
     "`obj.name = v`",
     "runs the setter, and logging that expression shows `v`"
    ],
    [
     "`textContent`",
     "shows tags as text, while `innerHTML` parses them"
    ]
   ],
   "tables": [
    {
     "title": "What `this` is in a plain page script",
     "head": [
      "Function",
      "`this`",
      "Example result"
     ],
     "rows": [
      [
       "Arrow as a direct property of a top-level object",
       "`window`",
       "finds a top-level `var`, not a `let` or `const`"
      ],
      [
       "Method called as `obj.f()`",
       "`obj`",
       "finds the properties of `obj`, not local variables"
      ],
      [
       "Method called as `a.b.f()`",
       "`a.b`",
       "does not look in `a`"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "`nav` holds `ul`, which holds `li`. Each logs its name on click. Only `nav` uses `{ capture: true }`, and `li` also calls `e.stopPropagation()`. What does clicking `li` log?",
    "answer": "nav, li. `nav` logs on the way down, and `li` stops the click before it goes up to `ul`."
   },
   "trick": "Write C beside each capture listener. Read the C ones from the outside in, then the others from the inside out.",
   "trap": "Giving an arrow function the value beside it in the object. The braces of an object do not set `this`.",
   "tone": 1,
   "drill": [
    "6406531040182",
    "6406531040204",
    "6406531040207",
    "6406531040205",
    "640653816625",
    "640653816626"
   ]
  },
  {
   "id": "localstorage-and-sessionstorage-behavior",
   "concept": [
    "localstorage-and-sessionstorage-behavior"
   ],
   "title": "Count the loads and carry the stored text forward",
   "idea": "The script starts again on each load, but the store still holds what the last run wrote. Both stores keep only text.",
   "spot": [
    "`getItem` and `setItem` in a script that runs on load",
    "`refreshed` two or more times",
    "a tab closed and the page opened again"
   ],
   "keys": [
    [
     "`getItem` on a missing key",
     "`null`"
    ],
    [
     "Number stored, then read",
     "text, so `+ 1` joins instead of adding"
    ],
    [
     "Object stored without `JSON.stringify`",
     "the text `[object Object]`, data lost"
    ],
    [
     "`removeItem(k)`",
     "deletes one key"
    ],
    [
     "`clear()`",
     "deletes every key of that origin's store"
    ],
    [
     "Origin",
     "scheme, host and port together, each with its own store"
    ]
   ],
   "tables": [
    {
     "title": "Which data is still there?",
     "head": [
      "Event",
      "`localStorage`",
      "`sessionStorage`"
     ],
     "rows": [
      [
       "Refresh",
       "yes",
       "yes"
      ],
      [
       "Tab closed, page reopened",
       "yes",
       "no"
      ],
      [
       "Second tab, same site",
       "shared",
       "separate"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A script pushes one mark to a JSON list in `sessionStorage` on each load. The page is opened and refreshed three times in one tab. How many marks are stored?",
    "answer": "4. The load and three refreshes are four runs, and a refresh does not clear `sessionStorage`."
   },
   "trick": "One item per run means items = 1 + refreshes. Then check whether the log comes before or after the push.",
   "trap": "Forgetting the first load, or treating a refresh as a reset of the store.",
   "tone": 2,
   "drill": [
    "6406531040191",
    "6406531043836"
   ]
  },
  {
   "id": "es-modules-commonjs-and-script-tags",
   "concept": [
    "es-modules-commonjs-and-script-tags"
   ],
   "title": "Read the export or the policy, then decide",
   "idea": "The export form fixes the import form. Under a Content-Security-Policy, compare the script's origin with the allowed sources before anything else.",
   "spot": [
    "`export` in one file and a choice of import lines",
    "a `Content-Security-Policy` header with a script tag",
    "`defer`, `async` or `type=\"module\"` on a tag"
   ],
   "keys": [
    [
     "`import * as f`",
     "one object, so its members are `f.x`"
    ],
    [
     "`import { x as z }`",
     "only `z` exists in your file"
    ],
    [
     "`require` and `module.exports`",
     "CommonJS for Node.js, loads synchronously, absent in browsers"
    ],
    [
     "`import` in a page",
     "needs `type=\"module\"` on the script tag"
    ],
    [
     "`default-src 'self'`",
     "blocks other hosts, subdomains and inline scripts, with a console error"
    ],
    [
     "`script-src`",
     "replaces `default-src` for scripts"
    ]
   ],
   "tables": [
    {
     "title": "When does an external script run?",
     "head": [
      "Tag",
      "Runs",
      "Keeps order?"
     ],
     "rows": [
      [
       "plain `src`",
       "when reached, HTML waits",
       "yes"
      ],
      [
       "`defer`",
       "after the HTML is read",
       "yes"
      ],
      [
       "`async`",
       "as soon as it is downloaded",
       "no"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "`rates.js` has `export default gst` and `export const cess = 4`. Which one line imports both by name?",
    "answer": "`import gst, { cess } from './rates.js'`. The default stays bare and the named one needs braces."
   },
   "trick": "Look for the word `default` in the export. If it is absent, every name goes in braces.",
   "trap": "Choosing `* as` when the question wants the names themselves. It gives one object, and the bare names do not exist.",
   "tone": 3,
   "drill": [
    "6406532128307",
    "6406531040200",
    "6406531043842"
   ]
  }
 ]
};
  A.cheat["md2-vue-core"] = {
 "lookup": [
  [
   "\"How many elements are in the DOM?\"",
   "Drop false `v-if` elements, keep false `v-show` ones, expand every `v-for`",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "A `v-for` over an object",
   "Read the names as value, key, index",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "One class always, another on a condition",
   "Quote the fixed name; put the other as class name, colon, condition",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "Typing followed by several refreshes",
   "Make a table of data and storage, resetting data on each refresh",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "One Vue instance's element inside another's",
   "Fill mustaches for the instance created first, then use what is left for the second",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "A log inside a computed",
   "Count changes to the data it reads, not the places it is shown",
   "",
   "computed-caching-and-watch-behavior"
  ],
  [
   "A property inside a watched object changes",
   "Look for `deep: true`; without it the watcher stays silent",
   "",
   "computed-caching-and-watch-behavior"
  ],
  [
   "A list of possible hook names",
   "Keep the `before` and -ed forms of create, mount, update, destroy, plus `activated`, `deactivated` and `errorCaptured` if listed",
   "",
   "lifecycle-execution-order-and-dom-access"
  ],
  [
   "`created` and `mounted` both edit one array",
   "Apply both edits in that order and give the final list",
   "",
   "lifecycle-execution-order-and-dom-access"
  ]
 ],
 "cards": [
  {
   "id": "v-for-v-if-v-model-and-class-binding",
   "concept": [
    "v-for-v-if-v-model-and-class-binding"
   ],
   "title": "Replace each directive, then replay each event",
   "idea": "Turn directives into plain HTML using the current data. If the user types or refreshes, keep one column for data and one for storage.",
   "spot": [
    "what will be rendered",
    "correct way to bind a class or write v-for",
    "type text, then refresh"
   ],
   "keys": [
    [
     "`v-bind`, `:`",
     "sets an attribute from data"
    ],
    [
     "`v-on`, `@`",
     "runs code on an event"
    ],
    [
     "`v-model`",
     "input and data update each other"
    ],
    [
     "`v-cloak`",
     "with CSS, hides raw mustaches until Vue is ready"
    ],
    [
     "`@input`, `@change`",
     "every keystroke; Enter or loss of focus"
    ],
    [
     "Nested instances",
     "the first created fills all mustaches inside its element"
    ]
   ],
   "tables": [
    {
     "title": "Class binding forms",
     "head": [
      "Code",
      "Class added"
     ],
     "rows": [
      [
       "`{ red: isLate }`",
       "`red` when `isLate` is truthy"
      ],
      [
       "`{ isLate: 'red' }`",
       "`isLate`, always"
      ],
      [
       "`['red']`",
       "`red`, always"
      ],
      [
       "`[red]`",
       "the name stored in data `red`"
      ],
      [
       "`[isLate ? 'red' : '']`",
       "`red` when `isLate` is truthy"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Storage holds `n` as 7. `mounted` runs `this.n = localStorage.n + 1` and writes nothing back. What does `{{ n }}` show after two refreshes?",
    "answer": "71, because the stored text \"7\" is joined with 1 each time and storage never changes."
   },
   "trick": "For a refresh question, restart data at its defaults on every refresh row, then run the load hooks again (`created`, then `mounted`).",
   "trap": "Treating a stored value as a number, or writing the object loop as key before value.",
   "tone": 1,
   "drill": [
    "6406532128312",
    "6406531433189",
    "6406531231448",
    "6406531252583",
    "6406531040208",
    "640653902551"
   ]
  },
  {
   "id": "computed-caching-and-watch-behavior",
   "concept": [
    "computed-caching-and-watch-behavior"
   ],
   "title": "Ask what the function read, then count",
   "idea": "A displayed computed reruns only after data it read changes. A watcher runs after its watched value changes, and needs `deep` to notice changes inside an object.",
   "spot": [
    "how many times is it logged",
    "why computed and not a method",
    "a watcher on an object"
   ],
   "keys": [
    [
     "Computed",
     "cached; one run however often it is shown"
    ],
    [
     "Method in mustaches",
     "each call runs at every redraw"
    ],
    [
     "`deep: true`",
     "watcher sees changes inside the object"
    ],
    [
     "`immediate: true`",
     "watcher also runs at load"
    ],
    [
     "Deep handler gets",
     "the whole object; old and new are the same object after an inner change"
    ],
    [
     "Keystroke order",
     "`v-model`, `@input` method, watcher"
    ]
   ],
   "tiny": {
    "ask": "A template shows `{{ total }}` three times and `{{ tax() }}` twice. `total` is a computed and `tax` is a method. How many runs of each on the first render?",
    "answer": "`total` once, because its result is cached; `tax` twice, because every call runs."
   },
   "trick": "Underline every `this.` name inside the computed. If none of them changed, it adds zero runs.",
   "trap": "Calling a computed with brackets: the render fails and that instance draws nothing.",
   "tone": 2,
   "drill": [
    "6406532128314",
    "6406532128315",
    "6406532128316",
    "6406531040186",
    "6406531043850",
    "6406531043853"
   ]
  },
  {
   "id": "lifecycle-execution-order-and-dom-access",
   "concept": [
    "lifecycle-execution-order-and-dom-access"
   ],
   "title": "Apply created, draw, apply mounted, redraw",
   "idea": "Run the hooks in their fixed order and carry the data along. The final page includes changes from both `created` and `mounted`.",
   "spot": [
    "which are lifecycle hooks",
    "created and mounted change the same data",
    "reading the DOM inside a hook"
   ],
   "keys": [
    [
     "`created`",
     "data ready, no page element"
    ],
    [
     "`mounted`",
     "data and page element ready"
    ],
    [
     "`beforeUpdate`",
     "new data, old page"
    ],
    [
     "`updated`",
     "new data, new page"
    ],
    [
     "Valid Vue 2 names",
     "eight main ones: create, mount, update, destroy, each in `before` and -ed form (also `activated`, `deactivated`, `errorCaptured`)"
    ],
    [
     "Missing storage item",
     "`getItem` gives `null`; `split` on it throws"
    ]
   ],
   "tiny": {
    "ask": "Data has `s: 'x'`. `created` runs `this.s += 'y'` and `mounted` runs `this.s += 'z'`. What does `{{ s }}` finally show?",
    "answer": "xyz, because the first drawing shows xy and the change in `mounted` redraws it."
   },
   "trick": "If the hooks assign the same variable at load, the value from `mounted` is the one left on the page.",
   "trap": "Expecting the DOM to be new on the line right after a data change; Vue redraws after the running code ends.",
   "tone": 3,
   "drill": [
    "640653816642",
    "640653609034",
    "640653609056",
    "640653566388"
   ]
  }
 ]
};
  A.cheat["md2-vue-api"] = {
 "lookup": [
  [
   "\"Will the browser block this request?\"",
   "Compare scheme, host and port, then check the allowed origin and the route",
   "",
   "origin-checks-and-cors-headers"
  ],
  [
   "Two sleeping routes and a start time",
   "Read `app.run()`: add the sleeps for `threaded=False` or if the first call is awaited before the second; otherwise they overlap",
   "",
   "origin-checks-and-cors-headers"
  ],
  [
   "\"What is CORS for?\"",
   "Pick control over which origins may read replies, not encryption or login",
   "",
   "origin-checks-and-cors-headers"
  ],
  [
   "An object assigned to a second name, then changed",
   "Apply property edits to both names; a new `{...}` moves only that name",
   "",
   "origin-checks-and-cors-headers"
  ],
  [
   "A 404 or 500 inside `try`/`catch`",
   "Continue past `fetch`, then look for an `ok` test and a JSON body",
   "",
   "fetch-requests-json-and-errors"
  ],
  [
   "`console.log` of a `json()` result that was never awaited",
   "Answer pending promise",
   "",
   "fetch-requests-json-and-errors"
  ],
  [
   "`console.log` placed after a `.then` chain",
   "Print that line first, then the data",
   "",
   "fetch-requests-json-and-errors"
  ],
  [
   "Vue hooks that edit `data`",
   "Skip `beforeCreate`, then apply `created`, `beforeMount`, `mounted`",
   "",
   "fetch-requests-json-and-errors"
  ],
  [
   "A cart or queue with a computed total",
   "Sum only pushed items at their current values, then test the exact `>` or `>=`",
   "",
   "fetch-requests-json-and-errors"
  ]
 ],
 "cards": [
  {
   "id": "origin-checks-and-cors-headers",
   "concept": [
    "origin-checks-and-cors-headers"
   ],
   "title": "Match the page's origin, then time the replies",
   "idea": "The browser lets a script read a cross-origin reply only if the header allows the page's origin. Once it is allowed, the time of each log depends on whether the requests overlap.",
   "spot": [
    "`CORS(app, ...)` or `Access-Control-Allow-Origin`",
    "Two routes with `time.sleep` and a start time",
    "One object assigned to a second variable"
   ],
   "formula": "\\htmlClass{nh-i1}{t_2} = \\htmlClass{nh-i2}{a} + \\htmlClass{nh-i3}{b}",
   "parts": [
    [
     "$t_2$",
     "when the second reply lands, if calls run one at a time",
     1
    ],
    [
     "$a$",
     "sleep of the first call",
     2
    ],
    [
     "$b$",
     "sleep of the second call",
     3
    ]
   ],
   "keys": [
    [
     "Origin",
     "scheme, host and port; `localhost` and `127.0.0.1` differ"
    ],
    [
     "CORS",
     "the server states who may read, the browser enforces it"
    ],
    [
     "Blocked plain GET",
     "Flask still runs it, but `fetch` rejects in the page"
    ],
    [
     "DoS and XSS",
     "DoS overloads a server; XSS runs injected script in a page"
    ],
    [
     "`b = a` on an object",
     "both names reach one object until one is reassigned"
    ]
   ],
   "tables": [
    {
     "title": "When does the second call finish?",
     "head": [
      "Set-up",
      "Second finishes at"
     ],
     "rows": [
      [
       "Threaded Flask, no `await`",
       "b"
      ],
      [
       "`threaded=False`, no `await`",
       "a + b"
      ],
      [
       "First call awaited before the second",
       "a + b"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Flask-CORS covers `/api/*` for `http://localhost:4200`. A page at that address fetches `http://localhost:9000/status`. Can it read the reply?",
    "answer": "No. The origin is allowed, but `/status` is outside `/api/*`, so its reply has no CORS header."
   },
   "trick": "Look at `app.run()` before doing any time sum, and take the clock second modulo 60.",
   "trap": "Reading `origins` as the API's own address. A value that matches the API but not the page means blocked.",
   "tone": 1,
   "drill": [
    "6406532128303",
    "6406531852204",
    "6406531433174",
    "6406531231444",
    "6406531231447",
    "6406531252582"
   ]
  },
  {
   "id": "fetch-requests-json-and-errors",
   "concept": [
    "fetch-requests-json-and-errors"
   ],
   "title": "Trace each await and hook to the output",
   "idea": "Getting the response and reading its body are two separate promises, and each can fail. For Vue code, apply the hooks in lifecycle order and total only what the array holds.",
   "spot": [
    "`fetch` with `try`/`catch` or `.then`",
    "`response.json()` with no `await`",
    "Vue hooks listed out of order"
   ],
   "keys": [
    [
     "`fetch` rejects",
     "server off, no network, or CORS block; the error is a `TypeError`"
    ],
    [
     "404 or 500",
     "resolves, with `ok` false"
    ],
    [
     "Un-awaited `json()`",
     "a pending promise, not the data"
    ],
    [
     "Hook order",
     "`beforeCreate`, `created`, `beforeMount`, `mounted`"
    ],
    [
     "`beforeCreate`",
     "`data` is not set yet, so its edits vanish"
    ],
    [
     "Pushed object",
     "the array holds the same object, so later edits count"
    ]
   ],
   "tiny": {
    "ask": "A server replies 503 with an HTML page. One `try` holds `await fetch(u)` and `await r.json()`, and its `catch` logs `offline`. What is logged?",
    "answer": "`offline`. `fetch` resolves, but `json()` rejects because HTML is not JSON."
   },
   "trick": "For Vue hooks, ignore any `data` edits in `beforeCreate` (but keep its logs), start from the values in `data`, then apply the other three in order.",
   "trap": "Treating `return r.json()` in an async function as plain data. The call gives a pending promise, and the exam marks that choice even though a caller who awaits it gets the data.",
   "tone": 2,
   "drill": [
    "6406532128295",
    "6406531043866",
    "640653816632",
    "640653695916",
    "640653695917",
    "640653697705"
   ]
  }
 ]
};
  A.cheat["md2-vue-adv"] = {
 "lookup": [
  [
   "\"Which component is rendered for this URL?\"",
   "Take the path after `#`, count pieces, take the first fit from the top",
   "",
   "route-matching-params-and-guards"
  ],
  [
   "A link from one id to another on the same route",
   "Keep the component; rerun only what depends on the param",
   "",
   "route-matching-params-and-guards"
  ],
  [
   "`beforeEach` with an `if`",
   "Follow the branch taken and find its `next` call; no call means no move",
   "",
   "route-matching-params-and-guards"
  ],
  [
   "`children` inside a route",
   "Print the parent's template, putting the one matching child where `<router-view>` sits",
   "",
   "route-matching-params-and-guards"
  ],
  [
   "`$emit` in a child component",
   "Look for the same event name on the child's tag, then run the parent's handler",
   "",
   "props-flow-and-emit-communication"
  ],
  [
   "\"How many times is it logged?\"",
   "Count the first read, then one more for each group of changes that is read again",
   "",
   "props-flow-and-emit-communication"
  ],
  [
   "`v-if` compared with `v-show`",
   "Absent from the DOM versus hidden by CSS",
   "",
   "props-flow-and-emit-communication"
  ],
  [
   "Named pieces written in a different order from the child's slots",
   "Print in the child's order, with fallbacks for empty slots",
   "",
   "default-named-and-scoped-slots"
  ],
  [
   "`v-slot` with a variable or braces",
   "No braces: go through the object. Braces: use the bound name directly",
   "",
   "default-named-and-scoped-slots"
  ]
 ],
 "cards": [
  {
   "id": "props-flow-and-emit-communication",
   "concept": [
    "props-flow-and-emit-communication"
   ],
   "title": "Change the owner's data, then redraw",
   "idea": "Find the data's owner and apply the change there. Then work out every computed, list and `v-if` that reads it.",
   "spot": [
    "`$emit` in a child with a listener on its tag",
    "a click sequence, then \"what is shown\"",
    "hooks, watchers or computeds that log"
   ],
   "keys": [
    [
     "`:n=\"4\"` / `n=\"4\"`",
     "the number 4 / the string \"4\""
    ],
    [
     "`$event`",
     "the payload, inside an inline handler"
    ],
    [
     "`v-model` on a component",
     "Vue 2: prop `value` plus event `input`"
    ],
    [
     "`created`",
     "data ready, no DOM; a fetch here does not block the page"
    ],
    [
     "`beforeDestroy` / `destroyed`",
     "still working / already torn down"
    ],
    [
     "`x.__proto__`",
     "one level up; `instanceof` checks every level"
    ]
   ],
   "tables": [
    {
     "title": "Hidden or absent?",
     "head": [
      "",
      "`v-if`",
      "`v-show`"
     ],
     "rows": [
      [
       "When false",
       "not in the DOM",
       "in the DOM, `display: none`"
      ],
      [
       "When it turns true",
       "element is created",
       "CSS changes"
      ],
      [
       "Hooks of a component inside",
       "run again",
       "do not run"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "`sum` is 10 in the parent. The tag has `@pick=\"sum += $event\"` and the child runs `$emit('pick', 4)`. What is `sum`?",
    "answer": "14, because `$event` is the payload 4 and the parent's own handler adds it."
   },
   "trick": "Write the data after each action, then derive the page from the full array, not from the filtered list.",
   "trap": "Letting the child change parent state, or expecting an error when nobody listens to the emit.",
   "tone": 1,
   "drill": [
    "6406532128311",
    "6406531852202",
    "6406531852206",
    "6406531852208",
    "6406531852186",
    "6406531433172"
   ]
  },
  {
   "id": "route-matching-params-and-guards",
   "concept": [
    "route-matching-params-and-guards"
   ],
   "title": "Count pieces, take the first fit",
   "idea": "Match the path after `#` against the list from the top, whole path only. Then ask whether the component is new or reused, and whether a guard calls `next`.",
   "spot": [
    "a `routes` array and a URL with `#`",
    "a move from one id to another",
    "`beforeEach`, `push` or `children` in the code"
   ],
   "keys": [
    [
     "`:id`",
     "exactly one required piece, a string when read from the URL"
    ],
    [
     "`*`",
     "catches what no route fits; without it the view is blank"
    ],
    [
     "`redirect`",
     "the URL changes too, then matching starts again"
    ],
    [
     "Param-only change",
     "component reused; `created` and `mounted` do not run"
    ],
    [
     "`children`",
     "one child drawn in the parent's `<router-view>`; path `''` is the default"
    ],
    [
     "`props: true`",
     "each param goes to the declared prop of that name"
    ]
   ],
   "tables": [
    {
     "title": "Params or query?",
     "head": [
      "",
      "`$route.params`",
      "`$route.query`"
     ],
     "rows": [
      [
       "Comes from",
       "`:name` in the path",
       "after the `?`"
      ],
      [
       "Affects matching",
       "yes",
       "no"
      ],
      [
       "For `/seat/:no` at `/seat/6?row=b`",
       "`no` is \"6\"",
       "`row` is \"b\""
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Routes in order: `/team/:id` shows Team, `/team/new` shows Create. What shows for `/#/team/new`?",
    "answer": "Team, with id \"new\", because it is listed first and fits."
   },
   "trick": "Cut everything before `#` and after `?`, then strike out routes with a different number of pieces (but keep `*`).",
   "trap": "Comparing a numeric id with the string param by `===`; the lookup fails and the `v-else` text shows.",
   "tone": 2,
   "drill": [
    "6406532128291",
    "6406532128318",
    "6406532128319",
    "6406531852200",
    "6406531852215",
    "6406531852216"
   ]
  },
  {
   "id": "default-named-and-scoped-slots",
   "concept": [
    "default-named-and-scoped-slots"
   ],
   "title": "Follow the child's slot order",
   "idea": "Walk down the child's template and fill each `<slot>` with the parent's matching piece, or its fallback. Read variables from the slot props first, then from the parent.",
   "spot": [
    "`<slot>` tags inside a component's template",
    "`v-slot`, `#name` or `slot-scope` in the parent",
    "\"correct way to use this component\""
   ],
   "keys": [
    [
     "`#x`",
     "short form of `v-slot:x`"
    ],
    [
     "Loose content",
     "goes to the default slot as one bundle"
    ],
    [
     "Two default slots",
     "each shows the whole bundle"
    ],
    [
     "No matching slot",
     "the piece is dropped without an error"
    ],
    [
     "`<slot name=\"x\">` in the parent",
     "wrong way to fill slot x; use `<template v-slot:x>`"
    ],
    [
     "`v-slot` on the component tag",
     "only when the default slot alone is filled"
    ]
   ],
   "tables": [
    {
     "title": "Child binds `:book=\"book\"` on its slot",
     "head": [
      "Parent writes",
      "Read the title with"
     ],
     "rows": [
      [
       "`v-slot=\"s\"`",
       "`s.book.title`"
      ],
      [
       "`v-slot=\"{ book }\"`",
       "`book.title`"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "Child: `<slot name=\"top\">Menu</slot> <slot></slot>`. The parent sends only the loose text Tea. What shows?",
    "answer": "Menu Tea: `top` received nothing, so its fallback shows, and Tea fills the default slot."
   },
   "trick": "Number the child's slots before looking at the parent; the output must follow those numbers.",
   "trap": "Reading the child's data in slot content when the child never bound it on the `<slot>` tag.",
   "tone": 3,
   "drill": [
    "6406531433199",
    "6406531231437",
    "6406531231438",
    "6406531231449",
    "6406531252584",
    "6406531040196"
   ]
  }
 ]
};
  A.cheat["md2-vuex"] = {
 "lookup": [
  [
   "\"immediately after dispatching\", with a wait before the commit",
   "Answer with the starting value of state.",
   "",
   "action-dispatch-and-async-flow"
  ],
  [
   "A timer action, with state read after the delay has passed",
   "Apply the mutation once per dispatch to the starting state.",
   "",
   "action-dispatch-and-async-flow"
  ],
  [
   "A `fetch` chain and a 404 or 500 reply",
   "Find the `res.ok` test, then follow the nearest failure handler.",
   "",
   "action-dispatch-and-async-flow"
  ],
  [
   "\"What is wrong with this mutation?\"",
   "Look for async code (move it to an action), a state name without `state.`, or a second payload parameter.",
   "",
   "store-state-getters-and-mutations"
  ],
  [
   "True or false claims about state, getters, mutations and actions",
   "Check each verb: store, compute, write, wait.",
   "",
   "store-state-getters-and-mutations"
  ],
  [
   "A blank in a store where a filtered list is assigned to another state list",
   "Name the section `mutations`, and use `state.` on both lists.",
   "",
   "store-state-getters-and-mutations"
  ],
  [
   "A blank after `computed` that needs state values",
   "Pick `...mapState([...])` with the exact state names.",
   "",
   "mapstate-getters-mutations-actions"
  ],
  [
   "A counter button clicked several times",
   "Multiply the clicks by the change per commit and add to the start.",
   "",
   "mapstate-getters-mutations-actions"
  ],
  [
   "A map helper given an object with a colon",
   "Call the left name in the component; the store runs the right name.",
   "",
   "mapstate-getters-mutations-actions"
  ]
 ],
 "cards": [
  {
   "id": "action-dispatch-and-async-flow",
   "concept": [
    "action-dispatch-and-async-flow"
   ],
   "title": "Place the read before or after the commit",
   "idea": "A dispatched action runs at once up to its first wait, then the caller continues. State has its new value only after the commit has run.",
   "spot": [
    "\"immediately after dispatching\"",
    "\"after 2 seconds\" with a `setTimeout`",
    "`async` action with `await` before `commit`"
   ],
   "keys": [
    [
     "Plain `dispatch`",
     "Does not hold up the next line"
    ],
    [
     "No wait before `commit`",
     "The next line sees the new value"
    ],
    [
     "`await dispatch(...)`",
     "Waits for the work only if the action awaits or returns its promise"
    ],
    [
     "Bare `setTimeout` in an action",
     "Gives no promise, so awaiting the dispatch does not cover the delay"
    ],
    [
     "`fetch` with 404 or 500",
     "Does not reject; the code must test `res.ok`"
    ],
    [
     "`.then(ok, fail)`",
     "`fail` handles an earlier error, and the chain continues as normal"
    ]
   ],
   "tiny": {
    "ask": "`stock` is 12. An action commits 9, awaits a 1 second call that returns 4, then commits 4. What does `console.log(store.state.stock)` print on the line after `dispatch`?",
    "answer": "9, because the first commit runs before the wait and the second comes a second later."
   },
   "trick": "Draw a line at the first wait. Commits above it are visible to the next line; commits below it need the delay to pass. For arrays, apply one `push` or `filter` per dispatch.",
   "trap": "Giving the final value when the question reads state immediately, or adding an item twice for a single dispatch.",
   "tone": 1,
   "drill": [
    "6406532128290",
    "6406531231445",
    "6406531252572",
    "6406531252580",
    "6406531040184",
    "6406531040203"
   ]
  },
  {
   "id": "store-state-getters-and-mutations",
   "concept": [
    "store-state-getters-and-mutations"
   ],
   "title": "Match the job to the store part",
   "idea": "State stores, getters compute, mutations write, actions wait. Reject any choice that gives a part another part's job.",
   "spot": [
    "\"which is true about\" state, mutations or actions",
    "\"what is the issue\" with a mutation",
    "blanks named code1 and code2 inside a store"
   ],
   "keys": [
    [
     "State",
     "Shared data, may be nested; changed only by mutations"
    ],
    [
     "Getter",
     "Computes from state and returns; read without brackets unless it returns a function"
    ],
    [
     "Mutation",
     "Synchronous; gets `state` and one payload"
    ],
    [
     "Action",
     "May be async; gets `context` and one payload"
    ],
    [
     "Commit from a component",
     "`this.$store.commit('name', payload)`"
    ],
    [
     "Commit from an action",
     "`context.commit('name', payload)`"
    ]
   ],
   "tiny": {
    "ask": "`due` is 500. The mutation `pay(state, bill)` runs `state.due -= bill.amount * bill.qty`. What is `due` after `commit('pay', { amount: 60, qty: 3 })`?",
    "answer": "320, because one object carries both values and 500 - 180 = 320."
   },
   "trick": "For blanks, read the first argument: `state` means a mutation or getter, `context` or `{ commit }` means an action. Then check that every state name in the body starts with `state.`.",
   "trap": "Using a bare variable such as `items` inside a mutation instead of `state.items`, or passing two separate payloads.",
   "tone": 2,
   "drill": [
    "6406531852194",
    "6406531433192",
    "6406531040194",
    "640653816641",
    "640653695928",
    "640653697722"
   ]
  },
  {
   "id": "mapstate-getters-mutations-actions",
   "concept": [
    "mapstate-getters-mutations-actions"
   ],
   "title": "Spread the helper, then trace the clicks",
   "idea": "Each helper returns an object of functions that you spread into the component. A mapped mutation is a commit, so each click changes state once.",
   "spot": [
    "`import { mapState, mapMutations } from 'vuex'`",
    "a blank for `computed` in a component",
    "\"after clicking the button\" several times"
   ],
   "keys": [
    [
     "`mapState`, `mapGetters`",
     "Go in `computed`"
    ],
    [
     "`mapMutations`, `mapActions`",
     "Go in `methods`"
    ],
    [
     "`...`",
     "Expected before the helper; required inside braces"
    ],
    [
     "Array of names",
     "Must be the store's exact names"
    ],
    [
     "`{ mine: 'theirs' }`",
     "Component name on the left, store name on the right"
    ],
    [
     "`@click=\"add\"`",
     "Passes the click event as the payload"
    ]
   ],
   "tiny": {
    "ask": "`wallet` is 50. The store has `debit(state, n) { state.wallet -= n }`, mapped by `...mapMutations({ spend: 'debit' })`. What is `wallet` after `spend(8)` runs 3 times?",
    "answer": "26, because each call commits `debit` with 8 and 50 - 24 = 26."
   },
   "trick": "Result = start value plus clicks times the change per click. For a blank, first strike out options with wrong names, then those without the dots.",
   "trap": "Putting `mapMutations` in `computed`, or reversing the two names when renaming.",
   "tone": 3,
   "drill": [
    "6406531231454",
    "6406531252589"
   ]
  }
 ]
};
  A.cheat["md2-auth-api"] = {
 "lookup": [
  [
   "\"sent only over HTTPS\" and \"restricted from cross-site requests\"",
   "Set `secure=True` and `samesite='Strict'`",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ],
  [
   "A loop with `getItem`, `+` and `*`",
   "Trace with quotes: `+` joins, `*` calculates",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ],
  [
   "A logged-in victim's browser sends a request they did not intend",
   "Name CSRF; defend with `SameSite` and a CSRF token",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ],
  [
   "\"purpose of CORS\"",
   "Choose controlled access to resources from another origin",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ],
  [
   "Where to keep system state",
   "Choose the server-side database, since users can edit browser data",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ],
  [
   "Requests to open, token and role routes",
   "Go route by route: open 200, no token 401, wrong role 403",
   "",
   "jwt-issuance-expiry-and-verification"
  ],
  [
   "\"advantage of JWT\" over sessions",
   "Choose stateless: no session store on the server",
   "",
   "jwt-issuance-expiry-and-verification"
  ],
  [
   "`fetch` with 404 or 500",
   "It resolves with `ok` false; then check for a `throw` and the body type",
   "",
   "http-methods-and-api-semantics"
  ],
  [
   "`Promise.all` with timers and a winner",
   "Take the slowest of the group, then check where each time is read; a tie fails `<`",
   "",
   "http-methods-and-api-semantics"
  ]
 ],
 "cards": [
  {
   "id": "jwt-issuance-expiry-and-verification",
   "concept": [
    "jwt-issuance-expiry-and-verification"
   ],
   "title": "Check route, token, then role",
   "idea": "The server trusts a JWT if its signature matches and it has not expired, and it stores no session. The decorators on the route decide whether any of this is checked.",
   "spot": [
    "`@jwt_required()`, `@auth_required('token')` or `@roles_required`",
    "header, payload, signature",
    "JWT compared with sessions"
   ],
   "keys": [
    [
     "Payload",
     "claims such as identity and `exp`; readable by anyone"
    ],
    [
     "Header",
     "token type and signing algorithm"
    ],
    [
     "Signature",
     "shows a change; does not hide the content"
    ],
    [
     "401 and 403",
     "unknown or expired user; known user with the wrong role"
    ],
    [
     "Default access lifetime",
     "15 minutes in Flask-JWT-Extended"
    ],
    [
     "Request header",
     "`Authorization: Bearer <token>`; Flask-Security uses `Authentication-Token`"
    ]
   ],
   "tables": [
    {
     "title": "Session or JWT",
     "head": [
      "Point",
      "Session",
      "JWT"
     ],
     "rows": [
      [
       "Client holds",
       "an id",
       "signed claims"
      ],
      [
       "Server stores",
       "session data",
       "only the secret"
      ],
      [
       "Each request",
       "look up the id",
       "check signature and `exp`"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A token made at 09:20 lives 10 minutes. It is sent to a `@jwt_required()` route at 09:31. Which status?",
    "answer": "401: it expired at 09:30, so the user counts as not logged in."
   },
   "trick": "Compute issue time plus lifetime first, then compare it with the request time.",
   "trap": "Calling the payload encrypted. It is only encoded, so it must never hold a password.",
   "tone": 1,
   "drill": [
    "6406532128292",
    "6406532128300",
    "6406532128309",
    "6406532128308",
    "6406531852192",
    "6406531852207"
   ]
  },
  {
   "id": "http-methods-and-api-semantics",
   "concept": [
    "http-methods-and-api-semantics"
   ],
   "title": "Ask whether a response arrived",
   "idea": "Any status resolves `fetch`; a network failure or a CORS block rejects it. For timing code, note when each promise starts and when the clock is read.",
   "spot": [
    "`fetch` with a given status or body",
    "`CORS(app, ...)` and a page address",
    "`Promise.all` or `Date.now()` after `await`"
   ],
   "keys": [
    [
     "GET",
     "reads; safe to repeat"
    ],
    [
     "POST",
     "creates; repeating makes another; 201"
    ],
    [
     "PUT and PATCH",
     "replace the whole item; change some fields"
    ],
    [
     "DELETE",
     "removes; often 204 with no body"
    ],
    [
     "400, 404, 500",
     "bad input; not found; server crashed"
    ],
    [
     "`Promise.race`",
     "settles with the first promise to settle, even a rejection"
    ]
   ],
   "tiny": {
    "ask": "`/api/seats` answers 500 with an HTML page. The `try` block only awaits `fetch` and `res.json()`. Does `catch` run?",
    "answer": "Yes, because HTML is not JSON and `res.json()` rejects. The 500 itself did not cause it."
   },
   "trick": "For CORS, compare the page's scheme, host and port with the allowed origin. One difference means the browser blocks the reply.",
   "trap": "Reading a timer after a slow `await` and taking it as the fast promise's own time. It includes the whole wait.",
   "tone": 2,
   "drill": [
    "6406531852196",
    "6406531433197",
    "6406531415074",
    "6406531415075",
    "6406531423336",
    "6406531433204"
   ]
  },
  {
   "id": "auth-guards-cookies-and-vulnerabilities",
   "concept": [
    "auth-guards-cookies-and-vulnerabilities"
   ],
   "title": "Match each clue to one defence",
   "idea": "Every flag, storage type and defence does one job. Name what the question wants protected or kept, then pick the item with that job.",
   "spot": [
    "`set_cookie` with blanks",
    "`localStorage` or `sessionStorage` in code",
    "a malicious link, script or form"
   ],
   "keys": [
    [
     "XSS",
     "user text runs as a script; escape with `{{ }}`, avoid `v-html`"
    ],
    [
     "CSRF",
     "forged request with the victim's cookie; `SameSite` and CSRF token"
    ],
    [
     "SQL injection",
     "input joined into SQL; use query parameters"
    ],
    [
     "CORS",
     "controlled access to another origin's resources; not an XSS or CSRF defence"
    ],
    [
     "Passwords",
     "store a bcrypt or Argon2 hash"
    ],
    [
     "Cookie facts",
     "`domain='example.com'` covers subdomains; this course treats cookie size as no meaningful performance cost"
    ]
   ],
   "tables": [
    {
     "title": "Where the browser keeps data",
     "head": [
      "Event",
      "`localStorage`",
      "`sessionStorage`",
      "Session cookie"
     ],
     "rows": [
      [
       "Refresh",
       "kept",
       "kept",
       "kept"
      ],
      [
       "Tab closed",
       "kept",
       "cleared",
       "kept while the browser runs"
      ],
      [
       "Sent with matching requests",
       "no",
       "no",
       "yes"
      ],
      [
       "Remove one item",
       "`removeItem`",
       "`removeItem`",
       "expire it"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "`localStorage` holds `'4'`. After `let n = localStorage.getItem('n')`, what are `n + 1` and `n - 1`?",
    "answer": "`'41'` and `3`: `+` joins the string, `-` makes it a number."
   },
   "trick": "For an endpoint, ask in order: who calls, whose row, is input checked, how is SQL built, how is it shown.",
   "trap": "Thinking `HttpOnly` stops the cookie from being sent. It only stops scripts from reading it.",
   "tone": 3,
   "drill": [
    "6406531852188",
    "6406531852189",
    "6406531852201",
    "6406531433190",
    "6406531252569",
    "6406531040190"
   ]
  }
 ]
};
  A.cheat["md2-jobs-perf"] = {
 "lookup": [
  [
   "\"runs every N minutes\" or \"every night\"",
   "Choose Celery Beat with a worker, not `countdown`, which runs once.",
   "",
   "celery-redis-and-task-queues"
  ],
  [
   "A long task called with `.delay()` in a route",
   "Say the reply leaves at once and the result comes from the worker later.",
   "",
   "celery-redis-and-task-queues"
  ],
  [
   "\"Redis is...\" statements",
   "Keep in-memory, many data types and pub/sub. Reject SQL, strings only and runs tasks.",
   "",
   "celery-redis-and-task-queues"
  ],
  [
   "Repeated requests to a function with `sleep` and a timeout",
   "Mark hit or miss by key and expiry, then multiply misses by the sleep.",
   "",
   "caching-pwa-and-optimization"
  ],
  [
   "A computed property and a button that changes data",
   "List each `this.` value it reads. No change there means no new run.",
   "",
   "caching-pwa-and-optimization"
  ],
  [
   "\"notify another service when an event happens\"",
   "Pick a webhook by POST, or a queue if the message must not be lost.",
   "",
   "server-sent-events-and-webhooks"
  ],
  [
   "\"live updates to the page\"",
   "One way is SSE. Both ways is WebSocket.",
   "",
   "server-sent-events-and-webhooks"
  ],
  [
   "`fetch` to a protected route with no `Authorization` header",
   "Answer 401, handled in `.then`.",
   "",
   "server-sent-events-and-webhooks"
  ],
  [
   "\"merge A into B\"",
   "Be on B, then run `git merge A`.",
   "",
   "branching-merging-and-commits"
  ]
 ],
 "cards": [
  {
   "id": "celery-redis-and-task-queues",
   "concept": [
    "celery-redis-and-task-queues"
   ],
   "title": "Split the roles: store, run, repeat",
   "idea": "The route queues a message, the broker holds it, a worker runs it and the backend keeps the result. Queue work that is slow and not needed in the reply.",
   "spot": [
    "`.delay()` or `apply_async`",
    "Redis or message broker statements",
    "a task that repeats on a schedule"
   ],
   "keys": [
    [
     "Redis",
     "in-memory store with many data types and no SQL; cache, broker, result backend, pub/sub"
    ],
    [
     "Broker",
     "middleman that holds messages, absorbs spikes and lets you add servers"
    ],
    [
     "Point-to-point",
     "servers connect directly, so links multiply as servers are added"
    ],
    [
     "Queue or topic",
     "a queue message goes to one consumer; a topic is a named channel sent to all its subscribers"
    ],
    [
     "`.status` and `.get()`",
     "`.status` reads the state now; `.get()` blocks until the result is ready"
    ],
    [
     "Celery Beat",
     "sends tasks on a schedule; a worker still runs them"
    ]
   ],
   "tiny": {
    "ask": "A route calls `resize.delay(p)` for 5 images. One worker takes 6 s per image, one at a time. When is the last image ready, and does the user wait?",
    "answer": "At about 30 s, since 5 × 6 = 30. The user does not wait, because the route only queued the tasks."
   },
   "trick": "Take the verb in each option: store is the broker, run is the worker, repeat is Beat. A wrong pairing makes the option false.",
   "trap": "Reading a success message from the route as proof that the task has finished.",
   "tone": 1,
   "drill": [
    "6406531852191",
    "6406531852195",
    "6406531852193",
    "6406531852209",
    "6406531433177",
    "6406531433191"
   ]
  },
  {
   "id": "caching-pwa-and-optimization",
   "concept": [
    "caching-pwa-and-optimization"
   ],
   "title": "Name the key, then count misses",
   "idea": "A stored answer is reused while its key matches and its time has not run out. Only misses run the slow body.",
   "spot": [
    "`@cache.cached` or `@cache.memoize` with `sleep`",
    "does the computed property run again",
    "Lighthouse, PWA or `Cache-Control` terms"
   ],
   "formula": "\\htmlClass{nh-i1}{T} = \\htmlClass{nh-i2}{m} \\times \\htmlClass{nh-i3}{s}",
   "parts": [
    [
     "$T$",
     "total time waited over calls made one after another",
     1
    ],
    [
     "$m$",
     "number of cache misses",
     2
    ],
    [
     "$s$",
     "seconds the function sleeps",
     3
    ]
   ],
   "keys": [
    [
     "Computed property",
     "runs again only when reactive data it reads changes"
    ],
    [
     "Method in a template",
     "runs on every re-render"
    ],
    [
     "`ETag`",
     "version tag; an unchanged file gets a `304`"
    ],
    [
     "Service worker",
     "serves cached files offline; the manifest handles name and icons"
    ],
    [
     "Lighthouse Performance",
     "FCP, LCP, TTI, TBT, CLS, Speed Index; no database time"
    ]
   ],
   "tables": [
    {
     "title": "Cache headers that look alike",
     "head": [
      "Header",
      "Saved?",
      "Asks the server first?"
     ],
     "rows": [
      [
       "`no-store`",
       "no",
       "always fetched in full"
      ],
      [
       "`no-cache`",
       "yes",
       "yes, on every use"
      ],
      [
       "`max-age=900`",
       "yes",
       "no, for 900 s"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "A function sleeps 3 s and has `memoize(timeout=200)`. It is called one after another with 4, 9, 4, 9, 4 inside one minute. What is the total wait?",
    "answer": "6 s. Only the first 4 and the first 9 miss, and 2 × 3 = 6."
   },
   "trick": "Within one window, count the distinct keys. That number is the number of misses.",
   "trap": "Counting a computed run for every click because the page redraws.",
   "tone": 2,
   "drill": [
    "6406532128299",
    "6406531852211",
    "6406531852212",
    "6406531852213",
    "6406531433181",
    "6406531433179"
   ]
  },
  {
   "id": "server-sent-events-and-webhooks",
   "concept": [
    "server-sent-events-and-webhooks"
   ],
   "title": "Find the receiver, or the deciding line",
   "idea": "In a scenario, the receiver and the direction of data choose the tool. In code, look for the first settle, the store call, the class value or the token check.",
   "spot": [
    "SSE, WebSocket, webhook or polling in the options",
    "a promise chain or `await` with output asked",
    "a Vuex blank, `:class` or `@jwt_required()`"
   ],
   "keys": [
    [
     "Webhook limits",
     "no promised order, and a plain one has no retry or storage"
    ],
    [
     "Polling",
     "ordinary HTTP requests; short replies at once, long holds until news"
    ],
    [
     "Vuex",
     "read `this.$store.state.x`; `commit` a mutation; `dispatch` an action"
    ],
    [
     "`:class` object",
     "a truthy value adds the class; an empty array is truthy, an empty string is not"
    ],
    [
     "JWT login",
     "send credentials, get a token, store it on the client, send it with each request"
    ],
    [
     "Status codes",
     "no token or expired `401`; altered `422`; valid but wrong role usually `403`"
    ]
   ],
   "tables": [
    {
     "title": "Three ways to push news",
     "head": [
      "Tool",
      "Direction",
      "Starts with"
     ],
     "rows": [
      [
       "SSE",
       "server to browser",
       "GET, stays open"
      ],
      [
       "WebSocket",
       "both ways",
       "GET handshake, then own protocol"
      ],
      [
       "Webhook",
       "server to server",
       "a new POST per event"
      ]
     ]
    }
   ],
   "tiny": {
    "ask": "`Promise.reject(6).then(n => n * 2).catch(n => n + 1).then(console.log)` prints what?",
    "answer": "7. The first `then` is skipped, `catch` returns 6 + 1, and the last `then` prints it."
   },
   "trick": "Check the reason inside an option as well as the tool name. A right tool with a false reason is a wrong option.",
   "trap": "Sending a 401 reply to `.catch`. `fetch` rejects only when no usable reply arrives.",
   "tone": 3,
   "drill": [
    "6406532128305",
    "6406532128306",
    "6406531852203",
    "6406531433173",
    "6406531433180",
    "6406531433195"
   ]
  },
  {
   "id": "branching-merging-and-commits",
   "concept": [
    "branching-merging-and-commits"
   ],
   "title": "Track your branch before each command",
   "idea": "Commits and merges change only the branch you are on. Write that branch beside every command.",
   "spot": [
    "merge one branch into another",
    "a list of Git commands to judge",
    "push a branch to a remote"
   ],
   "keys": [
    [
     "`git checkout -b x`",
     "creates x and switches to it"
    ],
    [
     "`git branch x`",
     "creates x and leaves you where you are"
    ],
    [
     "`git add .`",
     "stages changes under the current folder for the next commit"
    ],
    [
     "`git push origin x`",
     "remote name first, then branch"
    ],
    [
     "`git pull origin main`",
     "fetches the remote `main` and merges it, not your local `main`"
    ],
    [
     "After a conflict",
     "edit the file, `git add` it, then `git commit`"
    ]
   ],
   "tiny": {
    "ask": "You are on `login` and run `git merge main`. Which branch can change?",
    "answer": "`login`, because the branch you stand on receives and `main` only gives."
   },
   "trick": "Underline the word after \"into\". That branch must be the current one when `git merge` runs.",
   "trap": "Rejecting a correct merge because a `git commit -m` follows it. The exam accepts that extra commit.",
   "tone": 4,
   "drill": [
    "6406532128310",
    "6406531852190"
   ]
  }
 ]
};
})();
