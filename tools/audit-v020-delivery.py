"""Audit source parity, original art provenance, comparison inputs and old builds."""
from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checks=[]
def check(name,passed,details=None):checks.append(dict(name=name,passed=bool(passed),details=details))
reports={}
for mode in ['routes','actions','two-player','snapshots','settings','presentation','mechanisms']:
    p=R/'verification-v020/final'/mode/(mode+'-report.json');r=json.loads(p.read_text(encoding='utf-8'));reports[mode]=r
    check(mode+' native parity',r.get('nativeParityPassed',r.get('passed',False)))
    if mode!='presentation':check(mode+' observed HD coverage',r['visualCoveragePassed'])
frames=sum(r.get('nativeFrames',r.get('frames',0))for r in reports.values());check('paired native frame count',frames==24062,frames)
for asset in json.loads((R/'art/v020-audit/production-manifest.json').read_text(encoding='utf-8'))['assets']:
    p=R/'art/v020-audit'/asset['file'];check('original '+asset['file'],sha(p)==sha(Path(asset['original']))==asset['sha256'] and list(Image.open(p).size)==asset['dimensions'])
old=R/'dist/ContraHD-PC-v019/resources/app/game'
for f in ['playtest/jp-core.js','playtest/vendor/jsnes.js']:
    check('native source unchanged '+f,sha(R/f)==sha(old/f))
check('old v019 ZIP unchanged',sha(R/'dist/ContraHD-PC-v019.zip')=='848fe0ed0eb9ac6af4d88b552564e97a3b7ab9b51b1eebd6be0d8391959b1130')
check('old v018 ZIP unchanged',sha(R/'dist/ContraHD-PC-v018.zip')=='a1513e496078bf060d61db5cfe9802d86e0260b19967d9809332ccb64e137f22')
index=json.loads((R/'art/v020-audit/review-index.json').read_text(encoding='utf-8'))
for c in index:
    for kind in ['before','after','native']:
        if kind in c:check('review file '+c[kind],(R/'verification-v020'/c[kind]).is_file())
for f in (R/'verification-v020/legacy/snapshots').glob('*-original.png'):
    after=R/'verification-v020/final/snapshots'/f.name
    if after.exists():check('identical native comparison '+f.name,Image.open(f).tobytes()==Image.open(after).tobytes())
for f in ['AGENTS.md','HANDOFF.md','docs/HANDOFF-v020-2026-11-23.md']:
    text=(R/f).read_text(encoding='utf-8');check('UTF8/principles '+f,'\ufffd' not in text and '???' not in text and all(chr(c) in text for c in [0x89c4,0x5219,0x96be,0x5ea6]))
report=dict(checks=checks,passed=all(c['passed']for c in checks),pairedFrames=frames,fullCampaignClear=False,allBossStatesAccepted=False,exactMapGeometryAccepted=False)
(R/'verification-v020/assets-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(passed=report['passed'],checks=len(checks),pairedFrames=frames,failures=[c for c in checks if not c['passed']]),ensure_ascii=False))
assert report['passed']
