"""User-authorized narrow-band correction using only generated image pixels.

No original artwork pixels are mixed into the result. Preserve raw candidates.
"""
from pathlib import Path
import argparse,json,runpy,sys
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,choices=[1,8],required=True);args=p.parse_args()
sys.argv=['check-a-landing-guides.py','--stage',str(args.stage)]
ns=runpy.run_path(str(R/'tools/check-a-landing-guides.py'));lines=ns['lines'];m=ns['m'];density=ns['density'];guides=ns['guides'][args.stage]
selected={1:{'r0-c0':'round2-0'},8:{'r2-c0':'round1-0','r2-c1':'round2-0','r2-c2':'round1-0'}}[args.stage]
base=R/f'art/composition-upscale/stage-{args.stage}/tiles';results=[]
for tile,suffix in selected.items():
 source=Image.open(base/(tile+'-source.png')).convert('RGB');raw=Image.open(base/(tile+'-'+suffix+'.png')).convert('RGB');current=raw
 reference=lines(source,guides[tile]);history=[]
 for iteration in range(2):
  small=current.resize(source.size,Image.Resampling.LANCZOS);observed=lines(small,guides[tile],reference)
  offsets=[abs(a['y']-b['y'])/density for a,b in zip(reference,observed)];history.append(max(offsets))
  if max(offsets)<=1:break
  rgb=np.asarray(current,float);h,w=rgb.shape[:2];sy=h/source.height;sx=w/source.width
  yy=np.arange(h,dtype=float)[:,None];shift=np.zeros((h,w),dtype=np.float32);cursor=0
  for x0,x1,y0,y1 in guides[tile]:
   count=len(range(x0,x1-7,8));ref=reference[cursor:cursor+count];dst=observed[cursor:cursor+count];cursor+=count
   xs=np.array([a['x']+7.5 for a in ref])*sx
   dy=np.array([b['y']-a['y'] for a,b in zip(ref,dst)])*sy
   # The whole band remains within the requested +/-4 native-pixel support.
   dy=np.clip(dy,-4*density*sy,4*density*sy)
   grid=np.arange(w,dtype=float);center=np.interp(grid,xs,[a['y']*sy for a in ref]);delta=np.interp(grid,xs,dy)
   radius=4*density*sy;distance=abs(yy-center[None,:])/radius
   blend=np.where(distance<1,np.cos(np.minimum(distance,1)*np.pi/2)**2,0)
   xfade=np.clip(np.minimum(grid-x0*sx+2*density*sx,x1*sx-grid+2*density*sx)/(2*density*sx),0,1)
   shift+=blend*delta[None,:]*xfade[None,:]
  coords=np.clip(yy+shift,0,h-1);lo=np.floor(coords).astype(int);hi=np.minimum(lo+1,h-1);fraction=coords-lo;xx=np.arange(w)[None,:]
  corrected=rgb[lo,xx]*(1-fraction[:,:,None])+rgb[hi,xx]*fraction[:,:,None]
  current=Image.fromarray(np.clip(np.rint(corrected),0,255).astype('uint8'))
 final=current.resize(source.size,Image.Resampling.LANCZOS);dst=lines(final,guides[tile],reference);offsets=[abs(a['y']-b['y'])/density for a,b in zip(reference,dst)]
 out=base/(tile+'-landing-aligned.png');current.save(out)
 record=dict(tile=tile,sourceCandidate=str((base/(tile+'-'+suffix+'.png')).relative_to(R)).replace('\\','/'),file=str(out.relative_to(R)).replace('\\','/'),ssim=m.ssim(np.asarray(source,float),np.asarray(final,float)),maximumLandingOffsetNative=max(offsets),landingPassed=max(offsets)<=1,history=history,sourcePixelsBlended=False,bandRadiusNative=4,majorOutlineStatus='未开始',phoneReviewStatus='未开始',installed=False)
 results.append(record);print(json.dumps(record))
(base.parent/'landing-alignment.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
