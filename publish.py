"""Build a deterministic, offline-capable Pages release from measured artifacts."""

import hashlib, json, shutil, csv, sys
from pathlib import Path
from gate import evaluate, LIMITS, retest
from replay import cases, expected, errors, names, sha, ref

ROOT = Path(__file__).resolve().parent
R = ROOT / "release"
OUT = ROOT / "out"


def read(name):
    return json.loads((R / name).read_text(encoding="utf8"))


def digest(f):
    b = f.read_bytes()
    if f.suffix not in [".xlsx", ".pdf"]:
        b = b.replace(b"\r\n", b"\n")
    return hashlib.sha256(b).hexdigest()


def inputs():
    files = [R / "impact.json", R / "http.json"] + [
        ROOT / x
        for x in (
            "study.py",
            "challenge.py",
            "split_guard.py",
            "validation.py",
            "parity.py",
            "handoff.py",
            "reference.json",
            "intake.json",
            "Dockerfile",
            "impact.py",
            "service.py",
            "exercise.sh",
            "replay.py",
            "requirements.txt",
            "PROTOCOL.md",
            ".github/workflows/assurance.yml",
        )
    ]
    return {str(f.relative_to(ROOT).as_posix()): digest(f) for f in files}


def validate(d, h):
    # The release contract below relies on assertions. Do not let Python's
    # optimized mode remove the input lock and package unchecked evidence.
    if not __debug__:
        raise RuntimeError(
            "Release validation requires assertions; run without -O or unset PYTHONOPTIMIZE."
        )
    manifest = read("manifest.json")
    assert (
        manifest["hashes"] == inputs()
    ), "Stale source or evidence. Re-run hosted measurements."
    assert d["commit"] == manifest["commit"] and d["run"] == manifest["run"]
    assert (
        d["source"] == ref["source_sha"]
        and d["split"] == ref["split_sha"]
        and d["sha"] == sha
        and d["model"] == ref["version"]
    )
    assert d["study"] == "UCI350-dev-fold1" and d["replay"] == ref["prediction_sha"]
    assert d["refit_error"] < 1e-8 and d["leakage_blocked"] and d["restored_split"]
    assert (
        h["mlflow"]["params"]["commit"] == d["commit"]
        and h["mlflow"]["params"]["sha"] == sha
    )
    assert [i["stage"] for i in h["stages"]] == ["clean", "round", "restore"]
    for stage in h["stages"]:
        assert stage["run"] == d["run"] and stage["commit"] == d["commit"]
        assert stage["counts"] == dict(legacy=198, pair=24, edge=16)
        assert stage["failed"] == dict(
            legacy=0, pair=12 if stage["stage"] == "round" else 0, edge=0
        )
        assert stage["max_error"] < 1e-12 and stage["repeat_checks"] == 476
    valid, old, bad = cases()
    assert len(h["samples"]) == len(valid) + len(old) + len(bad) == 268
    for (tag, x), r in zip(valid, h["samples"]):
        assert (
            r["row"] == dict(zip(names, x)) and r["group"] == tag and r["status"] == 200
        )
        assert not errors(r["actual"], expected(r["row"])) and not errors(
            r["expected"], expected(r["row"])
        )
        if "fault" in r:
            assert errors(r["fault"], r["expected"]) == ["review"]
    assert sum("fault" in r for r in h["samples"]) == 12
    for row, r in zip(old + bad, h["samples"][len(valid) :], strict=True):
        assert row == r["row"] and r["status"] == r["expected"] == 422
    for key, s in d["series"].items():
        m = s["metric"]
        assert (
            m["n"] == 6017
            and m["events"] == 1305
            and abs(m["events"] / m["expected"] - m["oe"]) < 0.000051
        )
        assert set(s["changes"]) == set("10 15 20 25 30".split())
        for k, c in s["changes"].items():
            assert len(c) == 4 and all(0 <= e <= n for n, e in c)
            assert sum(x[0] for x in c) == 6017 and sum(x[1] for x in c) == 1305
            base = d["series"]["clean" if s["base"] == "logit" else "tree"]["changes"][
                k
            ]
            for i in [0, 1]:
                assert c[2][i] + c[3][i] == base[3][i]
    assert d["series"]["round"]["changes"]["20"] == [
        [3022, 359],
        [101, 7],
        [0, 0],
        [2894, 939],
    ]
    assert (
        d["series"]["clean"]["metric"]["auc"]
        == d["series"]["odds"]["metric"]["auc"]
        == 0.72351
    )
    g = evaluate(d, h)
    assert {k for k, x in g.items() if x["technical"] == "PASS"} == {"clean", "restore"}
    assert sum(x["technical"] == "BLOCK" for x in g.values()) == 7
    return g


def build():
    d, h = read("impact.json"), read("http.json")
    g = validate(d, h)
    for k in ["version", "reasons", "leak", "restore"]:
        assert not g[k]["series"]
    findings = []
    for idx, (case, kind, priority) in enumerate(
        [
            ("clean", "actual", "high"),
            ("clean", "actual", "medium"),
            ("mapping", "seed", "high"),
            ("odds", "seed", "high"),
            ("feed", "seed", "high"),
            ("version", "seed", "high"),
            ("round", "diagnostic", "medium"),
            ("clean", "external", "high"),
            ("leak", "seed", "high"),
            ("reasons", "seed", "high"),
        ],
        1,
    ):
        proof = case != "clean" and g[case]["technical"] == "BLOCK"
        state = retest("open", g["restore"]["technical"], True, proof)
        findings.append(
            dict(
                id=f"V{idx:02}",
                case=case,
                kind=kind,
                priority=priority,
                status=state,
                run=d["run"] if proof else None,
            )
        )
    data = dict(
        study=d,
        http=h,
        gates=g,
        findings=findings,
        limits=LIMITS,
        manifest=read("manifest.json"),
    )
    OUT.mkdir(exist_ok=True)
    for f in (ROOT / "web").iterdir():
        if f.is_file():
            shutil.copyfile(f, OUT / f.name)
    (OUT / ".nojekyll").touch()
    payload = json.dumps(
        data, ensure_ascii=False, allow_nan=False, separators=(",", ":")
    )
    (OUT / "receipt.json").write_text(payload, encoding="utf8")
    (OUT / "evidence.js").write_text("globalThis.LAB=" + payload + ";", encoding="utf8")
    with (OUT / "impact.csv").open("w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "model",
                "scenario",
                "cutoff_pct",
                "from_flag",
                "to_flag",
                "records",
                "events",
            ]
        )
        for k, s in d["series"].items():
            for threshold, c in s["changes"].items():
                for i, cell in enumerate(c):
                    w.writerow([s["base"], k, threshold, i // 2, i % 2, *cell])
    for f in R.iterdir():
        if f.suffix in [".pdf", ".xlsx"]:
            shutil.copyfile(f, OUT / f.name)
    index = OUT / "index.html"
    if index.exists():
        text = index.read_text(encoding="utf-8-sig")
        for name in ["evidence.js", "app.js", "style.css"]:
            text = text.replace(
                name + '"', name + "?v=" + digest(OUT / name)[:12] + '"'
            )
        index.write_text(text, encoding="utf8")
    print("Evidence validated", d["run"], len(g), "verdicts")


if __name__ == "__main__":
    build()
