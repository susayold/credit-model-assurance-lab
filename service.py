"""Offline research score. No application logs or persisted payloads."""
import math, json, hashlib
from pathlib import Path
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field
raw=Path("reference.json").read_bytes()
digest=hashlib.sha256(raw).hexdigest()
if digest!=json.loads(Path("intake.json").read_text())["sha256"]:
    raise RuntimeError("Model hash mismatch")
ref=json.loads(raw)
app=FastAPI(docs_url=None,redoc_url=None)
class Snapshot(BaseModel):
    model_config=ConfigDict(extra="forbid",strict=True)
    LIMIT_BAL: int=Field(gt=0,le=1000000)
    PAY_0: int=Field(ge=-2,le=8)
    BILL_AMT1: int=Field(ge=-200000,le=1000000)
    PAY_AMT1: int=Field(ge=0,le=1000000)

@app.post("/score")
def score(row: Snapshot):
    terms={f:w*(getattr(row,f)-m)/s for f,w,m,s in zip(ref['features'],ref['weights'],ref['mean'],ref['scale'],strict=True)}
    p=1/(1+math.exp(-ref['bias']-sum(terms.values())))
    reasons=sorted([k for k in terms if terms[k]>0],key=lambda k:(-terms[k],k))[:2]
    return dict(version=ref['version'],sha256=digest,p=p,review=p>=.20,reasons=reasons)
