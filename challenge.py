"""Predeclared comparator: nonlinear tree on the same four inputs."""
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from validation import report

def challenge(x,y,tr,va,reference,groups):
    model=HistGradientBoostingClassifier(max_iter=100,random_state=9,early_stopping=False)
    model.fit(x[tr],y[tr])
    challenger=model.predict_proba(x[va])[:,1]
    actual=y[va]
    print("Challenger snapshot",report(actual,challenger,np.ones(len(va),bool)))
    change=(actual-reference)**2-(actual-challenger)**2
    _,index=np.unique(groups[va],return_inverse=True)
    total=np.bincount(index,weights=change)
    n=np.bincount(index)
    rng=np.random.default_rng(145)
    estimates=[]
    for _ in range(2000):
        sample=rng.integers(0,len(n),size=len(n))
        estimates.append(total[sample].sum()/n[sample].sum())
    print("Brier gap and paired CI",float(change.mean()),np.quantile(estimates,[.025,.975]).tolist())
    stressed=x[va].copy()
    stressed[:,1]=0
    print("Seeded all-zero PAY_0 challenger",report(actual,model.predict_proba(stressed)[:,1],np.ones(len(va),bool)))
    restored=model.predict_proba(x[va])[:,1]
    if not np.array_equal(restored,challenger):
        raise ValueError("Restoration failed")
    print("Restored challenger parity verified")
    return challenger,model.predict_proba(stressed)[:,1]
