"""Rebuild snow art on decoded native terrain cells, without changing game data."""
from pathlib import Path
import sys,json
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
from PIL import Image,ImageDraw,ImageFilter,ImageOps
import numpy as np
A=R/'art/v067-snow';s=json.loads((R/'art/v018-worlds/campaign.json').read_text('utf8'))['stages'][4]
records={(r['config'],r['id']):r for r in json.loads((R/'art/v011-campaign/reference/background-records.json').read_text('utf8'))}
policy=json.loads((R/'art/v033-campaign/layers.json').read_text('utf8'))['configs']['4'];parts=set(policy['ids']);W,H=s['dimensions'];K=2
kind=np.zeros((H,W),np.uint8);floor=np.zeros((H,W),np.uint8)
for page in s['screens']:
 for n,id in enumerate(page['supertiles']):
  r=records[page['config'],id];ox=page['index']*256+n%8*32;oy=16+n//8*32
  for qy in range(2):
   for qx in range(2):
    t=r['tiles'][qy*8+qx*2]
    if t and t<32:floor[oy+qy*16:min(H,oy+qy*16+16),ox+qx*16:ox+qx*16+16]=1
  if id in parts:
   if id==81:kind[oy:min(H,oy+32),ox:ox+32]=1
   continue
  for k,t in enumerate(r['tiles']):
   x=ox+k%4*8;y=oy+k//4*8
   if y>=H or not any(r['patterns'][k]):continue
   pal=(r['palette']>>(((k//4>=2)*2+(k%4>=2))*2)&3)*4
   rail_record=id in [26,27,31,32]
   v=4 if rail_record else 1 if pal==0 and t not in [0,104,105,106,107] else 3 if pal==4 else 2 if pal==12 else 4 if pal==8 else 0
   if v:kind[y:min(H,y+8),x:x+8]=v
# Displayed native feet contact is four pixels below the collision probe.
# The whole terrain moves together once; no viewport-driven offsets or warps.
native_rail=kind==4
kind[4:]=kind[:-4].copy();kind[:4]=0;kind[kind==4]=0;kind[native_rail]=4
floor[4:]=floor[:-4].copy();floor[:4]=0
ice=kind==1;rails=kind==4;water=kind==2;trees=kind==3
native=Image.open(R/'art/v033-campaign/stage-5-clean.png').convert('RGB').resize((1024,1440),Image.Resampling.LANCZOS)
rock=np.array(native.crop((304,623,348,706)))
far=np.array(Image.open(R/'art/v041-atmosphere/stage-5-distant.png').convert('RGB'))
yy,xx=np.indices((H*K,W*K));wx=xx/K;wy=yy/K
# Reuse COMPLETE foreground pieces from the earlier accepted painting.
# Match connected native ice landforms to their original painted landform;
# fit each piece to its native box once, then clip to the unchanged native
# silhouette. This preserves the artist's rounded rocks instead of stamping
# a mirrored material swatch over every platform.
def components(mask):
 seen=np.zeros(mask.shape,bool);out=[]
 for sy,sx in zip(*np.where(mask)):
  if seen[sy,sx]:continue
  q=[(sy,sx)];seen[sy,sx]=True;l=r=sx;t=b=sy
  for cy,cx in q:
   l=min(l,cx);r=max(r,cx);t=min(t,cy);b=max(b,cy)
   for ny,nx in [(cy-1,cx),(cy+1,cx),(cy,cx-1),(cy,cx+1)]:
    if 0<=ny<mask.shape[0] and 0<=nx<mask.shape[1] and mask[ny,nx] and not seen[ny,nx]:seen[ny,nx]=True;q.append((ny,nx))
  if len(q)>=12:out.append((l,t,r+1,b+1,q))
 return out
old=np.array(native);ox=np.arange(W);row=np.minimum(5,ox//896);local=np.clip(ox-row*896+64,0,1023);oldworld=old[row[None,:]*240+np.arange(H)[:,None],local[None,:]]
near=np.array(Image.fromarray(ice.astype('uint8')*255).filter(ImageFilter.MaxFilter(25)))>0
icecolor=(oldworld[:,:,2]>45)&(oldworld[:,:,1]>oldworld[:,:,2]*.58)&(oldworld[:,:,0]>oldworld[:,:,2]*.24)&near
candidate=np.array(Image.fromarray(icecolor.astype('uint8')*255).filter(ImageFilter.MaxFilter(3)))>0
painted=components(candidate);nativepieces=components(ice)
restored=Image.new('RGB',(W*K,H*K));restoredAlpha=Image.new('L',(W*K,H*K));matches=[]
for l,t,r,b,pixels in nativepieces:
 def score(c):
  a,y,z,v,_=c;inter=max(0,min(r,z)-max(l,a))*max(0,min(b,v)-max(t,y));return inter/max(1,(r-l)*(b-t)+(z-a)*(v-y)-inter)
 c=max(painted,key=score) if painted else None
 if c and score(c)>.05:
  a,y,z,v,cp=c;piece=oldworld[y:v,a:z].copy();mask=np.zeros((v-y,z-a),bool)
  # Dilation is only for finding connected pieces. Its added border must not
  # become a dark RGB seed when extending the painted rock to the native box.
  for yy0,xx0 in cp:mask[yy0-y,xx0-a]=icecolor[yy0,xx0]
  # Close dark fissures before flood-filling the outside. A fissure opening
  # onto the river is still solid painted rock, not a transparent hole.
  closed=ImageOps.expand(Image.fromarray(mask.astype('uint8')*255),border=6)
  closed=closed.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.MinFilter(11))
  mask=np.array(closed.crop((6,6,6+mask.shape[1],6+mask.shape[0])))>0
  # Keep dark internal crevices, replace only exterior background in the box.
  outside=np.zeros(mask.shape,bool);queue=[]
  def add(yy0,xx0):
   if 0<=yy0<mask.shape[0] and 0<=xx0<mask.shape[1] and not mask[yy0,xx0] and not outside[yy0,xx0]:outside[yy0,xx0]=True;queue.append((yy0,xx0))
  for xx0 in range(mask.shape[1]):add(0,xx0);add(mask.shape[0]-1,xx0)
  for yy0 in range(mask.shape[0]):add(yy0,0);add(yy0,mask.shape[1]-1)
  for yy0,xx0 in queue:add(yy0-1,xx0);add(yy0+1,xx0);add(yy0,xx0-1);add(yy0,xx0+1)
  matte=Image.fromarray((~outside).astype('uint8')*255)
  done=~outside;queue=list(zip(*np.where(done)))
  for yy0,xx0 in queue:
   for ny,nx in [(yy0-1,xx0),(yy0+1,xx0),(yy0,xx0-1),(yy0,xx0+1)]:
    if 0<=ny<done.shape[0] and 0<=nx<done.shape[1] and not done[ny,nx]:piece[ny,nx]=piece[yy0,xx0];done[ny,nx]=True;queue.append((ny,nx))
  source=Image.fromarray(piece)
  matches.append(dict(native=[int(l),int(t),int(r),int(b)],source=[int(a),int(y),int(z),int(v)],overlap=float(score(c))))
 else:source=native.crop((296,608,360,736));matte=Image.new('L',source.size,255);matches.append(dict(native=[int(l),int(t),int(r),int(b)],fallback=True))
 size=((r-l)*K,(b-t)*K)
 color=np.array(source.resize(size,Image.Resampling.LANCZOS));opacity=np.array(matte.resize(size,Image.Resampling.LANCZOS))
 # A large connected rock can contain several terraces. Fitting its overall
 # box alone placed lower snow caps several pixels below native feet. Register
 # each flat terrace once to its original display contact line, using the
 # nearest broad white snow cap. This is baked registration, never a moving UV.
 heights=[]
 for gx in range(l,r):
  col=np.where(ice[t:b,gx])[0];heights.append(int(col[0])if len(col)else -1)
 start=0;registration=[]
 while start<r-l:
  end=start+1
  while end<r-l and heights[end]==heights[start]:end+=1
  if heights[start]>=0 and end-start>=8:
   target=heights[start]*K;ys=[]
   for cx in range(start*K+K,(end-1)*K,K*2):
    lo,hi=max(0,target-24*K),min(size[1],target+24*K)
    col=color[lo:hi,cx].astype(float)
    white=(col[:,0]>120)&(col[:,1]>130)&(col[:,2]>140)&(opacity[lo:hi,cx]>200)
    rows=np.where(white)[0]+lo
    if len(rows):ys.append(int(rows[np.argmin(abs(rows-target))]))
   if len(ys)>=2:
    shift=int(np.clip(target-np.median(ys),-24*K,24*K))
    if shift:
     # Keep both the snow contact and the original bottom registered. Simply
     # shifting/clamping repeated the last scanline into a striped column.
     rows=np.arange(size[1],dtype=float);cap=target-shift
     mapped=np.where(rows<target,rows-shift,cap+(rows-target)*(size[1]-1-cap)/max(1,size[1]-1-target))
     mapped=np.clip(mapped,0,size[1]-1);low=np.floor(mapped).astype(int);high=np.minimum(low+1,size[1]-1);weight=mapped-low
     block=color[:,start*K:end*K].copy().astype(float);alpha=opacity[:,start*K:end*K].copy().astype(float)
     color[:,start*K:end*K]=(block[low]*(1-weight[:,None,None])+block[high]*weight[:,None,None]).astype('uint8')
     opacity[:,start*K:end*K]=(alpha[low]*(1-weight[:,None])+alpha[high]*weight[:,None]).astype('uint8')
    registration.append(dict(x=[int(l+start),int(l+end)],contact=int(t+heights[start]),shift=shift/K))
  start=end
 matches[-1]['terraceRegistration']=registration
 restored.paste(Image.fromarray(color),(l*K,t*K))
 restoredAlpha.paste(Image.fromarray(opacity),(l*K,t*K))
stone=np.array(restored).astype(float);surface=np.repeat(np.repeat(ice,K,0),K,1)
stoneAlpha=np.array(restoredAlpha).astype(float)/255*surface
rail=np.repeat(np.repeat(rails,K,0),K,1);wat=np.repeat(np.repeat(water,K,0),K,1)
# Rounded painted ice can reveal a few edge pixels inside its native box.
# Those edges must reveal the same river, rather than rectangular mountain
# cutouts below the river's surface. This is only an underlay; native terrain
# and the water's original visible region remain authoritative above it.
waterBehind=water.copy();wetcols=np.where(water.any(axis=0))[0]
if len(wetcols):
 for group in np.split(wetcols,np.where(np.diff(wetcols)>1)[0]+1):
  left,right=int(group[0]),int(group[-1])+1
  top=int(np.where(water[:,left:right])[0].min())
  waterBehind[top:,left:right]=True
wetbase=np.repeat(np.repeat(waterBehind,K,0),K,1)
waterSource=np.array(Image.open(R/'art/v013-stage1/water.png').convert('RGB'))
waterRGB=waterSource[((wy/64%1)*(waterSource.shape[0]-1)).astype(int),((wx/192%1)*(waterSource.shape[1]-1)).astype(int)].astype(float)*[.57,.82,.94]
# Native pipe joints are 14px high OAM sprites at y=177. A 16px metal tube
# directly underneath restores their intended connected profile. Pipes do
# not receive the humanoid feet correction used by the snowy rock ledges.
pipe=np.array(native.crop((10,148,54,164)))
metal=pipe[((wy%16)/16*(pipe.shape[0]-1)).astype(int),((wx%44)/44*(pipe.shape[1]-1)).astype(int)].astype(float)
tops=ice&~np.roll(ice,1,axis=0);tops[0]=False
caps=[]
for y in range(H):
 x=0
 while x<W:
  if not tops[y,x]:x+=1;continue
  left=x
  while x<W and tops[y,x]:x+=1
  if x-left>=8:caps.append((left,x,y))
capSource=native.crop((296,608,360,636))
for distant in [False,True]:
 fy=np.clip(((wy/240)*.91+.04)*(far.shape[0]-1),0,far.shape[0]-1).astype(int)
 # Keep the panorama's proportions: a cosine lookup compressed distant stars
 # into horizontal streaks near its turning points. Static mirrored tiling
 # gives continuous world coordinates without stretching those details.
 farspan=far.shape[1]-1
 fx=(farspan-np.abs((wx*(far.shape[0]-1)*.91/240)%(farspan*2)-farspan)).astype(int)
 rgb=far[fy,fx].astype(float)*[.47,.51,.59] if distant else np.zeros((*xx.shape,3),float)+[3,9,19]
 # Keep the far view throughout open space, including below suspended ledges.
 rgb=np.where(wetbase[...,None],waterRGB,rgb);rgb=rgb*(1-stoneAlpha[...,None])+stone*stoneAlpha[...,None];rgb=np.where(rail[...,None],metal,rgb)
 world=Image.fromarray(np.clip(rgb,0,255).astype('uint8'),'RGB')
 # Join the native crown/trunk cells into complete decorative forest groups.
 # Masking every 8px cell separately cut horizontal gaps through the trunks.
 def pineCut(box):
  p=native.crop(box);pa=np.array(p).astype(float)
  alpha=np.clip((pa.max(2)-22)*6,0,255)
  alpha=np.where((pa[:,:,0]>pa[:,:,2]*1.25)&(pa[:,:,0]>14),255,alpha)
  p=p.convert('RGBA');p.putalpha(Image.fromarray(alpha.astype('uint8')));return p
 pine=pineCut((321,27,569,145));smallpine=pineCut((96,216,320,240))
 treeLayer=Image.new('RGBA',world.size)
 groups=np.array(Image.fromarray(trees.astype('uint8')*255).filter(ImageFilter.MaxFilter(17)))>0
 for gl,gt,gr,gb,gp in components(groups):
  coords=[(cy,cx)for cy,cx in gp if trees[cy,cx]]
  if not coords:continue
  ys,xs=zip(*coords);left,right=min(xs),max(xs)+1;top,bottom=min(ys),max(ys)+1
  bw=right-left;bh=bottom-top
  if bw<8 or bh<8:continue
  template=smallpine if bh<=32 else pine
  tile=template.resize((max(1,round(template.width/template.height*bh*K)),bh*K),Image.Resampling.LANCZOS)
  forest=Image.new('RGBA',(bw*K,bh*K))
  for offset in range(0,bw*K,tile.width):forest.alpha_composite(tile,(offset,0))
  treeLayer.alpha_composite(forest,(left*K,top*K))
 world.paste(treeLayer,(0,0),treeLayer)
 atlas=Image.new('RGB',(1024*K,1440*K))
 for row in range(6):
  ids=np.clip(np.arange(1024*K)+(row*896-64)*K,0,W*K-1)
  strip=np.array(world)[:,ids];atlas.paste(Image.fromarray(strip),(0,row*240*K))
 atlas.save(A/('stage-5-native-far.png'if distant else'stage-5-native-clean.png'),optimize=True)
 atlas.save(A/('stage-5-native-far.webp'if distant else'stage-5-native-clean.webp'),quality=92,method=6)
# Native-sized field records water and terrain classification for live shading.
(A/'stage-5-materials.bin').write_bytes(kind.tobytes())
(A/'stage-5-floor.bin').write_bytes(floor.tobytes())
(A/'landform-matches.json').write_text(json.dumps(matches,indent=2),encoding='utf8')
(A/'snow-geometry.json').write_text(json.dumps(dict(world=[W,H],scale=K,reference=[1024,1440],collisionProbeToDisplay=4,pipeJointOffset=0,restoredMaterialSource="v033-campaign/stage-5-clean.png",icePixels=int(ice.sum()),waterPixels=int(water.sum()),railPixels=int(rails.sum()),nativeRulesChanged=False),indent=2),encoding='utf8')
print('Built native-aligned snow terrain and continuous far sky.',flush=True)
