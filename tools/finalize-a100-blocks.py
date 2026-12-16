"""Persist conservative per-block decisions from raw metrics and contour checks."""
from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
A=R/'art/composition-upscale/stage-8';C=A/'v100-row-crops'
spec=json.loads((A/'v100-accepted.json').read_text(encoding='utf8'))
contours={r['tile']:r for r in json.loads((C/'contours-batch3.json').read_text(encoding='utf8'))}
reviews={}
for p in C.glob('review-detail-*.json'):
 for r in json.loads(p.read_text(encoding='utf8')):reviews[r['tile']]=r
for tile,r in reviews.items():
 if r['numericPassed'] and contours.get(tile,{}).get('passed'):
  item=dict(tile=tile,file=f'v100-row-crops/{tile}-detail.png',box=r['box'],ssim=r['ssim'],maximumNativeOffset=contours[tile]['maximumNativeOffset'])
  spec['newTiles']=[x for x in spec['newTiles'] if x['tile']!=tile]+[item]
for item in spec['newTiles']:
 if item['tile'] in contours:item['maximumNativeOffset']=contours[item['tile']]['maximumNativeOffset']
(A/'v100-accepted.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2),encoding='utf8')
p=R/'art/composition-upscale/v100-blocks.json';data=json.loads(p.read_text(encoding='utf8'))
for tile,r in reviews.items():
 row=next((x for x in data['rows'] if x['stage']==8 and x['tile']==tile),None)
 if row is None:row=dict(stage=8,tile=tile);data['rows'].append(row)
 good=any(x['tile']==tile for x in spec['newTiles'])
 row.update(status='候选' if good else '否定',installed=False,ssim=r['ssim'],reason='Raw metrics and sampled contours passed; pending PC acceptance' if good else 'One row-only round failed SSIM/density or sampled primary contour; retain original, no extra generation')
 if tile in contours:row['maximumNativeOffset']=contours[tile]['maximumNativeOffset']
for tile,reason in [('r2-c1','Prior rounds exhausted; contour4.08179 native pixels, retain original'),('r2-c3','Preserve original Boss/state region'),('r2-c4','Preserve original Boss/state region')]:
 row=next((x for x in data['rows'] if x['stage']==8 and x['tile']==tile),None)
 if row is None:row=dict(stage=8,tile=tile);data['rows'].append(row)
 row.update(status='否定',installed=False,reason=reason)
p.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print('stage8 accepted:',spec['baselineTiles']+[x['tile'] for x in spec['newTiles']])
