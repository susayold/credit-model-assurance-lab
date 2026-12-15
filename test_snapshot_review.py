from snapshot_review import assess
from pathlib import Path
import json,unittest
class Challenge(unittest.TestCase):
    def test_hold(self):
        d=json.loads(Path('monitor5_input.json').read_bytes())
        self.assertEqual(assess(d),json.loads(Path('monitor5_results.json').read_bytes()))
        self.assertEqual(assess(d)['recent'],'hold')
        d['historic']['freeze']['workout'][1][3]+=1000
        with self.assertRaises(ValueError):assess(d)
    def test_funnel(self):
        d=json.loads(Path('monitor5_input.json').read_bytes())
        d['offers']['sent']=0
        with self.assertRaises(ValueError):assess(d)

