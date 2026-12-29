# Contributing to NerdHub

Thank you for helping build free, open, visual study tools for learners!

## Content Policy (Important)

- **Original content only:** Submit only lessons, diagrams, explanations, and practice problems you authored yourself (licensed under **CC BY-SA 4.0**).
- **No past exam papers or scraped banks:** Do NOT open PRs containing copyrighted institutional exam papers, official answer keys, or problems copied from third-party websites.

## Local Setup

Use the Node version in `.node-version` and Python 3:

```sh
npm run build:oss
python3 -m http.server -d dist 8123 --bind 127.0.0.1
```

## Adding an original lesson

Read the [study principles](PRODUCT.md) and the [lesson format and examples](tools/banks/README.md#available-blocks-and-visuals).
Check the [step sequence](tools/banks/README.md#a-lesson-in-steps) and the [renderer](engine/v1/surfaces/_blocks.js) for the block you need.
Identify the source through the course's `site.json`. Preserve saved IDs and keep the newest paper out of teaching material, including paraphrases.
Change the source or generator. Never edit emitted lesson files by hand. If the source is private, propose an original example for review without copying private data here.

## Adding an original OPPE problem

Use [the starter bank](oppe/bank.json) and its [executable checks](oppe/tests/bank.test.mjs) as the example.
Keep a unique ID and three distinct input cases with verified outputs. Set `source` to `original:nerdhub-oss`.
A position in a set cannot identify a worked program. Only attach a reviewed reference by problem ID.

## Before Opening a PR

1. Install the linter once with `npm ci --prefix tools/lint`. Start a topic branch and run the affected tests.
2. Run `NERDHUB_PACKS_DIR= npm run gate` for the public checkout. Report skipped checks separately. With matching private packs, also run `npm run gate`.
3. For UI changes, follow the [browser checks](tests/README.md). Keep private material, secrets and third-party exam images out of the diff and public test logs.
