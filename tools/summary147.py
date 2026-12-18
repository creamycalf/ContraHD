from pathlib import Path
from statistics import median
import json
for v in (146,147):
 totals=[]
 for run in 'abc':
  stages=[json.loads(Path(f'verification-current/bench147-{v}{run}-{i}.json').read_text('utf8')) for i in range(1,9)]
  assert all(x['gl']==0 and x['display']=='stretch' and bool(x['entry'].get('cached'))==(v==147) for x in stages)
  totals.append(stages)
  t=[d for x in stages for _,d in x['intervals']]
  print(v,run,sum(x['loadMs'] for x in stages),len(t),median(t),sorted(t)[int(len(t)*.95)],sum(d>50 for d in t),max(t))
 for i in range(8):
  print(i+1,median(x[i]['loadMs'] for x in totals),[sum(d>50 for _,d in x[i]['intervals']) for x in totals])

for i in (3,5,6,7,8):
 print('stage',i)
 for v in (146,147):
  for f in sorted(Path('verification-current').glob(f'transfer{v}perf*-{i}.json')):
   a=json.loads(f.read_text('utf8'))
   assert not a['gl']
   t=sorted(x[4] for x in a['rows'] if x[5] and x[3]==4)
   print(f.stem,len(t),round(median(t),2),round(t[int(len(t)*.95)],2))
