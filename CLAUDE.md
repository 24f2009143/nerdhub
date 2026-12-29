# NerdHub operating router

Start with the current request and its permissions. Respect the read/write boundary.
Use this file to find the owner of a rule. Do not use staging reports as instructions.

## Choose a task
- Product goals, study priorities and first-visit intent → [PRODUCT.md](PRODUCT.md)
- Tokens, visual language, motion, accessibility and phone rules → [DESIGN.md](DESIGN.md)
- Engine routes, storage, adapters and runtime behavior → [engine/v1/README.md](engine/v1/README.md)
- Lesson, clip, board, solution and assessment fields → [tools/banks/README.md](tools/banks/README.md)
- Live, planned and exempt capabilities → [manifest](tools/features/manifest.json) and [validator](tools/features/check.js)
- Coverage targets and active checks → [tiers](tools/lib/tiers.js) and [gate](tools/gate.mjs)
- Catalog and route truth → [catalog.json](catalog.json) and [tools/lib/catalog.js](tools/lib/catalog.js)
- Test scope and brokered browser runner → [tests/README.md](tests/README.md). Release pin → [packs lock](tools/packs-lock.mjs)
- Public onboarding, contribution policy and review process → [CONTRIBUTING.md](CONTRIBUTING.md)
- Public overview and builds → [README.md](README.md)
- Vulnerability reporting, data boundaries and privacy → [SECURITY.md](SECURITY.md)
- Private pack ownership and pins → ../nerdhub-packs/README.md
- Private source custody and ingestion → ../nerdhub-sources/README.md

## Resolve disagreement
- Compare the governing spec with the actual reader, producer and gate checks.
- Treat a mismatch as a defect. Do not silently lower the expected coverage.
- Resolve subject and exam through the catalog, then inspect the effective topic owner.
- Keep banks, private papers, answers, review evidence and credentials out of public source.
- Fix generated artifacts at their source. Preserve saved IDs and keep the reserved paper out of study material.
- Never copy staged trees over current work based on a dated report.
- Work on a branch. Run affected tests, `npm run gate` and UI checks where applicable. Never push without authorization.
- Use only the verification evidence available. Distinguish skipped, failed and untested.
- Report affected routes, coverage changes, exceptions and unresolved risks.

## Keep this router small
One owner per rule. Put examples beside their validator.
Link new behavior to its owner and test. Never paste generated counts here.
