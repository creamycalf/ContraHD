"""Never send an adjacent packed atlas row to the image model."""
from pathlib import Path
from PIL import Image
import json,argparse,math
R=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--tiles',default='r0-c2,r0-c3');parser.add_argument('--stage',type=int,default=1);args=parser.parse_args();A=R/f'art/composition-upscale/stage-{args.stage}';T=A/'v100-row-crops';T.mkdir(exist_ok=True)
plan=json.loads((A/'tiles/plan.json').read_text(encoding='utf8'));src=Image.open(R/plan['source']).convert('RGB')
density=src.height/plan['reference'][1];bottom=int(240*density)
for tile in args.tiles.split(','):
 s=next(s for s in plan['segments'] if s['id']==tile);x0,y0,x1,y1=s['box'];row=int(tile.split('-')[0][1:]);box=[x0,math.ceil(row*240*density),x1,math.floor((row+1)*240*density)]
 src.crop(box).save(T/(tile+'-source.png'))
 (T/(tile+'-source.json')).write_text(json.dumps(dict(tile=tile,box=box,originalBox=s['box'],sourcePixelsPerNative=density,reason='21:55 crop within current packed row; below horizon only water'),ensure_ascii=False,indent=2),encoding='utf8')
 crop=src.crop(box);crop.resize((1254,round(1254*crop.height/crop.width)),Image.Resampling.LANCZOS).save(T/(tile+'-request.png'))
if args.stage==1:
 ref=Image.open(A/'tiles/r0-c0-landing-aligned.png');ref.crop((0,0,ref.width,round(ref.height*bottom/352))).save(T/'r0-c0-style.png')
 src.crop((301,0,653,bottom)).save(T/'r0-c1-adjacent-original.png')
print('Prepared stage',args.stage,'single-row crops',args.tiles)
