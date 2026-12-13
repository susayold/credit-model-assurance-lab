"""Validation-only reliability diagnostics for independently reconstructed scores."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

def report(y,p,mask):
    y,p=y[mask],p[mask]
    if len(y)<100 or min(y.sum(),len(y)-y.sum())<20:
        return dict(n=len(y),status='LOW_SUPPORT')
    if not np.all(np.isfinite(p) & (p>=0) & (p<=1)):
        raise ValueError("Invalid scores")
    q=np.clip(p,1e-9,1-1e-9)
    z=np.log(q)-np.log1p(-q)
    reg=LogisticRegression(penalty=None,tol=1e-9).fit(z[:,None],y)
    return dict(n=len(y),events=int(y.sum()),auc=round(float(roc_auc_score(y,p)),5),
                brier=round(float(np.mean((y-p)**2)),6),oe=round(float(y.sum()/q.sum()),4),
                slope=round(float(reg.coef_[0,0]),4),intercept=round(float(reg.intercept_[0]),4))

def validate(y,p,x):
    usage=x[:,2]/x[:,0]
    allrows=np.ones(len(y),dtype=bool)
    slices={'all':allrows,'negative':usage<0,'low':(usage>=0)&(usage<.3),
            'medium':(usage>=.3)&(usage<.8),'high':(usage>=.8)&(usage<=1),'above_limit':usage>1}
    assert np.all(sum(list(slices.values())[1:])==1)
    for name,mask in slices.items():
        print(name,report(y,p,mask))
    # Inject a monotone odds shift. Discrimination alone cannot catch it.
    shifted=p/(2-p)
    bad=report(y,shifted,allrows)
    baseline=report(y,p,allrows)
    assert bad['auc']==baseline['auc'] and bad['oe']>baseline['oe']
    print("Seeded odds halved",bad)
    print("Retest: restore original scores, O/E",baseline['oe'])

