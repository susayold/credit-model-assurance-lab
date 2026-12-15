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
