from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];src=R/'dist/ContraHD-PC-v038';dst=R/'dist/ContraHD-PC-v039';Q=R/'verification-v039'
assert src.is_dir() and not dst.exists(),'Inspect an existing v039 package instead of overwriting it'
shutil.copytree(src,dst)
pc=dst/'resources/app/game/pc-app'
for name in ['combat-shapes-v039.js','game-combat-v039.js','preview-v039.html']:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(R/'pc-app/preview-v039.html',pc/'index.html')
p=dst/'resources/app/package.json';data=json.loads(p.read_text(encoding='utf-8'));data['version']='0.39.0';p.write_text(json.dumps(data,indent=2),encoding='utf-8')
rows={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['index.html','combat-shapes-v039.js','game-combat-v039.js']}
(Q/'package.json').write_text(json.dumps(dict(package=str(dst),version='0.39.0',source_build='v038',changed_files=rows,game_art_unchanged=True,android_built=False),indent=2),encoding='utf-8')
# The v038 handoff is preserved as historical evidence, not relabelled v039.
for old,new in [('交接说明.md','上版v038交接说明.md'),('修正版检查.json','上版v038检查.json')]:
    p=dst/old
    if p.exists():p.rename(dst/new)
print(json.dumps({'packaged':str(dst)}),flush=True)
