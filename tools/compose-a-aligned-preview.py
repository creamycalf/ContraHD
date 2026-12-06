"""Feather passing corrected tiles into separate review atlases; keep originals."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1]
for stage in [1,8]:
 base=R/f'art/composition-upscale/stage-{stage}';plan=json.loads((base/'tiles/plan.json').read_text(encoding='utf8'));checks=json.loads((base/'landing-alignment.json').read_text(encoding='utf8'))
 source=Image.open(R/plan['source']).convert('RGB');size=tuple(round(v*4.5) for v in plan['reference']);atlas=source.resize(size,Image.Resampling.LANCZOS);sx=size[0]/source.width;sy=size[1]/source.height;used=[]
 for c in checks:
  if not(c['landingPassed'] and c['ssim']>=.85):continue
  s=next(s for s in plan['segments'] if s['id']==c['tile']);x0,y0,x1,y1=s['box'];box=[round(x0*sx),round(y0*sy),round(x1*sx),round(y1*sy)];w=box[2]-box[0];h=box[3]-box[1]
  patch=Image.open(R/c['file']).convert('RGB').resize((w,h),Image.Resampling.LANCZOS);yy,xx=np.mgrid[:h,:w];edge=np.minimum.reduce([xx+1,w-xx,yy+1,h-yy]);alpha=np.clip(edge/(16*min(sx,sy)),0,1);alpha=alpha*alpha*(3-2*alpha)
  # Keep the unverified waterline and lower packing-row fragment of stage1.
  # Raw corrected-tile SSIM is measured before this explicit partial adoption.
  if stage==1:
   source_y=yy/(h/source.height);retain=np.clip((230-source_y)/(4*plan['sourcePixelsPerNative']),0,1);retain=retain*retain*(3-2*retain);alpha*=retain
  old=np.asarray(atlas.crop(box),float);new=np.asarray(patch,float);atlas.paste(Image.fromarray(np.rint(old*(1-alpha[:,:,None])+new*alpha[:,:,None]).astype('uint8')),box[:2]);used.append(c['tile'])
 out=R/f'art/structure-redraw/stage-{stage}/screens';out.mkdir(parents=True,exist_ok=True);f=out/f'stage-{stage}-aligned-preview.webp';atlas.save(f,quality=98)
 report=dict(stage=stage,atlas=str(f.relative_to(R)).replace('\\','/'),dimensions=list(size),tiles=used,source=plan['source'],retainedStage1SourceBelowY=230 if stage==1 else None,bossRegion='No Boss-region tiles selected; original Boss state assets untouched',defaultOff=True,installed=False,mainOutlineReview='See sampled main-boundary-check.json; stage1 unverified waterline retained original',phoneReview='See REVIEW_SUMMARY local comparisons',densityOutsideSelectedTiles='Original interpolated for review only; not counted as new detail',mobileTextureLimitStatus='Preview atlas only; split <=4096 required before production installation')
 (base/'aligned-preview.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(report)
