# Feature contract

Run `node tools/features/check.js` to check intent and registrations. The gate also checks both builds. Public checks have no private denominator. Hybrid evidence stays unevaluated without the packs.

## Decisions

The registry names one probe per capability. Each route has separate public and hybrid maps in [manifest.json](manifest.json). Review one with `jq '.routes["mlt-et"]' tools/features/manifest.json`. A live feature covers every eligible unit. Planned features have a local review ticket and a deadline. A limited feature covers some units. Hidden plans and exemptions offer no units. A tier A exam may open with past questions alone: teach-before-ask, recap and proof then carry the `questions-only` scope, which fails as soon as one lesson or proof row exists. Review dates use Asia/Kolkata.

[Review records](review.json) identify responsible roles, local work items and scope policies. They are proposed project decisions pending maintainer review. They carry no release signature. The legacy adapter records coverage of the existing implementation, with its own controls and data. Its units are not interchangeable with v1 lessons.

## Grading

Read disputes from every bank, including banks absent from the private review list. A publication needs its exact reviewed proof. An absent disposition is baseline debt, never permission to publish. Existing omissions are reported locally and block release. Changing the unresolved set also fails the ordinary gate. The gate cannot establish mathematical correctness or teaching quality.

## Review

1. Check every new control, route, adapter, block and static generator against its probe. Add a consumer fixture and link its governing spec. Review partial labels and old bookmarks in both build targets.
2. Compare eligible and covered units, language reach and bindings privately. A data change requires an explicit baseline diff. Keep question IDs and text out of public diagnostics. Never derive intent from observed units.
3. Update the engine version for runtime changes and test storage migration separately. When the list of stored versions changes, `migration` in the receipt names the reviewed fingerprint and what happens to saved progress. Review the source inventory, contract and baseline fingerprints together. A downgrade needs an owner, an expiry and a migration decision.
4. Before deployment run the full gate in release mode. It requires the pinned packs, no skipped checks, resolved disputes and signed evidence for this exact tree. Keep signing keys outside the repository.
