# Credit Model Assurance Lab · Release guide

[Decision](https://susayold.github.io/credit-model-assurance-lab/) · [Docker replay](https://susayold.github.io/credit-model-assurance-lab/#api) · [Migration](https://susayold.github.io/credit-model-assurance-lab/#impact) · [Gate](https://susayold.github.io/credit-model-assurance-lab/#release) · [Evidence](https://susayold.github.io/credit-model-assurance-lab/#proof)

**Decision** — Block the rounded-flag candidate. The restored build passes implementation checks for research only. No approval for lending, regulatory PD or population transfer. The same author implemented and reviewed this benchmark. All priority levels, duties and deadlines are educational.

## Three-minute walkthrough

1. At 20% inspect synthetic inputs 199 and 200. A one-TWD difference gives two distinct flags even though both probabilities display as 20.00%. Review the exact HTTP output and individual reasons. Reordering JSON keys preserves scores. Reversing the numeric feature vector is a separate defect.
2. In Impact compare the 20% and 25% rounding matrices. Both add 101 files, with 7 versus 28 observed events. Change minutes per review and export the selected cells. This is a workload example, not evidence of intervention effects.
3. Compare halved logistic odds and the corrupted PAY_0 tree feed. Always compare each experiment to its own baseline. View Release to inspect the blocked build and restored image. Open V01, V02 and V08 to see where further data is needed.

## Evidence chain

- [Predeclared procedure](PROTOCOL.md) · [Research workflow](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49761812561) · [Original 198-case Docker workflow](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49761812655) · [Hosted rehearsal](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49761812734).
- [Source lock](release/manifest.json) records the measurement commit and normalized input hashes. The presentation code was added later. Each web build verifies the original scoring sources and receipts. A digest detects changes relative to this record. It is not a digital signature.
- [UCI aggregate evidence](release/impact.json) derives from [I-C Yeh, UCI 350](https://doi.org/10.24432/C55S3H), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptation by Nguyễn Phạm Khôi Nguyên. No record-level UCI data are distributed. AUC, Brier, calibration slope and O/E are measured on development fold 1 only. O/E = events / sum of probabilities. The full-precision reconstructed score vector is checked against the refit and the rounded vector digest against the frozen artifact. The tree uses the same four inputs. See [original limitations](INDEPENDENT_STYLE_REVIEW.md).
- [HTTP evidence](release/http.json) is synthetic. The baseline, intentionally faulty and restored images are run sequentially behind loopback on an ephemeral hosted runner. The clean image is relaunched by digest. For each stage, 198 legacy inputs, 24 adjacent cases and 16 domain corners are submitted three times. This produces 476 repeat comparisons per stage. Six legacy and 24 additional invalid requests must be rejected. HTTP records are compressed by equivalence. The fault field appears only for differing valid responses. Restored responses were checked equal to baseline. Rejected requests retain the first validation error type. MLflow metrics and parameters were read back, then exported. The original MLflow database is ephemeral.
- [Build checks](gate.py) require all mandatory controls for research packaging. A confirmed failure blocks. Missing evidence cannot grant access. The offline website replays measured decisions. It neither hosts a scoring API nor updates a governance database. Packaging fails on mismatched source manifests. A green CI run means the tests caught the seeded errors.
- The service threshold is always 20%. The UCI selector affects only offline diagnostic flags. Under series, the five cutoff keys are percentages. Each matrix lists pairs of records and events in the order 0→0, 0→1, 1→0, 1→1. Net workload = (added minus removed) × minutes / 60. Both transition directions are changes relative to the reference flag, not credit outcomes.
- Only the rounding scenario runs as a changed Docker image. Stale version, model digest and wrong reasons use altered response copies. Contamination is rejected before fitting. No fabricated scores are assigned to these cases. Odds, feature mapping and PAY_0 mutations use hosted data copies. PASS under a control means it agrees with its reference in the scoped test. The technical status checks all predeclared cutoffs, independent of UI selection.

## Findings and retest

[Original register](findings.md) retains V01–V09. V10 covers response reason consistency. An open finding requires evidence before moving through remediation and retest. A verified control reopens on revision change or failed retest. A clean replay on the current revision confirms only technical remediation. V01 population transfer, V02 low-support negative bills and V08 external FM12 remain open. V08 is never included in UCI scoring. Current evidence, including the supervised seven-defect exercise, is fixed to the measurement commit. Recheck at the next revision.

## Reproduction and release

Run at repository root with Python 3.12. Full data processing remains hosted. Reproduce public checks without source records as follows.

~~~sh
python -m pip install -r requirements.txt openpyxl pypdf playwright
python -m unittest -v
python publish.py
python verify_release.py
python -m playwright install chromium
python browser_check.py
~~~

Run packaging and release verification without `-O` or `-OO` and unset
`PYTHONOPTIMIZE`; the manifest and release checks require assertions. The
build refuses optimized mode rather than producing an unchecked bundle.

On Windows the browser checks use Edge. To regenerate PDFs after a reviewed evidence change, run python reports.py between two builds. The six-sheet workbook is an independent check. Edit Settings B5 to change minutes. Regenerate the workbook from the reviewed receipt when the model changes. The release checks reject inconsistent values.

For new measurements, run Release rehearsal on the hosted runner, inspect both JSON outputs, review deltas and update the lock explicitly. Do not silently overwrite the baseline. Run research, Docker assurance and site checks. Deploy only the checked assurance-pages artifact to gh-pages. Verify the live CV URL with python browser_check.py https://susayold.github.io/credit-model-assurance-lab/ and compare the published files. Revert the Pages release commit on failure. The prior deployment was 9d20b61.
