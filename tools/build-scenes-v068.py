"""Bake continuous native-aligned surfaces; no change to collision or live CHR."""
from pathlib import Path
import json,sys
R=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
from PIL import Image,ImageFilter
import numpy as np
A=R/'art/v068-repair';A.mkdir(exist_ok=True)
campaign=json.loads((R/'art/v018-worlds/campaign.json').read_text('utf8'))
records={(r['config'],r['id']):r for r in json.loads((R/'art/v011-campaign/reference/background-records.json').read_text('utf8'))}
s=campaign['stages'][4];W,H=s['dimensions'];K=2
kind=np.zeros((H,W),np.uint8);floor=np.zeros_like(kind)
pipeids={21,26,27,31,32,105};machineids={28,29,30,81,82,83,96,97,98,99,100,101,102,108}
gateids={49,72,73,74,75,76,77,78,79}
for page in s['screens']:
 for n,rid in enumerate(page['supertiles']):
  r=records[page['config'],rid];ox=page['index']*256+n%8*32;oy=16+n//8*32
  for qy in range(2):
   for qx in range(2):
    t=r['tiles'][qy*8+qx*2];code=0 if not t else 1 if t<32 else 0 if t<240 else 3
    if code:floor[oy+qy*16:min(H,oy+qy*16+16),ox+qx*16:ox+qx*16+16]=1
  if page['config']==15 and rid in gateids:continue
  if rid in machineids:
   if rid in {81,82,83}:kind[oy:min(H,oy+32),ox:ox+32]=1
   continue
  for k,tile in enumerate(r['tiles']):
   x=ox+k%4*8;y=oy+k//4*8
   if y>=H or not any(r['patterns'][k]):continue
   pal=(r['palette']>>(((k//4>=2)*2+(k%4>=2))*2)&3)*4
   v=4 if rid in pipeids else 1 if pal==0 and tile not in [0,104,105,106,107] else 3 if pal==4 else 2 if pal==12 else 0
   if v:kind[y:min(H,y+8),x:x+8]=v
kind[(floor>0)&(kind==0)]=1
# One display contact correction for BOTH ice and pipe. Never move actors.
kind[4:]=kind[:-4].copy();kind[:4]=0;floor[4:]=floor[:-4].copy();floor[:4]=0
ice=kind==1;water=kind==2;rail=kind==4;trees=kind==3
native=Image.open(R/'art/v033-campaign/stage-5-clean.png').convert('RGB').resize((1024,1440),Image.Resampling.LANCZOS)
far=np.array(Image.open(R/'art/v041-atmosphere/stage-5-distant.png').convert('RGB'))
yy,xx=np.indices((H*K,W*K));wx=xx/K;wy=yy/K
def repeat_mirror(coord,length):
 return (length-1-np.abs(coord%(2*(length-1))-(length-1))).astype(int)
def seamless_sample(p,x,y,overlap=8):
 h,w=p.shape[:2];px=x%(w-overlap);py=y%(h-overlap)
 ix=px.astype(int);iy=py.astype(int);ax=np.clip(px/overlap,0,1)[...,None];ay=np.clip(py/overlap,0,1)[...,None]
 # Cross-fade wrap edges without mirroring diagonal rocks into diamonds.
 q=p[iy,ix].astype(float)*ax+p[iy,np.minimum(w-1,ix+w-overlap)].astype(float)*(1-ax)
 z=p[np.minimum(h-1,iy+h-overlap),ix].astype(float)*ax+p[np.minimum(h-1,iy+h-overlap),np.minimum(w-1,ix+w-overlap)].astype(float)*(1-ax)
 return q*ay+z*(1-ay)
rock=np.array(native.crop((80,171,570,208)))
stone=seamless_sample(rock,wx,wy)
cap=np.array(native.crop((210,147,306,183)))
up=lambda x:np.repeat(np.repeat(x,K,0),K,1)
land=up(ice);snowedges=[]
# All native flat contacts, including lower terraces in a connected cliff.
# The material is world-continuous; no independently shifted columns/cards.
edge=(floor>0)&~np.vstack([np.zeros((1,W),bool),floor[:-1]>0])
for y in range(32,H):
 active=edge[y]&ice[y];starts=np.where(active&~np.r_[False,active[:-1]])[0]
 for left in starts:
  right=left+1
  while right<W and active[right]:right+=1
  snowedges.append([int(left),int(right),int(y)])
  for dy in range(min(24,H-y)):
   ys=(y+dy)*K;xs=np.arange(left*K,right*K);cx=xs/K%(cap.shape[1]-8);ix=cx.astype(int);blend=np.clip(cx/8,0,1)[:,None];sample=cap[min(cap.shape[0]-1,dy),ix].astype(float)*blend+cap[min(cap.shape[0]-1,dy),np.minimum(cap.shape[1]-1,ix+cap.shape[1]-8)].astype(float)*(1-blend)
   if dy<2:sample=sample*.2+np.array([225,240,250])*.8
   alpha=1 if dy<14 else max(0,(24-dy)/10)
   ok=land[ys,xs]
   for sub in range(K):stone[ys+sub,xs]=np.where(ok[:,None],stone[ys+sub,xs]*(1-alpha)+sample*alpha,stone[ys+sub,xs])
waterart=np.array(Image.open(R/'art/v013-stage1/water.png').convert('RGB'))
river=waterart[((wy/64%1)*(waterart.shape[0]-1)).astype(int),((wx/192%1)*(waterart.shape[1]-1)).astype(int)].astype(float)*[.57,.82,.94]
pipe=np.array(native.crop((10,148,54,164)))
metal=pipe[repeat_mirror(np.maximum(0,wy-180),pipe.shape[0]),repeat_mirror(wx,pipe.shape[1])].astype(float)
# Reuse the complete, already reviewed isolated pillars. Multi-height cliffs
# use the continuous material above, so a terrace cannot pull its neighbor.
old=Image.open(R/'art/v067-snow/stage-5-native-far.png')
oldmatches=json.loads((R/'art/v067-snow/landform-matches.json').read_text('utf8'))
def from_atlas(x,y,w,h):
 row=x//896;local=x-row*896+64
 return old.crop((local*K,(row*240+y)*K,(local+w)*K,(row*240+y+h)*K))
def pine_cut(box):
 im=native.crop(box);p=np.array(im).astype(float);alpha=np.clip((p.max(2)-22)*6,0,255)
 alpha=np.where((p[:,:,0]>p[:,:,2]*1.25)&(p[:,:,0]>14),255,alpha)
 im=im.convert('RGBA');im.putalpha(Image.fromarray(alpha.astype('uint8')));return im
pine=pine_cut((328,49,587,145));small=pine_cut((96,216,320,240))
# Column spans include crown and trunk without separate 8px clipping bands.
def groups(mask):
 seen=np.zeros(mask.shape,bool)
 for sy,sx in zip(*np.where(mask)):
  if seen[sy,sx]:continue
  q=[(sy,sx)];seen[sy,sx]=True;coords=[]
  for cy,cx in q:
   if trees[cy,cx]:coords.append((cy,cx))
   for ny,nx in [(cy-1,cx),(cy+1,cx),(cy,cx-1),(cy,cx+1)]:
    if 0<=ny<H and 0<=nx<W and mask[ny,nx]and not seen[ny,nx]:seen[ny,nx]=True;q.append((ny,nx))
  if coords:yield coords
forest=Image.new('RGBA',(W*K,H*K))
for coords in groups(np.array(Image.fromarray(trees.astype('uint8')*255).filter(ImageFilter.MaxFilter(17)))>0):
 ys,xs=zip(*coords);l,t,r,b=min(xs),min(ys),max(xs)+1,max(ys)+1;bw,bh=r-l,b-t
 if bw<8 or bh<8:continue
 template=small if bh<=32 else pine;tile=template.resize((round(template.width/template.height*bh*K),bh*K),Image.Resampling.LANCZOS)
 patch=Image.new('RGBA',(bw*K,bh*K))
 for x in range(0,bw*K,tile.width):patch.alpha_composite(tile,(x,0))
 forest.alpha_composite(patch,(l*K,t*K))
# A single complete gate, never ice classification or unrelated per-tile art.
gate=native.crop((880,1326,1024,1410)).convert('RGBA');a=np.array(gate);mask=a[:,:,:3].max(2)>31;outside=np.zeros(mask.shape,bool);queue=[]
def add(y,x):
 if 0<=y<mask.shape[0]and 0<=x<mask.shape[1]and not mask[y,x]and not outside[y,x]:outside[y,x]=True;queue.append((y,x))
for x in range(mask.shape[1]):add(0,x);add(mask.shape[0]-1,x)
for y in range(mask.shape[0]):add(y,0);add(y,mask.shape[1]-1)
for y,x in queue:add(y-1,x);add(y+1,x);add(y,x-1);add(y,x+1)
gate.putalpha(Image.fromarray((~outside).astype('uint8')*255));gate=gate.resize((96*K,100*K),Image.Resampling.LANCZOS)
for distant in [False,True]:
 fy=np.clip((wy/240*.91+.04)*(far.shape[0]-1),0,far.shape[0]-1).astype(int)
 fx=repeat_mirror(wx*(far.shape[0]-1)*.91/240,far.shape[1])
 rgb=far[fy,fx].astype(float)*[.47,.51,.59]if distant else np.zeros((*xx.shape,3))+[3,9,19]
 rgb=np.where(up(water)[...,None],river,rgb);rgb=np.where(land[...,None],stone,rgb);rgb=np.where(up(rail)[...,None],metal,rgb)
 world=Image.fromarray(np.clip(rgb,0,255).astype('uint8'))
 for item in oldmatches:
  l,t,r,b=item['native']
  if r-l<=128 and l in [1856,1952,2016]:world.paste(from_atlas(l,t,r-l,b-t),(l*K,t*K))
 world.paste(forest,(0,0),forest);world.paste(gate,(5280*K,80*K),gate)
 atlas=Image.new('RGB',(1024*K,1440*K));pixels=np.array(world)
 for row in range(6):
  ids=np.clip(np.arange(1024*K)+(row*896-64)*K,0,W*K-1);atlas.paste(Image.fromarray(pixels[:,ids]),(0,row*240*K))
 name='stage-5-native-far'if distant else'stage-5-native-clean'
 atlas.save(A/(name+'.png'),optimize=True);atlas.save(A/(name+'.webp'),quality=94,method=6)
(A/'stage-5-materials.bin').write_bytes(kind.tobytes());(A/'stage-5-floor.bin').write_bytes(floor.tobytes())
(A/'geometry.json').write_text(json.dumps(dict(world=[W,H],contactOffset=4,snowEdges=snowedges,gate=[5280,80,96,100],nativeRulesChanged=False,continuousMaterial=True,oldColumnResizingRemoved=True),indent=2),encoding='utf8')
print('Built all 21 snow screens with native contacts and complete gate.',flush=True)
