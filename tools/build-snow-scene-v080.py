"""Integrate HD conifers and distant scenery; protect accepted ice and native masks."""
from pathlib import Path
import argparse,shutil,json,hashlib
import numpy as np
from PIL import Image,ImageFilter
R=Path(__file__).resolve().parents[1];A=R/'art/v080-snow-scene';A.mkdir(exist_ok=True)
ap=argparse.ArgumentParser();ap.add_argument('--tree',required=True);ap.add_argument('--background',required=True);args=ap.parse_args()
for source,name in [(args.tree,'conifer-original.png'),(args.background,'mountains-original.png')]:shutil.copy2(source,A/name)
K=4;W,H=5376,240
kind=np.frombuffer((R/'art/v079-snow-hd/stage-5-materials.bin').read_bytes(),np.uint8).reshape(H,W)
tree=Image.open(A/'conifer-original.png').convert('RGBA');alpha=tree.getchannel('A');assert alpha.getextrema()[0]==0,'Tree requires actual transparency';tree=tree.crop(alpha.getbbox())
far=Image.open(A/'mountains-original.png').convert('RGB');fp=np.array(far)
trees=kind==3;dilated=np.array(Image.fromarray(trees.astype('uint8')*255).filter(ImageFilter.MaxFilter(17)))>0
seen=np.zeros_like(trees);groups=[]
for sy,sx in zip(*np.where(dilated)):
 if seen[sy,sx]:continue
 q=[(int(sy),int(sx))];seen[sy,sx]=True;coords=[]
 for y,x in q:
  if trees[y,x]:coords.append((y,x))
  for yy,xx in [(y-1,x),(y+1,x),(y,x-1),(y,x+1)]:
   if 0<=yy<H and 0<=xx<W and dilated[yy,xx]and not seen[yy,xx]:seen[yy,xx]=True;q.append((yy,xx))
 if coords:
  ys,xs=zip(*coords);box=[min(xs),min(ys),max(xs)+1,max(ys)+1]
  if box[2]-box[0]>=8 and box[3]-box[1]>=8:groups.append(box)
forest=Image.new('RGBA',(W*K,H*K))
for l,t,r,b in groups:
 height=(b-t)*K;tile=tree.resize((round(tree.width/tree.height*height),height),Image.Resampling.LANCZOS)
 patch=Image.new('RGBA',((r-l)*K,height))
 count=max(1,int(np.ceil(patch.width/max(1,tile.width*.86))))
 for xx in np.linspace(0,max(0,patch.width-tile.width),count).astype(int):patch.alpha_composite(tile,(int(xx),0))
 forest.alpha_composite(patch,(l*K,t*K))
report={'treeGroups':groups,'protectedKinds':[1,2,4],'protectedPixelsChanged':0,'nativeRulesChanged':False,'sourceTree':list(tree.size),'sourceBackground':list(far.size),'atlas':[4096,5760]}
for name in ['stage-5-native-clean','stage-5-native-far']:
 source=Image.open(R/'art/v079-snow-hd'/(name+'.webp')).convert('RGB');out=Image.new('RGB',source.size)
 oldclean=Image.open(R/'art/v068-repair/stage-5-native-clean.png').convert('RGB')
 for row in range(6):
  base=np.array(source.crop((0,row*960,4096,(row+1)*960)))
  wx=np.clip(np.arange(4096)/K+row*896-64,0,W-1);wy=np.arange(960)/K;ix=wx.astype(int);iy=wy.astype(int)
  material=kind[iy[:,None],ix[None,:]];allowed=(material==0)|(material==3)
  protected=~allowed;gate=(wx[None,:]>=5280)&(wy[:,None]>=80);allowed&=~gate
  old=np.array(oldclean.crop((0,row*480,2048,(row+1)*480)).resize((4096,960),Image.Resampling.NEAREST))
  # Only proven empty sky plus the existing tree-group rectangles may change.
  scope=(material==0)&(old.max(2)<48)&(wy[:,None]>=16)&(wy[:,None]<174)
  for l,t,r,b in groups:scope|=(wx[None,:]>=l)&(wx[None,:]<r)&(wy[:,None]>=t)&(wy[:,None]<b)
  scope&=allowed
  if name.endswith('far'):
   fy=np.clip(((wy/240*.91+.04)*(far.height-1)).astype(int),0,far.height-1)
   coord=wx*(far.height-1)*.91/240;fx=(far.width-1-np.abs(coord%(2*(far.width-1))-(far.width-1))).astype(int)
   background=(fp[fy[:,None],fx[None,:]].astype(float)*[.47,.51,.59]).astype('uint8')
  else:background=np.full_like(base,[3,9,19])
  updated=np.where(scope[...,None],background,base)
  # Sample the complete transparent forest in original world coordinates.
  fa=np.array(forest)[:,np.clip((wx*K).astype(int),0,W*K-1)]
  a=fa[:,:,3:4].astype(float)/255;composite=(updated*(1-a)+fa[:,:,:3]*a).astype('uint8')
  updated=np.where((scope&(fa[:,:,3]>0))[...,None],composite,updated)
  report['protectedPixelsChanged']+=int(np.count_nonzero(np.any(updated!=base,axis=2)&protected))
  out.paste(Image.fromarray(updated),(0,row*960))
 out.save(A/(name+'.webp'),lossless=True,method=4)
 out.resize((2048,2880),Image.Resampling.LANCZOS).save(A/(name+'-2x.webp'),lossless=True,method=4)
for name in ['stage-5-materials.bin','stage-5-floor.bin','geometry.json']:shutil.copy2(R/'art/v079-snow-hd'/name,A/name)
assert report['protectedPixelsChanged']==0
report['nativeMaskSHA256']=hashlib.sha256((A/'stage-5-materials.bin').read_bytes()).hexdigest()
(A/'integration-report.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
