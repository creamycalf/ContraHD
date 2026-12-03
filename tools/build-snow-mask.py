"""Compose a candidate from ROM masks and repeated materials; never register a scene."""
from pathlib import Path
import json, hashlib
import numpy as np
from PIL import Image, ImageDraw
R=Path(__file__).resolve().parents[1]; A=R/'art/snow-mask-candidate'; A.mkdir(exist_ok=True)
W,H,K=5376,240,6
floor=np.frombuffer((R/'art/v068-repair/stage-5-floor.bin').read_bytes(),np.uint8).reshape(H,W)>0
kind=np.frombuffer((R/'art/v068-repair/stage-5-materials.bin').read_bytes(),np.uint8).reshape(H,W)
sheet=Image.open(A/'material-candidates.png').convert('RGB'); cw,ch=sheet.width//2,sheet.height//2
spec=[]
for i in range(4):
 tile=sheet.crop((i%2*cw,i//2*ch,(i%2+1)*cw,(i//2+1)*ch))
 # Symmetric edge blending retains center detail and makes a periodic texture.
 arr=np.array(tile).astype(float); band=32
 for x in range(band):
  average=(arr[:,x]+arr[:,-1-x])/2; t=x/(band-1)
  arr[:,x]=average*(1-t)+arr[:,x]*t;arr[:,-1-x]=average*(1-t)+arr[:,-1-x]*t
 tile=Image.fromarray(arr.astype('uint8'));tile.save(A/f'material-{i}.png')
 spec.append(dict(id=f'material-{i}',image=str(A/f'material-{i}.png'),nativeSize=[64,64],tileable=True,tilingAxes='x'))
# Isolated trees: native foliage connected components, bottom center anchors.
seen=np.zeros((H,W),bool); anchors=[]
for sy,sx in zip(*np.where(kind==3)):
 if seen[sy,sx]:continue
 q=[(int(sy),int(sx))];seen[sy,sx]=True
 for y,x in q:
  for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
   if 0<=yy<H and 0<=xx<W and kind[yy,xx]==3 and not seen[yy,xx]:seen[yy,xx]=True;q.append((yy,xx))
 ys,xs=zip(*q); l,r,t,b=min(xs),max(xs)+1,min(ys),max(ys)+1
 if r-l>=8 and b-t>=24:anchors.append(dict(x=(l+r)/2,y=b,width=r-l,height=b-t,variant=len(anchors)%4,nativeBox=[l,t,r,b]))
(A/'anchors.json').write_text(json.dumps(anchors,indent=2))
mat=np.array(Image.open(A/'material-0.png'));mh,mw=mat.shape[:2]
far=Image.open(R/'art/v041-atmosphere/stage-5-distant.png').convert('RGB')
old=Image.open(R/'art/v084-whole-snow/stage-5-whole.webp').convert('RGB')
atlas=Image.new('RGB',(1024*K,1440*K)); alpha=Image.new('L',atlas.size)
for row in range(6):
 wx=np.clip(np.arange(1024)+row*896-64,0,W-1); mask=floor[:,wx]
 # Continuous distance from each solid run's top, including stacked platforms.
 depth=np.zeros(mask.shape,np.uint16)
 for y in range(H):depth[y]=np.where(mask[y],(depth[y-1]+1 if y else 1),0)
 mask6=np.repeat(np.repeat(mask,K,axis=0),K,axis=1);dep=np.repeat(np.repeat(depth,K,axis=0),K,axis=1)
 yy,xx=np.indices(mask6.shape); worldx=xx+int(row*896-64)*K
 pixels=mat[(yy%(mh-100))+100,worldx%mw].copy().astype(float)
 # Snow band/highlight/contact shading lie inside the exact solid silhouette.
 snow=dep<=4;pixels[snow]=np.clip(pixels[snow]*.28+[170,185,195],0,255)
 pixels[dep==1]=np.clip(pixels[dep==1]*1.08,0,255)
 shade=(dep>4)&(dep<=8);pixels[shade]*=.74
 base=far.resize((1024*K,240*K),Image.Resampling.LANCZOS)
 # Keep native rail/fixture art independent of the terrain fill.
 rails=np.repeat(np.repeat(kind[:,wx]==4,K,axis=0),K,axis=1)
 source=old.crop((0,row*old.height//6,old.width,(row+1)*old.height//6)).resize(base.size,Image.Resampling.LANCZOS)
 base.paste(source,(0,0),Image.fromarray(rails.astype('uint8')*255))
 base.paste(Image.fromarray(pixels.astype('uint8')),(0,0),Image.fromarray(mask6.astype('uint8')*255))
 atlas.paste(base,(0,row*240*K));alpha.paste(Image.fromarray(mask6.astype('uint8')*255),(0,row*240*K))
atlas.save(A/'terrain.webp',quality=95);alpha.save(A/'terrain-alpha.png')
# Verify EVERY alpha sample against the ROM mask, including all stacked edges.
contactErrors=0
for row in range(6):
 wx=np.clip(np.arange(1024)+row*896-64,0,W-1)
 actual=np.array(alpha.crop((0,row*240*K,1024*K,(row+1)*240*K)))>0
 expected=np.repeat(np.repeat(floor[:,wx],K,axis=0),K,axis=1)
 contactErrors+=int(np.count_nonzero(actual!=expected))
report=dict(status='候选',density=K,contactOffset=0,alphaMismatches=contactErrors,treeAnchors=len(anchors),scope='Terrain source density only; background remains below threshold. Tone and tree appearance await review.',sourceSHA256={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in [R/'art/v068-repair/stage-5-floor.bin',R/'art/v068-repair/stage-5-materials.bin']})
(A/'build-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(A/'gate-spec.json').write_text(json.dumps(dict(assets=spec),indent=2))
review=atlas.resize((1024,1440));review.save(A/'terrain-review.jpg',quality=90)
print(json.dumps(report,ensure_ascii=False));assert contactErrors==0
