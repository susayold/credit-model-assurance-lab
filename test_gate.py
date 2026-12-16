import math, unittest, itertools
from gate import REQUIRED, decide, retest
from replay import rank, errors, expected, cases, names
from parity import compare


class Controls(unittest.TestCase):
    def test_truth_table(self):
        for states in itertools.product((True, False, None), repeat=len(REQUIRED)):
            d = decide(dict(zip(REQUIRED, states)))
            self.assertEqual(
                d["technical"],
                (
                    "BLOCK"
                    if False in states
                    else "INCOMPLETE" if None in states else "PASS"
                ),
            )
            self.assertNotIn("PRODUCTION", d["scope"])
        self.assertEqual(
            decide(dict.fromkeys(REQUIRED, True), False)["technical"], "INCOMPLETE"
        )
        self.assertEqual(decide({})["technical"], "INCOMPLETE")

    def test_retest(self):
        self.assertEqual(retest("verified", "BLOCK", True, True), "reopened")
        self.assertEqual(retest("verified", "PASS", False, True), "reopened")
        self.assertEqual(retest("open", "PASS", True, False), "open")
        self.assertEqual(retest("pending", "PASS", True, False), "pending")
        self.assertEqual(retest("pending", "PASS", True, True), "verified")

    def test_adjacent(self):
        p = [
            math.nextafter(0.195, 0),
            0.195,
            math.nextafter(0.2, 0),
            0.20,
            math.nextafter(0.20, 1),
        ]
        self.assertEqual(compare("snapshot-logit-v1", p, p)["display_disagreements"], 2)

    def test_synthetic_pair(self):
        cases0, old, bad = cases()
        self.assertEqual((len(cases0), len(old), len(bad)), (238, 6, 24))
        for n in (230526, 230527):
            row = (n, 0, 0, 0)
            self.assertIn(("pair", row), cases0)
            exp = expected(dict(zip(names, row)))
            self.assertEqual(exp["review"], n == 230526)
            self.assertEqual(round(exp["p"], 2), 0.20)
            self.assertEqual(
                errors({**exp, "review": not exp["review"]}, exp), ["review"]
            )

    def test_order(self):
        self.assertEqual(rank({"B": 1, "A": 1, "C": 1}), ["A", "B"])
        self.assertEqual(rank({"B": 0, "A": -2}), [])
        self.assertEqual(rank({"A": 0.1, "B": 2, "C": 3}), ["C", "B"])
