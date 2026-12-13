import unittest
from study import audit
class Checks(unittest.TestCase):
    def test_overlap(self):
        self.assertEqual(audit([1],[.2],[.2],True)['status'],'REJECT')
    def test_missing(self):
        with self.assertRaises(ValueError):
            audit([1],[float('nan')],[1])
    def test_brier(self):
        self.assertEqual(audit([0,1],[.5,.5],[.5,.5])['brier'],.25)
    def test_mismatch(self):
        self.assertEqual(audit([0],[.1],[.2])['status'],'REJECT')
