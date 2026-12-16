"""Prepare six native base views, separating existing gate/wall state artwork.

The native view-5 room is the reference background. Tile changes in other views
form independent state masks. No source painting is overwritten or installed.
"""
from pathlib import Path
import argparse,json,hashlib
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,choices=[2,4],required=True);args=p.parse_args()
campaign=json.loads((ROOT/'art/v018-worlds/campaign.json').read_text(encoding='utf8'))
stage=next(s for s in campaign['stages'] if s['stage']==args.stage)
records=json.loads((ROOT/'art/v018-worlds/source-topology.json').read_text(encoding='utf8'))
lookup={(r['config'],r['id']):r for r in records}
layers=json.loads((ROOT/'art/v033-campaign/layers.json').read_text(encoding='utf8'))
source=ROOT/'art'/layers['stages'][str(args.stage)]['cleanArt'];image=Image.open(source).convert('RGB')
out=ROOT/f'art/structure-redraw/stage-{args.stage}/screens';out.mkdir(parents=True,exist_ok=True)
if (out/'plan.json').exists():raise SystemExit('Existing plan retained')
maps=[]
for view in range(6):
    page=next(p for p in stage['screens'] if p['view']==view)
    ids=np.zeros((30,32),dtype=np.int16);pals=np.zeros_like(ids)
    for ty in range(2,30):
        for tx in range(32):
            r=lookup[(page['config'],page['supertiles'][((ty-2)//4)*8+tx//4])]
            ids[ty,tx]=r['tiles'][((ty-2)%4)*4+tx%4]
            quadrant=((ty-2)%4>=2)*2+(tx%4>=2)
            pals[ty,tx]=((r['palette']>>(quadrant*2))&3)*4
    maps.append((ids,pals))
segments=[]
for view,(ids,pals) in enumerate(maps):
    row,col=divmod(view,3);box=[round(col*image.width/3),round(row*image.height/2),round((col+1)*image.width/3),round((row+1)*image.height/2)]
    name=f'view{view}';crop=image.crop(box);crop.save(out/f'{name}-source.png')
    changed=(ids!=maps[5][0])|(pals!=maps[5][1]);ys,xs=np.where(changed)
    mask=Image.fromarray(np.repeat(np.repeat(changed.astype('uint8')*255,8,axis=0),8,axis=1)).resize(crop.size,Image.Resampling.NEAREST)
    mask.save(out/f'{name}-native-object-mask.png')
    old=crop.convert('RGBA');old.putalpha(mask);old.save(out/f'{name}-original-objects.png')
    bounds=[int(xs.min()*8),int(ys.min()*8),int((xs.max()+1)*8),int((ys.max()+1)*8)] if len(xs) else None
    segments.append(dict(id=name,nativeView=view,box=box,source=str((out/f'{name}-source.png').relative_to(ROOT)).replace('\\','/'),
        nativeObjectBounds=bounds,nativeObjectTiles=int(changed.sum()),mask=f'{name}-native-object-mask.png',
        preservedObjects=f'{name}-original-objects.png',preservedObjectDensity=min(image.width/768,image.height/480),
        originalObjectsAreNewDetail=False,backgroundOnly=True,status='未开始',rounds=0,installed=False))
plan=dict(status='候选',stage=args.stage,method='B-base-views-background-and-independent-native-state-layer',
    source=str(source.relative_to(ROOT)).replace('\\','/'),sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),
    sourceSize=list(image.size),packing=stage['packing'],samplingYOffset=8,targetDensity=4.5,backgroundDensity=2,
    nativeObjectAuthority='Decoded ROM config/view tile and palette differences against view5; native view selected by existing renderer, including per-column transitions',
    policy='Generate background-only frames; no fixed gun/core/gate/wall damage painted into background. Keep extracted original object appearance as a separate native-view-driven layer until new object assets are ready. No runtime install yet.',
    segments=segments,defaultOff=True,wholeStageComplete=False)
(out/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=args.stage,views=len(segments),objectTiles=[s['nativeObjectTiles'] for s in segments],bounds=[s['nativeObjectBounds'] for s in segments])))
