import unittest
import numpy as np
from validation import report
class ValidationTests(unittest.TestCase):
    def test_small(self):
        self.assertEqual(report(np.array([0]),np.array([.1]),np.array([True]))['status'],'LOW_SUPPORT')
    def test_calibration(self):
        y=np.tile([1,0,0,0,1,1,1,0],50)
        p=np.tile([.25]*4+[.75]*4,50)
        result=report(y,p,np.ones(len(y),bool))
        self.assertEqual((result['oe'],result['slope'],result['intercept']),(1.,1.,0.))
    def test_nonfinite(self):
        with self.assertRaises(ValueError):
            report(np.tile([0,1],100),np.full(200,np.nan),np.ones(200,bool))

