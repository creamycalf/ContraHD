"""Keep four native-resolution pose candidates and an exact-key crop manifest."""
from pathlib import Path
import argparse,json
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('index',type=int);p.add_argument('--selected',type=int,default=2);p.add_argument('--pool',choices=['player','base','enemy'],default='player');s=p.parse_args();kind=s.pool
A=Path(__file__).resolve().parents[1]/'art/actor-density-candidate';row=json.loads((A/f'{kind}-plan.json').read_text())[s.index]
im=Image.open(A/f'{kind}-{s.index}-candidates.png').convert('RGBA');w,h=im.width//2,im.height//2;spec=[];rows=[]
for i in range(4):
 cell=im.crop((i%2*w,i//2*h,(i%2+1)*w,(i//2+1)*h));box=cell.getchannel('A').point(lambda v:255 if v>=96 else 0).getbbox()
 if not box:raise ValueError('Empty candidate')
 crop=cell.crop(box);touch=box[0]<=1 or box[1]<=1 or box[2]>=w-1 or box[3]>=h-1
 padded=Image.new('RGBA',(crop.width+8,crop.height+8));padded.alpha_composite(crop,(4,4));file=A/f'{kind}-{s.index}-{i}.png';padded.save(file)
 density=min(crop.width/row['native'][0],crop.height/row['native'][1]);rows.append(dict(candidate=i,status='否定' if touch else '候选',pixels=[crop.width,crop.height],density=density,boundaryTouched=touch))
 spec.append(dict(id=f'{kind}-{s.index}-{i}',image=str(file),nativeSize=row['native'],transparent=True,requiresAnchors=True))
(A/f'{kind}-{s.index}-gate.json').write_text(json.dumps(dict(assets=spec),indent=2));(A/f'{kind}-{s.index}-review.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
chosen=rows[s.selected];assert chosen['status']!='否定' and chosen['density']>=6
row['baselineDensity']=row.pop('density',None);row['baselinePassed']=row.pop('passed',False);row['candidateDensity']=chosen['density']
row.update(image=f'../art/actor-density-candidate/{kind}-{s.index}-{s.selected}.png',crop=[4,4,*chosen['pixels']],status='候选')
manifest=A/'player-manifest.json';records=json.loads(manifest.read_text()) if manifest.exists() else []
records=[r for r in records if (r['source'],r['index'])!=(row['source'],row['index'])];records.append(row);manifest.write_text(json.dumps(records,ensure_ascii=False,indent=2));print(json.dumps(rows,ensure_ascii=False))
