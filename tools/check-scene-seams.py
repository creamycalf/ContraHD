"""Lightweight offline overlap colour and dominant horizontal-line diagnostics.
Does not certify every platform, wall, ladder, character or fixed-object state.
"""
from pathlib import Path
import argparse,json
import numpy as np
from PIL import Image,ImageFilter
from scene_art_transforms import shift_top_band
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,required=True);p.add_argument('--selection');p.add_argument('--report-name',default='seams.json');a=p.parse_args()
assert Path(a.report_name).name==a.report_name and a.report_name.endswith('.json')
A=ROOT/f'art/structure-redraw/stage-{a.stage}/screens'
plan=json.loads((A/'plan.json').read_text(encoding='utf8'))
choice=json.loads((Path(a.selection) if a.selection else A/'selection.json').read_text(encoding='utf8'))
campaign=json.loads((ROOT/'art/v018-worlds/campaign.json').read_text(encoding='utf8'))
stage=next(s for s in campaign['stages'] if s['stage']==a.stage);pack=stage['packing']
sx=plan['sourceSize'][0]/pack['width'];patches=[]
for item in choice:
    s=next(s for s in plan['segments'] if s['id']==item['segment']);row=int(s['id'][3]);box=s['box']
    im=Image.open(ROOT/item['file']).convert('RGB')
    left=row*pack['core']+box[0]/sx-pack['overlap'];right=row*pack['core']+box[2]/sx-pack['overlap']
    small=im.resize((round((right-left)*2),480),Image.Resampling.LANCZOS)
    if item.get('topBandShiftNative'):
        small=Image.fromarray(np.clip(shift_top_band(np.asarray(small,float),item['topBandShiftNative']),0,255).astype('uint8'))
    patches.append(dict(id=s['id'],left=left,right=right,image=small))
patches.sort(key=lambda s:s['left']);results=[]
for first,second in zip(patches,patches[1:]):
    left=max(first['left'],second['left']);right=min(first['right'],second['right'])
    if right-left<8:continue
    width=round((right-left)*2)
    def part(s):
        x=round((left-s['left'])*2)
        return s['image'].crop((x,0,x+width,480))
    ia,ib=part(first),part(second);aa=np.asarray(ia,float);bb=np.asarray(ib,float)
    luma=np.array([.2126,.7152,.0722]);colour=float(abs(np.median(aa,axis=(0,1))-np.median(bb,axis=(0,1))).mean())
    brightness=float(abs(np.median(aa@luma)-np.median(bb@luma)))
    def profile(im):
        g=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.2)),float)
        return abs(np.gradient(g,axis=0)).mean(axis=1)
    pa,pb=profile(ia),profile(ib);scores=[]
    for shift in range(-8,9):
        lo=max(0,shift);hi=min(480,480+shift);x=pa[lo:hi];y=pb[lo-shift:hi-shift]
        corr=float(np.corrcoef(x,y)[0,1]) if x.std()>.1 and y.std()>.1 else None
        if corr is not None:scores.append((corr,shift))
    best=max(scores) if scores else None
    shift=best[1]/2 if best else None
    results.append(dict(pair=[first['id'],second['id']],worldOverlap=[left,right],medianRGBDifference=colour,
        medianLumaDifference=brightness,colourPassed=colour<=18 and brightness<=12,
        dominantHorizontalShiftNative=shift,correlation=best[0] if best else None,
        dominantHorizontalPassed=bool(best and best[0]>=.5 and abs(shift)<=1),
        completeStructuralStatus='未开始：this profile does not certify each vertical wall/ladder or all landing lines'))
report=dict(status='候选',stage=a.stage,scope='Offline overlap median RGB/luma and dominant horizontal edge-profile shift only. Engineering diagnostic thresholds, not artistic approval. No runtime or complete-geometry acceptance.',
            thresholds=dict(medianRGB=18,medianLuma=12,dominantShiftNative=1,minimumCorrelation=.5),seams=results,
            colourFailures=sum(not x['colourPassed'] for x in results),dominantLineFailures=sum(not x['dominantHorizontalPassed'] for x in results),
            completeSeamAcceptance=False,charactersStatus='未开始',fixedObjectsStatus='未开始',defaultOff=True)
out=ROOT/f'verification-current/structure-redraw/stage-{a.stage}/screens';out.mkdir(parents=True,exist_ok=True)
(out/a.report_name).write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(stage=a.stage,seams=len(results),colourFailures=report['colourFailures'],dominantLineFailures=report['dominantLineFailures'],completeSeamAcceptance=False)))
