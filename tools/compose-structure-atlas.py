"""Compose separately retained, verified B redraw blocks with feathered overlap."""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-7';manifest=json.loads((A/'accepted-blocks.json').read_text());source=Image.open(R/manifest['source']).convert('RGB');out=None;rows=[]
for item in manifest['blocks']:
 tile=item['tile'];index=item['candidate'];plan=json.loads((A/f'{tile}-plan.json').read_text());edge=json.loads((R/item['edgeReport']).read_text())['candidates'][index];land=json.loads((R/item['landingReport']).read_text())['candidates'][index];edge=edge[item['edgeKey']] if item.get('edgeKey') else edge
 assert edge['sourceRecall']>=.9 and edge['candidatePrecision']>=.9 and land['passed'] and item['samePlatformInventory']
 patch=Image.open(A/f'{tile}-round{item.get("round",1)}-{index}-{item["variant"]}.png').convert('RGB');scale=patch.width/256
 if out is None:out=source.resize((round(source.width*scale),round(source.height*scale)),Image.Resampling.LANCZOS)
 assert abs(patch.height/256-scale)<.001
 yy,xx=np.indices((patch.height,patch.width));dist=np.minimum.reduce([xx,yy,patch.width-1-xx,patch.height-1-yy]);alpha=np.clip(dist/(manifest['featherSourcePixels']*scale),0,1);alpha=alpha*alpha*(3-2*alpha);out.paste(patch,(round(plan['box'][0]*scale),round(plan['box'][1]*scale)),Image.fromarray((alpha*255).astype('uint8')))
 rows.append(dict(tile=tile,box=plan['box'],densityNewDetailCore=plan['nativeSourceDensity']*scale,majorRecall=edge['sourceRecall'],majorPrecision=edge['candidatePrecision'],maximumFittedLandingDeviation=land['maximumFittedLandingOffset'],samePlatformInventory=True))
out.save(R/manifest['atlas'],quality=95)
report=dict(status='候选',method='B',sourceSHA256=hashlib.sha256((R/manifest['source']).read_bytes()).hexdigest(),atlas=manifest['atlas'],atlasSHA256=hashlib.sha256((R/manifest['atlas']).read_bytes()).hexdigest(),dimensions=out.size,blocks=rows,featherSourcePixels=manifest['featherSourcePixels'],wholeStageComplete=False,wholeStageGrading='未开始',defaultOff=True,unchangedRegions='Source resampled for common atlas coordinates only; no added-detail claim')
(A/'atlas-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False))
