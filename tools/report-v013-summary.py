from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1];f=ROOT/'verification-v013/stage1-report.json'
r=json.loads(f.read_text());print('pass',r['passed'],'frames',r['frames'],'complete',r['fullStage1Complete']);print('failed',[(c['name'],c['details']) for c in r['checks'] if not c['passed']]);print('missing actors',len(r['missingActors']),'BG',len(r['missingBackground']));print('pickup states',{k:v['visible'] for k,v in r['actors'].items() if k.startswith('enemy-0/')});print('enemy types',sorted({k.split('/')[0] for k in r['actors'] if k.startswith('enemy')}));print('screens',r['screens'],'weapons',r['weapons'])
