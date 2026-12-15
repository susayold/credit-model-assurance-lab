import unittest, math, json
from pathlib import Path
from monitor import verify, REV
class TestReview(unittest.TestCase):
    def test_evidence(self):
        report=json.loads(Path("measures.json").read_text())
        self.assertEqual((report["commit"],report["features"],report["matched"]),(REV,14,71))
        self.assertLess(report['max_error'],.05)
        self.assertAlmostEqual(report['rounding_bound'],.7)
        self.assertEqual(len(report['zero']),2)
    def test_tampering(self):
        factor=20/math.log(2)
        offset=600-factor*math.log(50)
        m=dict(factor=factor,offset=offset,n_features=1,intercept=0,coefficients={'a':1},
               numeric_bin_info={},categorical_woe_maps={'a':{'b':0}})
        row=dict(feature='a',bucket='b',points=round(offset,1))
        self.assertEqual(verify(m,[row])['matched'],1)
        row['points']+=.1
        with self.assertRaises(AssertionError):verify(m,[row])
        with self.assertRaises(AssertionError):verify(m,[])
