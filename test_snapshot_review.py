import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from snapshot_review import assess

HERE = Path(__file__).resolve().parent


def inputs():
    return json.loads((HERE / "monitor5_input.json").read_bytes())


class Challenge(unittest.TestCase):
    def test_hold(self):
        d = inputs()
        self.assertEqual(assess(d), json.loads((HERE / "monitor5_results.json").read_bytes()))
        self.assertEqual(assess(d)["recent"], "hold")
        d["historic"]["freeze"]["workout"][1][3] += 1000
        with self.assertRaisesRegex(ValueError, "recovery increment"):
            assess(d)

    def test_funnel(self):
        d = inputs()
        d["offers"]["sent"] = 0
        with self.assertRaisesRegex(ValueError, "Offer funnel"):
            assess(d)

    def test_invalid_recent_counts_cannot_cancel_to_false_hold(self):
        d = inputs()
        d["recent"]["recoveries"]["2010"][4] = 1
        d["recent"]["recoveries"]["2011"][5] = -1
        with self.assertRaisesRegex(ValueError, "Workout counts"):
            assess(d)

    def test_positive_valid_watch_moves_from_hold_to_investigate(self):
        d = inputs()
        d["recent"]["watch"]["current"][1] = 1
        report = assess(d)
        self.assertEqual(report["recent"], "investigate")
        self.assertEqual(report["new_defaults"], 1)

    def test_no_recovery_change_can_hide_no_movement_counts(self):
        d = inputs()
        d["recent"]["recoveries"]["2010"][3] += 100
        with self.assertRaisesRegex(ValueError, "Unreported recovery movement"):
            assess(d)

    def test_historical_bounds_cannot_exceed_100_percent(self):
        d = inputs()
        d["historic"]["freeze"]["current"]["still_open"] = 23990
        with self.assertRaisesRegex(ValueError, "Outcome population"):
            assess(d)

    def test_fractional_and_nonfinite_values_are_rejected(self):
        for index, value in [(4, 0.25), (4, True), (2, float("nan")), (3, float("inf"))]:
            d = inputs()
            d["historic"]["freeze"]["workout"][0][index] = value
            with self.subTest(index=index, value=value), self.assertRaises(ValueError):
                assess(d)

    def test_fee_and_offer_counts_cannot_exceed_populations(self):
        d = inputs()
        d["historic"]["freeze"]["workout"][0][6] = 18028
        with self.assertRaisesRegex(ValueError, "Workout population"):
            assess(d)
        d = inputs()
        d["offers"]["disagree"] = 42996
        with self.assertRaisesRegex(ValueError, "Offer disagreement population"):
            assess(d)

    def test_published_recovery_and_outcome_totals_are_reconciled(self):
        for name, value in [("increased", 40000), ("gross1", 0.50), ("fee_covered", 1)]:
            d = inputs()
            d["published"][name] = value
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, "Published"):
                assess(d)
        d = inputs()
        d["published"]["book"]["current"]["pd12"] = 0.1
        with self.assertRaisesRegex(ValueError, "Published 12-month"):
            assess(d)

    def test_cli_replays_read_only_from_another_working_directory(self):
        result = HERE / "monitor5_results.json"
        original = result.read_bytes()
        with tempfile.TemporaryDirectory() as directory:
            replay = subprocess.run(
                [sys.executable, "-B", str(HERE / "snapshot_review.py")],
                check=True,
                capture_output=True,
                cwd=directory,
            )
            self.assertEqual(list(Path(directory).iterdir()), [])
        self.assertEqual(json.loads(replay.stdout), json.loads(original))
        self.assertEqual(result.read_bytes(), original)
