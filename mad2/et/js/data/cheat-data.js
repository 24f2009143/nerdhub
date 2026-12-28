/* MAD II cheat sheet, written by hand. Drills never use the newest paper. */
(function (A) {
  A.cheat = A.cheat || {};
  A.cheat["md2-js-basics"] = {
 "cards": [
  {
   "id": "map-filter-reduce-and-sort-tracing",
   "concept": [
    "map-filter-reduce-and-sort-tracing"
   ],
   "tone": 1,
   "title": "What each array method returns",
   "spot": [
    "map, filter, reduce and sort tracing"
   ],
   "tiny": {
    "ask": "What is `[2, 3, 4].filter(x => x % 2 === 0).map(x => x * x)`?",
    "answer": "[4, 16]"
   },
   "trick": "map changes every item, filter keeps some, reduce folds them into one value. `sort` and `splice` change the array; `map`, `filter` and `slice` do not.",
   "trap": "A plain `sort()` on numbers compares their text.",
   "drill": [
    "6406532128288",
    "6406531852198",
    "6406531252577",
    "6406531252576"
   ]
  },
  {
   "id": "core-javascript-execution-tracing",
   "concept": [
    "core-javascript-execution-tracing"
   ],
   "tone": 2,
   "title": "Types, coercion and scope",
   "spot": [
    "Core JavaScript execution tracing"
   ],
   "tiny": {
    "ask": "What does `console.log(1 + '1' - 1)` print?",
    "answer": "10"
   },
   "trick": "+ joins when either side is text; the other arithmetic signs convert to numbers. `+` with a string joins; `-`, `*` and `/` convert.",
   "trap": "Treating `+` and `-` alike with strings.",
   "drill": [
    "6406532128304",
    "6406532128301",
    "6406532128296",
    "6406532128294"
   ]
  }
 ],
 "lookup": [
  [
   "What each array method returns",
   "map changes every item, filter keeps some, reduce folds them into one value. `sort` and `splice` change the array; `map`, `filter` and `slice` do not.",
   "",
   "map-filter-reduce-and-sort-tracing"
  ],
  [
   "Types, coercion and scope",
   "+ joins when either side is text; the other arithmetic signs convert to numbers. `+` with a string joins; `-`, `*` and `/` convert.",
   "",
   "core-javascript-execution-tracing"
  ]
 ]
};
  A.cheat["md2-js-adv"] = {
 "cards": [
  {
   "id": "closures-copying-and-object-mutation",
   "concept": [
    "closures-copying-and-object-mutation"
   ],
   "tone": 1,
   "title": "Closures and copies",
   "spot": [
    "Closures, copying and object mutation"
   ],
   "tiny": {
    "ask": "`const a = {p: {q: 1}}; const b = {...a}; b.p.q = 9;` What is `a.p.q`?",
    "answer": "9"
   },
   "trick": "A function keeps the variables around it; copying an object's name does not copy the object. Each call to the outer function makes fresh variables.",
   "trap": "Expecting `const` to stop changes inside an object.",
   "drill": [
    "6406532128298",
    "6406531043837",
    "6406531040192",
    "6406531040177"
   ]
  },
  {
   "id": "dynamic-vs-lexical-this-resolution",
   "concept": [
    "dynamic-vs-lexical-this-resolution"
   ],
   "tone": 2,
   "title": "Where `this` comes from",
   "spot": [
    "Dynamic vs lexical this resolution"
   ],
   "tiny": {
    "ask": "What does `bind` return?",
    "answer": "A new function with this fixed"
   },
   "trick": "A normal function takes `this` from the call; an arrow takes it from where it was written. `call` takes arguments one by one, `apply` takes an array.",
   "trap": "Using an arrow for a method that needs its object.",
   "drill": [
    "6406532128302",
    "6406532128287",
    "6406531852205",
    "6406531852199"
   ]
  },
  {
   "id": "inheritance-super-and-prototype-chain",
   "concept": [
    "inheritance-super-and-prototype-chain"
   ],
   "tone": 3,
   "title": "Classes and the prototype chain",
   "spot": [
    "Inheritance, super and prototype chain"
   ],
   "tiny": {
    "ask": "For `g = new Gift()`, what is `g instanceof Box`?",
    "answer": "true"
   },
   "trick": "A missing property is looked up on the prototype, then on its prototype. Own property first, then up the chain.",
   "trap": "Reading `obj.prototype`; an object uses `__proto__`.",
   "drill": [
    "6406532128297",
    "6406531252563",
    "6406531043845",
    "6406531040179"
   ]
  }
 ],
 "lookup": [
  [
   "Closures and copies",
   "A function keeps the variables around it; copying an object's name does not copy the object. Each call to the outer function makes fresh variables.",
   "",
   "closures-copying-and-object-mutation"
  ],
  [
   "Where `this` comes from",
   "A normal function takes `this` from the call; an arrow takes it from where it was written. `call` takes arguments one by one, `apply` takes an array.",
   "",
   "dynamic-vs-lexical-this-resolution"
  ],
  [
   "Classes and the prototype chain",
   "A missing property is looked up on the prototype, then on its prototype. Own property first, then up the chain.",
   "",
   "inheritance-super-and-prototype-chain"
  ]
 ]
};
  A.cheat["md2-async"] = {
 "cards": [
  {
   "id": "microtask-vs-macrotask-ordering",
   "concept": [
    "microtask-vs-macrotask-ordering"
   ],
   "tone": 1,
   "title": "What runs first",
   "spot": [
    "Microtask vs macrotask ordering"
   ],
   "tiny": {
    "ask": "Which prints last: `log(1)`, a `then` logging 2, a 0 ms timer logging 3?",
    "answer": "3"
   },
   "trick": "Straight code first, then promise callbacks, then timers. Sync, then microtasks, then macrotasks.",
   "trap": "Reading `setTimeout(f, 0)` as run now.",
   "drill": [
    "6406531231442",
    "6406531043844",
    "6406531040178",
    "640653902552"
   ]
  },
  {
   "id": "promise-resolution-catch-and-finally",
   "concept": [
    "promise-resolution-catch-and-finally"
   ],
   "tone": 2,
   "title": "then, catch and finally",
   "spot": [
    "Promise resolution, catch and finally"
   ],
   "tiny": {
    "ask": "`new Promise((ok, no) => { ok(1); no(2); })` settles as",
    "answer": "resolved with 1"
   },
   "trick": "A rejection skips to the next handler for it; a value returned from catch continues the chain. `Promise.all` rejects on the first failure; `race` takes the first to settle.",
   "trap": "Expecting `finally` to receive or replace the value.",
   "drill": [
    "6406532128289",
    "6406531852197",
    "6406531852187",
    "6406531433184"
   ]
  },
  {
   "id": "async-function-execution-tracing",
   "concept": [
    "async-function-execution-tracing"
   ],
   "tone": 3,
   "title": "async and await",
   "spot": [
    "Async function execution tracing"
   ],
   "tiny": {
    "ask": "Two `await`s on 2 s and 3 s promises, both already started, take about",
    "answer": "3 s"
   },
   "trick": "An async function returns a promise, and await pauses only that function. Start together, then await: the time is the longest.",
   "trap": "Expecting the caller to wait without `await`.",
   "drill": [
    "6406531433182",
    "6406531043846",
    "6406531043841",
    "6406531040199"
   ]
  }
 ],
 "lookup": [
  [
   "What runs first",
   "Straight code first, then promise callbacks, then timers. Sync, then microtasks, then macrotasks.",
   "",
   "microtask-vs-macrotask-ordering"
  ],
  [
   "then, catch and finally",
   "A rejection skips to the next handler for it; a value returned from catch continues the chain. `Promise.all` rejects on the first failure; `race` takes the first to settle.",
   "",
   "promise-resolution-catch-and-finally"
  ],
  [
   "async and await",
   "An async function returns a promise, and await pauses only that function. Start together, then await: the time is the longest.",
   "",
   "async-function-execution-tracing"
  ]
 ]
};
  A.cheat["md2-dom-web"] = {
 "cards": [
  {
   "id": "event-bubbling-capturing-and-dom-apis",
   "concept": [
    "event-bubbling-capturing-and-dom-apis"
   ],
   "tone": 1,
   "title": "Events move through the tree",
   "spot": [
    "Event bubbling, capturing and DOM APIs"
   ],
   "tiny": {
    "ask": "Which stops a form from reloading the page?",
    "answer": "preventDefault()"
   },
   "trick": "An event is captured going down, then bubbles back up. Capture: outside to inside. Bubble: inside to outside.",
   "trap": "Confusing `target` with `currentTarget`.",
   "drill": [
    "6406531040205",
    "6406531040207",
    "6406531040204",
    "6406531040182"
   ]
  },
  {
   "id": "localstorage-and-sessionstorage-behavior",
   "concept": [
    "localstorage-and-sessionstorage-behavior"
   ],
   "tone": 2,
   "title": "Keeping data in the browser",
   "spot": [
    "localStorage and sessionStorage behavior"
   ],
   "tiny": {
    "ask": "After `setItem('a', {x: 1})`, `getItem('a')` is",
    "answer": "[object Object]"
   },
   "trick": "localStorage stays; sessionStorage ends with its tab. `Number()` before arithmetic.",
   "trap": "Adding to a stored number without converting it.",
   "drill": [
    "6406531043836",
    "6406531040191"
   ]
  },
  {
   "id": "es-modules-commonjs-and-script-tags",
   "concept": [
    "es-modules-commonjs-and-script-tags"
   ],
   "tone": 3,
   "title": "Loading code",
   "spot": [
    "ES modules, CommonJS and script tags"
   ],
   "tiny": {
    "ask": "When does a `defer` script run?",
    "answer": "after the HTML is parsed"
   },
   "trick": "Modules keep their names to themselves and share them with export and import. Named export: braces. Default: none.",
   "trap": "Using braces for a default export.",
   "drill": [
    "6406532128307",
    "6406531043842",
    "6406531040200"
   ]
  }
 ],
 "lookup": [
  [
   "Events move through the tree",
   "An event is captured going down, then bubbles back up. Capture: outside to inside. Bubble: inside to outside.",
   "",
   "event-bubbling-capturing-and-dom-apis"
  ],
  [
   "Keeping data in the browser",
   "localStorage stays; sessionStorage ends with its tab. `Number()` before arithmetic.",
   "",
   "localstorage-and-sessionstorage-behavior"
  ],
  [
   "Loading code",
   "Modules keep their names to themselves and share them with export and import. Named export: braces. Default: none.",
   "",
   "es-modules-commonjs-and-script-tags"
  ]
 ]
};
  A.cheat["md2-vue-core"] = {
 "cards": [
  {
   "id": "v-for-v-if-v-model-and-class-binding",
   "concept": [
    "v-for-v-if-v-model-and-class-binding"
   ],
   "tone": 1,
   "title": "Directives",
   "spot": [
    "v-for, v-if, v-model and class binding"
   ],
   "tiny": {
    "ask": "`:class=\"[big ? 'xl' : '', 'card']\"` with `big` false applies",
    "answer": "card"
   },
   "trick": "v-if adds or removes; v-show only hides; v-model binds both ways. `v-model` is a value binding plus an input event.",
   "trap": "Mixing up `v-if` and `v-show`.",
   "drill": [
    "6406532128312",
    "6406531433189",
    "6406531252583",
    "6406531231448"
   ]
  },
  {
   "id": "computed-caching-and-watch-behavior",
   "concept": [
    "computed-caching-and-watch-behavior"
   ],
   "tone": 2,
   "title": "computed and watch",
   "spot": [
    "Computed caching and watch behavior"
   ],
   "tiny": {
    "ask": "A template shows one computed twice. After one change it runs",
    "answer": "once"
   },
   "trick": "A computed value is cached until something it read changes. computed: a value. watch: a side effect.",
   "trap": "Using a watcher to return a value.",
   "drill": [
    "6406532128316",
    "6406532128315",
    "6406532128314",
    "6406531043853"
   ]
  },
  {
   "id": "lifecycle-execution-order-and-dom-access",
   "concept": [
    "lifecycle-execution-order-and-dom-access"
   ],
   "tone": 3,
   "title": "Lifecycle hooks",
   "spot": [
    "Lifecycle execution order and DOM access"
   ],
   "tiny": {
    "ask": "Which hook suits a first data request?",
    "answer": "created"
   },
   "trick": "created has data but no page element; mounted has both. `beforeCreate`: no data.",
   "trap": "Reading data in `beforeCreate`.",
   "drill": [
    "640653816642",
    "640653609056",
    "640653609034",
    "640653566388"
   ]
  }
 ],
 "lookup": [
  [
   "Directives",
   "v-if adds or removes; v-show only hides; v-model binds both ways. `v-model` is a value binding plus an input event.",
   "",
   "v-for-v-if-v-model-and-class-binding"
  ],
  [
   "computed and watch",
   "A computed value is cached until something it read changes. computed: a value. watch: a side effect.",
   "",
   "computed-caching-and-watch-behavior"
  ],
  [
   "Lifecycle hooks",
   "created has data but no page element; mounted has both. `beforeCreate`: no data.",
   "",
   "lifecycle-execution-order-and-dom-access"
  ]
 ]
};
  A.cheat["md2-vue-api"] = {
 "cards": [
  {
   "id": "fetch-requests-json-and-errors",
   "concept": [
    "fetch-requests-json-and-errors"
   ],
   "tone": 1,
   "title": "Asking a server",
   "spot": [
    "Fetch requests, JSON and errors"
   ],
   "tiny": {
    "ask": "To send JSON with `fetch` you set",
    "answer": "method, a JSON header and a string body"
   },
   "trick": "fetch resolves for any reply; check ok, then read the body. 200s succeed, 400s are the client's fault, 500s the server's.",
   "trap": "Expecting `catch` to see a 404.",
   "drill": [
    "6406532128295",
    "6406531043866",
    "640653816632",
    "640653697710"
   ]
  },
  {
   "id": "origin-checks-and-cors-headers",
   "concept": [
    "origin-checks-and-cors-headers"
   ],
   "tone": 2,
   "title": "Origins and CORS",
   "spot": [
    "Origin checks and CORS headers"
   ],
   "tiny": {
    "ask": "Who enforces CORS?",
    "answer": "the browser"
   },
   "trick": "An origin is scheme, host and port; other origins need the server's permission. The server grants, the browser enforces.",
   "trap": "Fixing CORS in the front end code.",
   "drill": [
    "6406532128303",
    "6406531852204",
    "6406531433174",
    "6406531252582"
   ]
  }
 ],
 "lookup": [
  [
   "Asking a server",
   "fetch resolves for any reply; check ok, then read the body. 200s succeed, 400s are the client's fault, 500s the server's.",
   "",
   "fetch-requests-json-and-errors"
  ],
  [
   "Origins and CORS",
   "An origin is scheme, host and port; other origins need the server's permission. The server grants, the browser enforces.",
   "",
   "origin-checks-and-cors-headers"
  ]
 ]
};
  A.cheat["md2-vue-adv"] = {
 "cards": [
  {
   "id": "props-flow-and-emit-communication",
   "concept": [
    "props-flow-and-emit-communication"
   ],
   "tone": 1,
   "title": "Props down, events up",
   "spot": [
    "Props flow and $emit communication"
   ],
   "tiny": {
    "ask": "`<item :n=\"total\">` passes",
    "answer": "the value of total"
   },
   "trick": "A parent passes data in; a child reports back with an event. Without `:` a prop is a plain string.",
   "trap": "Writing to a prop inside the child.",
   "drill": [
    "6406532128311",
    "6406531852186",
    "6406531852208",
    "6406531852206"
   ]
  },
  {
   "id": "route-matching-params-and-guards",
   "concept": [
    "route-matching-params-and-guards"
   ],
   "tone": 2,
   "title": "Routing",
   "spot": [
    "Route matching, params and guards"
   ],
   "tiny": {
    "ask": "Routes `*` then `/about`: visiting `/about` shows",
    "answer": "the * component"
   },
   "trick": "The first route that fits the path wins, so the catch all goes last. `$route` is where you are; `$router` moves you.",
   "trap": "Using `$router` to read params.",
   "drill": [
    "6406532128318",
    "6406532128291",
    "6406531852219",
    "6406531852218"
   ]
  },
  {
   "id": "default-named-and-scoped-slots",
   "concept": [
    "default-named-and-scoped-slots"
   ],
   "tone": 3,
   "title": "Slots",
   "spot": [
    "Default, named and scoped slots"
   ],
   "tiny": {
    "ask": "Two unnamed `<slot>` tags in one child show the content",
    "answer": "twice"
   },
   "trick": "A slot is a hole the parent fills; unfilled, it shows its own fallback. The child's template decides the order.",
   "trap": "Using child data without a scoped slot.",
   "drill": [
    "6406531433199",
    "6406531252584",
    "6406531231449",
    "6406531231438"
   ]
  }
 ],
 "lookup": [
  [
   "Props down, events up",
   "A parent passes data in; a child reports back with an event. Without `:` a prop is a plain string.",
   "",
   "props-flow-and-emit-communication"
  ],
  [
   "Routing",
   "The first route that fits the path wins, so the catch all goes last. `$route` is where you are; `$router` moves you.",
   "",
   "route-matching-params-and-guards"
  ],
  [
   "Slots",
   "A slot is a hole the parent fills; unfilled, it shows its own fallback. The child's template decides the order.",
   "",
   "default-named-and-scoped-slots"
  ]
 ]
};
  A.cheat["md2-vuex"] = {
 "cards": [
  {
   "id": "store-state-getters-and-mutations",
   "concept": [
    "store-state-getters-and-mutations"
   ],
   "tone": 1,
   "title": "The store",
   "spot": [
    "Store state, getters and mutations"
   ],
   "tiny": {
    "ask": "A getter is like",
    "answer": "a computed property of the store"
   },
   "trick": "State is read through getters and changed only by mutations. Mutations are synchronous.",
   "trap": "Changing state directly from a component.",
   "drill": [
    "6406531852194",
    "6406531433192",
    "6406531040194",
    "640653816641"
   ]
  },
  {
   "id": "action-dispatch-and-async-flow",
   "concept": [
    "action-dispatch-and-async-flow"
   ],
   "tone": 2,
   "title": "Actions",
   "spot": [
    "Action dispatch and async flow"
   ],
   "tiny": {
    "ask": "Where does a server call belong?",
    "answer": "an action"
   },
   "trick": "Actions may wait, then commit. dispatch → action → commit → mutation → state.",
   "trap": "Writing state inside an action.",
   "drill": [
    "6406532128290",
    "6406531252580",
    "6406531231445",
    "6406531043848"
   ]
  },
  {
   "id": "mapstate-getters-mutations-actions",
   "concept": [
    "mapstate-getters-mutations-actions"
   ],
   "tone": 3,
   "title": "Helpers",
   "spot": [
    "mapState/Getters/Mutations/Actions"
   ],
   "tiny": {
    "ask": "`...mapState(['cart'])` lets the template use",
    "answer": "cart"
   },
   "trick": "The map helpers return objects that you spread into the component. computed: state and getters.",
   "trap": "Forgetting the `...`.",
   "drill": [
    "6406531252589"
   ]
  }
 ],
 "lookup": [
  [
   "The store",
   "State is read through getters and changed only by mutations. Mutations are synchronous.",
   "",
   "store-state-getters-and-mutations"
  ],
  [
   "Actions",
   "Actions may wait, then commit. dispatch → action → commit → mutation → state.",
   "",
   "action-dispatch-and-async-flow"
  ],
  [
   "Helpers",
   "The map helpers return objects that you spread into the component. computed: state and getters.",
   "",
   "mapstate-getters-mutations-actions"
  ]
 ]
};
  A.cheat["md2-auth-api"] = {
 "cards": [
  {
   "id": "http-methods-and-api-semantics",
   "concept": [
    "http-methods-and-api-semantics"
   ],
   "tone": 1,
   "title": "HTTP and REST",
   "spot": [
    "HTTP methods and API semantics"
   ],
   "tiny": {
    "ask": "Which status means logged in but not allowed?",
    "answer": "403"
   },
   "trick": "GET reads, POST creates, PUT replaces, PATCH edits, DELETE removes. 201 created, 204 no content.",
   "trap": "Putting verbs in URLs.",
   "drill": [
    "6406531852196",
    "6406531433205",
    "6406531433204",
    "6406531423336"
   ]
  },
  {
   "id": "jwt-issuance-expiry-and-verification",
   "concept": [
    "jwt-issuance-expiry-and-verification"
   ],
   "tone": 2,
   "title": "JSON Web Tokens",
   "spot": [
    "JWT issuance, expiry and verification"
   ],
   "tiny": {
    "ask": "Why is JWT login called stateless?",
    "answer": "The server need not store a session"
   },
   "trick": "A JWT is header.payload.signature, signed by the server and sent with each request. `@jwt_required()` refuses a missing token with 401.",
   "trap": "Putting secrets in the payload.",
   "drill": [
    "6406532128308",
    "6406532128309",
    "6406532128300",
    "6406532128292"
   ]
  },
  {
   "id": "auth-guards-cookies-and-vulnerabilities",
   "concept": [
    "auth-guards-cookies-and-vulnerabilities"
   ],
   "tone": 3,
   "title": "Cookies and attacks",
   "spot": [
    "Auth guards, cookies and vulnerabilities"
   ],
   "tiny": {
    "ask": "Which keeps a cookie away from page scripts?",
    "answer": "HttpOnly"
   },
   "trick": "XSS runs your page's trust on an attacker's script; CSRF borrows your cookies for a forged request. Guard routes on the server, not only in the router.",
   "trap": "Trusting a check made only in the browser.",
   "drill": [
    "6406531852201",
    "6406531852189",
    "6406531852188",
    "6406531433190"
   ]
  }
 ],
 "lookup": [
  [
   "HTTP and REST",
   "GET reads, POST creates, PUT replaces, PATCH edits, DELETE removes. 201 created, 204 no content.",
   "",
   "http-methods-and-api-semantics"
  ],
  [
   "JSON Web Tokens",
   "A JWT is header.payload.signature, signed by the server and sent with each request. `@jwt_required()` refuses a missing token with 401.",
   "",
   "jwt-issuance-expiry-and-verification"
  ],
  [
   "Cookies and attacks",
   "XSS runs your page's trust on an attacker's script; CSRF borrows your cookies for a forged request. Guard routes on the server, not only in the router.",
   "",
   "auth-guards-cookies-and-vulnerabilities"
  ]
 ]
};
  A.cheat["md2-jobs-perf"] = {
 "cards": [
  {
   "id": "celery-redis-and-task-queues",
   "concept": [
    "celery-redis-and-task-queues"
   ],
   "tone": 1,
   "title": "Background tasks",
   "spot": [
    "Celery, Redis and task queues"
   ],
   "tiny": {
    "ask": "`apply_async(countdown=10)` means",
    "answer": "a worker runs it after 10 s"
   },
   "trick": "The web app queues a task, a broker holds it, a worker runs it. Broker carries tasks; backend keeps results.",
   "trap": "Expecting `delay()` to return the answer.",
   "drill": [
    "6406531852209",
    "6406531852193",
    "6406531852195",
    "6406531852191"
   ]
  },
  {
   "id": "caching-pwa-and-optimization",
   "concept": [
    "caching-pwa-and-optimization"
   ],
   "tone": 2,
   "title": "Caching and speed",
   "spot": [
    "Caching, PWA and optimization"
   ],
   "tiny": {
    "ask": "Which may a shared cache store safely?",
    "answer": "a public logo"
   },
   "trick": "Keep an answer for a while so it is not worked out again. First call slow, hits fast.",
   "trap": "Thinking a cache hit renews the timeout.",
   "drill": [
    "6406532128299",
    "6406531852213",
    "6406531852212",
    "6406531852211"
   ]
  },
  {
   "id": "server-sent-events-and-webhooks",
   "concept": [
    "server-sent-events-and-webhooks"
   ],
   "tone": 3,
   "title": "Pushing news",
   "spot": [
    "Server-sent events and webhooks"
   ],
   "tiny": {
    "ask": "Who starts a webhook call?",
    "answer": "the server where the event happens"
   },
   "trick": "SSE pushes server to browser; a web socket talks both ways; a webhook is server to server. Short poll: ask and leave. Long poll: the server holds the reply.",
   "trap": "Calling a webhook two way or live in the page.",
   "drill": [
    "6406532128306",
    "6406532128305",
    "6406531852203",
    "6406531433193"
   ]
  },
  {
   "id": "branching-merging-and-commits",
   "concept": [
    "branching-merging-and-commits"
   ],
   "tone": 4,
   "title": "Git branches",
   "spot": [
    "Branching, merging and commits"
   ],
   "tiny": {
    "ask": "Which command stages a file?",
    "answer": "git add"
   },
   "trick": "git merge brings the named branch into the one you are on. Stage, then commit.",
   "trap": "Merging from the wrong branch.",
   "drill": [
    "6406532128310",
    "6406531852190"
   ]
  }
 ],
 "lookup": [
  [
   "Background tasks",
   "The web app queues a task, a broker holds it, a worker runs it. Broker carries tasks; backend keeps results.",
   "",
   "celery-redis-and-task-queues"
  ],
  [
   "Caching and speed",
   "Keep an answer for a while so it is not worked out again. First call slow, hits fast.",
   "",
   "caching-pwa-and-optimization"
  ],
  [
   "Pushing news",
   "SSE pushes server to browser; a web socket talks both ways; a webhook is server to server. Short poll: ask and leave. Long poll: the server holds the reply.",
   "",
   "server-sent-events-and-webhooks"
  ],
  [
   "Git branches",
   "git merge brings the named branch into the one you are on. Stage, then commit.",
   "",
   "branching-merging-and-commits"
  ]
 ]
};
})(APP);
