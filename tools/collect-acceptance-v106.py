"""Collect selected actual-menu evidence, keeping historical attempts intact."""
from pathlib import Path
import json, shutil

R = Path(__file__).resolve().parents[1]
V = R / 'verification-current'
out = V / 'v106-acceptance-final'
out.mkdir(exist_ok=True)
sources = {
    1: 'v106-practice-input', 2: 'v106-base-stable-views',
    3: 'v106-stage3-native-fast', 4: 'v106-base-stable-views',
    5: 'v106-stage5-boss-complete', 6: 'v106-stage6-manual-input',
    7: 'v106-short-horizon-input', 8: 'v106-practice-input',
}
report = {'scope': 'Eight independent actual practice-menu starts with recorded controller inputs; not a continuous campaign. No live snapshot injection.', 'cases': [], 'errors': []}
for stage, folder in sources.items():
    src = V / folder
    data = json.loads((src / 'report.json').read_text(encoding='utf-8-sig'))
    row = next(x for x in data['cases'] if x['stage'] == stage)
    row = json.loads(json.dumps(row))
    row['sourceEvidence'] = folder
    for shot in row['shots']:
        shutil.copy2(src / shot['file'], out / shot['file'])
    movie = src / (f'stage{stage}-inputs.json' if stage != 6 else 'inputs.json')
    if movie.exists():
        target = f'stage{stage}-inputs.json'
        shutil.copy2(movie, out / target)
        row['inputFile'] = target
    report['cases'].append(row)
report['passed'] = len(report['cases']) == 8 and all(x.get('accepted') and x.get('menuStarted') and len(x['shots']) == 6 and x.get('observed', {}).get('actualStateRestores') == 0 for x in report['cases'])
(out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')
print(json.dumps({'passed': report['passed'], 'stages': {x['stage']: x.get('accepted', False) for x in report['cases']}}))
