from pathlib import Path
import json,sys
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/music-v052/python'))
import numpy as np
Q=R/'verification-v058'
rows=[]
for p in sorted(Q.glob('cue-*.json')):
 d=json.loads(p.read_text())
 if not isinstance(d,dict) or 'frames' not in d:continue
 a=np.zeros((d['frames'],8),int)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
 active=np.any(a[:,[1,3,5]]>0,axis=1);nz=np.flatnonzero(active)
 edges=np.r_[0,np.flatnonzero(np.any(a[1:,[0,2,4]]!=a[:-1,[0,2,4]],axis=1))+1,len(a)];dur=np.diff(edges);v,c=np.unique(dur[(dur>=3)&(dur<=24)],return_counts=True)
 histogram=sorted(zip(c.tolist(),v.tolist()),reverse=True)[:8]
 candidates=[]
 if d['code'] in [0x5e,0x66]:
  p=a[:,[0,2,4]];k=np.rint(69+12*np.log2(np.maximum(1,1789773/(np.array([16,16,32])*(p+1)))/440)).astype(int);k[a[:,[1,3,5]]==0]=0
  best=[]
  for lag in range(180,min(5401,len(a)//2)):
   match=float(np.all(k[180:len(a)-lag]==k[180+lag:],axis=1).mean())
   best.append((round(match,6),lag))
   if match>.99:candidates.append((lag,round(match,6)))
  if not candidates:candidates=sorted(best,reverse=True)[:8]
 row=dict(id=d['id'],code=d['code'],events=len(d['events']),first=int(nz[0]) if len(nz) else None,last=int(nz[-1]) if len(nz) else None,codes=d['codes'],noteDurationHistogram=histogram,loopCandidates=candidates[:15])
 rows.append(row)
(Q/'cue-analysis.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
print(json.dumps(rows,indent=2))
