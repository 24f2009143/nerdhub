#!/bin/sh
# The suites that npm run gate leaves out: real Chrome and Python, only those that the change needs.
#
#   sh tools/verify-nerdhub.sh                       same as --fast
#   sh tools/verify-nerdhub.sh --fast [--base REF]   what differs from origin/main (or REF: the parent branch, in a stack), in both repositories
#   sh tools/verify-nerdhub.sh --scope=mlf-et,hub    these, changed or not: a subject, an exam, hub, engine, study
#   sh tools/verify-nerdhub.sh --full                the gate and every suite of every subject: before a release
#   ... --list                                       only say what would run      ... --no-browser   Python only
#   ... --again                                      also the suites whose pass still stands
#
# A suite that passed is not run again while every file it read is as it was (tools/lib/verify-passes.js), so a run that was stopped goes
# on where it was, and after a fix only what the fix reaches runs. --full runs everything.
#
# --fast and --scope try each screen size and each theme once; --full tries them in every combination (tests/pace.js).
# Python: java mlf mlt pdsa use $NERDHUB_PY (default ~/dev/.venvs/nerdhub-checks, see tools/requirements-checks.txt); mad1 uses mad1/tests/.venv,
# and where that was never made its suites are listed as NOT RUN with the command that makes it.
# Question banks: $NERDHUB_BANKS (default ~/dev/nerdhub-sources/banks), $JAVA_BANK. A bank that is not here is listed as NOT RUN.
# $VERIFY_LANES suites at once (default: the slots of slotchrome, else up to 3; leave it alone: slotchrome
# already holds browsers back when memory is short), $STEP_TIMEOUT seconds each, logs in $VERIFY_LOGS.
# Not here: Firestore rules tests (cd tools/rules-test && npm test) and the live video checks (check_videos.py).
[ -d /opt/homebrew/bin ] && PATH="/opt/homebrew/bin:$PATH" && export PATH
major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
[ "$major" -ge 22 ] 2>/dev/null || { echo "Node 22 or newer is needed (found: $(node -v 2>/dev/null || echo none))"; exit 2; }
exec node "$(dirname "$0")/verify.mjs" "$@"
