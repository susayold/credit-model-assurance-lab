# Independent arithmetic review | FM12

**Investigate temporal calibration.** [Source snapshot](https://github.com/susayold/credit-risk-parameter-modeling/blob/e541f0f/fm12_result.json) and fm12_intake.json have identical Git blob 4bbf7ceffaae32864b1ae7de1e3a55654ac279e7. [Recheck](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49439613208) recomputes the prevalence baseline, rate and O/E separately. It rejects swapped cohorts, non-finite forecasts, out-of-range AUC and contradictory arithmetic. No fitting or access to mortgage rows.

| Window | Observed / expected | Approximate 95% interval | Excess predictions | Brier improvement vs constant |
|---|---:|---:|---:|---:|
| OOS | 0.998 | 0.921–1.081 | 1.25 | 0.205% |
| OOT | 0.893 | 0.837–0.952 | 111.26 | 0.190% |

Intervals divide Wilson limits on event rates by mean prediction treated as fixed. A flag fires when the interval excludes 1. The later cohort is flagged even with higher reported AUC. This post hoc screen ignores dependence, model uncertainty and changing exposures. It cannot reproduce AUC, individual scores or calibration slope from totals. Require fresh temporal data before recalibration. No production approval or organizational independence.

Source [Jonah Mushava, FM Data.zip](https://data.mendeley.com/datasets/bzr2rxttvz/3), CC BY 4.0, transformed into aggregate metrics by CreditParam. This review is separate from the [UCI API parity run](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49439612804), which matched 198 synthetic requests and rejected six invalid inputs.
