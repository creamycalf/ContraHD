from pathlib import Path
from PIL import Image
import json, numpy as np, sys,subprocess
v=Path("verification-current")
tag=sys.argv[1]
o=v/(tag+"-summary");o.mkdir(exist_ok=True)
def read(d,n="report"):return json.loads((d/(n+".json")).read_text(encoding="utf8"))
ref=read(v/"v116-r6-pkg")
def stats(a):
 out={}
 for k in [0,2,4,6]:
  if str(k) not in a:continue
  assert not a.get('error')
  rows=a[str(k)]
  assert rows[-1][0]>=(930 if k==0 else 520)
  t=0;last=None;g=[]
  for q in rows:
   t+=q[1]
   if last is None or last[0]!=q[0]:
    if last:g.append((t,q[0]))
    last=q;t=0
  vals=np.array([e[0] for e in g])
  out[k+1]=dict(ms=np.round([vals.mean(),*np.percentile(vals,[95,99]),vals.max()],2).tolist(),worst=max(g)[1],longFrames=[(round(t,2),f) for t,f in g if t>25],costMax={key:round(max(q[12].get(key,0) for q in rows),2) for key in ['paint','tick','draw','texImage2D','texSubImage2D','flush','capture']})
 return out
result={}
for side in ['dev','pkg']:
 suffix=lambda mode:tag+mode+'-'+side+(mode if side=='pkg' else '')
 d=v/suffix('')
 r=read(d);assert not r.get('error') and not r['control'].get('loadError')
 assert all(x['hd']=='ending-hd' for x in r['film'] if 0<x['phase']<5)
 cards=[x for x in r['ending'] if x['phase']==5]
 assert cards[-1]['thanks']['complete'] and len(set(x['thanks']['card'] for x in cards))==5
 assert all(min(x['thanks']['photos'])>0 for x in cards)
 assert r['ending'][-1]['mode']==5
 assert r['7-01140']['feetAudit']['foot']==191
 assert r['3-03270']['origin117']['y']==3
 assert r['control']['checkpoints']==ref['control']['checkpoints']
 keys=[k for k in r if k[0].isdigit()]
 assert all(r[k]['stats']['gl']==0 for k in keys)
 if side=='dev':first=r
 else:assert all(first[k]['stats']['tiles']==r[k]['stats']['tiles'] and first[k]['frame']==r[k]['frame'] for k in keys)
 s=result[side]=dict(scenes=len(keys),anchors=len(r['control']['checkpoints']),film=len(r['film']))
 subprocess.run([sys.executable,'tools/contact117.py',d.name],check=True)
 s['stages']={}
 for stage in range(1,9):
  rows=[x for x in r['feet'] if x[0]==stage and x[3]['standing'] and x[5]=='source-pose-hd']
  err=[abs(q[3]['foot']-q[3]['target']) for q in rows if 'target' in q[3]]
  s['stages'][stage]=dict(standing=len(rows),soleVsRam=max(err,default=None),shots=[[q[1],q[6]+q[7]['x'],round(q[3]['foot']+q[7]['y'],2)] for q in rows if '%d-%05d'%(stage,q[1]) in r])
 for mode in ['-normal-live','-speed-normal-live','-timing']:
  f=v/suffix(mode)
  if (f/'report.json').exists():s[mode]=read(f)
  if (f/'live.json').exists():s[mode]=stats(read(f,"live"))
 print(side,s['scenes'],[(k,[x["ms"] for x in s[k].values()]) for k in ['-normal-live','-speed-normal-live'] if k in s])
(o/'metrics.json').write_text(json.dumps(result,indent=2))
