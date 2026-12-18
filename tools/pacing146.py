from pathlib import Path
import json
step=1000/60
def simulate(seq,proposed):
 lag=0
 counts=[0]*6
 for d in seq:
  d=min(d,100)
  if proposed:
   for n in [.5,1,2,3]:
    if abs(d-step*n)<min(1.5,step*n*.08):
     d=step*n
     break
  lag+=d
  n=min(5,int((lag+(.00001 if proposed else .35))/step))
  lag-=n*step
  if proposed and n>2:n=2;lag=0
  counts[n]+=1
 return counts,round(sum(i*x for i,x in enumerate(counts))*1000/sum(seq),2)
for p in sorted(Path('verification-current').glob('save14?-?.json')):
 seq=[x[1] for x in json.loads(p.read_text())['intervals']]
 print(p.stem,simulate(seq,False),simulate(seq,True))
for hz in [58,60,62,90,100,120,144]:
 seq=[1000/hz]*(60*hz)
 print(hz,simulate(seq,False),simulate(seq,True))
