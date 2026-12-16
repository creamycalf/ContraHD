"""Compact evidence and contact sheets from actual packaged-PC captures."""
from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-current/pc100-seed-campaign';report=json.loads((Q/'report.json').read_text(encoding='utf8'))
rows=[]
for s in report['stages']:
 sheet=Image.new('RGB',(1500,240),'#101820');draw=ImageDraw.Draw(sheet)
 for i,c in enumerate(s['captures']):
  im=Image.open(Q/c['file']).convert('RGB');im.thumbnail((298,210));sheet.paste(im,(i*300+(300-im.width)//2,25));draw.text((i*300+5,5),f"S{s['stage']} {c['file'].split('-frame-')[1][:-4]}",fill='white')
 sheet.save(Q/f"stage-{s['stage']}-contact.jpg",quality=94)
 rows.append(dict(stage=s['stage'],advanced=s['advanced'],captures=[dict(file=c['file'],nativeStage=c['nativeStage'],routine=c['routine'],mode=c['mode'],newArtReady=c['newArtReady'],gl=c['gl'],deaths=c['deaths'])for c in s['captures']]))
out=dict(scope=report['scope'],initial=report['initial'],initialSeedRestores=report.get('initialSeedRestores'),continuousCompleted=report['continuousCompleted'],stages=rows,errors=report['errors'],publicCampaign='Separate public-entry replay failed stage1; archived start differs, not accepted as public-entry clearance',notCovered=['human PC play','wide combat campaign','death animation (zero deaths)','all Boss hit/destruction frames','every walking enemy type'])
(R/'docs/PC_V100_CONTINUOUS_RENDER_CHECK.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
public=json.loads((R/'verification-current/pc100-campaign/report.json').read_text(encoding='utf8'))
(R/'docs/PC_V100_PUBLIC_ENTRY_CHECK.json').write_text(json.dumps(dict(scope=public['scope'],initial=public['initial'],continuousCompleted=False,errors=public['errors'],finalLives=public['stages'][0]['captures'][-1]['lives'],deaths=public['stages'][0]['captures'][-1]['deaths']),ensure_ascii=False,indent=2),encoding='utf8')
print([(r['stage'],len(r['captures']),r['advanced']) for r in rows])
