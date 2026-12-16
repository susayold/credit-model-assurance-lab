"""Print aggregate research evidence and verify page bounds."""

import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / "out/receipt.json").read_text(encoding="utf8"))
d, h = data["study"], data["http"]
a, b, c = h["stages"]


def table(head, rows):
    return (
        "<table><tr>"
        + "".join("<th>" + s + "</th>" for s in head.split("|"))
        + "</tr>"
        + "".join("<tr>" + "".join(f"<td>{s}</td>" for s in r) + "</tr>" for r in rows)
        + "</table>"
    )


def pg(label, title, body, no):
    return f"""<article><header>Assurance Lab &nbsp; / &nbsp; {label}<span>16 Dec 2026</span></header>
    <h1>{title}</h1>{body}
    <footer>Nguyễn Phạm Khôi Nguyên · {d['commit'][:7]} · <a href="https://github.com/susayold/credit-model-assurance-lab/actions/runs/{d['run']}">Actions {d['run']}</a> · <a href="https://doi.org/10.24432/C55S3H">I-C Yeh · UCI 350 · CC BY 4.0</a><span>{no}</span></footer></article>"""


pair = table(
    "Limit (TWD)|Probability|Displayed|Clean|Seeded|Restored",
    [
        [
            f"{r['row']['LIMIT_BAL']:,}",
            f"{r['actual']['p']:.8%}",
            f"{r['actual']['p']:.2%}",
            int(r["actual"]["review"]),
            int(r.get("fault", r["actual"])["review"]),
            int(r["actual"]["review"]),
        ]
        for r in h["samples"][198:200]
    ],
)
roll = table(
    "Docker stage|Image digest prefix|Valid|Repeats|Rejected|Wrong flags",
    [
        [
            r["stage"],
            r["image"][7:19],
            sum(r["counts"].values()),
            r["repeat_checks"],
            r["legacy_invalid"] + r["extra_invalid"],
            sum(r["failed"].values()),
        ]
        for r in h["stages"]
    ],
)
memo = pg(
    "Decision memo",
    "Block the faulty build. Retain the benchmark.",
    f"""
<div class="lead">The rounding trial passed the original 198 synthetic inputs but failed 12 of 24 new boundary cases. Restoring the baseline cleared the mismatches. Scope remains research only.</div>
<h2>01 &nbsp; The same displayed probability can conceal a flag change</h2>
<p>Two synthetic HTTP inputs differ by just one TWD. All other inputs are zero. Set the flag using the full probability at or above 20%. The isolated defect rounds to two decimal places first. One means review.</p>
{pair}
<h2>02 &nbsp; Separate development sample · 6,017 records</h2>
<p>At the illustrative 20% cutoff, premature rounding raises review flags from 2,894 to 2,995. Of 101 newly flagged files, seven have an observed event. No files move in the other direction. At 15 minutes per review, that is <b>25.25 extra hours</b>. These counts do not measure losses or prevented events.</p>
<p>In a separate fault, halving logistic odds keeps AUC at 0.72351 but changes observed versus expected events from 1.0020 to 1.6774. Include calibration and probability checks alongside ranking.</p>
<h2>03 &nbsp; Rollback and scope</h2>{roll}
<p>Require exact flag, version, digest and reason agreement. A passing retest verifies this build only. Keep population transfer and low-support negative bills open. Require new dated evidence before broader use.</p>
<aside>Same-author simulation. No external approval, automated lending, regulatory PD or applicability to a Vietnamese portfolio is implied. The synthetic requests and UCI observations are separate.</aside>""",
    "1 / 1",
)
series = d["series"]
rows = [
    [
        key,
        entry["base"],
        f"{entry['metric']['auc']:.5f}",
        f"{entry['metric']['oe']:.4f}",
        f"{entry['metric']['brier']:.6f}",
        f"{entry['metric']['expected']:,.2f}",
    ]
    for key, entry in series.items()
]
matrix = []
for k, ((nn, ne), (up, ue), (down, de), (same, se)) in series["round"][
    "changes"
].items():
    matrix.append(
        [k + "%", down + same, up + same, up, down, ue, de, f"{(up-down)*15/60:.2f}"]
    )
validation = pg(
    "Model review",
    "Reconstruction and flag migration",
    f"""
<div class="lead">Frozen logistic snapshot · {d['model']}. Static Taiwanese development sample. Fit folds 2–4, validate fold 1, reserve fold 0. The 6,017 validation observations include 1,305 next-month events.</div>
<h2>01 &nbsp; Reproduction checks</h2>
<p>Reconstruct standardized terms from credit limit, payment status, bill amount and repayment. Maximum absolute probability difference to the refit was {d['refit_error']:.3g}. The submission digest and fold assignments matched. Identical histories were grouped. Unobserved aliases remain possible.</p>
{table("Scenario|Reference|AUC|O/E|Brier|Expected",rows)}
<p>Feed sets PAY_0 to zero for the boosting model only. Mapping reverses the logistic feature vector. Rounding changes the flag only. O/E divides observed events by summed probabilities. Brier measures mean squared probability error.</p>
<h2>02 &nbsp; Full precision versus premature rounding</h2>
{table("Cutoff|Before|After|Added|Removed|Events in|Events out|Net hours",matrix)}
<p>Hours assume 15 minutes per flag. The workbook allows a different time assumption. The cutoffs are diagnostic fixtures. Only the 20% threshold was exercised by the HTTP service.</p>
<aside>Flag changes count both directions. Net workload subtracts removed flags. Download impact.csv for all four cells and event counts per scenario and cutoff.</aside>""",
    "1 / 2",
)
validation += pg(
    "Release controls",
    "Isolated replay and rollback evidence",
    f"""
<h2>01 &nbsp; Docker consistency</h2>{roll}
<p>Per stage, run 198 legacy inputs, 24 adjacent boundary inputs and 16 domain corners. Repeat twice in original key order after reversed JSON keys. Reject 6 legacy and 24 additional malformed requests with HTTP 422. Maximum clean error {a['max_error']:.3g} against a tolerance of 1e-12.</p>
{pair}
<p>Restore the exact clean image. Compare all captured response fields. Confirm MLflow read-back and zero remaining flag errors. The seeded changes to version and reason codes use copies of responses. They do not represent additional HTTP failures.</p>
<h2>02 &nbsp; Mandatory controls</h2>
{table("Candidate|Status|Failed checks",[[k,r["technical"],", ".join(r["failed"]) or "None"] for k,r in data["gates"].items()])}
<p>Block any confirmed mismatch. Missing or stale evidence cannot clear a package. Reopen a verified finding after a revision change or failed retest. Only research use is available to technically passing builds.</p>
<aside>V01 and V02 remain open. V08 belongs to a separate mortgage review. Detailed records and SHA-256 values are in receipt.json. The rollback is a loopback exercise.</aside>""",
    "2 / 2",
)
css = """@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font:14.3px/1.48 'Segoe UI',Arial,sans-serif;color:#163250}
article{width:210mm;height:297mm;position:relative;padding:12mm 14mm;break-after:page}
article:last-child{break-after:auto}article:first-child{font-size:15.1px;line-height:1.47}article+article{font-size:13.6px;line-height:1.4}article+article td,article+article th{padding:6px 3px;font-size:11.7px}
header,footer{font-size:12px;color:#486482;font-weight:600}
header{border-bottom:2px solid #1e56ae;padding-bottom:11px;text-transform:uppercase;letter-spacing:1px}
footer{position:absolute;bottom:10mm;left:14mm;right:14mm;border-top:1px solid #bccfdd;padding-top:10px;font-size:10.4px}
span{float:right}a{color:#224eb1}h1{font-size:29px;letter-spacing:-.8px;line-height:1.2;margin:18px 0}
h2{font-size:18px;color:#0a7065;margin:18px 0 8px}h3{font-size:14px}
p{margin:10px 0}aside,.lead{background:#ebf3ff;padding:13px 16px;border-left:4px solid #2658ba}
aside{background:#e9f6f1;border-color:#087869;font-size:13px;margin-top:14px}
table{width:100%;border-collapse:collapse;font-size:12.4px;font-variant-numeric:tabular-nums}
td,th{text-align:right;padding:7px 5px;border-bottom:1px solid #d7e3ed}
td:first-child,th:first-child{text-align:left}
th{background:#133253;color:#fff}tr:nth-child(odd){background:#f2f6fa}"""
with sync_playwright() as w:
    browser = w.chromium.launch(channel="msedge" if sys.platform == "win32" else None)
    page = browser.new_page()
    for name, doc in [("Decision-Memo", memo), ("Validation-Report", validation)]:
        page.set_content("<meta charset='utf-8'><style>" + css + "</style>" + doc)
        gaps = page.locator("article").evaluate_all(
            "els=>els.map(a=>a.lastElementChild.getBoundingClientRect().top-a.lastElementChild.previousElementSibling.getBoundingClientRect().bottom)"
        )
        print(name, gaps)
        assert min(gaps) > 5
        page.pdf(
            path=ROOT / "release" / (name + ".pdf"),
            prefer_css_page_size=True,
            print_background=True,
        )
    browser.close()
