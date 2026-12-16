"""Research packaging controls. There is no production-approval state."""

LIMITS = {"auc": 0.00001, "brier": 0.000001, "oe": 0.0001}
REQUIRED = (
    "identity",
    "schema",
    "partition",
    "probability",
    "flags",
    "reasons",
    "performance",
    "contract",
)


def decide(checks, current=True):
    failed = [k for k in REQUIRED if checks.get(k) is False]
    missing = [k for k in REQUIRED if type(checks.get(k)) is not bool]
    if not current:
        missing.append("revision")
    return dict(
        technical="BLOCK" if failed else "INCOMPLETE" if missing else "PASS",
        failed=failed,
        missing=missing,
        scope="RESEARCH ONLY" if not failed and not missing else "HOLD",
    )


def retest(before, after, version_matches, proof):
    if before == "verified" and (not version_matches or after == "BLOCK"):
        return "reopened"
    if before == "open" and not proof:
        return "open"
    if after == "PASS" and version_matches and proof:
        return "verified"
    return "pending"


def evaluate(d, h):
    series = d["series"]
    a, b, c = h["stages"]
    cases = {}
    for case in (
        "clean",
        "round",
        "odds",
        "feed",
        "mapping",
        "version",
        "reasons",
        "leak",
        "restore",
    ):
        s = series.get(case, series["clean"])
        baseline = series["clean" if s["base"] == "logit" else "tree"]
        stage = {"round": b, "restore": c}.get(case, a)
        if case == "restore":
            assert a["image"] == c["image"] != b["image"]

        def clean_mutation(k):
            m = a["mutations"][k]
            assert m["detected"] and m["changed"] != m["original"]
            return m["changed"] == m["original"]

        checks = {
            "identity": (
                clean_mutation("version")
                if case == "version"
                else stage["commit"] == d["commit"]
                and h["mlflow"]["params"]["sha"] == d["sha"]
            ),
            "schema": not (case == "mapping" and s["max_error"] > 1e-8),
            "partition": (
                not d["leakage_blocked"] if case == "leak" else d["restored_split"]
            ),
            "probability": s["max_error"] <= 1e-8 and stage["max_error"] < 1e-12,
            "flags": not sum(stage["failed"].values())
            and not any(cell[1][0] + cell[2][0] for cell in s["changes"].values()),
            "reasons": (
                clean_mutation("reasons")
                if case == "reasons"
                else not any("reasons" in x["errors"] for x in h["samples"])
            ),
            "performance": all(
                abs(s["metric"][k] - baseline["metric"][k]) <= tol
                for k, tol in LIMITS.items()
            ),
            "contract": stage["legacy_invalid"] == 6
            and stage["extra_invalid"] == 24
            and stage["repeat_checks"] == 476,
        }
        result = decide(checks)
        cases[case] = dict(
            **result, checks=checks, series=case if case in series else None
        )
    return cases
