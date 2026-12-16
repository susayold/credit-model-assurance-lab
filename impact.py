"""Only aggregate development-fold statistics leave the hosted job."""

import hashlib, json, os
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime, timezone
import numpy as np
from validation import report
from split_guard import partition
from parity import compare


def matrix(y, p, z, k):
    a = p >= k / 100
    b = z >= k / 100
    cells = []
    for i, j in [(False, False), (False, True), (True, False), (True, True)]:
        m = (a == i) & (b == j)
        cells.append([int(m.sum()), int(y[m].sum())])
    assert sum(c[0] for c in cells) == 6017 and sum(c[1] for c in cells) == 1305
    return cells


def save(y, x, p, refit, tree, zero, groups, folds, ref):
    assert os.environ["RUNNER_ENVIRONMENT"] == "github-hosted"
    assert len(y) == 6017 and sum(y) == 1305
    wrong = (x[:, ::-1] - ref["mean"]) / ref["scale"] @ ref["weights"] + ref["bias"]
    swapped = np.exp(-np.logaddexp(0, -wrong))
    rounded = np.array(
        [
            float(
                Decimal(str(float(v))).quantize(Decimal(".01"), rounding=ROUND_HALF_UP)
            )
            for v in p
        ]
    )
    bad = groups.copy()
    bad[folds[2][1][0]] = bad[folds[1][1][0]]
    try:
        partition(bad, folds, ref)
    except ValueError as e:
        assert "Cross-fold history" in str(e)
    else:
        raise AssertionError("history overlap escaped")
    clean = partition(groups, folds, ref)
    assert hashlib.sha256(clean.tobytes()).hexdigest() == ref["split_sha"]
    assert abs(p - refit).max() < 1e-8
    base = {"logit": p, "tree": tree}
    series = {}
    for key, b, q, flags in [
        ("clean", "logit", p, p),
        ("odds", "logit", p / (2 - p), p / (2 - p)),
        ("feed", "tree", zero, zero),
        ("round", "logit", p, rounded),
        ("mapping", "logit", swapped, swapped),
        ("tree", "tree", tree, tree),
    ]:
        original = base[b]
        mask = np.ones(len(p), bool)
        metric = report(y, q, mask)
        metric["expected"] = float(q.sum())
        series[key] = dict(
            base=b,
            metric=metric,
            max_error=float(abs(original - q).max()),
            changes={k: matrix(y, original, flags, k) for k in (10, 15, 20, 25, 30)},
        )
    assert series["odds"]["metric"]["auc"] == series["clean"]["metric"]["auc"]
    assert series["round"]["changes"][20][1][0] == 101
    assert compare(ref["version"], p, refit)["display_disagreements"] == 101
    assert np.array_equal(p / (2 - p) * 2 / (1 + p / (2 - p)) >= 0.20, p >= 0.20)
    out = dict(
        study="UCI350-dev-fold1",
        commit=os.environ["GITHUB_SHA"],
        run=os.environ["GITHUB_RUN_ID"],
        generated=datetime.now(timezone.utc).isoformat(),
        source=ref["source_sha"],
        split=ref["split_sha"],
        model=ref["version"],
        sha=hashlib.sha256(Path("reference.json").read_bytes()).hexdigest(),
        units="TWD integer / PAY_0 status",
        series=series,
        refit_error=float(abs(p - refit).max()),
        negative=report(y, p, x[:, 2] < 0),
        leakage_blocked=True,
        restored_split=True,
        zero_rate=float((x[:, 1] == 0).mean()),
        replay=hashlib.sha256(np.round(p, 8).astype("<f8").tobytes()).hexdigest(),
    )
    assert out["replay"] == ref["prediction_sha"]
    Path("impact.json").write_text(json.dumps(out, indent=2, allow_nan=False) + "\n")
