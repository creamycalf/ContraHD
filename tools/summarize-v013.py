from pathlib import Path
import json
r=Path(__file__).resolve().parents[1]
for row in json.loads((r/'verification-v013/source/boss-results.json').read_text()):
    print('mode',row['mode'],'frames',row['frames'],'door',[(x['f'],[a[2] for a in x['hp'] if a[0]==17]) for x in row['events']])
qa=json.loads((r/'verification-v013/stage1-report.json').read_text())
print('QA',qa['frames'],'failed',[x['name'] for x in qa['checks'] if not x['passed']],'missing',[(x['code'],x['type']) for x in qa['missingActors']])
