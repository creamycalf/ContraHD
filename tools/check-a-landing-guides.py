"""Independent source-defined landing bands; texture edges are not silhouettes.

Measures the leading colour transition of grass/pink platform lips. This is
only landing evidence; complete main-outline and phone review remain separate.
"""
from pathlib import Path
import argparse,json,importlib.util
import numpy as np
from PIL import Image,ImageFilter
R=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,choices=[1,8],required=True);a=p.parse_args()
guides={1:{'r0-c0':[(145,335,138,158),(305,345,181,203)],'r0-c1':[(5,345,138,163),(5,100,181,207),(125,155,229,253),(175,225,270,294),(245,280,229,253)]},8:{'r2-c0':[(55,375,163,188),(25,200,298,323)],'r2-c1':[(5,120,163,188),(245,375,298,323),(5,95,323,348)],'r2-c2':[(5,375,298,323)]}}
spec=importlib.util.spec_from_file_location('legacy',R/'tools/check-composition-upscale.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
base=R/f'art/composition-upscale/stage-{a.stage}/tiles';plan=json.loads((base/'plan.json').read_text(encoding='utf8'));density=plan['sourcePixelsPerNative']
def lines(image,bands,reference=None):
    rgb=np.asarray(image.convert('RGB').filter(ImageFilter.GaussianBlur(1)),float)
    signal=rgb[:,:,1]-(rgb[:,:,0]+rgb[:,:,2])/2 if a.stage==1 else (rgb[:,:,0]+rgb[:,:,2])/2-rgb[:,:,1]
    result=[]
    for x0,x1,y0,y1 in bands:
        for left in range(x0,x1-7,8):
            profile=signal[y0:y1,left:min(left+16,x1)].mean(axis=1)
            gradient=np.gradient(profile)
            # Follow the source-defined lip, rather than switching to a new
            # leaf/highlight elsewhere in the same search band.
            peaks=[j for j in range(1,len(gradient)-1) if gradient[j]>=gradient[j-1] and gradient[j]>gradient[j+1] and gradient[j]>=3]
            target=(reference[len(result)]['y'] if reference else (y0+y1)/2)-y0
            peak=min(peaks,key=lambda j:abs(j-target)) if peaks else int(np.argmax(gradient[1:-1]))+1
            # Parabolic subpixel fit, measured identically for source/candidate.
            lo,mid,hi=gradient[peak-1:peak+2];den=lo-2*mid+hi
            offset=.5*(lo-hi)/den if abs(den)>1e-8 else 0
            result.append(dict(x=left,y=y0+peak+float(np.clip(offset,-.5,.5)),strength=float(mid)))
    return result
rows=[]
for tile,bands in guides[a.stage].items():
    source=Image.open(base/(tile+'-source.png')).convert('RGB');src=lines(source,bands)
    for f in sorted(base.glob(tile+'-round*-*.png'))+sorted(base.glob(tile+'-policy085-*.png')):
        raw=Image.open(f).convert('RGB');small=raw.resize(source.size,Image.Resampling.LANCZOS);dst=lines(small,bands,src)
        offsets=[abs(s['y']-d['y'])/density for s,d in zip(src,dst)]
        row=dict(file=str(f.relative_to(R)).replace('\\','/'),ssim=m.ssim(np.asarray(source,float),np.asarray(small,float)),ssimMinimum=.85,landingBands=bands,sampleCount=len(src),worstSamples=sorted([dict(source=s,candidate=d,offsetNative=v) for s,d,v in zip(src,dst,offsets)],key=lambda x:x['offsetNative'],reverse=True)[:5],maximumLandingOffsetNative=max(offsets),landingPassed=max(offsets)<=1,majorOutlineStatus='未开始',phoneReviewStatus='未开始',adopted=False)
        rows.append(row);print(json.dumps({k:row[k] for k in ['file','ssim','maximumLandingOffsetNative','landingPassed']}))
out=R/f'art/composition-upscale/stage-{a.stage}/landing-rejudge-085.json'
out.write_text(json.dumps(dict(scope=__doc__,sourceDensity=density,candidates=rows),ensure_ascii=False,indent=2),encoding='utf8')
