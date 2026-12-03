from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v042';P=R/'dist/ContraHD-PC-v042';pc=P/'resources/app/game/pc-app'
for n in ['waterfall-v042.js','game-waterfall-v042.js','preview-v042.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v042.html',pc/'index.html')
d=json.loads((Q/'package.json').read_text(encoding='utf-8'));d['changed_files']={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','waterfall-v042.js','game-waterfall-v042.js']};(Q/'package.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
s=(R/'tools/run-atmosphere-ui-v041.ps1').read_text(encoding='utf-8').replace('v041','v042').replace('run-atmosphere-v042.cjs','run-waterfall-v042.cjs')
(R/'tools/run-waterfall-ui-v042.ps1').write_text(s,encoding='utf-8')
print('Updated new package to the reviewed water material; old versions preserved')
