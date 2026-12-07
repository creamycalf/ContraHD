"""Never send an adjacent packed atlas row to the image model."""
from pathlib import Path
from PIL import Image
import json
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-1';T=A/'v100-row-crops';T.mkdir(exist_ok=True)
plan=json.loads((A/'tiles/plan.json').read_text(encoding='utf8'));src=Image.open(R/plan['source']).convert('RGB')
density=src.height/plan['reference'][1];bottom=int(240*density)
for tile in ['r0-c2','r0-c3']:
 s=next(s for s in plan['segments'] if s['id']==tile);x0,y0,x1,y1=s['box'];box=[x0,y0,x1,bottom]
 src.crop(box).save(T/(tile+'-source.png'))
 (T/(tile+'-source.json')).write_text(json.dumps(dict(tile=tile,box=box,originalBox=s['box'],sourcePixelsPerNative=density,reason='21:55 crop within current packed row; below horizon only water'),ensure_ascii=False,indent=2),encoding='utf8')
ref=Image.open(A/'tiles/r0-c0-landing-aligned.png');ref.crop((0,0,ref.width,round(ref.height*bottom/352))).save(T/'r0-c0-style.png')
src.crop((301,0,653,bottom)).save(T/'r0-c1-adjacent-original.png')
print('Prepared row-only r0-c2/c3, adopted r0-c0 style and original adjacent r0-c1')
