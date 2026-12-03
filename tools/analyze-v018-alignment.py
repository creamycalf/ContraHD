"""Inspect native/master geometry and emit UV registration control data.
Generated PNG originals are read-only. No edited/generated raster is written.
The runtime samples the original painting through these continuous UV fields.
"""
from pathlib import Path
from PIL import Image
import numpy as np,cv2,json,math
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';layout=json.loads((A/'reference/campaign-layout.json').read_text(encoding='utf-8'));allrecords=json.loads((R/'art/v011-campaign/reference/background-records.json').read_text(encoding='utf-8'));records={(r['config'],r['id']):r for r in allrecords}
def fnv(values):
 h=2166136261
 for v in values:h=((h^v)*16777619)&0xffffffff
 return h
used={};report=[]
def features(im,stage):
 rgb=np.asarray(im.convert('RGB')).astype(np.float32)/255;r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2];l=.2126*r+.7152*g+.0722*b
 if stage in [1,3]:mask=((r>g*.88)&(g>b*1.45)&(r>.09)).astype(np.float32)
 elif stage==5:mask=((b>r*.85)&(l>.42)).astype(np.float32)
 elif stage==8:mask=((r>g*1.18)&(r>b*.96)&(l>.08)).astype(np.float32)
 else:mask=(l>.31).astype(np.float32)
 # Distance fields retain large silhouettes while suppressing small texture.
 mask=cv2.morphologyEx((mask*255).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));soft=cv2.GaussianBlur(mask,(0,0),2.5)
 return soft,mask
def register(name,reference,stage,packing):
 native=Image.open(A/'reference'/reference);master=Image.open(A/(name+'.png'));resized=master.resize(native.size,Image.Resampling.BILINEAR)
 f,mask=features(native,stage);g,artmask=features(resized,stage)
 flow=cv2.calcOpticalFlowFarneback(f,g,None,.5,4,29,5,7,1.5,0);flow=cv2.GaussianBlur(flow,(0,0),2);flow=np.clip(flow,-20,20)
 # Explicit segment boundaries prevent sampling the adjacent folded row/column.
 if packing['kind'] in ['rows','views']:
  count=packing.get('rows',2);height=native.height/count
  yy=np.arange(native.height)[:,None];low=np.floor(yy/height)*height+.5;high=low+height-1
  flow[:,:,1]=np.clip(yy+flow[:,:,1],low,high)-yy
 if packing['kind'] in ['columns','views']:
  count=packing.get('columns',3);width=native.width/count
  xx=np.arange(native.width)[None,:];low=np.floor(xx/width)*width+.5;high=low+width-1
  flow[:,:,0]=np.clip(xx+flow[:,:,0],low,high)-xx
 # Sample a smooth 8-native-pixel control lattice. This is geometry data, not a
 # replacement image or per-32px material atlas.
 width=math.ceil(native.width/8)+1;height=math.ceil(native.height/8)+1
 gx=np.linspace(0,native.width-1,width);gy=np.linspace(0,native.height-1,height);xx,yy=np.meshgrid(gx,gy)
 sampled=cv2.remap(flow,xx.astype(np.float32),yy.astype(np.float32),cv2.INTER_LINEAR)
 encoded=np.round((sampled+32)/64*65535).clip(0,65535).astype(np.uint16);raw=np.empty((height,width,4),np.uint8);raw[:,:,0]=encoded[:,:,0]>>8;raw[:,:,1]=encoded[:,:,0]&255;raw[:,:,2]=encoded[:,:,1]>>8;raw[:,:,3]=encoded[:,:,1]&255
 (A/(name+'-uv.bin')).write_bytes(raw.tobytes())
 # Report alignment quality honestly; these are material-mask metrics, not a
 # proof that all visual ledges match the ROM's collision contours exactly.
 yy,xx=np.indices(mask.shape,dtype=np.float32);warped=cv2.remap(artmask,xx+flow[:,:,0],yy+flow[:,:,1],cv2.INTER_NEAREST)
 iou=lambda x,y:float(np.count_nonzero((x>127)&(y>127))/max(1,np.count_nonzero((x>127)|(y>127))))
 info=dict(name=name,width=width,height=height,reference=list(native.size),step=8,range=32,maximum_displacement=float(np.abs(flow).max()),material_iou_before=iou(mask,artmask),material_iou_after=iou(mask,warped),exact_geometry_accepted=False)
 report.append(info);return info
for s in layout['stages']:
 s['registration']=register(f"stage-{s['stage']}-master",f"stage-{s['stage']}-layout.png",s['stage'],s['packing'])
 if s['kind']=='vertical':s['physical_dimensions']=[256,s['screen_count']*240]
 for screen in s['screens']:
  for id in screen['supertiles']:used[(screen['config'],id)]=records[screen['config'],id]
 if 'boss'in s:
  s['boss']['registration']=register(f"stage-{s['stage']}-boss",f"stage-{s['stage']}-boss-layout.png",s['stage'],{'kind':'single'})
  for id in s['boss']['supertiles']:used[(s['boss']['config'],id)]=records[s['boss']['config'],id]
compact=[dict(config=r['config'],id=r['id'],tiles=r['tiles'],palette=r['palette'],hashes=[fnv(p)for p in r['patterns']],colors=r['colors'])for r in used.values()]
(A/'source-topology.json').write_text(json.dumps(compact,separators=(',',':')),encoding='utf-8');(A/'campaign.json').write_text(json.dumps(layout,separators=(',',':')),encoding='utf-8');(A/'alignment-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report,indent=2))
