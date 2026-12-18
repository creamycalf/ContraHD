from pathlib import Path
import json,statistics as st
root=Path('verification-current')
files=sorted(root.glob('check148paired[56]-*.json'))
assert len(files)==16
for f in files:
 a=json.loads(f.read_text())
 assert a['gl']==0 and a['checks']>0
 frames={x[2] for x in a['rows'] if x[5] and x[3]==4}
 pairs=[x for x in a['pairs'] if x[0] in frames]
 if not pairs:continue
 vals=[st.mean(v) for v in list(zip(*pairs))[2:]]
 print(f.stem,a['checks'],len(pairs),[round(v,3) for v in vals],round(100*(1-vals[1]/vals[0]),1))

for v in [147,148]:
 for run in 'def':
  data=[json.loads((root/f'bench147-{v}{run}-{i}.json').read_text('utf8')) for i in range(1,9)]
  assert all(x['entry']['cached'] and x['gl']==0 and x['display']=='stretch' for x in data)
  intervals=[x[1] for a in data for x in a['intervals']]
  print(v,run,len(intervals),st.median(intervals),sorted(intervals)[int(len(intervals)*.95)],max(intervals),[sum(x[1]>50 for x in a['intervals']) for a in data])
