from pathlib import Path
from PIL import Image,ImageDraw
import importlib.util,json,numpy as np,argparse
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-1/v100-row-crops'
spec=importlib.util.spec_from_file_location('metrics',R/'tools/check-composition-upscale.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
parser=argparse.ArgumentParser();parser.add_argument('--tiles',default='r0-c2,r0-c3');parser.add_argument('--suffix',default='redo');args=parser.parse_args();rows=[]
for tile in args.tiles.split(','):
 src=Image.open(A/(tile+'-source.png')).convert('RGB');raw=Image.open(A/(tile+'-'+args.suffix+'.png')).convert('RGB');small=raw.resize(src.size,Image.Resampling.LANCZOS)
 info=json.loads((A/(tile+'-source.json')).read_text(encoding='utf8'));ssim=m.ssim(np.asarray(src,float),np.asarray(small,float));density=min(raw.width/src.width,raw.height/src.height)*info['sourcePixelsPerNative']
 row=dict(tile=tile,ssim=ssim,density=density,size=list(raw.size),box=info['box'],numericPassed=ssim>=.85 and density>=4.5,outlineStatus='待检查',seamStatus='待检查',installed=False)
 rows.append(row);sheet=Image.new('RGB',(src.width*2,src.height+24),'#101820');d=ImageDraw.Draw(sheet);d.text((4,4),'Original / redo reduced',fill='white');sheet.paste(src,(0,24));sheet.paste(small,(src.width,24));sheet.save(A/(tile+'-comparison.png'))
(A/('review.json' if args.suffix=='redo' else 'review-'+args.suffix+'-'+args.tiles.replace(',','_')+'.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(rows))
