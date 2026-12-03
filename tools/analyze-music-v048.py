from pathlib import Path
import json,numpy as np
R=Path(__file__).resolve().parents[1]
rows=[]
for stage in range(1,9):
 d=json.loads((R/f'verification-v048/state-music-{stage}.json').read_text());a=np.zeros((d['frames'],8),dtype=np.int32)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else d['frames']]=e[1:]
 p=a[:,[0,2,4]];keys=np.round(69+12*np.log2(np.maximum(1,1789773/(np.array([16,16,32])*(p+1))))-12*np.log2(440)).astype(int)
 keys[p==0]=0
 candidates=[]
 for lag in range(480,3601):
  match=np.all(keys[360:d['frames']-lag]==keys[360+lag:d['frames']],axis=1).mean()
  candidates.append((float(match),lag))
 best=sorted(candidates,reverse=True)[:5]
 edges=np.r_[0,np.where(keys[1:,0]!=keys[:-1,0])[0]+1,len(keys)];dur=np.diff(edges);values,counts=np.unique(dur[dur>=4],return_counts=True);hist=sorted(zip(counts.tolist(),values.tolist()),reverse=True)[:10]
 rows.append(dict(stage=stage,best=best,noteDurations=hist))
(R/'verification-v048/music-loop-analysis.json').write_text(json.dumps(rows,indent=2))
print(rows)
