"""Independent implementation on a published benchmark definition. Rebuild plus frozen review."""
import hashlib, io, os, zipfile
from math import exp, isfinite
import numpy as np
import pandas as pd
import requests
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import roc_auc_score
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

def audit(y, p, reference, overlap=False):
    if not len(y) or not len(y)==len(p)==len(reference) or any(v not in (0,1) for v in y):
        raise ValueError("Invalid sample")
    if any(not isfinite(v) or not 0<=v<=1 for v in [*p,*reference]):
        raise ValueError("Invalid probability")
    err=max(abs(a-b) for a,b in zip(p,reference))
    return dict(brier=float(sum((a-b)**2 for a,b in zip(p,y))/len(y)),
                parity_error=float(err),status="REJECT" if overlap or err>1e-8 else "PARITY_OK")

def run():
    if os.getenv('RUNNER_ENVIRONMENT')!='github-hosted' and not os.getenv('AWS_BATCH_JOB_ID'):
        raise RuntimeError("Hosted runner required")
    data=requests.get("https://archive.ics.uci.edu/static/public/350/default+of+credit+card+clients.zip",timeout=60).content
    assert hashlib.sha256(data).hexdigest()=="56c885f84457f6680f8438f02bfcdac9579323d8a94465ee5f26e32baa727602"
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        a=pd.read_excel(io.BytesIO(z.read(z.namelist()[0])),header=1)
    y=a.iloc[:,-1].to_numpy()
    groups=pd.util.hash_pandas_object(a.filter(regex="^(LIMIT_BAL|PAY_|BILL_AMT)"),index=False).to_numpy()
    fold=list(StratifiedGroupKFold(5,shuffle=True,random_state=137).split(a,y,groups))
    from handoff import load,verify
    from split_guard import partition,design
    ref=load()
    members=partition(groups,fold,ref)
    if hashlib.sha256(members.tobytes()).hexdigest()!=ref['split_sha']:
        raise ValueError('Cohort revision before fit')
    tr=np.sort(np.concatenate([v for _,v in fold[2:]]))
    va=fold[1][1]
    X=design(a,ref)
    scoped=a.iloc[np.r_[tr,va]].copy()
    original=design(scoped,ref)
    scoped['PAY_FUTURE']=scoped.iloc[:,-1]
    scoped['default payment next month']=1-scoped['PAY_FUTURE']
    if not np.array_equal(original,design(scoped,ref)):
        raise ValueError('Temporal leakage')
    print('SPLIT_GUARD',len(fold),'FOLDS',len(scoped),'DEVELOPMENT_RECORDS')
    scale=StandardScaler().fit(X[tr])
    model=LogisticRegression(max_iter=500).fit(scale.transform(X[tr]),y[tr])
    predicted=model.predict_proba(scale.transform(X[va]))[:,1]
    def score(x):
        z=model.intercept_[0]+sum(w*(v-m)/s for w,v,m,s in zip(model.coef_[0],x,scale.mean_,scale.scale_))
        return 1/(1+exp(-z)) if z>=0 else exp(z)/(1+exp(z))
    result=audit(y[va],predicted,[score(row) for row in X[va]],bool(set(groups[tr])&set(groups[va])))
    print("## UCI snapshot benchmark | simulated reviewer")
    print(result)
    assert result['status']=='PARITY_OK' and round(result['brier'],5)==.14526
    assert round(roc_auc_score(y[va],predicted),4)==.7235
    assert audit(y[va],predicted,[score(row[::-1]) for row in X[va]])['status']=='REJECT'
    from validation import validate
    frozen=verify(ref,data,a,fold,y,predicted,['LIMIT_BAL','PAY_0','BILL_AMT1','PAY_AMT1'])
    from parity import compare
    print('CUTOFF_AUDIT',compare(load()['version'],frozen,predicted))
    validate(y[va],frozen,X[va])
    from challenge import challenge
    tree,zero=challenge(X,y,tr,va,frozen,groups)
    if os.getenv("ASSURANCE_RECORD")=="yes":
        from impact import save
        save(y[va],X[va],frozen,predicted,tree,zero,groups,fold,ref)
    print("Seeded reversed feature order detected. Frozen reference verified, no approval.")

if __name__=='__main__':
    run()
