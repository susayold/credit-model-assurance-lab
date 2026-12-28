# Model Assurance Lab · Credit score validation

**[Interactive release review](https://susayold.github.io/credit-model-assurance-lab/) · [Methods & replay](ASSURANCE.md) · [Decision memo](release/Decision-Memo.pdf) · [Validation report](release/Validation-Report.pdf) · [Excel checks](release/Assurance.xlsx)**

The 198 legacy synthetic inputs missed a deliberately seeded rounding defect. Twelve of 24 new boundary inputs caught it. Restarting the original Docker image returned zero mismatches. In a separate UCI development sample, 101 additional flags at 20% included seven observed events. Technical recovery permits research only.

## Power BI · Credit Model Assurance Lab

Halving the odds leaves the ranking unchanged while the observed-to-expected ratio rises to 1.677. The eight views trace calibration, cutoffs and missing outcomes.

[![Credit Model Assurance Lab · Can ranking conceal a PD shift?](docs/bi-gallery/01.png)](docs/bi-gallery/01.png)

<details>
<summary>Browse the remaining report pages</summary>

**02 · Review volume at the cutoff**

[![Credit Model Assurance Lab · Review volume at the cutoff](docs/bi-gallery/02.png)](docs/bi-gallery/02.png)

**03 · Mortgage calibration over time**

[![Credit Model Assurance Lab · Mortgage calibration over time](docs/bi-gallery/03.png)](docs/bi-gallery/03.png)

**04 · Calibration across score bands**

[![Credit Model Assurance Lab · Calibration across score bands](docs/bi-gallery/04.png)](docs/bi-gallery/04.png)

**05 · Does the scorecard transfer?**

[![Credit Model Assurance Lab · Does the scorecard transfer?](docs/bi-gallery/05.png)](docs/bi-gallery/05.png)

**06 · Risk concentration by PD band**

[![Credit Model Assurance Lab · Risk concentration by PD band](docs/bi-gallery/06.png)](docs/bi-gallery/06.png)

**07 · What changed after recalibration?**

[![Credit Model Assurance Lab · What changed after recalibration?](docs/bi-gallery/07.png)](docs/bi-gallery/07.png)

**08 · How missing outcomes affect PD**

[![Credit Model Assurance Lab · How missing outcomes affect PD](docs/bi-gallery/08.png)](docs/bi-gallery/08.png)

</details>


**[V5 · Release drift, label ambiguity and missing outcome challenge](snapshot_review.md)**

**[V4 · Third-party outcomes review](lc_review.md)**

**[V3 · Third-party scorecard review](validation_committee.md)** · [Aggregate evidence](measures.json)

[![Research tests](https://github.com/susayold/credit-model-assurance-lab/actions/workflows/research.yml/badge.svg)](https://github.com/susayold/credit-model-assurance-lab/actions/workflows/research.yml) · [Portfolio](https://github.com/susayold/credit-risk-cloud-platform) · [Offline dashboard](showcase/index.html)

**Can a model keep its AUC and still produce unreliable probabilities?** Yes. In a deliberate fault test, halving logistic odds preserved AUC at 0.724 and moved observed-to-expected events from 1.002 to 1.677. I restricted the model to research use.

**[Review report](INDEPENDENT_STYLE_REVIEW.md)** · [Findings register](findings.md) · [API controls](parity.md) · [Mortgage review](fm12_review.md)

[![Assurance dashboard preview](showcase/preview.png)](showcase/index.html)

**[View the research dashboard](https://susayold.github.io/credit-model-assurance-lab/#bi-study)** · [Request the Power BI report by email](mailto:nguyen28052005@gmail.com?subject=Credit%20Model%20Assurance%20Lab%20Power%20BI). Detailed files are private.

## What I checked

| Control | Result | Implication |
|---|---|---|
| [Score reconstruction](handoff.py) | Maximum absolute probability difference about 1.06 × 10⁻¹⁵ on 6,017 validation records | The implementation reproduced the frozen snapshot score. |
| [Rounding](parity.py) | 101 flags changed when probabilities were rounded to two decimals before a 20% test cutoff | Compare at full precision. Round only for display. |
| [API parity](verify_service.py) | 198 synthetic requests matched scores, model version, flags and reasons. Six invalid requests were rejected. | The offline container passed its implementation checks. |
| [FM12 aggregate review](external_review.py) | Later-period O/E was 0.893 with an approximate interval of 0.837–0.952 | Flag temporal miscalibration for follow-up using a fresh sample. |

The same author developed and reviewed the models in separate codebases. The UCI study uses development data. The FM12 review checks aggregates, so it cannot reconstruct individual mortgage scores. No live credit decision is authorized.

## Intake
The source is I-C Yeh [UCI 350](https://doi.org/10.24432/C55S3H), CC BY 4.0. Numeric snapshot fields are standardized using training statistics. The portable snapshot model and hash evidence come from [CreditOptima](https://github.com/susayold/creditoptima-risk-strategy/actions/runs/49127047432), commit in intake.json. No source rows or score vectors are committed. The digest detects mismatch with a reviewed receipt, not malicious replacement of both files.

## Review procedure
Run research on a hosted GitHub runner. Check source hash and ordered schema, recreate group folds, verify membership digest, score frozen coefficients by scalar arithmetic, check rounded vector digest, compare to independent refit and reproduce development AUC and Brier. Test deliberate column reversal, overlap, changed source, invalid probabilities and monotone odds drift. Inspect calibration in signed bill/limit bands on the same validation set. Suppress groups below 100 observations or 20 in either class.

This evaluates implementation on development data. No OOT, external population or final test claim. No scores used for lending.

[Review decision and evidence](INDEPENDENT_STYLE_REVIEW.md)

[Docker, FastAPI and MLflow controls](parity.md)

[Separate FM12 temporal calibration review](fm12_review.md) • OOT flagged, 111.26 excess predicted events.
