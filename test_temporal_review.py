import unittest,json
from pathlib import Path
from temporal_review import review
class Temporal(unittest.TestCase):
    def test_receipt(self):
        rows=json.loads(Path('bands_v3.json').read_bytes())
        r=review(rows)
        self.assertEqual((r['n'],r['events']),(956195,1538))
        self.assertAlmostEqual(r['psi'],.070983247)
        self.assertAlmostEqual(r['oe'],.8809794784)
        self.assertLess(r['interval'][1],1)
        with self.assertRaises(ValueError):review(rows[:-1])

