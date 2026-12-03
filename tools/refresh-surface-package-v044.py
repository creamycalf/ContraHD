from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v044';P=R/'dist/ContraHD-PC-v044';pc=P/'resources/app/game/pc-app'
assert not (Q/'delivery.json').exists(),'Preserve reviewed v044; use a new version'
r=json.loads((Q/'features-report.json').read_text(encoding='utf-8'));assert r['passed']
assert (Q/'features-report.json').stat().st_mtime>=(R/'pc-app/surface-detail-v044.js').stat().st_mtime
for n in ['surface-detail-v044.js','game-surfaces-v044.js','preview-v044.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v044.html',pc/'index.html')
d=json.loads((Q/'package.json').read_text(encoding='utf-8'));d['changed_files']={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','surface-detail-v044.js','game-surfaces-v044.js']};(Q/'package.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
print('Updated unreleased v044 package after fresh features')
