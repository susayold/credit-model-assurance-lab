import json,itertools,math
from urllib.request import urlopen,Request
from urllib.error import HTTPError
from pathlib import Path
import mlflow
r=json.loads(Path('reference.json').read_text())
def post(row):
    with urlopen(Request('http://127.0.0.1:8765/score',json.dumps(row).encode(),{'Content-Type':'application/json'}),timeout=5) as resp:
        return json.load(resp)
def check():
    errs=[]
    flagged=0
    for x in itertools.product([10000,200000,1000000],range(-2,9),[-1000,0,100000],[0,20000]):
        row=dict(zip(r['features'],x))
        out=post(dict(reversed(list(row.items()))))
        if post(row)!=out or post(row)!=out:
            raise AssertionError("Repeated API result changed")
        terms=[((x[i]-r['mean'][i])/r['scale'][i])*r['weights'][i] for i in range(4)]
        odds=math.exp(math.fsum(terms)+r['bias'])
        p=odds/(odds+1)
        errs.append(abs(out['p']-p))
        assert out['review']==(p>=.2)
        flagged+=int(out['review'])
        assert out['version']==r['version'] and out['sha256']==json.loads(Path('intake.json').read_text())['sha256']
        assert out['reasons']==[name for t,name in sorted(zip(terms,r['features']),key=lambda a:(-a[0],a[1])) if t>0][:2]
    assert max(errs)<1e-12 and 0<flagged<len(errs)
    for bad in ({},dict(row,PAY_0=9),dict(row,PAY_0=True),dict(row,LIMIT_BAL=0),dict(row,extra=1),dict(row,PAY_AMT1=-1)):
        try: post(bad)
        except HTTPError as e: assert e.code==422
        else: raise AssertionError('Bad payload accepted')
    mlflow.set_tracking_uri("sqlite:////tmp/assurance.db")
    mlflow.set_experiment('offline-parity')
    metrics=dict(cases=len(errs),repeat_checks=2*len(errs),max_error=max(errs),review=flagged,invalid_rejected=6)
    with mlflow.start_run() as run:
        mlflow.log_params(dict(version=r['version'],sha256=out['sha256']))
        mlflow.log_metrics(metrics)
    saved=mlflow.get_run(run.info.run_id)
    assert saved.data.metrics==metrics and saved.data.params['sha256']==out['sha256']
    print('SERVICE='+json.dumps(dict(metrics,run=run.info.run_id)))
if __name__=='__main__': check()
