"""Reconcile committed cohort evidence; no record-level data or approval."""

import json
from math import isfinite
from pathlib import Path

HERE = Path(__file__).resolve().parent
GROUPS = ("current", "overdue")


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def count(value):
    return type(value) is int and value >= 0


def finite(value):
    return type(value) in (int, float) and isfinite(value)


def matched(period):
    older, newer, common = period["match"]
    require(all(map(count, (older, newer, common))), "Match counts")
    require(0 < common <= min(older, newer), "Match population")
    funnel = period["funnel"]
    require(len(funnel) == 3 and all(map(count, funnel)), "Coverage counts")
    require(0 < funnel[2] <= funnel[1] <= funnel[0] <= common, "Coverage funnel")
    return common


def workout_totals(rows):
    require(bool(rows), "No workout groups")
    for row in rows:
        n, exposure, before, after, increased, fell, fee_covered, fee = row
        require(all(map(count, (n, increased, fell, fee_covered))), "Workout counts")
        require(n > 0 and increased + fell <= n and fee_covered <= n, "Workout population")
        require(all(map(finite, (exposure, before, after, fee))), "Workout amounts")
        require(exposure > 0, "Workout exposure")
        require(increased + fell > 0 or abs(after - before) <= 0.01, "Unreported recovery movement")
    return tuple(map(sum, zip(*rows, strict=True)))


def close(actual, expected, tolerance, reason):
    require(finite(expected) and abs(actual - expected) <= tolerance, reason)


def assess(data):
    same, old, published = data["recent"], data["historic"], data["published"]
    common = matched(same)
    old_common = matched(old)

    recent_workout = workout_totals(list(same["recoveries"].values()))
    require(recent_workout[0] <= same["funnel"][-1], "Recent workout coverage")
    require(set(same["watch"]) == set(GROUPS), "Opening watch groups")
    for n, events, exposure, event_exposure in same["watch"].values():
        require(count(n) and count(events) and events <= n, "Watch outcomes")
        require(finite(exposure) and finite(event_exposure), "Watch exposure")
        require(0 <= event_exposure <= exposure, "Watch exposure population")
    require(sum(row[0] for row in same["watch"].values()) <= common, "Watch population")
    changed = recent_workout[4] + recent_workout[5]
    later = sum(row[1] for row in same["watch"].values())

    rows = old["freeze"]["workout"]
    total, exposure, before, after, increased, fell, covered, _ = workout_totals(rows)
    require(total == old["funnel"][-1] and total <= old_common, "Historic workout coverage")
    for key, actual in (
        ("matched", total),
        ("increased", increased),
        ("fell", fell),
        ("fee_covered", covered),
    ):
        require(count(published[key]) and published[key] == actual, "Published " + key)
    inc = sum(row[3] - row[2] for row in rows)
    close(inc, published["increment"], 0.01, "Published recovery increment")
    close(exposure, published["exposure"], 0.01, "Published exposure")
    close(before / exposure, published["gross0"], 1e-10, "Published opening recovery share")
    close(after / exposure, published["gross1"], 1e-10, "Published closing recovery share")

    result = dict(
        recent="hold" if changed + later == 0 else "investigate",
        recent_matched=common,
        recent_changed=changed,
        new_defaults=later,
        historic_matched=total,
        fee_gap=total - covered,
        change=inc,
    )
    for key in GROUPS:
        row, expected = old["freeze"][key], published["book"][key]
        n, events, ead = row["n"], row["events"], row["ead"]
        open_, after_term = row["still_open"], row["after_term"]
        require(all(map(count, (n, open_, after_term))) and n > 0, "Historical book counts")
        require(len(events) == len(ead) >= 12 and all(map(count, events)), "Event series")
        require(all(finite(value) and value >= 0 for value in ead), "EAD series")
        observed = sum(events)
        require(observed + open_ <= n and after_term <= n, "Outcome population")
        for field, actual in (("n", n), ("open", open_), ("after", after_term)):
            require(count(expected[field]) and expected[field] == actual, "Published book " + field)
        rate = observed / n
        close(rate, expected["pd_term"], 1e-10, "Published term outcome")
        close(sum(events[:12]) / n, expected["pd12"], 1e-10, "Published 12-month outcome")
        close(sum(ead), expected["ead"], 0.01, "Published event exposure")
        result[key] = [rate, (observed + open_) / n]
    require(
        sum(old["freeze"][key]["n"] for key in GROUPS) <= old_common, "Historical book population"
    )

    a = data["offers"]
    require(all(count(a[key]) for key in ("total", "sent", "sentapps", "disagree")), "Offer counts")
    require(0 < a["sentapps"] <= a["sent"] <= a["total"], "Offer funnel")
    require(a["disagree"] <= a["total"], "Offer disagreement population")
    result["label_disagreement"] = a["disagree"] / a["total"]
    return result


def main():
    result = assess(json.loads((HERE / "monitor5_input.json").read_bytes()))
    expected = json.loads((HERE / "monitor5_results.json").read_bytes())
    require(result == expected, "Committed result differs from replay")
    print(json.dumps(result, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
