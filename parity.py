"""Post-review numerical boundary diagnostic only. No account-level export."""
from decimal import Decimal,ROUND_HALF_UP
import numpy as np

def compare(version,scores,rebuild,threshold=.2):
    if version!='snapshot-logit-v1':
        raise ValueError('Unknown or stale model alias')
    a,b=[np.asarray(s,dtype=float) for s in (scores,rebuild)]
    if (a.ndim!=1 or not len(a) or a.shape!=b.shape or not 0<threshold<1 or
        not all(np.all(np.isfinite(v)&(v>=0)&(v<=1)) for v in (a,b))):
        raise ValueError('Invalid probability or cutoff')
    flags=a>=threshold
    if not np.array_equal(flags,b>=threshold):
        raise ValueError('Full precision cutoff disagreement')
    rounded=np.array([float(Decimal(str(float(p))).quantize(Decimal('.01'),rounding=ROUND_HALF_UP)) for p in a])
    return dict(n=len(a),at_or_above=int(flags.sum()),display_at_or_above=int(sum(rounded>=threshold)),
                display_disagreements=int(sum(flags!=(rounded>=threshold))),threshold=threshold)

