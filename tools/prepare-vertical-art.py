"""Prepare native-screen vertical scenery, excluding unused end padding."""
from pathlib import Path
import argparse,json,hashlib,math
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,default=3);a=p.parse_args()
campaign=json.loads((ROOT/'art/v018-worlds/campaign.json').read_text(encoding='utf8'))
stage=next(s for s in campaign['stages'] if s['stage']==a.stage);pack=stage['packing'];assert pack['kind']=='columns'
layers=json.loads((ROOT/'art/v033-campaign/layers.json').read_text(encoding='utf8'))
source=ROOT/'art'/layers['stages'][str(a.stage)]['cleanArt'];im=Image.open(source).convert('RGB')
A=ROOT/f'art/structure-redraw/stage-{a.stage}/screens';A.mkdir(parents=True,exist_ok=True)
if (A/'plan.json').exists():raise SystemExit('Existing plan retained')
sx=im.width/(pack['columns']*256);sy=im.height/pack['height'];segments=[]
for col in range(pack['columns']):
    maximum=min(pack['height'],stage['dimensions'][1]-pack['world_starts'][col]+pack['overlap'])
    starts=list(range(0,pack['height']-272+1,208))
    if starts[-1]+272<pack['height']:starts.append(pack['height']-272)
    for part,top in enumerate(starts):
        bottom=min(top+272,maximum)
        if bottom<=top:continue
        name=f'col{col}-screen{part}';box=[round(col*256*sx),round(top*sy),round((col+1)*256*sx),round(bottom*sy)]
        im.crop(box).save(A/f'{name}-source.png')
        segments.append(dict(id=name,column=col,box=box,nativeSize=[256,bottom-top],source=str((A/f'{name}-source.png').relative_to(ROOT)).replace('\\','/'),
            nativeSourceDensity=min(sx,sy),status='未开始',rounds=0,installed=False))
records=json.loads((ROOT/'art/v018-worlds/source-topology.json').read_text(encoding='utf8'))
pattern=[32,33,33,34,38,48,49,39,38,48,49,39,35,36,36,37]
pill={(r['config'],r['id']) for r in records if r['tiles']==pattern};fixed=[]
for page in stage['screens']:
    for i,tile in enumerate(page['supertiles']):
        if (page['config'],tile) not in pill:continue
        x=i%8*32;y=(stage['screen_count']-1-page['index'])*240+16+i//8*32
        fixed.append(dict(kind='pillbox',config=page['config'],supertile=tile,nativeBox=[x,y,x+32,y+32]))
plan=dict(status='候选',stage=a.stage,method='B-vertical-full-screen',source=str(source.relative_to(ROOT)).replace('\\','/'),
    sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sourceSize=list(im.size),packing=pack,worldDimensions=stage['dimensions'],
    targetDensity=4.5,backgroundDensity=2,unusedBottomPaddingPolicy='Last column ends at native world height; unused 64-native-pixel end padding is not generated or claimed as added detail',
    fixedRegions=fixed,fixedCoverageComplete=False,waterPolicy='Paint source water channels only; actual water flow/UV/mist remains an independently timed presentation layer. No new channels or standing platforms.',
    segments=segments,defaultOff=True,wholeStageComplete=False)
(A/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=a.stage,segments=len(segments),nativeSizes=[s['nativeSize'] for s in segments],fixedRegions=fixed)))
