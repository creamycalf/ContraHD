"""Prepare full native-screen B edit targets; never modify the v075 atlas."""
from pathlib import Path
import hashlib,json
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'art/structure-redraw/stage-7/screens'
OUT.mkdir(parents=True,exist_ok=True)
if (OUT/'plan.json').exists():
    print('Existing plan retained; resume its recorded segments instead of resetting progress')
    raise SystemExit(0)
source=ROOT/'art/v033-campaign/stage-7-clean.png'
im=Image.open(source).convert('RGB')
rows=[]
for row in range(4):
    top=round(row*im.height/4)
    bottom=round((row+1)*im.height/4)
    for col,left in enumerate([0,275,550,825,981]):
        box=[left,top,left+354,bottom]
        name=f'row{row}-screen{col}'
        im.crop(box).save(OUT/f'{name}-source.png')
        rows.append(dict(id=name,box=box,nativeSpan=354/(1335/1088),
                         source=f'art/structure-redraw/stage-7/screens/{name}-source.png',
                         status='未开始',rounds=0))
plan=dict(status='候选',method='B-full-screen',source=str(source.relative_to(ROOT)).replace('\\','/'),
          sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),
          sourceSize=list(im.size),nativePacking=dict(scaleX=1335/1088,scaleY=1178/960,rowStride=960,rowHeight=240,paddingX=64),
          policy='Two candidates per round; at most two rounds. Check object inventory, silhouettes and ROM landing deviation <=1 native pixel; decorative edge recall is not an acceptance gate. Retain source on failure. Offline batch before runtime screenshots.',
          targetDensity=4.5,backgroundDensity=2,defaultOff=True,wholeStageComplete=False,segments=rows)
(OUT/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
print(f'Prepared {len(rows)} overlapping full-screen segments; original unchanged')
