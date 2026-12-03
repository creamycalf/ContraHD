from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v044';P=R/'dist/ContraHD-PC-v044'
r=json.loads((Q/'features-report.json').read_text());assert r['passed']
assert (Q/'features-report.json').stat().st_mtime>=(R/'pc-app/surface-detail-v044.js').stat().st_mtime
assert not P.exists(),'Preserve existing packages'
shutil.copytree(R/'dist/ContraHD-PC-v043',P);pc=P/'resources/app/game/pc-app'
for n in ['surface-detail-v044.js','game-surfaces-v044.js','preview-v044.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v044.html',pc/'index.html')
shutil.copytree(R/'art/v044-surfaces',P/'resources/app/game/art/v044-surfaces')
p=P/'resources/app/package.json';d=json.loads(p.read_text());d['version']='0.44.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
for n in ['交接说明.md','修正版检查.json','先读我.txt']:
    p=P/n
    if p.exists():p.rename(P/('上版v043'+n))
metadata=dict(package=str(P),version='0.44.0',source_build='v043',changed_files={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','surface-detail-v044.js','game-surfaces-v044.js']},new_raster_art=True,android_built=False)
(Q/'package.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding='utf-8')
(R/'launch-surface-detail-v044.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v044\\ContraHD.exe"\n',encoding='utf-8')
print('Packaged',P)
