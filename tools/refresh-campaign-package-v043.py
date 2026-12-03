from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v043';P=R/'dist/ContraHD-PC-v043';pc=P/'resources/app/game/pc-app'
report=json.loads((Q/'features-report.json').read_text());assert report['passed'] and (Q/'features-report.json').stat().st_mtime>=(R/'pc-app/campaign-atmosphere-v043.js').stat().st_mtime
for n in ['campaign-atmosphere-v043.js','game-atmosphere-v043.js','preview-v043.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v043.html',pc/'index.html')
d=json.loads((Q/'package.json').read_text(encoding='utf-8'));d['changed_files']={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','campaign-atmosphere-v043.js','game-atmosphere-v043.js']};(Q/'package.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
print('Updated unreleased v043 package to final continuous lightning and meteor paths')
