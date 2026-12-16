"""Keep base backgrounds and original native gate-state artwork as separate assets."""
from pathlib import Path
import argparse,json,hashlib
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,choices=[2,4],required=True);a=p.parse_args()
A=ROOT/f'art/structure-redraw/stage-{a.stage}/screens';Q=ROOT/f'verification-current/structure-redraw/stage-{a.stage}/screens';Q.mkdir(parents=True,exist_ok=True)
plan=json.loads((A/'plan.json').read_text(encoding='utf8'))
background=Image.new('RGBA',(3456,2160));objects=Image.new('RGBA',background.size)
rows=[];sheet=Image.new('RGB',(1536,6*504),'#101821')
for s in plan['segments']:
    view=s['nativeView'];available=[v for v in [0,1] if (A/f'view{view}-round1-{v}.png').exists()]
    assert available,f'No saved art for view{view}'
    v=available[-1];file=A/f'view{view}-round1-{v}.png';im=Image.open(file).convert('RGBA')
    density=min(im.width/256,im.height/240);assert density>=4.5,'No interpolation-only density claim'
    tile=im.resize((1152,1080),Image.Resampling.LANCZOS)
    # Keep the original static exterior brick/pipe frame: its 2.06 density
    # meets the distant-detail rule, and every original brick/pipe stays exact.
    source_frame=Image.open(ROOT/s['source']).convert('RGBA').resize(tile.size,Image.Resampling.LANCZOS)
    interior=Image.new('L',tile.size,0)
    from PIL import ImageDraw
    ImageDraw.Draw(interior).rectangle((144,216,1007,935),fill=255)
    tile=Image.composite(tile,source_frame,interior)
    old=Image.open(A/s['preservedObjects']).convert('RGBA').resize(tile.size,Image.Resampling.LANCZOS)
    x=view%3*1152;y=view//3*1080;background.paste(tile,(x,y));objects.paste(old,(x,y))
    preview=Image.alpha_composite(tile,old).convert('RGB')
    original=Image.open(ROOT/s['source']).convert('RGB')
    for col,picture in enumerate([original,tile.convert('RGB'),preview]):sheet.paste(picture.resize((512,480),Image.Resampling.LANCZOS),(col*512,view*504+24))
    from PIL import ImageDraw
    d=ImageDraw.Draw(sheet)
    for col,label in enumerate(['v075 original','background only','independent original objects composited (offline)']):d.text((col*512+4,view*504+4),f'view{view}: {label}',fill='white')
    rows.append(dict(view=view,candidate=v,file=str(file.relative_to(ROOT)).replace('\\','/'),sha256=hashlib.sha256(file.read_bytes()).hexdigest(),inputDensity=density,
        backgroundTargetDensity=4.5,originalStaticExteriorDensity=s['preservedObjectDensity'],staticExteriorRetained=True,
        originalObjectDetailDensity=s['preservedObjectDensity'],objectsAreOriginal=True,objectMaskNativeBounds=s['nativeObjectBounds']))
background.convert('RGB').save(A/f'stage-{a.stage}-background.webp',quality=95)
objects.save(A/f'stage-{a.stage}-original-objects.png')
Image.alpha_composite(background,objects).convert('RGB').save(A/f'stage-{a.stage}-offline-preview.webp',quality=95)
sheet.save(Q/'layer-comparison.jpg',quality=92)
manifest=dict(status='候选',stage=a.stage,background=f'stage-{a.stage}-background.webp',objects=f'stage-{a.stage}-original-objects.png',
    offlinePreview=f'stage-{a.stage}-offline-preview.webp',offlinePreviewMustNotBeUsedAsBackground=True,
    nativeViewSelection='Existing ROM view/per-column transition; both independent layers must use the same source view and +8 native sampling offset',
    dimensions=list(background.size),views=rows,objectArtworkKeptOriginal=True,newObjectDetailClaim=False,
    layerIntegrationStatus='未开始',completeStructureStatus='未开始',sixFrameReviewStatus='未开始',charactersStatus='未开始',fixedObjectStatesStatus='未开始',
    installed=False,defaultOff=True,wholeStageComplete=False)
(A/'layer-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=a.stage,views=len(rows),dimensions=list(background.size),independentOriginalObjectLayer=True,installed=False)))
