"""Static conformity review of public model metadata. No external code execution."""
import math,csv,json,io,hashlib
from pathlib import Path
REV='422d1eca846cbdf504112852a8d8323406b6a58d'
def verify(model,rows):
    n=model['n_features']
    assert n==len(model['coefficients'])
    factor=20/math.log(2)
    offset=600-factor*math.log(50)
    assert abs(model['factor']-factor)<1e-9 and abs(model['offset']-offset)<1e-9
    result=dict(commit=REV,features=n,matched=0,max_error=0,zero=[],boundaries=[],nonstandard=False)
    for name,beta in model['coefficients'].items():
        if beta==0:result['zero'].append(name)
        subset=[r for r in rows if r['feature']==name]
        if name in model['numeric_bin_info']:
            meta=model['numeric_bin_info'][name]
            edges=meta['bin_edges']
            values=meta['woe_values']
            assert len(edges)==len(values)+1 and all(a<b for a,b in zip(edges,edges[1:]))
            for i in range(1,len(values)):
                if subset[i-1]['points']!=subset[i]['points']:
                    result['boundaries'].append(abs(float(subset[i-1]['points'])-float(subset[i]['points'])))
        else:
            values=[model['categorical_woe_maps'][name][r['bucket']] for r in subset]
        assert len(values)==len(subset)>0
        for w,r in zip(values,subset):
            exact=offset/n-factor*(model['intercept']/n+beta*w)
            err=abs(float(r['points'])-exact)
            assert err<=.05000001
            result['max_error']=max(result['max_error'],err)
            result['matched']+=1
    assert len(rows)==result['matched']
    result['rounding_bound']=n*.05
    return result
def run():
    import requests
    def fetch(file):
        resp=requests.get('https://raw.githubusercontent.com/DakshBalai/credit-risk-model/'+REV+'/outputs_real/scorecard_'+file,timeout=45)
        resp.raise_for_status()
        return resp.content
    a,b=fetch('artifacts.json'),fetch('table.csv')
    model=json.loads(a)
    result=verify(model,list(csv.DictReader(io.StringIO(b.decode()))))
    result.update(nonstandard=b'Infinity' in a,sha=[hashlib.sha256(s).hexdigest() for s in (a,b)])
    Path('measures.json').write_text(json.dumps(result,allow_nan=False))
if __name__=='__main__':run()
