from PIL import Image
import json,numpy as np
from pathlib import Path
def read(p):return json.loads(Path(p).read_text(encoding="utf8"))
s=read("art/v018-worlds/campaign.json")["stages"][2]
t={x["id"]:x["tiles"] for x in read("art/v018-worlds/source-topology.json") if x["config"]==2}
d=Path("art/new-art-trial")
m=read(d/"manifest.json")["stages"][2]
a=Image.new("RGB",(m["width"],m["height"]))
for c in m["chunks"]:a.paste(Image.open(d/c["file"]),c["box"][:2])
a=a.resize((768*2,896*2))

a=np.asarray(a,dtype=float)
r,g,b=a.transpose(2,0,1)
score=(g>90)&(g>r*1.09)&(g>b*1.5)
lines=[]
for page,screen in enumerate(s["screens"][::-1]):
 t={x["id"]:x["tiles"] for x in read("art/v018-worlds/source-topology.json") if x["config"]==screen["config"]}
 for j,id in enumerate(screen["supertiles"]):
  for dy in [0,16]:
   if t.get(id,[0]*16)[dy//2]!=1 or j//8*32+dy>=240:continue
   y=page*256+j//8*32+dy;x=j%8*32
   u=(x+y//768*256)*2;v=(y%768+64)*2
   q=score[v-20:v+20,u+6:u+58].mean(1)
   e=np.where(q>.52)[0]
   lines.append([x,y,(int(e[0])-20)/2 if len(e) else None])
print('native spans',len(lines))


patches=[]
for x,y,_ in lines:
 if y<256:continue
 for col in range(3):
  u=(x+col*256)*2;v=(y-col*768+64)*2
  if not 24<=v<1768:continue
  q=score[v-18:v+20,u+6:u+58].mean(1)
  edges=[j for j in range(1,len(q)-2) if q[j-1]<.52<=min(q[j:j+3])]
  if not edges:continue
  e=min(edges,key=lambda j:abs(j-22))
  patches.append([u//2,v//2,(e-18)/2])
print(len(patches))
Path('pc-app/ledges117.json').write_text(json.dumps(patches))
