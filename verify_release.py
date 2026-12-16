"""Check source integrity and reconcile every release format."""

import json, copy, csv
from pathlib import Path
from openpyxl import load_workbook
from pypdf import PdfReader
from publish import OUT, read, validate, digest


def verify():
    d, h = read("impact.json"), read("http.json")
    for key in ("split", "commit", "sha", "model", "source", "run"):
        broken = copy.deepcopy(d)
        broken[key] = "wrong"
        try:
            validate(broken, h)
        except AssertionError:
            continue
        raise AssertionError(key)
    data = json.loads((OUT / "receipt.json").read_text(encoding="utf8"))
    assert data["study"] == d and data["http"] == h and data["gates"] == validate(d, h)
    assert (OUT / "evidence.js").read_text(encoding="utf8") == "globalThis.LAB=" + (
        OUT / "receipt.json"
    ).read_text(encoding="utf8") + ";"
    for name in ["app.js", "style.css", "evidence.js"]:
        assert name + "?v=" + digest(OUT / name)[:12] in (OUT / "index.html").read_text(
            encoding="utf8"
        )
    book = load_workbook(OUT / "Assurance.xlsx", data_only=True)
    for sheet in book:
        assert not any(c.data_type == "e" for row in sheet for c in row), sheet.title
    assert load_workbook(OUT / "Assurance.xlsx")["Gate"]["J5"].data_type == "f"
    for i, (k, v) in enumerate(data["gates"].items(), 5):
        r = book["Gate"][i]
        assert (
            r[0].value == k
            and r[9].value == r[10].value == v["technical"]
            and r[11].value == "OK"
        )
    with (OUT / "impact.csv").open(newline="") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 120
    j = 5
    for i, (key, s) in enumerate(d["series"].items(), 5):
        assert abs(book["Metrics"]["F" + str(i)].value - s["metric"]["oe"]) < 0.000051
        for k, cells in s["changes"].items():
            r = book["Impact"][j]
            assert r[0].value == key and r[1].value == int(k) / 100
            assert [x.value for x in r[2:6]] == [c[0] for c in cells]
            assert (
                r[10].value == cells[1][0] + cells[2][0]
                and r[11].value == cells[1][0] - cells[2][0]
            )
            for index, cell in enumerate(cells):
                row = rows[4 * (j - 5) + index]
                assert row["scenario"] == key and row["cutoff_pct"] == k
                assert [int(row[x]) for x in ["records", "events"]] == cell
            j += 1
    assert book["Settings"]["B7"].value == 25.25
    assert sum(book["API"][f"K{i}"].value for i in range(5, 29)) == 12
    for i, x in enumerate(h["samples"][198:222], 5):
        assert abs(book["API"][f"E{i}"].value - x["actual"]["p"]) < 1e-12
    for i, x in enumerate(data["findings"], 5):
        assert book["Findings"][f"E{i}"].value == x["status"]
    for name, n in [("Decision-Memo", 1), ("Validation-Report", 2)]:
        doc = PdfReader(OUT / (name + ".pdf"))
        text = " ".join(p.extract_text() for p in doc.pages)
        assert (
            len(doc.pages) == n
            and d["run"] in text
            and "230,527" in text
            and "25.25" in text
        )
    print(
        "PASS receipts, 6 altered fixtures, 120 migration rows, 6 sheets and 3 PDF pages"
    )


if __name__ == "__main__":
    verify()
