"""Verify all partitions before model fitting. Use exactly the signed features."""
import numpy as np

def partition(groups,folds,ref):
    g=np.asarray(groups)
    if g.ndim!=1 or len(folds)!=len(ref['counts']) or len(g)!=sum(ref['counts']):
        raise ValueError('Unexpected fold design')
    member=np.full(len(g),-1,dtype='i1')
    observed=set()
    for k,(_,idx) in enumerate(folds):
        idx=np.asarray(idx)
        if (idx.ndim!=1 or idx.dtype.kind not in 'iu' or len(idx)!=ref['counts'][k]
                or np.any(idx<0) or np.any(idx>=len(g)) or len(np.unique(idx))!=len(idx)):
            raise ValueError('Invalid row membership')
        if (member[idx]!=-1).any():
            raise ValueError('Overlapping rows')
        values=set(g[idx].tolist())
        if not observed.isdisjoint(values):
            raise ValueError('Cross-fold history leakage')
        observed.update(values)
        member[idx]=k
    if np.any(member<0):
        raise ValueError('Unassigned records')
    return member

def design(frame,ref):
    names=['LIMIT_BAL','PAY_0','BILL_AMT1','PAY_AMT1']
    if not frame.columns.is_unique or ref['features']!=names or not set(names)<=set(frame.columns):
        raise ValueError('Missing, ambiguous or unapproved fields')
    x=frame.loc[:,names].to_numpy(dtype=float,copy=True)
    if not np.isfinite(x).all():
        raise ValueError('Missing or invalid inputs')
    return x
