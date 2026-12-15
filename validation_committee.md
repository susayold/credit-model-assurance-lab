# Model risk committee · Third-party scorecard

**Decision · limit to arithmetic replication.** [Pinned public scorecard by Daksh Balai](https://github.com/DakshBalai/credit-risk-model/tree/422d1eca846cbdf504112852a8d8323406b6a58d) · [Hosted review](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49458473291) · [Evidence](measures.json). Only published model parameters and points were read. No outside program or borrower file was run or stored.

## Challenge

Recomputed all 71 entries across 14 features using 600 at 50 good to 1 bad and 20 points per doubling of odds. Maximum absolute discrepancy 0.0498 points passes rounding tolerance. Two zero weights (term and two-year delinquency count) add no separation. The largest adjacent numeric point step is 9.6. This measures sensitivity to bucket assignment, not observed error. Numeric alignment uses within-feature row order. Labels alone cannot certify tie handling.

| Finding | Owner and required evidence | Status |
|---|---|---|
| High · no independent performance sample | Risk analytics to supply dated outcomes, calibration, segment stability and a logistic challenger on the same cohort before any use | Open |
| High · implementation at bin edges | Engineering to test exact and adjacent values against the original scorer before migration. Confirm right-closed bins. | Open |
| Medium · JSON contains Infinity | Engineering to encode unbounded ends explicitly before strict JSON deployment and verify round trip | Open |
| Medium · rounding can accumulate up to 0.70 points | Use unrounded decisions and recheck near-cutoff cases. Negative test rejects a perturbed display point. | Control tested, live parity open |

## Research inventory and escalation

| Asset | Intended use and review priority | Trigger and response |
|---|---|---|
| Third-party Lending Club scorecard | External arithmetic benchmark, high | Any mismatch over 0.05 per entry blocks release |
| UCI snapshot | Implementation benchmark, high | Any version, flag or reason mismatch blocks package. See [original register](findings.md) |
| FM12 | Aggregate monitoring, high | O/E interval excluding one triggers analyst review. [Current finding](fm12_review.md) |
| CreditParam 4-month D3 | Research forecast, high | Compare original and updated forecast on later loans before recommending recalibration |

Priorities are proposed for this exercise. Reassess on every revision and require new outcomes before closing performance findings. No organizational approval or third-party predictive accuracy claim.

## Additional temporal challenge · D3 within four months

[Source aggregates](https://github.com/susayold/credit-risk-parameter-modeling/blob/b683416/measures.json) · [Separate calculation](temporal_review.py). On 956,195 later loans the recalibrated O/E of 0.881 has an approximate Wilson interval of 0.838–0.926 holding mean predictions fixed. Score PSI 0.071 does not clear this finding. The highest band captures 60.53% of events at 8.43× overall prevalence. This is a monitoring signal, not a proposed rejection cutoff. Sampling dependence and model uncertainty are omitted. Cannot recover individual errors or verify rank within bands. Owner to test a later mature cohort before promotion. No change to open FM12 findings.
