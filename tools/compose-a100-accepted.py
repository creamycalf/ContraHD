from pathlib import Path
from PIL import Image
import json,numpy as np,argparse,importlib.util
R=Path(__file__).resolve().parents[1];p=argparse.ArgumentParser();p.add_argument('--stage',type=int,required=True);args=p.parse_args();stage=args.stage
A=R/f'art/composition-upscale/stage-{stage}';S=R/f'art/structure-redraw/stage-{stage}/screens';spec=json.loads((A/'v100-accepted.json').read_text(encoding='utf8'));plan=json.loads((A/'tiles/plan.json').read_text(encoding='utf8'))
source=Image.open(R/plan['source']).convert('RGB');atlas=Image.open(S/f'stage-{stage}-aligned-preview.webp').convert('RGB');sx=atlas.width/source.width;sy=atlas.height/source.height;reports=[]
mod=importlib.util.spec_from_file_location('metric',R/'tools/check-composition-upscale.py');m=importlib.util.module_from_spec(mod);mod.loader.exec_module(m)
for item in spec['newTiles']:
 raw=Image.open(A/item['file']).convert('RGB');box=item['box'];ref=source.crop(box);score=m.ssim(np.asarray(ref,float),np.asarray(raw.resize(ref.size,Image.Resampling.LANCZOS),float));assert score>=.85,(item['tile'],score);assert item['maximumNativeOffset']<=1
 dest=[round(box[0]*sx),round(box[1]*sy),round(box[2]*sx),round(box[3]*sy)];w=dest[2]-dest[0];h=dest[3]-dest[1];patch=raw.resize((w,h),Image.Resampling.LANCZOS);old=atlas.crop(dest)
 yy,xx=np.mgrid[:h,:w];edge=np.minimum.reduce([xx+1,w-xx,yy+1,h-yy]);a=np.clip(edge/(16*min(sx,sy)),0,1);a=a*a*(3-2*a)
 atlas.paste(Image.fromarray(np.rint(np.asarray(old)*(1-a[:,:,None])+np.asarray(patch)*a[:,:,None]).astype('uint8')),dest[:2]);reports.append(dict(tile=item['tile'],ssim=score,maximumNativeOffset=item['maximumNativeOffset'],sourceBox=box,destinationBox=dest))
atlas.save(S/f'stage-{stage}-v100-preview.webp',quality=98)
Q=R/'verification-current/a100-seams';Q.mkdir(exist_ok=True)
rows=round(plan['reference'][1]/240)
for row in sorted({int(i['tile'].split('-')[0][1:])for i in spec['newTiles']}):atlas.crop((0,round(row*atlas.height/rows),atlas.width,round((row+1)*atlas.height/rows))).resize((1920,round(1920*240/plan['reference'][0])),Image.Resampling.LANCZOS).save(Q/f'stage{stage}-row{row}-accepted.png')
report=dict(stage=stage,tiles=spec['baselineTiles']+[r['tile']for r in reports],count=len(spec['baselineTiles'])+len(reports),newBlocks=reports,boss=spec['boss'],installed=False,scope='Only accepted row-only blocks; failed tiles kept original, scores measured before feathering')
(A/'v100-composition.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report))
