import unittest
from external_review import load_receipt,review
class External(unittest.TestCase):
    def test_drift(self):
        r=review(load_receipt())
        self.assertFalse(r['OOS test']['investigate'])
        self.assertTrue(r['OOT test']['investigate'])
        self.assertLess(r['OOT test']['upper'],1)
    def test_corruption(self):
        for key,value in [('n',232515),('events',0),('expected',float('nan')),('oe',1.),('constant_brier',0.),('auc',1.2)]:
            r=load_receipt()
            r['OOT test'][key]=value
            with self.assertRaises(ValueError): review(r)
    def test_transposition(self):
        r=load_receipt()
        r['OOT test'],r['OOS test']=r['OOS test'],r['OOT test']
        with self.assertRaises(ValueError): review(r)
