"""Rebuild snow art on decoded native terrain cells, without changing game data."""
from pathlib import Path
import sys,json
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
A=R/'art/v066-states';s=json.loads((R/'art/v018-worlds/campaign.json').read_text('utf8'))['stages'][4]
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
kind[4:]=kind[:-4].copy();kind[:4]=0;floor[4:]=floor[:-4].copy();floor[:4]=0
ice=kind==1;rails=kind==4;water=kind==2;trees=kind==3
native=Image.open(R/'art/v033-campaign/stage-5-clean.png').convert('RGB').resize((1024,1440),Image.Resampling.LANCZOS)
rock=np.array(Image.open(A/'snow-material-original.png').convert('RGB'))
far=np.array(Image.open(R/'art/v041-atmosphere/stage-5-distant.png').convert('RGB'))
yy,xx=np.indices((H*K,W*K));wx=xx/K;wy=yy/K
# Mirror-continuous swatches give a single connected rock surface at tile edges.
rx=(wx/256%1)*(rock.shape[1]-1);ry=(wy/256%1)*(rock.shape[0]-1)
stone=rock[ry.astype(int),rx.astype(int)].astype(float)*[.84,.93,1.03]
light=.82+.18*np.sin(wx*.021+wy*.043)**2;stone*=light[...,None]
surface=np.repeat(np.repeat(ice,K,0),K,1)
# White snow exists only on actual native upper collision edges.
tops=(floor>0)&~np.roll(floor>0,1,axis=0)&ice;tops[0]=False
cap=np.zeros((H,W),np.uint8)
for y in range(H):
 for d in range(10):
  if y+d<H:cap[y+d]=np.maximum(cap[y+d],tops[y].astype(np.uint8)*(10-d))
cap=np.repeat(np.repeat(cap,K,0),K,1).astype(float)/10
snow=np.stack([209+cap*27,228+cap*18,240+cap*15],axis=2)
stone=stone*(1-cap[...,None]*.90)+snow*cap[...,None]*.90
rail=np.repeat(np.repeat(rails,K,0),K,1);wat=np.repeat(np.repeat(water,K,0),K,1)
waterSource=np.array(Image.open(R/'art/v013-stage1/water.png').convert('RGB'))
waterRGB=waterSource[((wy/64%1)*(waterSource.shape[0]-1)).astype(int),((wx/192%1)*(waterSource.shape[1]-1)).astype(int)].astype(float)*[.57,.82,.94]
metal=np.stack([61+38*np.sin(wy*1.5)**12,85+49*np.sin(wy*1.5)**12,99+58*np.sin(wy*1.5)**12],axis=2)
for distant in [False,True]:
 fy=np.clip(((wy/240)*.91+.04)*(far.shape[0]-1),0,far.shape[0]-1).astype(int)
 fx=((.5-.5*np.cos(wx*.00115+.7))*(far.shape[1]-1)).astype(int)
 rgb=far[fy,fx].astype(float)*[.47,.51,.59] if distant else np.zeros((*xx.shape,3),float)+[3,9,19]
 # Keep the far view throughout open space, including below suspended ledges.
 rgb=np.where(wat[...,None],waterRGB,rgb);rgb=np.where(surface[...,None],stone,rgb);rgb=np.where(rail[...,None],metal,rgb)
 world=Image.fromarray(np.clip(rgb,0,255).astype('uint8'),'RGB')
 # Native tree regions receive existing snowy pine detail, without black cards.
 pine=native.crop((321,27,569,145));pa=np.array(pine);alpha=np.clip((pa.max(2)-22)*5,0,255).astype('uint8');pine=pine.convert('RGBA');pine.putalpha(Image.fromarray(alpha))
 treeMask=Image.fromarray(trees.astype('uint8')*255).resize(world.size,Image.Resampling.NEAREST).filter(ImageFilter.GaussianBlur(K*.6))
 treeLayer=Image.new('RGBA',world.size)
 visited=np.zeros(trees.shape,bool)
 for sy,sx in zip(*np.where(trees)):
  if visited[sy,sx]:continue
  q=[(sy,sx)];visited[sy,sx]=True;left=right=sx;top=bottom=sy
  for cy,cx in q:
   left=min(left,cx);right=max(right,cx);top=min(top,cy);bottom=max(bottom,cy)
   for ny,nx in [(cy-1,cx),(cy+1,cx),(cy,cx-1),(cy,cx+1)]:
    if 0<=ny<H and 0<=nx<W and trees[ny,nx]and not visited[ny,nx]:visited[ny,nx]=True;q.append((ny,nx))
  bw=right-left+1;bh=bottom-top+1
  if bw>=8 and bh>=8:treeLayer.alpha_composite(pine.resize((bw*K,bh*K),Image.Resampling.LANCZOS),(left*K,top*K))
 # Preserve the pine's own smooth crown silhouette across native cell edges.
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
(A/'snow-geometry.json').write_text(json.dumps(dict(world=[W,H],scale=K,reference=[1024,1440],collisionProbeToDisplay=4,icePixels=int(ice.sum()),waterPixels=int(water.sum()),railPixels=int(rails.sum()),nativeRulesChanged=False),indent=2),encoding='utf8')
print('Built native-aligned snow terrain and continuous far sky.',flush=True)
