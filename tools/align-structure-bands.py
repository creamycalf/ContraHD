"""Bounded local-band alignment of generated structure, never gameplay geometry."""
from pathlib import Path
import argparse,json,importlib.util
import numpy as np
from PIL import Image,ImageFilter
spec=importlib.util.spec_from_file_location('structure',Path(__file__).with_name('check-structure-redraw.py'));module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
p=argparse.ArgumentParser();p.add_argument('directory');p.add_argument('--tile',required=True);p.add_argument('--output',required=True);p.add_argument('--round',type=int,default=1);args=p.parse_args();a=Path(args.directory);q=Path(args.output)
ref=module.major(Image.open(a/f'{args.tile}-source.png').convert('RGB'));density=1178/960
def field(ref,candidate,axis,radius):
 ref=np.swapaxes(ref,axis,0);candidate=np.swapaxes(candidate,axis,0);shifts=[]
 for i in range(256):
  lo=max(2,i-12);hi=min(254,i+13);scores=[]
  for d in range(-radius,radius+1):
   l=max(lo,-d);h=min(hi,256-d);r=ref[l:h];c=candidate[l+d:h+d]
   scores.append(((r&c).sum()/max(1,(r|c).sum())-.002*abs(d),d))
  shifts.append(max(scores)[1])
 im=Image.fromarray(np.array(shifts,dtype=np.float32),mode='F').resize((1,256))
 # Box averaging is supported for F via NumPy; slope changes stay gradual.
 values=np.array(shifts,float);values=np.convolve(np.pad(values,(12,12),mode='edge'),np.ones(25)/25,mode='valid')
 for _ in range(4):
  for i in range(1,256):values[i]=np.clip(values[i],values[i-1]-.125,values[i-1]+.125)
  for i in range(254,-1,-1):values[i]=np.clip(values[i],values[i+1]-.125,values[i+1]+.125)
 return values
reports=[]
for i in range(4):
 im=Image.open(a/f'{args.tile}-round{args.round}-{i}-aligned.png').convert('RGB');small=im.resize((256,256),Image.Resampling.LANCZOS);best=None
 for radius in [1,2]:
  e=module.major(small);dy=field(ref,e,0,radius);dx=field(ref,e,1,radius);mesh=[];scale=im.width/256
  for y in range(0,im.height,32):
   for x in range(0,im.width,32):
    x1=min(im.width,x+32);y1=min(im.height,y+32)
    def point(px,py):return (px+np.interp(px/scale,np.arange(256),dx)*scale,py+np.interp(py/scale,np.arange(256),dy)*scale)
    mesh.append(((x,y,x1,y1),(*point(x,y),*point(x,y1),*point(x1,y1),*point(x1,y))))
  warped=im.transform(im.size,Image.Transform.MESH,mesh,Image.Resampling.BICUBIC);edge=module.major(warped.resize((256,256),Image.Resampling.LANCZOS));recall=module.covered(ref,edge,density);precision=module.covered(edge,ref,density);score=min(recall,precision)
  if best is None or score>best[0]:best=(score,warped,dict(candidate=i,radiusSourcePixels=radius,maximumSourceDisplacement=float(max(abs(dx).max(),abs(dy).max())),sourceRecall=recall,candidatePrecision=precision,majorPassed=recall>=.9 and precision>=.9))
 best[1].save(a/f'{args.tile}-round{args.round}-{i}-bands.png');reports.append(best[2])
q.mkdir(parents=True,exist_ok=True);(q/'band-report.json').write_text(json.dumps(dict(status='候选',method='Smooth separable source-coordinate bands, displacement <=2 source pixels; independent ROM landing recheck required',candidates=reports),indent=2),encoding='utf8');print(json.dumps(reports))
