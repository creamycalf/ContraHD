from PIL import Image,ImageDraw
from pathlib import Path
import json,numpy as np,sys
p=Path("verification-current")/sys.argv[1]
r=json.loads((p/"report.json").read_text(encoding="utf8"))
imgs=[]
for k,v in r.items():
 if not isinstance(v,dict) or not v.get('feetAudit',{}).get("standing") or v["player"]!="source-pose-hd" or not v.get('px117'):continue
 x=v['px117'];y=v['feetAudit']['foot']
 if y>=231:continue
 b=Image.open(p/(k+".jpg"));a=Image.open(p/(k+".png"));w,h=a.size
 c=Image.new("RGB",(320,86))
 c.paste(b.crop((round(x*3.75)-80,round(y*2.25)-50,round(x*3.75)+80,round(y*2.25)+36)))
 c.paste(a.crop((x-40,round(y)-25,x+40,round(y)+18)).resize((160,86),0),(160,0))
 d=ImageDraw.Draw(c)
 for j in [0,160]:
  for l in [0,120]:d.line((j+l,50,j+l+39,50),'cyan')
 d.text((1,0),k)
 if k[0]=='3' and int(k[2:])>3300 and int(k[2:])%300:continue
 imgs.append(c)
print(len(imgs))
a=Image.new("RGB",(1280,86*((len(imgs)+3)//4)))
for i,c in enumerate(imgs):a.paste(c,(320*(i%4),86*(i//4)))
a.save(p/'feet117.jpg',quality=92)
