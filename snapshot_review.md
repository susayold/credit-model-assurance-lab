# Release challenge · When published data stop moving

**Hold use of version 190 versus 387 for estimating new defaults and incremental recoveries.** Both [Bondora releases](https://www.kaggle.com/datasets/marcobeyer/bondora-p2p-loans) have the same maximum reported default date, 23 May 2024. [Hosted comparison](https://github.com/susayold/credit-risk-cloud-platform/actions/runs/49463396032). Of 400,170 common loan IDs there are zero new defaults in the two monitored opening groups and no changes in principal recovery in the reported stable-default groups. This is an evidence gap rather than proof of zero portfolio risk. Ask the source owner to confirm refresh dates and the book covered by the fields.

[Earlier archive](https://www.kaggle.com/datasets/sid321axn/bondora-peer-to-peer-lending-loan-data) compared with v387 gives EUR 26.51M incremental principal recovery. A separate aggregate calculation matches the total within one cent. Cost coverage is incomplete on 21,256 of 71,179 matched cases. Nominal principal recovery is not net loss. Do not lowercase IDs. That operation created collisions in a stopped exploratory run. Published results use case-sensitive keys.

## Endpoint challenge

For the opening book the current group's recorded default share through original maturity is 11.83%. Under an extreme diagnostic where every account with neither end nor default recorded was actually a missing event, it could reach 53.76%. Corresponding overdue values are 43.59% and 64.03%. This is not an interval estimate. It illustrates how incomplete closure data can change comparisons.

[Offer log](https://doi.org/10.4121/12705737.v2) has 44.97% disagreement between an attribute and an acceptance event. Block substitution. Keep return, acceptance and actual funding as distinct business outcomes. No organizational independence or live validation claim.

Run `python snapshot_review.py` to reconcile the committed [inputs](monitor5_input.json) and [result](monitor5_results.json). It prints the replayed aggregates and fails if they differ from the fixed result; it does not rewrite either file. It checks counts, funnels, and the reported recovery and outcome totals against their denominators. The extreme missing-outcome diagnostic is a bound on this grouped evidence, not an approved PD. The private platform archives cohort-level checks, no predictions or identities.
