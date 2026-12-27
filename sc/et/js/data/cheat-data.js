(function (A) {
  A.cheat = A.cheat || {};
  A.cheat["sc-files"] = {
 "cards": [
  {
   "id": "inodes-hard-links-and-symlinks",
   "concept": [
    "inodes-hard-links-and-symlinks"
   ],
   "tone": 1,
   "title": "Count names for one inode",
   "spot": [
    "Inodes, hard links and symlinks"
   ],
   "tiny": {
    "ask": "A file oak has one name. Add hard link elm and symlink ash pointing to oak. Remove oak. Which other name still reads the bytes?",
    "answer": "elm"
   },
   "trick": "A hard link adds a name to the same inode. A symbolic link stores a path.",
   "trap": "Ash still points to the missing path.",
   "drill": [
    "640653358550",
    "640653356373",
    "640653356379",
    "640653454857"
   ]
  },
  {
   "id": "octal-and-symbolic-file-permissions",
   "concept": [
    "octal-and-symbolic-file-permissions"
   ],
   "tone": 2,
   "title": "Choose the permission class",
   "spot": [
    "Octal and symbolic file permissions"
   ],
   "tiny": {
    "ask": "A regular file has mode 641. Can its owner execute it directly?",
    "answer": "No"
   },
   "trick": "Use the owner bits first for the owner, then group for a matching group, otherwise others. Add read 4, write 2 and execute 1.",
   "trap": "The owner cannot borrow the execute bit from others.",
   "drill": [
    "640653358559",
    "6406531230923",
    "640653357372"
   ]
  }
 ],
 "lookup": [
  [
   "Count names for one inode",
   "A hard link adds a name to the same inode. A symbolic link stores a path.",
   "",
   "inodes-hard-links-and-symlinks"
  ],
  [
   "Choose the permission class",
   "Use the owner bits first for the owner, then group for a matching group, otherwise others. Add read 4, write 2 and execute 1.",
   "",
   "octal-and-symbolic-file-permissions"
  ]
 ]
};
  A.cheat["sc-env"] = {
 "cards": [
  {
   "id": "path-lookup-and-execution-permissions",
   "concept": [
    "path-lookup-and-execution-permissions"
   ],
   "tone": 1,
   "title": "Find the executable",
   "spot": [
    "PATH lookup and execution permissions"
   ],
   "tiny": {
    "ask": "PATH is /a:/b and both contain executable lime. From /b, which file does lime run?",
    "answer": "/a/lime"
   },
   "trick": "A command with a slash names a path. For an external command without one the shell searches PATH in order.",
   "trap": "The current directory gets no automatic priority.",
   "drill": [
    "640653358564",
    "640653356385",
    "640653816279",
    "640653815244"
   ]
  },
  {
   "id": "environment-variable-export-and-child-scope",
   "concept": [
    "environment-variable-export-and-child-scope"
   ],
   "tone": 2,
   "title": "Follow the child environment",
   "spot": [
    "Environment variable export and child scope"
   ],
   "tiny": {
    "ask": "Export shade=red. A child shell sets shade=blue and exits. What does the parent see?",
    "answer": "red"
   },
   "trick": "Export marks a variable for inheritance. A child receives a copy when it starts.",
   "trap": "A new process has its own variable storage.",
   "drill": [
    "6406531404963",
    "6406531862195"
   ]
  }
 ],
 "lookup": [
  [
   "Find the executable",
   "A command with a slash names a path. For an external command without one the shell searches PATH in order.",
   "",
   "path-lookup-and-execution-permissions"
  ],
  [
   "Follow the child environment",
   "Export marks a variable for inheritance. A child receives a copy when it starts.",
   "",
   "environment-variable-export-and-child-scope"
  ]
 ]
};
  A.cheat["sc-pipes"] = {
 "cards": [
  {
   "id": "cut-tr-sort-uniq-and-slicing-pipelines",
   "concept": [
    "cut-tr-sort-uniq-and-slicing-pipelines"
   ],
   "tone": 1,
   "title": "Count runs versus values",
   "spot": [
    "cut, tr, sort, uniq and slicing pipelines"
   ],
   "tiny": {
    "ask": "The lines are k, m, k, k. How many lines leave uniq?",
    "answer": "3"
   },
   "trick": "uniq merges adjacent repeats. Sorting makes equal lines neighbours.",
   "trap": "The middle m breaks the first run.",
   "drill": [
    "640653358567",
    "640653696067",
    "6406531852396",
    "6406532126047"
   ]
  },
  {
   "id": "i-o-redirection-and-exit-status-chaining",
   "concept": [
    "i-o-redirection-and-exit-status-chaining"
   ],
   "tone": 2,
   "title": "Freeze a descriptor copy",
   "spot": [
    "I/O redirection and exit-status chaining"
   ],
   "tiny": {
    "ask": "A tool runs with 2>&1 >log from a terminal. Where do errors go?",
    "answer": "terminal"
   },
   "trick": "Redirections apply left to right. Duplicating a descriptor copies its current destination.",
   "trap": "A copy does not follow later changes to the original.",
   "drill": [
    "640653356386",
    "640653903980",
    "6406531862191",
    "6406531852398"
   ]
  }
 ],
 "lookup": [
  [
   "Count runs versus values",
   "uniq merges adjacent repeats. Sorting makes equal lines neighbours.",
   "",
   "cut-tr-sort-uniq-and-slicing-pipelines"
  ],
  [
   "Freeze a descriptor copy",
   "Redirections apply left to right. Duplicating a descriptor copies its current destination.",
   "",
   "i-o-redirection-and-exit-status-chaining"
  ]
 ]
};
  A.cheat["sc-find"] = {
 "cards": [
  {
   "id": "find-filtering-and-grep-pipelines",
   "concept": [
    "find-filtering-and-grep-pipelines"
   ],
   "tone": 1,
   "title": "Filter paths in stages",
   "spot": [
    "find filtering and grep pipelines"
   ],
   "tiny": {
    "ask": "Search for regular files named '*.log'. There is a directory x.log and a file y.log. Which survives?",
    "answer": "y.log only"
   },
   "trick": "Quote the glob so find receives it. Adjacent tests must all pass.",
   "trap": "A suffix says nothing about the file type.",
   "drill": [
    "640653358561",
    "6406531862184",
    "6406532126058",
    "640653357374"
   ]
  },
  {
   "id": "find-with-xargs-and-head",
   "concept": [
    "find-with-xargs-and-head"
   ],
   "tone": 2,
   "title": "Batch arguments",
   "spot": [
    "find with xargs and head"
   ],
   "tiny": {
    "ask": "Five simple names feed xargs -n 2 echo tag. How many calls?",
    "answer": "3"
   },
   "trick": "With short inputs xargs -n limits arguments read per invocation. Fixed arguments do not consume that quota.",
   "trap": "The fixed tag is repeated each time.",
   "drill": [
    "640653566221",
    "640653566222",
    "640653563957",
    "640653563958"
   ]
  }
 ],
 "lookup": [
  [
   "Filter paths in stages",
   "Quote the glob so find receives it. Adjacent tests must all pass.",
   "",
   "find-filtering-and-grep-pipelines"
  ],
  [
   "Batch arguments",
   "With short inputs xargs -n limits arguments read per invocation. Fixed arguments do not consume that quota.",
   "",
   "find-with-xargs-and-head"
  ]
 ]
};
  A.cheat["sc-procs"] = {
 "cards": [
  {
   "id": "cron-expression-schedule-matching",
   "concept": [
    "cron-expression-schedule-matching"
   ],
   "tone": 1,
   "title": "Expand a cron field",
   "spot": [
    "Cron expression schedule matching"
   ],
   "tiny": {
    "ask": "How often does */20 8 * * 2 fire on an ordinary Tuesday?",
    "answer": "3 times"
   },
   "trick": "Read minute, hour, day of month, month and weekday. A step repeats within its own field.",
   "trap": "Minute sixty belongs to the next hour.",
   "drill": [
    "640653358566",
    "640653356387",
    "640653454859",
    "640653451460"
   ]
  },
  {
   "id": "background-jobs-pids-and-kill-signals",
   "concept": [
    "background-jobs-pids-and-kill-signals"
   ],
   "tone": 2,
   "title": "Track background completion",
   "spot": [
    "Background jobs, PIDs and kill signals"
   ],
   "tiny": {
    "ask": "A child prints pine then exits. The parent waits for it then prints fir. Which comes first?",
    "answer": "pine"
   },
   "trick": "An ampersand permits the shell to continue. Waiting for a specific child blocks until that child finishes.",
   "trap": "Starting first alone cannot guarantee finishing first.",
   "drill": [
    "640653356384",
    "640653816276",
    "640653903979",
    "640653815241"
   ]
  }
 ],
 "lookup": [
  [
   "Expand a cron field",
   "Read minute, hour, day of month, month and weekday. A step repeats within its own field.",
   "",
   "cron-expression-schedule-matching"
  ],
  [
   "Track background completion",
   "An ampersand permits the shell to continue. Waiting for a specific child blocks until that child finishes.",
   "",
   "background-jobs-pids-and-kill-signals"
  ]
 ]
};
  A.cheat["sc-regex"] = {
 "cards": [
  {
   "id": "ere-anchors-classes-and-alternation",
   "concept": [
    "ere-anchors-classes-and-alternation"
   ],
   "tone": 1,
   "title": "Bind both anchors",
   "spot": [
    "ERE anchors, classes and alternation"
   ],
   "tiny": {
    "ask": "Does ^(red|blue)$ match redwood?",
    "answer": "No"
   },
   "trick": "In an extended regular expression, parentheses keep alternatives inside the same anchors.",
   "trap": "A prefix match fails the end test.",
   "drill": [
    "640653358558",
    "6406531230926",
    "640653454865",
    "640653451466"
   ]
  },
  {
   "id": "grep-inside-conditionals-and-pipelines",
   "concept": [
    "grep-inside-conditionals-and-pipelines"
   ],
   "tone": 2,
   "title": "Separate lines from matches",
   "spot": [
    "grep inside conditionals and pipelines"
   ],
   "tiny": {
    "ask": "Two lines read tea tea and coffee. What does grep -c tea print?",
    "answer": "1"
   },
   "trick": "grep -c counts selected lines. grep -o prints each nonempty match separately.",
   "trap": "A repeated word still lives on one line.",
   "drill": [
    "640653566223",
    "640653903975",
    "6406531862196",
    "6406531852402"
   ]
  }
 ],
 "lookup": [
  [
   "Bind both anchors",
   "In an extended regular expression, parentheses keep alternatives inside the same anchors.",
   "",
   "ere-anchors-classes-and-alternation"
  ],
  [
   "Separate lines from matches",
   "grep -c counts selected lines. grep -o prints each nonempty match separately.",
   "",
   "grep-inside-conditionals-and-pipelines"
  ]
 ]
};
  A.cheat["sc-sed"] = {
 "cards": [
  {
   "id": "sed-substitution-flags-and-cleaning",
   "concept": [
    "sed-substitution-flags-and-cleaning"
   ],
   "tone": 1,
   "title": "Walk a substitution",
   "spot": [
    "sed substitution flags and cleaning"
   ],
   "tiny": {
    "ask": "Apply s/o/a/ to moon. What is printed?",
    "answer": "maon"
   },
   "trick": "sed starts a fresh pattern space for each ordinary input line. A substitution without g stops after the first match per line.",
   "trap": "A single replacement leaves the second o intact.",
   "drill": [
    "640653356375",
    "6406531230922",
    "640653563966",
    "640653611860"
   ]
  },
  {
   "id": "sed-line-addressing-and-deletion",
   "concept": [
    "sed-line-addressing-and-deletion"
   ],
   "tone": 2,
   "title": "Count implicit prints",
   "spot": [
    "sed line addressing and deletion"
   ],
   "tiny": {
    "ask": "For input u then v, how many lines come from sed '2p'?",
    "answer": "3"
   },
   "trick": "sed normally prints at the end of a cycle. The p command also prints immediately.",
   "trap": "Explicit printing leaves automatic printing enabled.",
   "drill": [
    "640653903984",
    "640653697802",
    "640653696071",
    "640653696073"
   ]
  }
 ],
 "lookup": [
  [
   "Walk a substitution",
   "sed starts a fresh pattern space for each ordinary input line. A substitution without g stops after the first match per line.",
   "",
   "sed-substitution-flags-and-cleaning"
  ],
  [
   "Count implicit prints",
   "sed normally prints at the end of a cycle. The p command also prints immediately.",
   "",
   "sed-line-addressing-and-deletion"
  ]
 ]
};
  A.cheat["sc-awk"] = {
 "cards": [
  {
   "id": "awk-arrays-grouping-and-summary-stats",
   "concept": [
    "awk-arrays-grouping-and-summary-stats"
   ],
   "tone": 1,
   "title": "Accumulate by key",
   "spot": [
    "AWK arrays, grouping and summary stats"
   ],
   "tiny": {
    "ask": "Add the second field by label for p 4, q 8, p 3. What is p at END?",
    "answer": "7"
   },
   "trick": "An unseen awk array element acts like zero in addition. Repeated keys update their own total.",
   "trap": "A grand total merges unrelated keys.",
   "drill": [
    "6406531230920",
    "6406531230928",
    "640653454869",
    "640653454870"
   ]
  },
  {
   "id": "awk-fnr-nr-joins-and-file-switching",
   "concept": [
    "awk-fnr-nr-joins-and-file-switching"
   ],
   "tone": 2,
   "title": "Spot a file boundary",
   "spot": [
    "AWK FNR==NR joins and file switching"
   ],
   "tiny": {
    "ask": "The first file has three records. On the first line of file two, what is NR minus FNR?",
    "answer": "3"
   },
   "trick": "NR counts all records and FNR restarts per file. Compare them before any next statement.",
   "trap": "Only the per-file counter resets.",
   "drill": [
    "640653356370",
    "640653566234",
    "640653563970",
    "640653609579"
   ]
  }
 ],
 "lookup": [
  [
   "Accumulate by key",
   "An unseen awk array element acts like zero in addition. Repeated keys update their own total.",
   "",
   "awk-arrays-grouping-and-summary-stats"
  ],
  [
   "Spot a file boundary",
   "NR counts all records and FNR restarts per file. Compare them before any next statement.",
   "",
   "awk-fnr-nr-joins-and-file-switching"
  ]
 ]
};
  A.cheat["sc-scripting"] = {
 "cards": [
  {
   "id": "for-while-loop-and-read-tracing",
   "concept": [
    "for-while-loop-and-read-tracing"
   ],
   "tone": 1,
   "title": "Follow a loop update",
   "spot": [
    "for/while loop and read tracing"
   ],
   "tiny": {
    "ask": "Start i at 2. While i is below 9 print i then add 3. What prints last?",
    "answer": "8"
   },
   "trick": "Record the value at the test, at the print and after the update separately.",
   "trap": "The final stored value never reaches the print.",
   "drill": [
    "640653356372",
    "640653563960",
    "640653563959",
    "640653816275"
   ]
  },
  {
   "id": "bash-string-array-expansion-and-arithmetic",
   "concept": [
    "bash-string-array-expansion-and-arithmetic"
   ],
   "tone": 2,
   "title": "Keep array boundaries",
   "spot": [
    "Bash string/array expansion and arithmetic"
   ],
   "tiny": {
    "ask": "An array contains 'ice tea' and 'mint'. How many arguments does quoted @ supply?",
    "answer": "2"
   },
   "trick": "Double-quoted array expansion with @ preserves one argument per element. Quoted star joins using the first IFS character.",
   "trap": "The internal space stays inside its element.",
   "drill": [
    "640653454858",
    "640653454861",
    "640653454868",
    "640653451459"
   ]
  }
 ],
 "lookup": [
  [
   "Follow a loop update",
   "Record the value at the test, at the print and after the update separately.",
   "",
   "for-while-loop-and-read-tracing"
  ],
  [
   "Keep array boundaries",
   "Double-quoted array expansion with @ preserves one argument per element. Quoted star joins using the first IFS character.",
   "",
   "bash-string-array-expansion-and-arithmetic"
  ]
 ]
};
  A.cheat["sc-tools"] = {
 "cards": [
  {
   "id": "git-status-and-staging-state",
   "concept": [
    "git-status-and-staging-state"
   ],
   "tone": 1,
   "title": "Read the staging area",
   "spot": [
    "Git status and staging state"
   ],
   "tiny": {
    "ask": "A tracked page changes from v1 to v2, is staged, then edited to v3. What will a plain commit save?",
    "answer": "v2"
   },
   "trick": "Compare HEAD to the index for staged changes, then the index to the working tree for unstaged changes.",
   "trap": "Editing does not refresh the index.",
   "drill": [
    "640653358562",
    "640653356374",
    "640653357375"
   ]
  },
  {
   "id": "makefile-targets-and-dependency-tracing",
   "concept": [
    "makefile-targets-and-dependency-tracing"
   ],
   "tone": 2,
   "title": "Walk build dependencies",
   "spot": [
    "Makefile targets and dependency tracing"
   ],
   "tiny": {
    "ask": "report depends on chart and notes. Timestamps are report 7, chart 4, notes 9. Does report rebuild?",
    "answer": "Yes"
   },
   "trick": "Make checks prerequisites before their target. A newer prerequisite makes an ordinary existing target stale.",
   "trap": "One newer input suffices.",
   "drill": [
    "6406531423632",
    "6406532126059"
   ]
  }
 ],
 "lookup": [
  [
   "Read the staging area",
   "Compare HEAD to the index for staged changes, then the index to the working tree for unstaged changes.",
   "",
   "git-status-and-staging-state"
  ],
  [
   "Walk build dependencies",
   "Make checks prerequisites before their target. A newer prerequisite makes an ordinary existing target stale.",
   "",
   "makefile-targets-and-dependency-tracing"
  ]
 ]
};
}(window.APP));
