from lc_review import review
import json,unittest
from pathlib import Path
class LendingClub(unittest.TestCase):
    def test_reconcile(self):
        d=json.loads(Path('lc_input.json').read_bytes())
        self.assertEqual(review(d),json.loads(Path('lc_results.json').read_bytes()))
    def test_block(self):
        d=json.loads(Path('lc_input.json').read_bytes())
        d['bands'][1][1]+=2
        with self.assertRaises(AssertionError): review(d)
