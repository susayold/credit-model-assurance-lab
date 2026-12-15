"""Second implementation using the published grouped totals only."""
from pathlib import Path
import json,math
def review(rows):
    if len(rows)!=10 or any(t<=0 or n<=0 or not 0<=y<=n or not 0<p<=n for t,n,y,p in rows):
        raise ValueError('Band contract')
    a,b,k,e=map(sum,zip(*rows))
    psi=0
    for t,n,y,p in rows:
        u,v=(t+.5)/(a+5),(n+.5)/(b+5)
        psi+=(v-u)*math.log(v/u)
    z=1.96
    center=k+z*z/2
    width=z*math.sqrt(k*(1-k/b)+z*z/4)
    ci=[(center+x)/(1+z*z/b)/e for x in [-width,width]]
    return dict(n=b,events=k,expected=e,psi=psi,oe=k/e,interval=ci,
        capture=rows[-1][2]/k,lift=rows[-1][2]/rows[-1][1]/(k/b))
if __name__=='__main__':print(review(json.loads(Path('bands_v3.json').read_bytes())))

