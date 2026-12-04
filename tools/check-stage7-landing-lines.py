"""Zero-slope Hough evidence on ROM platform lines, not texture-peak selection.
All native landing lines in this crop are horizontal. Require >=60% distributed
horizontal-edge support; nearest supported fitted line is measured against ROM.
Keep raw profiles so this decision is reviewable instead of hiding ambiguity.
"""
from pathlib import Path
import json,argparse
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-7';Q=R/'verification-current/structure-redraw/stage-7/platform-round1'
parser=argparse.ArgumentParser();parser.add_argument('--tile',default='platform');parser.add_argument('--output');parser.add_argument('--variant',default='aligned');parser.add_argument('--round',type=int,default=1);args=parser.parse_args();tile=args.tile
if args.output:Q=R/args.output
Q.mkdir(parents=True,exist_ok=True)
plan=json.loads((A/f'{tile}-plan.json').read_text());rom=json.loads((A/'rom-landing-lines.json').read_text());sx=1335/1088;density=1178/960;box=plan['box'];guides=[]
for row in range(4):
 for line in rom['lines']:
  x0=(line['x0']-row*960+64)*sx-box[0];x1=(line['x1']-row*960+64)*sx-box[0];y=(row*240+line['y'])*density-box[1]
  if 8<y<248 and x1>8 and x0<248 and line['x1']-line['x0']>=32:
   left=max(4,int(x0+8*sx));right=min(252,int(x1-8*sx))
   if right-left>=16:guides.append(dict(x0=left,x1=right,y=y,nativeY=line['y'],packingRow=row))
assert guides,'No independent ROM landing guides in crop' 
def measure(im):
 g=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(.6)),float);dy,dx=np.gradient(g);edge=(abs(dy)>8)&(abs(dy)>abs(dx)*1.4);rows=[]
 for line in guides:
  x0=line['x0'];x1=line['x1'];ys=range(max(1,int(line['y'])-6),min(254,int(line['y'])+7));profile=[dict(y=y,support=float(edge[y,x0:x1].mean())) for y in ys];candidates=[r for r in profile if r['support']>=.6]
  chosen=min(candidates,key=lambda r:(abs(r['y']-line['y']),-r['support'])) if candidates else None
  rows.append(dict(**line,profile=profile,fit=chosen,offsetNative=(chosen['y']-line['y'])/density if chosen else None))
 return rows
base=measure(Image.open(A/f'{tile}-source.png'));reports=[];sheet=Image.new('RGB',(256*5,284),'#101821');d=ImageDraw.Draw(sheet)
for i in range(-1,4):
 im=Image.open(A/(f'{tile}-source.png' if i<0 else f'{tile}-round{args.round}-{i}-{args.variant}.png')).convert('RGB').resize((256,256),Image.Resampling.LANCZOS);rows=base if i<0 else measure(im);visual=im.copy();draw=ImageDraw.Draw(visual)
 for line in rows:
  draw.line((line['x0'],line['y'],line['x1'],line['y']),fill=(40,255,120),width=1)
  if line['fit']:draw.line((line['x0'],line['fit']['y'],line['x1'],line['fit']['y']),fill=(255,70,210),width=1)
 sheet.paste(visual,((i+1)*256,28));d.text(((i+1)*256+6,6),'source' if i<0 else f'B{i} ROM green / fit magenta',fill='white')
 if i>=0:reports.append(dict(candidate=i,lines=rows,maximumFittedLandingOffset=max((abs(r['offsetNative']) if r['offsetNative'] is not None else 999 for r in rows),default=999),passed=all(r['fit'] and abs(r['offsetNative'])<=1 for r in rows)))
report=dict(status='候选',method='ROM-derived horizontal platform edge lines; zero-slope Hough vote with >=60% distributed gradient support. Gaussian0.6, gradient>8, horizontal dominance1.4. Max deviation is over fitted structural landing lines, not over texture micro-edges.',thresholdNative=1,source=base,candidates=reports)
(Q/'landing-line-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');sheet.save(Q/'landing-line-overlay.png');print(json.dumps([dict(candidate=r['candidate'],maximum=r['maximumFittedLandingOffset'],passed=r['passed']) for r in reports]))
