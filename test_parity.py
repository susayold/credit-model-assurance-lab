import unittest
from parity import compare
class Boundary(unittest.TestCase):
    def test_rounding(self):
        a=[.1949,.195,.1999,.2,.2001]
        r=compare('snapshot-logit-v1',a,a)
        self.assertEqual(r['at_or_above'],2)
        self.assertEqual(r['display_disagreements'],2)
    def test_reject(self):
        for version,a,b in [('latest',[.3],[.3]),('snapshot-logit-v0',[.4],[.4]),
            ('snapshot-logit-v1',[.2],[.199999999999]),('snapshot-logit-v1',[None],[.2])]:
            with self.assertRaises(ValueError):compare(version,a,b)
