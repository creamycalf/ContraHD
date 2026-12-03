from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v041';src=R/'dist/ContraHD-PC-v040';dst=R/'dist/ContraHD-PC-v041'
assert src.is_dir() and not dst.exists(),'Keep existing delivered packages'
assert json.loads((Q/'features-report.json').read_text(encoding='utf-8'))['passed']
assert (Q/'features-report.json').stat().st_mtime>=(R/'pc-app/atmosphere-v041.js').stat().st_mtime
shutil.copytree(src,dst);G=dst/'resources/app/game';pc=G/'pc-app'
for name in ['campaign-whole-v020.js','atmosphere-v041.js','game-atmosphere-v041.js','preview-v041.html']:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(R/'pc-app/preview-v041.html',pc/'index.html');shutil.copytree(R/'art/v041-atmosphere',G/'art/v041-atmosphere')
p=dst/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.41.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
for old,new in [('交接说明.md','上版v040交接说明.md'),('修正版检查.json','上版v040检查.json')]:
    p=dst/old
    if p.exists():p.rename(dst/new)
rows={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','campaign-whole-v020.js','atmosphere-v041.js','game-atmosphere-v041.js']}
(Q/'package.json').write_text(json.dumps(dict(package=str(dst),version='0.41.0',source_build='v040',changed_files=rows,new_art='art/v041-atmosphere',android_built=False),indent=2),encoding='utf-8')
print(json.dumps({'packaged':str(dst)}),flush=True)
