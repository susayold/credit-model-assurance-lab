# Third-party outcomes review

**Hold promotion.** [Published model](https://github.com/DakshBalai/credit-risk-model/tree/422d1eca846cbdf504112852a8d8323406b6a58d). Follow-up to [arithmetic review](validation_committee.md). A third-party scorecard is now challenged against actual loan outcomes, within the same source population.

## Sampling and method

Compare 2012–14 resolved loans to the publisher's sample on loan amount, income, installment, rate, DTI, open accounts and total accounts rounded to three decimals. Exclude 15,301 matches across terms. No stable sample IDs, so false matches or missed duplicates are possible. Limit to complete records, positive income and 36-month term. Score frozen numeric right-closed bins, neutral unknown categories, original WOE coefficients and intercept. No downloaded model code is executed. The implementation uses installment information and should not be treated as a pre-offer model.

## Challenge

279,130 loans. 36,061 charged off or defaulted versus 51,336 expected. AUC 0.595, O/E 0.702, Brier 0.11510 versus 0.11250 at sample prevalence. The latter is a descriptive oracle, not a prior forecast. For 2014 alone the post-hoc correction estimated on 2012–13 moves O/E from 0.728 to 1.080 and Brier from 0.11734 to 0.11421. Rank is unchanged. Earlier results were visible before this correction. Require a fresh lender sample before approval.

Rows contain N, bad count, expected count, AUC, Brier and O/E. Bands use 8%, 12%, 18%, 25%, 35% boundaries. These measures assess this reconstruction and population only. No institutional independence, unique-borrower guarantee or exact deployed pipeline claim.

[Source · LendingClub v3, CC0](https://www.kaggle.com/datasets/wordsforthewise/lending-club) · [Hosted analysis](https://github.com/susayold/credit-risk-cloud-platform/actions/runs/49460951617) · [Aggregate input](lc_input.json) · [Output](lc_results.json). Run python lc_review.py and python -m unittest test_lc_review offline.
