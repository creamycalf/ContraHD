"""Source-defined landing lips and visible vertical cliff boundaries."""
from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np,json,argparse
parser=argparse.ArgumentParser();parser.add_argument('--stage',type=int,default=1);args=parser.parse_args()
R=Path(__file__).resolve().parents[1];A=R/f'art/composition-upscale/stage-{args.stage}/v100-row-crops'
bands={
'r2-c2':{'h':[(4,180,100,125),(238,312,145,175),(154,300,185,218),(5,25,140,166)],'v':[(130,180,182,205),(178,290,307,333)]},
'r2-c3':{'h':[(61,135,188,214),(105,226,229,255),(270,345,98,125),(232,300,147,173),(308,345,211,236)],'v':[(215,300,48,77)]},
'r3-c0':{'h':[(85,156,101,128),(45,118,145,175),(210,275,146,173),(253,345,186,217),(120,161,211,238),(80,120,266,295)],'v':[(130,196,151,182)]},
'r3-c1':{'h':[(5,140,183,212),(244,345,221,248),(78,188,266,298)],'v':[(216,288,148,176),(260,300,230,258)]}}
if args.stage==8:bands={'r0-c0':{'h':[(5,260,278,312),(278,350,210,240),(365,383,145,177)],'v':[(238,286,257,288)]}}
if args.stage==8:bands.update({'r0-c1':{'h':[(86,164,146,168),(250,370,145,168),(2,165,215,239),(222,260,269,292),(340,378,269,292)],'v':[(176,212,66,88),(174,212,228,253)]},'r0-c2':{'h':[(5,195,145,174),(145,285,216,242),(52,79,269,293),(307,378,269,294)],'v':[(176,215,190,216),(248,293,130,152)]},'r0-c3':{'h':[(35,370,269,294),(2,16,213,243)],'v':[]}})
if args.stage==8:bands.update({'r0-c4':{'h':[(5,80,270,293),(170,375,291,316)],'v':[]},'r1-c1':{'h':[(72,112,237,259),(185,287,263,286),(328,380,195,216),(273,375,289,315)],'v':[(269,320,59,82),(221,261,309,333)]}})
def lines(image,guide,reference=None):
 a=np.asarray(image.filter(ImageFilter.GaussianBlur(1)),float);green=a[:,:,1]-(a[:,:,0]+a[:,:,2])/2 if args.stage==1 else (a[:,:,0]+a[:,:,2])/2-a[:,:,1];warm=a[:,:,0]+a[:,:,1]-2*a[:,:,2];result=[]
 for orientation,rows in guide.items():
  signal=green if orientation=='h' else warm.T
  for left,right,lo,hi in rows:
   for x in range(left,right-7,8):
    g=np.gradient(signal[lo:hi,x:min(x+12,right)].mean(axis=1));g=np.abs(g) if orientation=='v' else g
    target=(reference[len(result)]['at'] if reference else (lo+hi)/2)-lo
    peaks=[j for j in range(1,len(g)-1) if g[j]>=g[j-1] and g[j]>g[j+1] and g[j]>=3]
    peak=(min(peaks,key=lambda j:abs(j-target)) if reference else max(peaks,key=lambda j:g[j])) if peaks else int(np.argmax(g[1:-1]))+1
    d=g[peak-1]-2*g[peak]+g[peak+1];sub=.5*(g[peak-1]-g[peak+1])/d if abs(d)>1e-8 else 0
    result.append(dict(axis=orientation,cross=x,at=lo+peak+float(np.clip(sub,-.5,.5)),strength=float(g[peak])))
 return result
out=[]
for tile,guide in bands.items():
 src=Image.open(A/(tile+'-source.png')).convert('RGB');candidate=A/(tile+'-aligned.png');candidate=candidate if candidate.exists() else A/(tile+'-detail.png');raw=Image.open(candidate).convert('RGB');small=raw.resize(src.size,Image.Resampling.LANCZOS)
 density=json.loads((A/(tile+'-source.json')).read_text(encoding='utf8'))['sourcePixelsPerNative'];ref=lines(src,guide);dst=lines(small,guide,ref);offsets=[abs(x['at']-y['at'])/density for x,y in zip(ref,dst)]
 out.append(dict(tile=tile,bands=guide,samples=len(ref),maximumNativeOffset=max(offsets),passed=max(offsets)<=1,worst=sorted([dict(source=x,candidate=y,offsetNative=z)for x,y,z in zip(ref,dst,offsets)],key=lambda r:r['offsetNative'],reverse=True)[:4],scope='Source-defined primary grass lips and sampled cliff boundaries; other silhouettes require visual review'))
(A/'contours-batch3.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps([{k:r[k]for k in ['tile','samples','maximumNativeOffset','passed']}for r in out]))
