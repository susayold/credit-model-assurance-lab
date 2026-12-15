# Review register · development cohort
Purpose: decide whether this build can be used as a reproducible research benchmark. Owner roles are simulated. No operational authorization.

| ID | Type | Severity | Evidence | Disposition and owner |
|---|---|---|---|---|
| V01 | Actual | High | Static Taiwan cohort, absent dates for calendar validation and no intervention | Open. Model owner limits use to this benchmark. Require separate cohort before any transfer. |
| V02 | Actual | Medium | 109 signed negative bills and 21 events, calibration slope 0.4131 in run 49126659730 | Open. Analyst must report support and withhold decisions for this band. Recheck on more data before expanding. |
| V03 | Seeded | High | Reversed field order broke naive score calculation | Fixed in implementation. Stable sigmoid, ordered schema check, scalar vs frozen verification and negative test. |
| V04 | Seeded | High | Halving odds leaves AUC 0.72351 unchanged but O/E reaches 1.6774 | Retest with original probabilities. Monitor O/E and calibration in addition to AUC. |
| V05 | Seeded | High | Zero out PAY_0 only on a separate test copy | Compare challenger degradation, restore original array and require exact predictions. Block corrupt upstream feed in operational design. |
| V06 | Seeded | High | Stale version and floating point threshold flip | Model owner rejects aliases and any full-precision mismatch before the next release. See test_parity.py. |
| V07 | Diagnostic | Medium | Rounding to two places before a 0.20 test threshold can change flags | Reporting owner must apply rounding only for display before the next release. No business cutoff is proposed. Verify in CUTOFF_AUDIT. |

Stress cases are software checks on development labels. No organizational independence is claimed.

## Separate FM12 review

V08 / Temporal calibration / Open. Under the fixed-forecast approximation only OOT excludes O/E of 1. Require new dated evidence. [Review](fm12_review.md).

## Retest schedule for the research exercise

These are proposed checkpoints as of 15 December 2026. Passing a software test does not resolve a population or temporal limitation. An overdue item remains open until the listed evidence exists.

| IDs | Accountable role | Deadline | Evidence needed | Gate |
|---|---|---|---|---|
| V01 | Model owner | Before transfer to another population | New dated cohort, maturity and assignment review | Open |
| V02 | Validation analyst | Before expanding beyond the benchmark | New sample in the negative bill band and calibration uncertainty | Open |
| V03, V06 | Model engineer | Every build before packaging | Reject reversed, unknown, duplicate or missing fields and stale aliases | Automated |
| V04, V05 | Validation analyst | Every model revision | Detect odds drift and corrupted repayment data, then restore original scores | Automated |
| V07 | Reporting owner | Before every report export | Compare at full precision and quantify flag changes | Automated |
| V08 | Mortgage model owner | Before recalibration or promotion | New dated sample and documented calibration review | Open |
| V09 | Data engineer | Before each snapshot fit | Reject cross-fold history overlap, altered membership and future columns in the approved schema | Automated |

V09 is a seeded control. The guard uses identical-history groups, so it cannot detect an unobserved borrower alias. The snapshot benchmark uses folds 2–4 for fitting and fold 1 for development validation. Fold 0 is excluded from the feature mutation and performance check.
