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
    def test_observed_events_are_whole_counts(self):
        r=load_receipt()
        a=r['OOT test']
        a['events']+=0.5
        n,k,p=a['n'],a['events'],r['events_train']/r['n_train']
        a.update(rate=k/n,oe=k/a['expected'],constant_brier=(k*(1-p)**2+(n-k)*p*p)/n)
        with self.assertRaisesRegex(ValueError,'Cohort contract'):
            review(r)

    def test_receipt_resolves_from_module_not_working_directory(self):
        from tempfile import TemporaryDirectory
        from contextlib import chdir
        with TemporaryDirectory() as tmp, chdir(tmp):
            self.assertTrue(review(load_receipt())['OOT test']['investigate'])
