# Credit Model Assurance Lab
Simulated independent review by the same author. No organizational independence or lending authorization.

## Intake
The source is I-C Yeh [UCI 350](https://doi.org/10.24432/C55S3H), CC BY 4.0. Numeric snapshot fields are standardized using training statistics. The portable snapshot model and hash evidence come from [CreditOptima](https://github.com/susayold/creditoptima-risk-strategy/actions/runs/49127047432), commit in intake.json. No source rows or score vectors are committed. The digest detects mismatch with a reviewed receipt, not malicious replacement of both files.

## Review procedure
Run research on a hosted GitHub runner. Check source hash and ordered schema, recreate group folds, verify membership digest, score frozen coefficients by scalar arithmetic, check rounded vector digest, compare to independent refit and reproduce development AUC and Brier. Test deliberate column reversal, overlap, changed source, invalid probabilities and monotone odds drift. Inspect calibration in signed bill/limit bands on the same validation set. Suppress groups below 100 observations or 20 in either class.

This evaluates implementation on development data. No OOT, external population or final test claim. No scores used for lending.

[Review decision and evidence](INDEPENDENT_STYLE_REVIEW.md)

[Docker, FastAPI and MLflow controls](parity.md)

[Separate FM12 temporal calibration review](fm12_review.md) • OOT flagged, 111.26 excess predicted events.
