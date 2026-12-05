"""Choose overlapping A tiles from the actual default artwork and 1080p target."""
from pathlib import Path
import argparse,json,math,hashlib
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,choices=[1,8],required=True);a=p.parse_args()
report=json.loads((ROOT/'verification-current/resolution/report.json').read_text(encoding='utf8'))
record=next(s for s in report['scenes'] if s['stage']==a.stage and s['variant']==('unified' if a.stage==1 else 'default'))
source=ROOT/record['image']['source'].lstrip('/');im=Image.open(source).convert('RGB')
density=min(im.width/record['reference'][0],im.height/record['reference'][1]);tile=math.floor(1254*density/4.5/16)*16
A=ROOT/f'art/composition-upscale/stage-{a.stage}/tiles';A.mkdir(parents=True,exist_ok=True)
if (A/'plan.json').exists():raise SystemExit('Existing plan retained')
def starts(length):
    count=max(1,math.ceil((length-48)/(tile-48)))
    return [round(i*(length-tile)/(count-1)) for i in range(count)] if count>1 else [0]
segments=[]
for row,y in enumerate(starts(im.height)):
    for col,x in enumerate(starts(im.width)):
        name=f'r{row}-c{col}';box=[x,y,x+tile,y+tile];im.crop(box).save(A/f'{name}-source.png')
        segments.append(dict(id=name,box=box,source=str((A/f'{name}-source.png').relative_to(ROOT)).replace('\\','/'),status='未开始',rounds=0,installed=False))
plan=dict(status='候选',method='A-composition-preserving-detail',stage=a.stage,source=str(source.relative_to(ROOT)).replace('\\','/'),sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sourceSize=list(im.size),reference=record['reference'],sourcePixelsPerNative=density,tileSize=tile,
    targetNativeDensity=4.5,expectedGeneratedSquare=1254,expectedNativeDensity=1254/tile*density,
    scalePolicy='Tile size derived from latest 1080p/4.5 requirement; requested bitmap scale can exceed old approximate2-3x when low-density source needs it. No interpolation counted as new detail.',
    requirements=dict(ssimMinimum=.9,maximumEdgeDeviationNative=1,colorMeanDeltaE76=5,colorP95DeltaE76=12),
    rejectionPolicy='At most two rounds; never blend a failed edit into passing SSIM; retain original on failure',segments=segments,defaultOff=True,wholeStageComplete=False)
(A/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=a.stage,tiles=len(segments),tileSize=tile,expectedNativeDensity=plan['expectedNativeDensity'])))
