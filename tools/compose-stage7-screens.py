"""Offline B atlas draft in native world coordinates, normalized overlap weights.

Never installs the result. Joining in world space also joins packing-row wraps.
Every missing generated segment must be explicitly retained as source in selection.
"""
from pathlib import Path
import argparse,json,hashlib
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
A=ROOT/'art/structure-redraw/stage-7/screens'
parser=argparse.ArgumentParser()
parser.add_argument('selection',help='JSON list: segment, file (or retainSource:true), reason')
parser.add_argument('--output',default='art/structure-redraw/stage-7/screens/stage-7-draft.webp')
args=parser.parse_args()
plan=json.loads((A/'plan.json').read_text(encoding='utf8'))
selection=json.loads(Path(args.selection).read_text(encoding='utf8'))
assert len({x['segment'] for x in selection})==len(selection),'Duplicate selection'
chosen={x['segment']:x for x in selection}
assert set(chosen)=={x['id'] for x in plan['segments']},'Select or explicitly retain all 20 segments'
DENSITY=4.5
PAD=64
width=round((3840+PAD*2)*DENSITY)
height=1080
acc=np.zeros((height,width,3),dtype=np.float32)
weight=np.zeros((height,width),dtype=np.float32)
evidence=[]
for segment in plan['segments']:
    item=chosen[segment['id']]
    file=ROOT/(segment['source'] if item.get('retainSource') else item['file'])
    image=Image.open(file).convert('RGB')
    row=int(segment['id'][3])
    box=segment['box']
    native_width=(box[2]-box[0])/(1335/1088)
    density=min(image.width/native_width,image.height/((box[3]-box[1])/(1178/960)))
    if not item.get('retainSource'):assert density>=DENSITY,'Generated detail density below 4.5'
    x=round((row*960+box[0]/(1335/1088))*DENSITY)
    right=round((row*960+box[2]/(1335/1088))*DENSITY)
    patch=np.asarray(image.resize((right-x,height),Image.Resampling.LANCZOS),dtype=np.float32)
    retained_band=item.get('retainSourceAboveSourceY')
    if retained_band is not None:
        old=Image.open(ROOT/segment['source']).convert('RGB').resize((right-x,height),Image.Resampling.LANCZOS)
        start=retained_band/(box[3]-box[1])*height
        fade=32/(box[3]-box[1])*height
        mix=np.clip((np.arange(height,dtype=np.float32)-start)/fade,0,1)
        mix=mix*mix*(3-2*mix)
        patch=patch*mix[:,None,None]+np.asarray(old,dtype=np.float32)*(1-mix[:,None,None])
    # A nonzero outer weight prevents rectangular holes or exposed old artwork.
    axis=np.arange(right-x,dtype=np.float32)
    w=np.minimum(axis+1,right-x-axis)/(32*DENSITY)
    w=np.clip(w,1e-4,1);w=w*w*(3-2*w)
    acc[:,x:right]+=patch*w[None,:,None]
    weight[:,x:right]+=w[None,:]
    evidence.append(dict(segment=segment['id'],file=str(file.relative_to(ROOT)).replace('\\','/'),
                         sha256=hashlib.sha256(file.read_bytes()).hexdigest(),
                         retainedSource=bool(item.get('retainSource')),retainedSourceAboveSourceY=retained_band,
                         inputDensity=density,retainedBandDensity=segment.get('nativeSourceDensity',1335/1088) if retained_band is not None else None,
                         reason=item.get('reason','')))
assert weight.min()>0,'Uncovered world-space pixels; refuse a rectangular hole'
world=np.clip(acc/weight[:,:,None],0,255).astype(np.uint8)
atlas=Image.new('RGB',(4896,4320))
for row in range(4):
    x=round(row*960*DENSITY)
    atlas.paste(Image.fromarray(world[:,x:x+4896]),(0,row*1080))
out=ROOT/args.output
assert out.resolve().is_relative_to(A.resolve()),'Output must stay in candidate screens directory'
out.parent.mkdir(parents=True,exist_ok=True)
atlas.save(out,quality=95)
report=dict(status='候选',atlas=str(out.relative_to(ROOT)).replace('\\','/'),dimensions=list(atlas.size),
            detailDensity=DENSITY,segments=evidence,worldCoverageMinimumWeight=float(weight.min()),
            blend='Normalized feather in native world space, including packing-row wraps. Explicit retained background bands are declared per segment; no hidden original-image layer elsewhere.',
            defaultOff=True,installed=False,seamCheckStatus='未开始',gradingStatus='未开始',
            screenshotStatus='未开始',fixedObjectStateStatus='未开始',wholeStageComplete=False,
            atlasSHA256=hashlib.sha256(out.read_bytes()).hexdigest())
out.with_suffix('.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(atlas=report['atlas'],dimensions=report['dimensions'],uncoveredPixels=int((weight==0).sum()))))
