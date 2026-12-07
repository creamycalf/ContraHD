"""Apply only independently accepted row-only detail, then inspect true seams."""
from pathlib import Path
from PIL import Image
import numpy as np,json
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-1/v100-row-crops';Q=R/'verification-current/a100-seams';Q.mkdir(exist_ok=True)
base=Image.open(R/'art/structure-redraw/stage-1/screens/stage-1-aligned-preview.webp').convert('RGB');atlas=base.copy();scale=base.width/1254
tile='r2-c3';info=json.loads((A/(tile+'-source.json')).read_text(encoding='utf8'));b=info['box'];dest=[round(v*scale)for v in b];w=dest[2]-dest[0];h=dest[3]-dest[1]
new=Image.open(A/(tile+'-detail.png')).convert('RGB').resize((w,h),Image.Resampling.LANCZOS);old=base.crop(dest);yy,xx=np.mgrid[:h,:w];edge=np.minimum.reduce([xx+1,w-xx,yy+1,h-yy]);alpha=np.clip(edge/(16*scale),0,1);alpha=alpha*alpha*(3-2*alpha)
atlas.paste(Image.fromarray(np.rint(np.asarray(old)*(1-alpha[:,:,None])+np.asarray(new)*alpha[:,:,None]).astype('uint8')),dest[:2])
f=R/'art/structure-redraw/stage-1/screens/stage-1-v100-preview.webp';atlas.save(f,quality=98)
atlas.crop((0,2160,4320,3240)).resize((1920,480),Image.Resampling.LANCZOS).save(Q/'stage1-row2-with-r2-c3.png')
left_width=round(51*scale);delta=np.asarray(new,float)[:,:left_width]-np.asarray(old,float)[:,:left_width]
report=dict(stage=1,tile=tile,status='候选',sourceBox=b,destinationBox=dest,leftOverlapSourcePixels=51,rawOverlapMeanAbsRGB=float(np.abs(delta).mean()),rawOverlapMeanLumaDifference=float(abs(delta@np.array([.2126,.7152,.0722])).mean()),featherSourcePixels=16,newTiles=['r0-c0','r2-c3'],preservedBoss=True,atlas=str(f.relative_to(R)).replace('\\','/'),installed=False,scope='Only r2-c3 newly added; r0-c0 from v099. Rejected blocks retained unchanged, not blended into acceptance scores.')
(A/'adoption-r2-c3.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report))
