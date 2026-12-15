"""Reject invalid progression evidence and reconcile reported outcome measures."""
import json
from pathlib import Path
def assess(data):
    same=data['recent']
    old=data['historic']
    common=same['match'][2]
    changed=sum(r[4]+r[5] for r in same['recoveries'].values())
    assert common and same['funnel'][2]>0
    later=sum(r[1] for r in same['watch'].values())
    rows=old['freeze']['workout']
    total=sum(r[0] for r in rows)
    if total!=old['funnel'][-1] or total>old['match'][2]:raise ValueError('coverage')
    inc=sum(r[3]-r[2] for r in rows)
    if abs(inc-data['published']['increment'])>.01:raise ValueError('recovery')
    result=dict(recent='hold' if changed+later==0 else 'investigate',
        recent_matched=common,recent_changed=changed,new_defaults=later,
        historic_matched=total,fee_gap=total-sum(r[6] for r in rows),change=inc)
    for k in ['current','overdue']:
        row=old['freeze'][k]
        n=row['n']
        rate=sum(row['events'])/n
        if abs(rate-data['published']['book'][k]['pd_term'])>1e-10:raise ValueError('outcome')
        result[k]=[rate,(sum(row['events'])+row['still_open'])/n]
    a=data['offers']
    if a['total']<a['sent'] or a['sent']<a['sentapps']:raise ValueError('offer funnel')
    result['label_disagreement']=a['disagree']/a['total']
    return result
if __name__=='__main__':
    d=assess(json.loads(Path('monitor5_input.json').read_bytes()))
    Path('monitor5_results.json').write_text(json.dumps(d,indent=2))
    print(d)
