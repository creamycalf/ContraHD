"""Prepare full-screen B art references and exact native pillbox exclusions offline."""
from pathlib import Path
import argparse,json,hashlib,math
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,required=True);p.add_argument('--source');p.add_argument('--span',type=int,default=288);p.add_argument('--step',type=int,default=224);args=p.parse_args()
campaign=json.loads((ROOT/'art/v018-worlds/campaign.json').read_text(encoding='utf8'))
stage=next(s for s in campaign['stages'] if s['stage']==args.stage)
layers=json.loads((ROOT/'art/v033-campaign/layers.json').read_text(encoding='utf8'))
source=ROOT/args.source if args.source else ROOT/'art'/layers['stages'][str(args.stage)]['cleanArt']
assert source.resolve().is_relative_to((ROOT/'art').resolve()),'Source must be local project artwork'
out=ROOT/f'art/structure-redraw/stage-{args.stage}/screens';out.mkdir(parents=True,exist_ok=True)
if (out/'plan.json').exists():raise SystemExit('Existing plan retained; resume instead of resetting')
pack=stage['packing'];assert pack['kind']=='rows','This preparation tool handles horizontal packed scenes only'
image=Image.open(source).convert('RGB');sx=image.width/pack['width'];sy=image.height/(pack['rows']*240)
span=args.span;step=args.step;assert 0<step<=span<=pack['width'];count=math.ceil((pack['width']-span)/step)+1;segments=[]
for row in range(pack['rows']):
    for col in range(count):
        left=min(col*step,pack['width']-span)
        box=[round(left*sx),round(row*240*sy),round((left+span)*sx),round((row+1)*240*sy)]
        name=f'row{row}-screen{col}';file=out/f'{name}-source.png';image.crop(box).save(file)
        segments.append(dict(id=name,box=box,source=str(file.relative_to(ROOT)).replace('\\','/'),
                             nativeSpan=span,nativeSourceDensity=min(sx,sy),status='未开始',rounds=0,installed=False))
records=json.loads((ROOT/'art/v018-worlds/source-topology.json').read_text(encoding='utf8'))
pill_pattern=[32,33,33,34,38,48,49,39,38,48,49,39,35,36,36,37]
pill_ids={(r['config'],r['id']) for r in records if r['tiles']==pill_pattern}
fixed=[]
for page in stage['screens']:
    for i,tile in enumerate(page['supertiles']):
        if (page['config'],tile) not in pill_ids:continue
        x=page['index']*256+i%8*32;y=16+i//8*32;boxes=[]
        for row,start in enumerate(pack['world_starts']):
            a=max(x,start-pack['overlap']);b=min(x+32,start+pack['core']+pack['overlap'])
            if b>a:boxes.append(dict(row=row,box=[(a-start+pack['overlap'])*sx,(row*240+y)*sy,(b-start+pack['overlap'])*sx,(row*240+y+32)*sy]))
        fixed.append(dict(kind='pillbox',config=page['config'],supertile=tile,nativeBox=[x,y,x+32,y+32],sourceBoxes=boxes))
plan=dict(status='候选',method='B-full-screen',stage=args.stage,source=str(source.relative_to(ROOT)).replace('\\','/'),
          sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sourceSize=list(image.size),
          packing=pack,nativeSourceDensity=min(sx,sy),targetDensity=4.5,backgroundDensity=2,
          defaultOff=True,wholeStageComplete=False,segments=segments)
(out/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
(out/'fixed-regions.json').write_text(json.dumps(dict(status='候选',source='Native decoded source topology, exact closed pillbox tile pattern',
    regions=fixed,coverageComplete=False,policy='Pillbox footprints: underlying wall/base only. Keep all native-driven enemy, flame, projectile and Boss artwork independent. Static non-destructible pipework/housings retain exact positions and contents. No game-state change.'),ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=args.stage,segments=len(segments),nativeSourceDensity=min(sx,sy),fixedRegions=fixed)))
