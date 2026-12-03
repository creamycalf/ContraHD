"""Independent PC package; retain every delivered package and save location."""
from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];src=R/'dist/ContraHD-PC-v039';dst=R/'dist/ContraHD-PC-v040';Q=R/'verification-v040'
assert src.is_dir() and not dst.exists(),'Do not overwrite a delivered package'
assert json.loads((Q/'features-report.json').read_text(encoding='utf-8'))['passed']
shutil.copytree(src,dst)
pc=dst/'resources/app/game/pc-app'
for name in ['scene-materials-v040.js','game-scene-v040.js','preview-v040.html']:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(R/'pc-app/preview-v040.html',pc/'index.html')
p=dst/'resources/app/package.json';data=json.loads(p.read_text(encoding='utf-8'));data['version']='0.40.0';p.write_text(json.dumps(data,indent=2),encoding='utf-8')
for old,new in [('交接说明.md','上版v039交接说明.md'),('修正版检查.json','上版v039检查.json')]:
    p=dst/old
    if p.exists():p.rename(dst/new)
rows={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','scene-materials-v040.js','game-scene-v040.js']}
(Q/'package.json').write_text(json.dumps(dict(package=str(dst),version='0.40.0',source_build='v039',changed_files=rows,game_art_unchanged=True,android_built=False),indent=2),encoding='utf-8')
print(json.dumps({'packaged':str(dst)}),flush=True)
