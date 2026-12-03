"""Compile source metadata only; generated raster art is never repainted."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1];ref=ROOT/'art/v012-combat/reference'
pages=json.loads((ref/'combat-pages.json').read_text(encoding='utf-8'))
old=json.loads((ROOT/'art/v011-campaign/reference/actor-sheets.json').read_text(encoding='utf-8'))
records=[r for p in old for r in p['records']]
for page in pages:
    page['image']='v012-combat/'+page['name']+'.png'
    for r in page['records']:
        candidates=[s for s in records if s['code']==r['code'] and s['config']==r['config']]
        if not candidates:
            candidates=[s for s in records if s['rgbaHash']==r['rgbaHash']]
        assert candidates,(r['config'],r['code'])
        source=candidates[0]
        assert source['parts']==r['parts'] or all(
            all(s[k]==p[k] for k in ['x','y','tile','attr']) for s,p in zip(source['parts'],r['parts']))
        r['parts']=source['parts'];r['index']=page['name']+'/'+str(r['cell']);r['combat']=True
        r['alphaBoundsThreshold']=20 if r['config']==0 and r['code']==0x3a else 180
(ref/'actor-sheets.json').write_text(json.dumps(pages,separators=(',',':')),encoding='utf-8')
print('Compiled',sum(len(p['records']) for p in pages),'HD combat states')
