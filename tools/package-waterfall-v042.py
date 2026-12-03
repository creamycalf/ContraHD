from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v042';P=R/'dist/ContraHD-PC-v042'
assert json.loads((Q/'features-report.json').read_text())['passed']
assert not P.exists(),'Preserve delivered packages; inspect any unfinished v042 before rebuilding'
shutil.copytree(R/'dist/ContraHD-PC-v041',P)
pc=P/'resources/app/game/pc-app'
for n in ['waterfall-v042.js','game-waterfall-v042.js','preview-v042.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v042.html',pc/'index.html')
p=P/'resources/app/package.json';d=json.loads(p.read_text());d['version']='0.42.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
for n in ['交接说明.md','修正版检查.json','先读我.txt']:
    p=P/n
    if p.exists():p.rename(P/('上版v041'+n))
metadata=dict(package=str(P),version='0.42.0',source_build='v041',changed_files={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','waterfall-v042.js','game-waterfall-v042.js']},new_raster_art=False,android_built=False)
(Q/'package.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding='utf-8')
(R/'launch-waterfall-v042.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v042\\ContraHD.exe"\n',encoding='utf-8')
print(json.dumps(dict(packaged=str(P))))
