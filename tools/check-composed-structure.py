"""Recheck the actual feathered atlas, independently of raw block acceptance."""
from pathlib import Path
import json,importlib.util
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-7';m=json.loads((A/'accepted-blocks.json').read_text());atlas=Image.open(R/m['atlas']);source=Image.open(R/m['source']);scale=atlas.width/source.width;density=1178/960
spec=importlib.util.spec_from_file_location('structure',R/'tools/check-structure-redraw.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);rows=[]
for item in m['blocks']:
 plan=json.loads((A/f"{item['tile']}-plan.json").read_text());box=plan['box'];patch=atlas.crop(tuple(round(v*scale) for v in box)).resize((256,256),Image.Resampling.LANCZOS).convert('RGB');original=source.crop(box).convert('RGB');ref=mod.major(original);edge=mod.major(patch);recall=mod.covered(ref,edge,density);precision=mod.covered(edge,ref,density)
 g=np.asarray(patch.convert('L').filter(ImageFilter.GaussianBlur(.6)),float);dy,dx=np.gradient(g);horizontal=(abs(dy)>8)&(abs(dy)>abs(dx)*1.4);guides=json.loads((R/item['landingReport']).read_text())['candidates'][item['candidate']]['lines'];offsets=[]
 for guide in guides:
  supported=[y for y in range(max(1,int(guide['y'])-6),min(254,int(guide['y'])+7)) if horizontal[y,guide['x0']:guide['x1']].mean()>=.6];offsets.append(min((abs(y-guide['y'])/density for y in supported),default=999))
 rows.append(dict(tile=item['tile'],sourceRecall=recall,candidatePrecision=precision,maximumFittedLandingDeviation=max(offsets),passed=recall>=.9 and precision>=.9 and max(offsets)<=1))
q=R/'verification-current/structure-redraw/stage-7/atlas-current';q.mkdir(parents=True,exist_ok=True);report=dict(status='候选',scope='Actual WebP atlas after feather/compression, changed crop geometry only; entire-stage review pending',blocks=rows,passed=all(x['passed'] for x in rows));(q/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');source.crop((320,24,768,280)).resize((896,512)).save(q/'source-pair.png');atlas.crop(tuple(round(v*scale) for v in (320,24,768,280))).resize((896,512),Image.Resampling.LANCZOS).save(q/'redraw-pair.png');print(json.dumps(report,ensure_ascii=False))
