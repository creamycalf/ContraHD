"""Reintegrate authored HD materials through the existing native ice mask.
No topology, floor, water, tree, gate, collision or native timing edits.
"""
from pathlib import Path
import argparse,json,shutil,hashlib
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/v079-snow-hd';A.mkdir(exist_ok=True)
ap=argparse.ArgumentParser();ap.add_argument('--snow-material',required=True);args=ap.parse_args()
shutil.copy2(args.snow_material,A/'snow-lip-original.png')
K=4;W,H=5376,240
kind=np.frombuffer((R/'art/v068-repair/stage-5-materials.bin').read_bytes(),np.uint8).reshape(H,W)
edges=json.loads((R/'art/v068-repair/geometry.json').read_text())['snowEdges']
rock=np.array(Image.open(R/'art/v066-states/snow-material-original.png').convert('RGB'))
cap=np.array(Image.open(A/'snow-lip-original.png').convert('RGB'))
def sample(tex,x,y,wrap_y=True):
 h,w=tex.shape[:2];overlap=96;period=w-overlap;px=x%period;ix=px.astype(int);ax=np.clip(px/overlap,0,1)[...,None]
 if wrap_y:
  py=y%(h-overlap);iy=py.astype(int);ay=np.clip(py/overlap,0,1)[...,None]
 else:iy=np.clip(y,0,h-1).astype(int);ay=np.ones((*iy.shape,1))
 ix,iy=np.broadcast_arrays(ix,iy);ax=np.broadcast_to(ax,(*ix.shape,1));ay=np.broadcast_to(ay,(*ix.shape,1))
 x2=np.minimum(w-1,ix+period);y2=np.minimum(h-1,iy+h-overlap)
 a=tex[iy,ix].astype(np.float32)*ax+tex[iy,x2].astype(np.float32)*(1-ax)
 b=tex[y2,ix].astype(np.float32)*ax+tex[y2,x2].astype(np.float32)*(1-ax)
 return np.clip(a*ay+b*(1-ay),0,255).astype(np.uint8)
report={'nativeRulesChanged':False,'nativeMaskUnchanged':True,'atlasScale':K,'sourceRockPixels':list(rock.shape[:2][::-1]),'oldRockStripHeight':37,'outputs':[],'outsideIcePixelsChanged':0}
for name in ['stage-5-native-clean','stage-5-native-far']:
 original=Image.open(R/'art/v068-repair'/(name+'.png')).convert('RGB');out=Image.new('RGB',(1024*K,1440*K))
 for row in range(6):
  base=np.array(original.crop((0,row*480,2048,(row+1)*480)).resize((4096,960),Image.Resampling.NEAREST))
  wx=np.clip(np.arange(4096)/K+row*896-64,0,W-1);wy=np.arange(960)/K
  mask=kind[wy.astype(int)[:,None],wx.astype(int)[None,:]]==1
  material=sample(rock,wx[None,:]*4,wy[:,None]*4)
  # Snow lips follow every original horizontal native contact independently.
  for left,right,y in edges:
   xs=np.flatnonzero((wx>=left)&(wx<right));ys=np.flatnonzero(wy>=y)
   if not len(xs)or not len(ys):continue
   depth=(wy[ys,None]-y)*8
   depth=np.where(depth<cap.shape[0],depth,200+(depth-200)%(cap.shape[0]-200))
   # One coherent snow-to-rock painting per contact. No cross-fade between
   # two different boulder patterns, which would leave a ghosted stripe.
   material[np.ix_(ys,xs)]=sample(cap,wx[xs][None,:]*4,depth,False)
  updated=np.where(mask[...,None],material,base)
  report['outsideIcePixelsChanged']+=int(np.count_nonzero(np.any(updated!=base,axis=2)&~mask))
  out.paste(Image.fromarray(updated),(0,row*960))
 out.save(A/(name+'.webp'),lossless=True,method=4)
 out.resize((2048,2880),Image.Resampling.LANCZOS).save(A/(name+'-2x.webp'),lossless=True,method=4)
 report['outputs'].append({'file':name+'.webp','size':out.size})
for name in ['stage-5-materials.bin','stage-5-floor.bin','geometry.json']:shutil.copy2(R/'art/v068-repair'/name,A/name)
report['materialsSHA256']=hashlib.sha256((A/'stage-5-materials.bin').read_bytes()).hexdigest();assert report['outsideIcePixelsChanged']==0
(A/'integration-report.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
