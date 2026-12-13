import unittest
from handoff import load,verify
class Intake(unittest.TestCase):
    def test_source(self):
        with self.assertRaisesRegex(ValueError,'Source'):
            verify(load(),b'changed',None,None,None,None,[])
    def test_order(self):
        import hashlib
        ref=load()
        ref['source_sha']=hashlib.sha256(b'test').hexdigest()
        with self.assertRaisesRegex(ValueError,'ordered'):
            verify(ref,b'test',None,None,None,None,ref['features'][::-1])
    def test_shape(self):
        ref=load()
        self.assertEqual(len(ref['weights']),4)
        self.assertEqual(sum(ref['counts']),30000)

