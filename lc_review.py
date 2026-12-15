"""Third-party outcomes review. Aggregate arithmetic only."""
import json
from pathlib import Path
def review(d):
    n,k,p,auc,brier,oe=d['all']
    for rows in [d['bands'],list(d['validation'].values())]:
        assert sum(r[0] for r in rows)==n and sum(r[1] for r in rows)==k
        assert abs(sum(r[2] for r in rows)-p)<1e-5
    assert abs(k/p-oe)<1e-7 and d['excluded']>0
    original=d['validation']['2014']
    adjusted=d['corrected']
    assert adjusted[:2]==original[:2] and abs(original[3]-adjusted[3])<1e-10
    return dict(n=n,auc=auc,oe=oe,expected=p,observed=k,brier=brier,constant=k/n*(1-k/n),
        late_oe=original[-1],adjusted_oe=adjusted[-1],late_brier=original[4],adjusted_brier=adjusted[4])

if __name__=='__main__':
    report=review(json.loads(Path('lc_input.json').read_bytes()))
    Path('lc_results.json').write_text(json.dumps(report,allow_nan=False,indent=2))
    print(report)
