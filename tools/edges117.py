from pathlib import Path
import numpy as np,json,sys
from PIL import Image
p=Path('verification-current')/sys.argv[1]
r=json.loads((p/'report.json').read_text(encoding='utf8'))
def mask(s,a,hd):
 R,G,B=a.transpose(2,0,1)
 if s in (1,3):return (G>R*(1.06 if hd else 1.2))&(G>1.4*B)&(G>(85 if hd else 45))
 if s==5:return (B>138)&(G>115)&(R>90)
 if s==6:return (G>80)&(G>R*1.05)&(G>B*1.08)
 if s==7:return (R>110)&(G>40)&(R>B*1.45)
 if s==8:return (R>95)&(R>G*1.55)&(B>G*1.15)
def edge(s,a,x,y,hd):
 kx,ky=(3.75,2.25) if hd else (1,1)
 m=mask(s,a,hd)
 best=[]
 for side in [-1,1]:
  l,h=sorted([round((x+side*i)*kx) for i in (5,15)])
  m1=m[:,max(0,l):h]
  if l<0 or m1.shape[1]<4:continue
  q=m1.mean(1)
  n=max(2,round(4*ky))
  opts=[(q[j:j+n].mean()-q[j-n:j].mean(),j) for j in range(round((y-7)*ky),round((y+7)*ky)+1) if j>=n and j+n<=len(q)]
  if not opts:continue
  val,j=max(opts)
  if val>.25:best.append((float(val),j/ky))
 if not best:return None
 return round(max(best)[1],2)
data={}
for k,v in r.items():
 if not k[0].isdigit() or not v.get('feetAudit',{}).get('standing') or v['player']!='source-pose-hd' or not v.get('px117'):continue
 s=int(k[0]);x=v['px117'];y=v['feetAudit']['foot'];o=v['origin117']
 if s in [2,4] or not 8<y<232:continue
 native,hd=[edge(s,np.asarray(Image.open(p/(k+ext)).convert('RGB'),float),x,y,h) for h,ext in enumerate(['.png','.jpg'])]
 data[k]=[x+o['x'],o['y'],round(y,2),native,hd]
for s in [1,3,5,6,7,8]:
 rows=[(k,*a) for k,a in data.items() if k.startswith(str(s))]
 valid=[q for q in rows if q[-2] and q[-1]]
 print(s,len(rows),len(valid),sorted([(round(abs(q[-2]-q[-1]),2),q) for q in valid],reverse=True)[:3])
(p/'edges117.json').write_text(json.dumps(data,indent=2))
