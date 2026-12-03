from pathlib import Path
from PIL import Image
import numpy as np
import json, statistics
R=Path(__file__).resolve().parents[1];Q=R/'verification-v047'
rows=[]
for p in sorted(Q.glob('capture-*.png')):
 old=R/'verification-v046'/p.name
 if not old.exists():continue
 a=np.asarray(Image.open(p).convert('RGBA'));b=np.asarray(Image.open(old).convert('RGBA'))
 assert a.shape==b.shape,p.name
 d=np.abs(a.astype(np.int16)-b.astype(np.int16))
 rows.append(dict(name=p.name,changedPixels=int(np.any(d,axis=2).sum()),maxChannelDifference=int(d.max())))
assert len(rows)>=37
assert not any(r['changedPixels'] for r in rows)
parity=[json.loads((Q/('atlas-parity-'+n+'.json')).read_text(encoding='utf8')) for n in ['reference','prepared']]
assert parity[0]['graphSHA256']==parity[1]['graphSHA256']
assert parity[0]['canvases']==parity[1]['canvases']
bench=json.loads((Q/'benchmarks.json').read_text(encoding='utf-8-sig'))
med={mode:statistics.median(r['ms'] for r in bench if r['mode']==mode) for mode in ['baseline','boot']}
result=dict(passed=True,capturePairs=rows,atlasCanvases=len(parity[0]['canvases']),identicalGraphAndRGBA=True,medianBootMilliseconds=med,loadTimeReductionPercent=100*(1-med['boot']/med['baseline']),method='Three alternating v046/v047 launches, isolated fresh Electron profiles, same machine; OS disk cache not flushed. Page-navigation through all-HD readiness, not EXE process start.')
(Q/'comparison-report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in result.items() if k!='capturePairs'},indent=2))
