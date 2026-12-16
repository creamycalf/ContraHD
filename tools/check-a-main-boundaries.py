"""Sample major terrain/water boundaries, excluding texture-detail edges."""
from pathlib import Path
import json
import numpy as np
from PIL import Image,ImageFilter
R=Path(__file__).resolve().parents[1]
guides={1:{'r0-c0':[('coast','x',172,237,95,150,1),('waterline','y',145,275,226,282,-1)]},8:{'r2-c0':[('ceiling-bottom','y',5,375,62,125,-1),('platform-bottom','y',55,375,214,280,-1)],'r2-c2':[('ceiling-bottom','y',5,375,60,270,-1)]}}
all_rows=[]
for stage,tiles in guides.items():
 base=R/f'art/composition-upscale/stage-{stage}/tiles';density=json.loads((base/'plan.json').read_text(encoding='utf8'))['sourcePixelsPerNative']
 for tile,bands in tiles.items():
  src=Image.open(base/(tile+'-source.png')).convert('RGB');dst=Image.open(base/(tile+'-landing-aligned.png')).convert('RGB').resize(src.size,Image.Resampling.LANCZOS)
  for name,axis,start,end,low,high,sign in bands:
   lists=[]
   for side,im in enumerate([src,dst]):
    rgb=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),float);signal=(rgb[:,:,0]-rgb[:,:,2])*sign
    if axis=='y':signal=signal.T
    points=[]
    for pos in range(start,end,8):
     profile=signal[pos:pos+8,low:high].mean(axis=0)
     if sign<0:
      crossings=[k for k in range(4,len(profile)-5) if profile[k]<0<=profile[k+1] and profile[k-4:k].mean()<-5 and profile[k+1:k+5].mean()>5]
      target=(lists[0][len(points)]['edge']-low) if side and lists[0][len(points)]['edge'] is not None else (len(profile)/2 if name=='waterline' else 0)
      if not crossings:points.append(dict(position=pos,edge=None,strength=0));continue
      k=min(crossings,key=lambda v:abs(v-target));offset=-profile[k]/(profile[k+1]-profile[k]);strength=profile[k+1]-profile[k]
     else:
      gradient=np.gradient(profile);k=int(np.argmax(gradient[2:-2]))+2;l,m,h=gradient[k-1:k+2];den=l-2*m+h;offset=.5*(l-h)/den if abs(den)>1e-8 else 0;strength=m
     points.append(dict(position=pos,edge=low+k+float(offset),strength=float(strength)))
    lists.append(points)
   samples=[dict(source=s,candidate=d,offsetNative=abs(s['edge']-d['edge'])/density) for s,d in zip(*lists) if s['edge'] is not None and d['edge'] is not None];maximum=max((x['offsetNative'] for x in samples),default=999)
   row=dict(stage=stage,tile=tile,boundary=name,axis=axis,range=[start,end,low,high],sampleCount=len(samples),maximumNativeOffset=maximum,passed=maximum<=1,worstSamples=sorted(samples,key=lambda x:x['offsetNative'],reverse=True)[:5]);all_rows.append(row);print(json.dumps(row))
(R/'art/composition-upscale/main-boundary-check.json').write_text(json.dumps(all_rows,ensure_ascii=False,indent=2),encoding='utf8')
