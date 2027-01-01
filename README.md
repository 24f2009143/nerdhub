# NerdHub

`KB—001` · Drop 01 · an independent study studio by Krishn Bhagat

**Past papers, taken apart.**
[nerdhub.tech](https://nerdhub.tech/) is a study engine for the IIT Madras BS in Data Science. Free, no sign-up, unofficial.

An old exam paper is a schematic. NerdHub reads it that way: what gets asked, how often, what each question is built from, and where the official key is wrong.

> **Independence notice:** NerdHub is an independent, community-built open-source project. It is **not affiliated with, sponsored by, or endorsed by IIT Madras**. No institutional past exam papers or third-party scraped question banks are stored in this repository.

## Receipts

Counted from the build of 31 December 2026.

| Figure | What it counts |
| ---: | --- |
| **20** | IIT Madras BS subjects |
| **11,076** | past questions, sorted by topic and answered |
| **79%** | of the marks on the newest End Term papers had an earlier match: 973 questions, each matched by hand |
| **245** | past questions where the official key is wrong or leaves out a right answer, each with a short proof in the [Key Ledger](https://nerdhub.tech/key-ledger/) |
| **120** | direct console routes: 20 subjects × Study, 24h Panic, PYQ Proof, Cheat sheet, Practice, Notes |

Past weight is no promise about the next paper. The newest paper is held back for the timed mock.

## The instrument

| Plate | What it does |
| --- | --- |
| **Lessons you can step** | Where an idea moves, the picture moves: a pointer jumps, a boundary tilts, a shortest path grows. Forwards and back. |
| **Prerequisite maps** | End Term topics drawn in the order they depend on each other. Trace what comes before and what it unlocks. |
| **PYQ Proof** | How much of the newest paper had been asked before, mark by mark. |
| **PYQ Analysis** | Each topic drawn as wide as its past marks. |
| **24h Panic** | Where the marks have been, what goes wrong, the methods, the newest papers. In that order. |
| **Cheat sheets that ask back** | Each rule beside its worked example. Hide the answers and the sheet tests you. |
| **OPPE lab** | Original Python problems with visual dry runs and timed sets, run in the browser with Pyodide. PDSA is the starter set. |

Each subject gets its own visual model: a topic graph for PDSA, pen-blue source notes for MLT, request and response for MAD 1, matrices drawn before the algebra for MLF, stack and heap for Java.

## Construction

- Plain HTML, CSS and JavaScript. No UI framework, and `package.json` lists no dependencies.
- Signed out by default. Progress stays in your browser (**Move your progress** on `/` exports it), and a page you have opened keeps working offline.
- Google sign-in for sync is optional. The AI doubt drawer uses your own key, kept in your browser.
- [The catalog](catalog.json) is the only list of subjects and exams. [The catalog reader](tools/lib/catalog.js) resolves routes, and the [tier checks](tools/lib/tiers.js) report where content falls short of its teaching target.

## Build it

The public repository builds and runs on its own. Production adds private question packs at deploy time.

**Standalone, no secrets.** You get the engine, the original lessons, the visual assets, the OPPE sandbox and a public search index. Past questions need the packs.

```sh
npm run build:oss
python3 -m http.server -d dist 8123 --bind 127.0.0.1
```

**Hybrid, packs injected at build time.** This generates every study page, the guide and the sitemap, locks the newest paper out of search and runs the deploy gate (`tools/lib/check-public.js`). The same pass (`tools/lib/seo-build.js`) writes the solved archive under `/pyq/` (`tools/lib/taxonomy.js`) and the study guides under `/study-plan/`, `/<subject>/syllabus/`, `/qualifier/preparation/`, `/projects/` and `/exam-day/` (`tools/lib/intent.js`); the public-only build has neither.

```sh
# Local pack folder
NERDHUB_PACKS_DIR=../nerdhub-packs npm run build:hybrid

# Cloudflare Pages (CI secret)
# Env vars: NERDHUB_PACKS_REPO=owner/nerdhub-packs, NERDHUB_PACKS_TOKEN=<read-only PAT>
npm run build:hybrid
```

## Check and ship

```sh
npm run gate                  # every check that needs no browser, as a PASS/FAIL table (CI runs this too)
node tools/ship.mjs mlf-q1    # one exam: validate, emit, study pages, search and sitemap, then the gate (needs the packs)
```

After editing `catalog.json`, run `node tools/entries.js write`.

## Contribute

Original lessons and OPPE problems are welcome: start with [CONTRIBUTING.md](CONTRIBUTING.md). The [operating router](CLAUDE.md) points each task at its governing files. Report vulnerabilities as set out in [SECURITY.md](SECURITY.md). Dual licensed: **MIT** for code, **CC BY-SA 4.0** for original educational content. See [LICENSE](LICENSE).

## Colophon

Designed, written and set by [Krishn Bhagat](https://krishnbhagat.dev/) on an 8GB Mac. Bugs, data deletion and Key Ledger errata: [support@nerdhub.tech](mailto:support@nerdhub.tech). Studio, sponsors and partnerships: [founder@nerdhub.tech](mailto:founder@nerdhub.tech).
