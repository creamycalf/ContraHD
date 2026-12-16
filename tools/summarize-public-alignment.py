from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];r=json.loads((R/'verification-current/pc100-public-aligned/report.json').read_text(encoding='utf8'))
out=dict(scope=r['scope'],initial=r['initial'],inputAlignment=r.get('inputAlignment'),continuousCompleted=r['continuousCompleted'],stages=[dict(stage=s['stage'],advanced=s.get('advanced'),captures=[dict(file=c['file'],nativeStage=c['nativeStage'],lives=c['lives'],deaths=c['deaths'],gl=c['gl'])for c in s['captures']])for s in r['stages']],errors=r['errors'],decision='Second old-route public-entry attempt failed. Stop this branch under the two-failure rule; do not inject state or label acceptance passed.')
(R/'docs/PC_V100_PUBLIC_ALIGNMENT_CHECK.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
