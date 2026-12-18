from pathlib import Path
import json
root=Path('verification-current')
for i in range(1,9):
 row=[i];timings=[]
 for v in [144,145]:
  a=json.loads((root/f'transfer{v}audit-{i}.json').read_text())
  assert a['gl']==0
  frames={x[2] for x in a['rows'] if x[3]==4 and (x[5] or i in (1,2,4))}
  u=[x for x in a['uploads'] if x[0] in frames and x[2]<=245760]
  kb=sum(x[2] for x in u)/1024/len(frames)
  if v==144:old=kb
  else:row.extend([len(frames),round(old,1),round(kb,1),round(100*(1-kb/old),1)])
  f=root/f'transfer{v}timing-{i}.json'
  if f.exists():
   b=json.loads(f.read_text())
   assert b['gl']==0
   t=sorted(x[4] for x in b['rows'] if x[3]==4 and (x[5] or i in (1,2,4)))
   timings.append([round(t[int(len(t)*q)],2) for q in [.5,.95]])
 print(row+timings)
