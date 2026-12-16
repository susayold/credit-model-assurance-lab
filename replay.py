"""Docker replay. All request examples are synthetic. Never accept real applications."""

import json, math, itertools, sys, os, hashlib
from pathlib import Path
from datetime import datetime, timezone
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from decimal import Decimal, ROUND_HALF_UP

ref = json.loads(Path("reference.json").read_text())
sha = hashlib.sha256(Path("reference.json").read_bytes()).hexdigest()
names = ref["features"]
assert sha == json.loads(Path("intake.json").read_text())["sha256"]


def rank(d):
    return sorted((k for k in d if d[k] > 0), key=lambda k: (-d[k], k))[:2]


def expected(row):
    terms = {
        k: (row[k] - m) / s * w
        for k, m, s, w in zip(
            names, ref["mean"], ref["scale"], ref["weights"], strict=True
        )
    }
    odds = math.exp(math.fsum(terms.values()) + ref["bias"])
    p = odds / (1 + odds)
    return dict(
        p=p, review=p >= 0.2, reasons=rank(terms), sha256=sha, version=ref["version"]
    )


def cases():
    old = list(
        itertools.product(
            [10000, 200000, 1000000], range(-2, 9), [-1000, 0, 100000], [0, 20000]
        )
    )
    edges = list(
        itertools.product([1, 1000000], [-2, 8], [-200000, 1000000], [0, 1000000])
    )
    pairs = []
    for status, bill, paid in itertools.product(
        range(-2, 9), [0, -1000, 100000], [0, 20000]
    ):
        z = (
            math.log(0.25)
            - ref["bias"]
            - sum(
                (v - m) / s * w
                for v, m, s, w in zip(
                    [status, bill, paid],
                    ref["mean"][1:],
                    ref["scale"][1:],
                    ref["weights"][1:],
                )
            )
        )
        lo = math.floor(z * ref["scale"][0] / ref["weights"][0] + ref["mean"][0])
        if 1 <= lo < 1000000:
            pair = [(i, status, bill, paid) for i in (lo, lo + 1)]
            assert [expected(dict(zip(names, x)))["review"] for x in pair] == [
                True,
                False,
            ]
            pairs.extend(pair)
    valid = (
        [("legacy", x) for x in old]
        + [("pair", x) for x in pairs]
        + [("edge", x) for x in edges]
    )
    assert len(set(x for _, x in valid)) == len(valid)
    r = dict(zip(names, old[-1]))
    legacy = [
        {},
        dict(r, PAY_0=9),
        dict(r, PAY_0=True),
        dict(r, LIMIT_BAL=0),
        dict(r, extra=1),
        dict(r, PAY_AMT1=-1),
    ]
    bad = []
    for k, lo, hi in zip(names, [1, -2, -200000, 0], [1000000, 8, 1000000, 1000000]):
        bad.append({j: v for j, v in r.items() if j != k})
        for val in [None, False, "1", 1.5, lo - 1, hi + 1]:
            ex = {**r, k: val}
            if ex not in legacy:
                bad.append(ex)
    return valid, legacy, bad


def post(row):
    try:
        with urlopen(
            Request(
                "http://127.0.0.1:8765/score",
                data=json.dumps(row).encode(),
                headers={"Content-Type": "application/json"},
            ),
            timeout=6,
        ) as r:
            return r.status, json.load(r)
    except HTTPError as e:
        return e.code, json.load(e)


def errors(got, exp):
    assert (
        set(got) == set(exp) and type(got["review"]) is bool and type(got["p"]) is float
    )
    return [
        k
        for k in exp
        if (abs(got[k] - exp[k]) >= 1e-12 if k == "p" else got[k] != exp[k])
    ]


def run(stage, image):
    assert stage in ["clean", "round", "restore"]
    valid, old, bad = cases()
    samples = []
    counts = {}
    fails = {}
    maxerr = 0
    for tag, values in valid:
        row = dict(zip(names, values))
        exp = expected(row)
        status, got = post(dict(reversed(list(row.items()))))
        assert status == 200 and all(post(row) == (status, got) for _ in range(2))
        err = errors(got, exp)
        maxerr = max(maxerr, abs(got["p"] - exp["p"]))
        isflip = (
            Decimal(str(got["p"])).quantize(Decimal(".01"), rounding=ROUND_HALF_UP)
            >= Decimal(".20")
        ) != exp["review"]
        assert err == (["review"] if stage == "round" and isflip else [])
        counts[tag] = counts.get(tag, 0) + 1
        fails[tag] = fails.get(tag, 0) + int(bool(err))
        samples.append(
            dict(
                group=tag, row=row, status=status, expected=exp, actual=got, errors=err
            )
        )
    assert counts["legacy"] == 198 and not fails["legacy"]
    assert sum(x["actual"]["review"] for x in samples if x["group"] == "legacy") == 144
    if stage == "round":
        assert fails["pair"] > 0
    for i, row in enumerate(old + bad):
        code, body = post(row)
        assert (
            code == 422
            and isinstance(body.get("detail"), list)
            and body["detail"]
            and "p" not in body
        )
        samples.append(
            dict(
                group="invalid" if i < 6 else "invalid_extra",
                row=row,
                status=code,
                expected=422,
                actual=body["detail"][0]["type"],
                errors=[],
            )
        )
    # Mutate returned copies, not the implementation or model in the clean image.
    base = samples[0]["actual"]
    mutations = {}
    for k, v in [
        ("version", "snapshot-logit-v0"),
        ("reasons", ["UNEXPECTED"]),
        ("sha256", "0" * 64),
    ]:
        altered = {**base, k: v}
        assert errors(altered, base) == [k] and not errors(base, samples[0]["expected"])
        mutations[k] = dict(original=base[k], changed=v, detected=True)
    info = dict(
        stage=stage,
        image=image,
        commit=os.environ["GITHUB_SHA"],
        run=os.environ["GITHUB_RUN_ID"],
        utc=datetime.now(timezone.utc).isoformat(),
        counts=counts,
        failed=fails,
        legacy_invalid=len(old),
        extra_invalid=len(bad),
        repeat_checks=2 * len(valid),
        max_error=maxerr,
        mutations=mutations,
        samples=samples,
    )
    Path(stage + ".json").write_text(json.dumps(info, allow_nan=False) + "\n")
    print(stage, counts, fails, len(old), len(bad))


def summarize():
    import mlflow

    results = [
        json.loads(Path(k + ".json").read_text()) for k in ["clean", "round", "restore"]
    ]
    a, b, c = results
    assert a["samples"] == c["samples"] and a["image"] == c["image"] != b["image"]
    mlflow.set_tracking_uri("sqlite:////tmp/lab-v2.db")
    mlflow.set_experiment("assurance-v2")
    with mlflow.start_run() as run:
        mlflow.log_params(
            {"sha": sha, "version": ref["version"], "commit": a["commit"]}
        )
        metrics = dict(
            **a["counts"],
            invalid=a["legacy_invalid"] + a["extra_invalid"],
            errors_seeded=sum(b["failed"].values()),
            errors_restored=sum(c["failed"].values()),
            max_error=a["max_error"]
        )
        mlflow.log_metrics(metrics)
    saved = mlflow.get_run(run.info.run_id)
    assert saved.data.metrics == metrics and saved.data.params["sha"] == sha
    samples = a.pop("samples")
    for item, other in zip(samples, b.pop("samples"), strict=True):
        assert item["row"] == other["row"]
        if other["errors"]:
            item["fault"] = other["actual"]
    c.pop("samples")
    Path("http.json").write_text(
        json.dumps(
            dict(
                stages=results,
                samples=samples,
                mlflow=dict(
                    id=run.info.run_id, params=saved.data.params, metrics=metrics
                ),
            ),
            allow_nan=False,
        )
        + "\n"
    )


if __name__ == "__main__":
    if sys.argv[1] == "summary":
        summarize()
    else:
        run(*sys.argv[1:])
