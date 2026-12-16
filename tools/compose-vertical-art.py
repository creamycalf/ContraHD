"""Normalize vertical overlap weights in native world space; never install art."""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'art/structure-redraw/stage-3/screens';Q=ROOT/'verification-current/structure-redraw/stage-3/screens';Q.mkdir(parents=True,exist_ok=True)
plan=json.loads((A/'plan.json').read_text(encoding='utf8'));pack=plan['packing'];D=4.5
width=round(256*D);height=round((plan['worldDimensions'][1]+2*pack['overlap'])*D)
acc=np.zeros((height,width,3),np.float32);weights=np.zeros((height,width),np.float32);rows=[]
sy=plan['sourceSize'][1]/pack['height']
for s in plan['segments']:
    choices=[]
    for round_number in [1,2]:
        for v in [0,1]:
            file=A/f'{s["id"]}-round{round_number}-{v}.png'
            if not file.exists():continue
            with Image.open(file) as art:density=min(art.width/s['nativeSize'][0],art.height/s['nativeSize'][1])
            if density>=D:choices.append((round_number,v,file,density))
    if choices:round_number,v,file,density=choices[-1]
    else:
        round_number,v,file,density=0,None,ROOT/s['source'],s['nativeSourceDensity']
    im=Image.open(file).convert('RGB')
    native_top=int(s['id'].split('screen')[1])*208
    top=round((s['column']*pack['core']+native_top)*D)
    bottom=top+round(s['nativeSize'][1]*D)
    patch=np.asarray(im.resize((width,bottom-top),Image.Resampling.LANCZOS),np.float32)
    axis=np.arange(bottom-top,dtype=np.float32);w=np.clip(np.minimum(axis+1,bottom-top-axis)/(32*D),1e-4,1);w=w*w*(3-2*w)
    acc[top:bottom]+=patch*w[:,None,None];weights[top:bottom]+=w[:,None]
    rows.append(dict(segment=s['id'],round=round_number,candidate=v,file=str(file.relative_to(ROOT)).replace('\\','/'),inputDensity=density,
        retainedOriginal=not bool(choices),sha256=hashlib.sha256(file.read_bytes()).hexdigest()))
valid_end=round((plan['worldDimensions'][1]+pack['overlap'])*D)
assert weights[:valid_end].min()>0,'Visible vertical world has an uncovered rectangle'
world=np.clip(acc/np.maximum(weights[:,:,None],1e-6),0,255).astype('uint8')
source=Image.open(ROOT/plan['source']).convert('RGB');atlas=source.resize((3456,4032),Image.Resampling.LANCZOS)
for col in range(3):
    y=round(col*pack['core']*D);valid=min(4032,valid_end-y)
    atlas.paste(Image.fromarray(world[y:y+valid]),(col*1152,0))
atlas.save(A/'stage-3-draft.webp',quality=95)
for col in range(3):
    sheet=Image.new('RGB',(1024,4*432),'#101821');d=ImageDraw.Draw(sheet)
    for part in range(4):
        name=f'col{col}-screen{part}'
        for index,suffix in enumerate(['source','round1-0','round1-1','selected']):
            file=ROOT/next(r['file'] for r in rows if r['segment']==name) if suffix=='selected' else A/f'{name}-{suffix}.png'
            d.text((index*256+4,part*432+4),f'{name} {suffix}',fill='white')
            if file.exists():
                im=Image.open(file).convert('RGB');im.thumbnail((256,408));sheet.paste(im,(index*256,part*432+24))
    sheet.save(Q/f'col{col}-contact-sheet.jpg',quality=92)
report=dict(status='候选',atlas='stage-3-draft.webp',dimensions=list(atlas.size),targetDensity=D,segments=rows,
    retainedOriginalSegments=[r['segment'] for r in rows if r['retainedOriginal']],
    visibleUncoveredPixels=int((weights[:valid_end]<=0).sum()),unusedEndPadding='Original last-column bottom64-native padding retained; outside the visible world, no new-detail claim',
    colourGradingStatus='未开始',completeStructureStatus='未开始',seamsStatus='未开始',waterFlowStatus='未开始',sixFrameStatus='未开始',charactersStatus='未开始',fixedObjectStatesStatus='未开始',
    installed=False,defaultOff=True,wholeStageComplete=False,atlasSHA256=hashlib.sha256((A/'stage-3-draft.webp').read_bytes()).hexdigest())
(A/'atlas-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(segments=len(rows),dimensions=list(atlas.size),visibleUncoveredPixels=report['visibleUncoveredPixels'])))
