from pathlib import Path
from PIL import Image
import json,statistics
import numpy as np
R=Path(__file__).resolve().parents[1];Q=R/'verification-v048';pairs=[]
for p in sorted(Q.glob('capture-*.png')):
 old=R/'verification-v047'/p.name
 if not old.exists():continue
 a=np.asarray(Image.open(p).convert('RGBA'));b=np.asarray(Image.open(old).convert('RGBA'));assert a.shape==b.shape
 changed=int(np.any(a!=b,axis=2).sum());pairs.append(dict(name=p.name,changedPixels=changed))
assert len(pairs)>=49 and all(not p['changedPixels'] for p in pairs),[p for p in pairs if p['changedPixels']]
atlas=json.loads((Q/'atlas-parity-prepared.json').read_text());old=json.loads((R/'verification-v047/atlas-parity-prepared.json').read_text());assert old['graphSHA256']==atlas['graphSHA256'] and old['canvases']==atlas['canvases']
bench=json.loads((Q/'benchmarks.json').read_text(encoding='utf-8-sig'));med={k:statistics.median(r['ms'] for r in bench if r['mode']==k) for k in ['baseline','boot']}
before=json.loads((Q/'render-baseline-report.json').read_text());after=json.loads((Q/'render-new-report.json').read_text());perf=[]
for a,b in zip(before['rows'],after['rows']):
 assert a['stage']==b['stage'];stage=a['stage'];im1=np.asarray(Image.open(Q/f'capture-performance-{stage}-before.png'));im2=np.asarray(Image.open(Q/f'capture-performance-{stage}-after.png'));assert np.array_equal(im1,im2),stage
 perf.append(dict(stage=stage,beforeMedian=a['median'],afterMedian=b['median'],reductionPercent=100*(1-b['median']/a['median'])))
result=dict(passed=True,captures=pairs,atlasCanvases=32,atlasGraphSHA256=atlas['graphSHA256'],bootMedian=med,bootReductionPercent=100*(1-med['boot']/med['baseline']),rendering=perf,notes='Fresh isolated browser profiles on the same machine, alternating three source-page boot launches. OS disk cache not flushed. Rendering native seed/inputs matched and GPU completion included. Not a universal FPS or phone guarantee.')
(Q/'comparison-report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps({k:v for k,v in result.items() if k!='captures'},indent=2))
