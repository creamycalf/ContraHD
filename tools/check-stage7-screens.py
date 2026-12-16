"""Offline full-screen landing evidence. Inventory and silhouettes need visual review.

Decorative edge similarity and SSIM intentionally do not gate B artwork.
Missing ROM edge support is never silently treated as a pass.
"""
from pathlib import Path
import argparse,hashlib,json
import numpy as np
from PIL import Image,ImageFilter,ImageDraw

ROOT=Path(__file__).resolve().parents[1]
A=ROOT/'art/structure-redraw/stage-7/screens'
SCALE_X=1335/1088
SCALE_Y=1178/960

def guides(box,rom):
    result=[]
    row=int(box[1]//294)
    for line in rom:
        x0=(line['x0']-row*960+64)*SCALE_X-box[0]
        x1=(line['x1']-row*960+64)*SCALE_X-box[0]
        y=(row*240+line['y'])*SCALE_Y-box[1]
        # Include small native ledges too; trim only two native corner pixels.
        left=max(4,int(np.ceil(x0+2*SCALE_X)))
        right=min(box[2]-box[0]-4,int(x1-2*SCALE_X))
        if 5<y<box[3]-box[1]-5 and right-left>=6:
            result.append(dict(x0=left,x1=right,y=y,nativeY=line['y']))
    return result

def measure(im,lines,modes=None):
    rgb=np.asarray(im.convert('RGB'),float)
    gold=(rgb[:,:,0]>80)&(rgb[:,:,1]>40)&(rgb[:,:,0]>rgb[:,:,1]*1.08)&(rgb[:,:,1]>rgb[:,:,2]*1.5)
    gray=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(.6)),float)
    dy,dx=np.gradient(gray)
    horizontal=(abs(dy)>8)&(abs(dy)>abs(dx)*1.4)
    rows=[]
    for index,line in enumerate(lines):
        lo=max(1,int(line['y'])-7)
        hi=min(im.height-1,int(line['y'])+8)
        profile=[dict(y=y,support=float(horizontal[y,line['x0']:line['x1']].mean())) for y in range(lo,hi)]
        gold_profile=[dict(y=y,support=float(gold[y,line['x0']:line['x1']].mean())) for y in range(lo,hi)]
        gold_supported=[r for r in gold_profile if r['support']>=.6]
        mode=modes[index] if modes else ('gold-silhouette' if gold_supported else 'horizontal-gradient')
        if mode=='gold-silhouette':
            # First broad orange surface in the band, not an arbitrary texture peak
            # or the closest row inside a thick golden platform.
            fit=gold_supported[0] if gold_supported else None
            profile=gold_profile
        else:
            supported=[r for r in profile if r['support']>=.6]
            fit=min(supported,key=lambda r:(abs(r['y']-line['y']),-r['support'])) if supported else None
        rows.append(dict(**line,method=mode,profile=profile,fit=fit,offsetNative=(fit['y']-line['y'])/SCALE_Y if fit else None))
    return rows

def main():
    p=argparse.ArgumentParser()
    p.add_argument('segment');p.add_argument('candidate');p.add_argument('--round',type=int,default=1)
    args=p.parse_args()
    plan=json.loads((A/'plan.json').read_text(encoding='utf8'))
    segment=next(s for s in plan['segments'] if s['id']==args.segment)
    source=Image.open(ROOT/segment['source']).convert('RGB')
    candidate=Image.open(args.candidate).convert('RGB')
    rom=json.loads((A.parent/'rom-landing-lines.json').read_text())['lines']
    lines=guides(segment['box'],rom)
    baseline=measure(source,lines)
    small=candidate.resize(source.size,Image.Resampling.LANCZOS)
    results=measure(small,lines,[b['method'] for b in baseline])
    comparable=[r for b,r in zip(baseline,results) if b['fit']]
    unresolved=[dict(x0=b['x0'],x1=b['x1'],y=b['y'],reason='No distributed line fit in original v075; requires silhouette review, not an automatic pass') for b in baseline if not b['fit']]
    missing=sum(r['fit'] is None for r in comparable)
    maximum=max((abs(r['offsetNative']) for r in comparable if r['offsetNative'] is not None),default=None)
    density=min(candidate.width/(source.width/SCALE_X),candidate.height/(source.height/SCALE_Y))
    report=dict(status='候选',segment=args.segment,round=args.round,sourceBox=segment['box'],
                candidate=str(Path(args.candidate).resolve().relative_to(ROOT)).replace('\\','/'),
                candidateSHA256=hashlib.sha256(Path(args.candidate).read_bytes()).hexdigest(),
                dimensions=list(candidate.size),newDetailDensity=density,
                method='ROM line: first broad gold silhouette when present in source, otherwise horizontal distributed gradient support >=0.60. Candidate uses the source-selected method; all unresolved source guides remain explicit.',
                sourceBaseline=baseline,landings=results,maximumNativeDeviation=maximum,
                comparableLandingCount=len(comparable),missingComparableLandings=missing,
                unresolvedROMGuides=unresolved,
                measuredLandingPassed=bool(comparable) and not missing and maximum is not None and maximum<=1,
                landingPassed=bool(comparable) and not unresolved and not missing and maximum is not None and maximum<=1,
                densityThreshold=4.5,densityPassed=density>=4.5,
                inventoryStatus='未开始',silhouetteStatus='未开始',visualQualityStatus='未开始',
                accepted=False,defaultOff=True)
    out=ROOT/'verification-current/structure-redraw/stage-7/screens'/args.segment
    out.mkdir(parents=True,exist_ok=True)
    stem=Path(args.candidate).stem
    (out/f'{stem}-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    sheet=Image.new('RGB',(source.width*2,source.height+24),'#101821')
    for i,im in enumerate([source,small]):
        draw=ImageDraw.Draw(im)
        for line in lines:draw.line((line['x0'],line['y'],line['x1'],line['y']),fill='#40ff80')
        sheet.paste(im,(i*source.width,24))
    d=ImageDraw.Draw(sheet);d.text((4,4),'v075 / ROM green',fill='white');d.text((source.width+4,4),'B candidate / ROM green',fill='white')
    sheet.save(out/f'{stem}-comparison.png')
    print(json.dumps({k:report[k] for k in ['segment','dimensions','newDetailDensity','maximumNativeDeviation','landingPassed','accepted']}))

if __name__=='__main__':main()
