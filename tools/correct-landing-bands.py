"""Shift only narrow painted bands to independent ROM fitted top edges."""
from pathlib import Path
import argparse,json,importlib.util
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-7';p=argparse.ArgumentParser();p.add_argument('--tile',required=True);p.add_argument('--round',type=int,default=1);p.add_argument('--report',required=True);p.add_argument('--output',required=True);args=p.parse_args();q=R/args.output;q.mkdir(parents=True,exist_ok=True);landings=json.loads((R/args.report).read_text())['candidates'];density=1178/960
spec=importlib.util.spec_from_file_location('structure',R/'tools/check-structure-redraw.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);ref=mod.major(Image.open(A/f'{args.tile}-source.png').convert('RGB'));reports=[]
for i in range(4):
 im=Image.open(A/f'{args.tile}-round{args.round}-{i}-bands.png').convert('RGB');scale=im.width/256;ys=np.arange(256,dtype=float);delta=np.zeros(256);corrections=[]
 for line in landings[i]['lines']:
  if line['offsetNative'] is None or abs(line['offsetNative'])<=1:continue
  shift=line['fit']['y']-line['y'];radius=16*density;d=np.clip(abs(ys-line['y'])/radius,0,1);weight=(1-d*d)**2;delta+=shift*weight;corrections.append(dict(nativeY=line['nativeY'],sourceShift=shift,radiusNative=16))
 mesh=[]
 for y in range(0,im.height,16):
  end=min(im.height,y+16);startSample=y+np.interp(y/scale,ys,delta)*scale;endSample=end+np.interp(end/scale,ys,delta)*scale;mesh.append(((0,y,im.width,end),(0,startSample,0,endSample,im.width,endSample,im.width,startSample)))
 corrected=im.transform(im.size,Image.Transform.MESH,mesh,Image.Resampling.BICUBIC);corrected.save(A/f'{args.tile}-round{args.round}-{i}-landing-bands.png');edge=mod.major(corrected.resize((256,256),Image.Resampling.LANCZOS));recall=mod.covered(ref,edge,density);precision=mod.covered(edge,ref,density);reports.append(dict(candidate=i,corrections=corrections,sourceRecall=recall,candidatePrecision=precision,majorPassed=recall>=.9 and precision>=.9))
(q/'band-report.json').write_text(json.dumps(dict(status='候选',method='Only ROM-fitted painted landing bands, radius16native; subsequent independent line recheck mandatory',candidates=reports),indent=2),encoding='utf8');print(json.dumps(reports))
