"""Review a locked external aggregate without model imports, loan rows or rescoring."""
from math import isfinite,sqrt
from hashlib import sha256
from pathlib import Path
import json

def limits(n,k,e):
    z=1.95996398454
    p=k/n
    mid=k+z*z/2
    half=z*sqrt(k*(1-p)+z*z/4)
    return [max(0,mid-half)/(1+z*z/n)/e,min(n,(mid+half)/(1+z*z/n))*1/e]

def review(r):
    if any(type(r[key]) is not int for key in ('n_train','events_train')) or (r['n_train'],r['events_train'])!=(231064,591):
        raise ValueError('Training population')
    p=591/231064
    out={}
    for key,size in [('OOS test',232515),('OOT test',352788)]:
        a=r[key]
        n,k,e=a['n'],a['events'],a['expected']
        if type(n) is not int or type(k) is not int or not all(isfinite(x) for x in a.values()) or n!=size or not (0<k<n and 0<e<n):
            raise ValueError('Cohort contract')
        base=(k*(1-p)**2+(n-k)*p*p)/n
        if any(abs(a[t]-v)>1e-10 for t,v in [('rate',k/n),('oe',k/e),('constant_brier',base)]):
            raise ValueError('Metric reconciliation')
        if not (0<=a['auc']<=1 and 0<=a['ap']<=1 and ((k-e)/n)**2<=a['brier']<=1):
            raise ValueError('Impossible score')
        lo,hi=limits(n,k,e)
        out[key]=dict(lower=lo,upper=hi,excess=e-k,brier_skill=1-a['brier']/base,
                      investigate=not (lo<=1<=hi))
    return out

def load_receipt():
    folder=Path(__file__).resolve().parent
    b=(folder/'fm12_intake.json').read_bytes()
    if sha256(b).hexdigest()!=(folder/'fm12.sha256').read_text().strip():
        raise ValueError('Stale intake')
    return json.loads(b)
if __name__=='__main__':
    print('FM12_REVIEW='+json.dumps(review(load_receipt()),allow_nan=False))
