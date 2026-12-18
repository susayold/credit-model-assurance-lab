"""Exercise the packaging gate without using or writing a real release bundle."""

import os
import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SYNTHETIC = """
from unittest.mock import patch

import publish

class NoOutput:
    def mkdir(self, *args, **kwargs):
        raise RuntimeError("Unexpected attempt to write a package")

cases = ("clean", "round", "odds", "feed", "mapping", "version", "reasons", "leak", "restore")
results = {case: {"technical": "PASS" if case in ("clean", "restore") else "BLOCK"}
           for case in cases}
reports = {
    "impact.json": {"commit": "synthetic", "run": "test", "series": {}},
    "http.json": {"stages": [], "samples": []},
    "manifest.json": {"hashes": {"test.txt": "old"}, "commit": "synthetic", "run": "test"},
}
with (
    patch.object(publish, "OUT", NoOutput()),
    patch.object(publish, "read", side_effect=reports.__getitem__),
    patch.object(publish, "inputs", return_value={"test.txt": "changed"}),
    patch.object(publish, "cases", return_value=([], [], [])),
    patch.object(publish, "evaluate", return_value=results),
):
    publish.build()
"""


class PublishGate(unittest.TestCase):
    def check_refusal(self, flags, expected):
        env = {key: value for key, value in os.environ.items() if key != "PYTHONOPTIMIZE"}
        result = subprocess.run(
            [sys.executable, "-B", *flags, "-c", SYNTHETIC],
            cwd=ROOT,
            env=env,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(expected, result.stderr)
        self.assertNotIn("Unexpected attempt to write a package", result.stderr)

    def test_stale_inputs_fail_in_normal_mode(self):
        self.check_refusal([], "Stale source or evidence")

    def test_optimized_packaging_fails_instead_of_skipping_checks(self):
        for flag in ("-O", "-OO"):
            with self.subTest(flag=flag):
                self.check_refusal([flag], "Release validation requires assertions")
