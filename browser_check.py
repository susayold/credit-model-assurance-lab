"""Exercise the published UI, including shared links, history and CSV contents."""

from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading, sys, os, csv, io, json
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def assert_finding_provenance(rows, data):
    by_id = {r["id"]: r for r in data["findings"]}
    for row in rows:
        finding = by_id[row["id"]]
        assert (row["kind"], row["status"]) == (finding["kind"], finding["status"])
        assert row["uci_cutoff_pct"] == "", row
        if finding["kind"] == "external":
            assert all(row[key] == "" for key in
                       ("revision", "run_id", "run", "scenario", "case")), row
        else:
            assert row["revision"] == data["study"]["commit"], row
            assert row["run_id"] == row["run"] == (finding["run"] or ""), row
            assert row["scenario"] == row["case"] == finding["case"], row


def run():
    root = Path(__file__).resolve().parent / "out"
    data = json.loads((root / "receipt.json").read_text(encoding="utf8"))
    if len(sys.argv) > 1:
        url = sys.argv[1]
    else:
        os.chdir(root)
        server = ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = "http://127.0.0.1:%d/" % server.server_port
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="msedge" if sys.platform == "win32" else None)
        p = b.new_page()
        p.set_default_timeout(6500)
        errs = []
        p.on("pageerror", lambda e: errs.append(str(e)))
        p.on("response", lambda r: errs.append(r.url) if r.status >= 400 else None)

        def tab(id):
            p.click('[data-nav="' + id + '"]')
            p.wait_for_selector('[aria-current][data-nav="' + id + '"]')
            assert not errs, errs

        def state(case, cut):
            assert (
                p.input_value("#case") == case and p.input_value("#cut") == cut
            ), p.url
            if not p.url.endswith(("#findings", "#proof")):
                assert data["gates"][case]["technical"] in p.inner_text(".toolbar")

        def download():
            with p.expect_download() as dl:
                p.click("#csv")
            return list(
                csv.DictReader(
                    io.StringIO(dl.value.path().read_text(encoding="utf-8-sig"))
                )
            )

        p.goto(url, timeout=30000)
        for width in (1366, 768, 375):
            p.set_viewport_size(dict(width=width, height=930))
            for lang in ["vi", "en"]:
                if p.locator("html").get_attribute("lang") != lang:
                    p.click("#lang")
                p.click("#reset")
                p.select_option("#cut", "25")
                for key in (
                    "home",
                    "compare",
                    "api",
                    "impact",
                    "findings",
                    "release",
                    "proof",
                ):
                    tab(key)
                    state("round", "25")
                    assert p.locator("html").get_attribute("lang") == lang
                    assert (
                        p.evaluate("document.documentElement.scrollWidth") <= width
                    ), (key, width, lang)
                    if os.getenv("SHOTS") and lang == "vi":
                        p.screenshot(
                            path=os.environ["SHOTS"] + f"/{key}-{width}.png",
                            full_page=True,
                        )
                    if key == "api":
                        assert "20%" in p.inner_text("main")
                        p.click('[data-sample="198"]')
                        assert "230526" in p.inner_text("pre")
                        p.select_option("#sample", "238")
                        assert "HTTP 422" in p.inner_text("main")
                    if key == "impact":
                        p.fill("#minutes", "15")
                        assert "101" in p.inner_text(".tally")
                    if key == "release":
                        assert p.locator(".panel").first.locator(".stop").count() == 1
        for href in p.locator(".files a").evaluate_all(
            "els=>els.map(e=>e.getAttribute('href'))"
        ):
            if not href.startswith("https:"):
                assert p.request.get(url + href, timeout=30000).ok, href
        tab("impact")
        p.select_option("#cut", "20")
        p.fill("#minutes", "-1")
        assert p.is_disabled("#csv")
        p.fill("#minutes", "12")
        assert "20.20" in p.inner_text("#hours")
        out = download()
        assert (
            out[1]["files"] == "101"
            and out[1]["events"] == "7"
            and float(out[1]["net_hours"]) == 20.2
        )
        p.select_option("#cut", "10")
        assert "78" in p.inner_text(".tally")
        tab("api")
        p.select_option("#sample", "199")
        assert "230527" in p.inner_text("pre")
        api = download()
        assert len(api) == 3 and all(
            r["api_cutoff_pct"] == "20" and r["uci_cutoff_pct"] == "10" for r in api
        )
        assert [json.loads(r["actual"])["review"] for r in api] == [False, True, False]
        p.click("#lang")
        p.reload(timeout=30000)
        state("round", "10")
        assert p.input_value("#sample") == "199"
        tab("impact")
        assert p.input_value("#minutes") == "12"
        p.go_back()
        assert p.input_value("#sample") == "199"
        p.go_forward()
        assert p.input_value("#minutes") == "12"
        link = p.url
        fresh = b.new_page()
        fresh.goto(link, timeout=30000)
        assert (
            fresh.input_value("#minutes") == "12"
            and fresh.input_value("#cut") == "10"
            and fresh.locator("html").get_attribute("lang") == "vi"
        )
        fresh.close()
        for case, g in data["gates"].items():
            p.select_option("#case", case)
            tab("release")
            state(case, "10")
            assert p.locator(".panel").first.locator(".stop").count() == len(
                g["failed"]
            )
            tab("impact")
            if g["series"]:
                for cut, c in data["study"]["series"][g["series"]]["changes"].items():
                    p.select_option("#cut", cut)
                    cells = p.locator(".tally b").all_inner_texts()
                    assert [int(x.replace(".", "")) for x in cells] == [x[0] for x in c]
                p.select_option("#cut", "10")
            else:
                assert not p.locator(".tally").count()
        tab("findings")
        p.select_option("#case", "odds")
        assert "V04" in p.inner_text(".panel h2")
        p.select_option("#filter", "open")
        open_findings = download()
        assert {r["id"] for r in open_findings} == {"V01", "V02", "V08"}
        assert_finding_provenance(open_findings, data)
        p.select_option("#filter", "verified")
        verified_findings = download()
        assert len(verified_findings) == 7
        assert_finding_provenance(verified_findings, data)
        tab("compare")
        p.select_option("#case", "feed")
        p.select_option("#metric", "auc")
        assert "Boosting" in p.inner_text("main") and len(download()) == 6
        tab("release")
        assert len(download()) == 8
        p.focus("#reset")
        p.keyboard.press("Enter")
        state("round", "20")
        p.goto(url + "?case=invalid&cut=55&minutes=-9&sample=900#impact", timeout=30000)
        state("round", "20")
        assert p.input_value("#minutes") == "15"
        p.emulate_media(media="print")
        assert p.locator("header").is_hidden()
        assert not errs, errs
        print(
            "PASS 42 views, 9 gates, 5 cutoffs, language, history, reload, deep link, invalid states, keyboard, print styles, reports and CSV"
        )
        b.close()


if __name__ == "__main__":
    run()
