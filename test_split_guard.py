import unittest
import pandas as pd
import numpy as np
from split_guard import design,partition
from handoff import load

class Guard(unittest.TestCase):
    def test_group_leakage(self):
        f=[(None,[0,1]),(None,[2,3])]
        self.assertEqual(partition([8,8,9,10],f,dict(counts=[2,2])).tolist(),[0,0,1,1])
        with self.assertRaisesRegex(ValueError,'history leakage'):
            partition([8,9,8,10],f,dict(counts=[2,2]))
    def test_bad_index(self):
        for idx in [[0,0],[1,2],[2,4],[-1,3],[2.0,3.0]]:
            with self.assertRaises(ValueError):
                partition(range(4),[(None,[0,1]),(None,idx)],dict(counts=[2,2]))
    def test_future_and_target(self):
        ref=load()
        df=pd.DataFrame([[20000,0,1200,100]],columns=ref['features'])
        expected=design(df,ref)
        df['default payment next month']=1
        df['PAY_FUTURE']=99999
        np.testing.assert_array_equal(expected,design(df.iloc[:,::-1],ref))
        with self.assertRaises(ValueError):design(df,dict(ref,features=ref['features']+['PAY_FUTURE']))
        with self.assertRaises(ValueError):design(df.drop(columns=['BILL_AMT1']),ref)
        with self.assertRaises(ValueError):design(pd.concat([df,df],axis=1),ref)
        with self.assertRaises(ValueError):design(df.assign(PAY_0=np.nan),ref)
