"""Verify portable model using no pickle and no model fitting."""
from pathlib import Path
import json
from hashlib import sha256
from math import exp
import numpy as np
from sklearn.metrics import roc_auc_score

def digest(x):
    return sha256(x).hexdigest()

def load():
    raw=Path('reference.json').read_bytes()
    control=json.loads(Path('intake.json').read_text())
    if digest(raw)!=control['sha256']:
        raise ValueError('Unapproved model revision')
    return json.loads(raw)

def verify(ref,source,frame,folds,y,rebuild,fields):
    if digest(source)!=ref['source_sha'] or ref['features']!=fields:
        raise ValueError('Source or ordered columns differ')
    members=np.full(len(frame),-1,dtype='i1')
    for k,(_,rows) in enumerate(folds):
        if np.any(members[rows]!=-1):
            raise ValueError('Overlapping splits')
        members[rows]=k
    if np.any(members==-1) or digest(members.tobytes())!=ref['split_sha']:
        raise ValueError('Cohort differs from handoff')
    rows=folds[1][1]
    x=frame.loc[:,fields].to_numpy(dtype=float)[rows]
    if not np.all(np.isfinite(x)) or min(ref['scale'])<=0:
        raise ValueError('Invalid input')
    def manual(v):
        terms=zip(v,ref['weights'],ref['mean'],ref['scale'],strict=True)
        z=ref['bias']+sum(w*(a-m)/s for a,w,m,s in terms)
        return 1/(1+exp(-z)) if z>=0 else exp(z)/(1+exp(z))
    p=np.array([manual(v) for v in x])
    parity=float(np.max(abs(p-rebuild)))
    brier=float(np.mean((y[rows]-p)**2))
    auc=float(roc_auc_score(y[rows],p))
    if (not np.isfinite(parity) or parity>1e-8 or abs(brier-ref['brier'])>1e-10
        or abs(auc-ref['auc'])>1e-10 or digest(np.round(p,8).astype('<f8').tobytes())!=ref['prediction_sha']):
        raise ValueError('Frozen score parity failed')
    print('Frozen verification',ref['version'],len(rows),parity,brier,auc)
    return p

