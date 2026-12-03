from pathlib import Path
import hashlib,json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v055';P=R/'dist/ContraHD-PC-v055';old=R/'dist/ContraHD-PC-v050'
assert not P.exists(),'Preserve existing releases; use a new build version.'
shutil.copytree(old,P)
pc=P/'resources/app/game/pc-app';app=P/'resources/app'
for name in ['preview-v055.html','game-modern-v055.js','flow-v055.js','music-v055.js']:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(pc/'preview-v055.html',pc/'index.html')
for src,name in [('main-v055.cjs','main.cjs'),('preload-v055.cjs','preload.cjs'),('music-settings-v055.cjs','music-settings-v055.cjs')]:shutil.copy2(R/'pc-shell'/src,app/name)
meta=json.loads((app/'package.json').read_text());meta['version']='0.55.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
for name in ['交接说明.md','先读我.txt','修正版检查.json']:
 p=P/name
 if p.exists():p.rename(P/('上版v050'+name))
preserved=0
for src in (old/'resources/app/game').rglob('*'):
 if src.is_file() and src.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':
  assert src.read_bytes()==(P/src.relative_to(old)).read_bytes(),str(src);preserved+=1
assert (R/'pc-app/game-modern-v055.js').read_text(encoding='utf8').replace("version:'0.55.0'","version:'0.50.0'")==(R/'pc-app/game-modern-v050.js').read_text(encoding='utf8')
data=dict(version='0.55.0',preservedGameFiles=preserved,coreROMAndGameplayUnchanged=True,settingsPersistence='validated mode enum in stable Electron userData/music-settings.json; browser localStorage fallback',sourceHashes={name:hashlib.sha256((pc/name).read_bytes()).hexdigest() for name in ['preview-v055.html','index.html','game-modern-v055.js','flow-v055.js','music-v055.js']},shellHashes={name:hashlib.sha256((app/name).read_bytes()).hexdigest() for name in ['main.cjs','preload.cjs','music-settings-v055.cjs']},draft=True)
(Q/'package.json').write_text(json.dumps(data,indent=2),encoding='utf8')
print(json.dumps(dict(package=str(P),preservedGameFiles=preserved)),flush=True)
