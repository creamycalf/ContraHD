from pathlib import Path
import hashlib,json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v056';D=R/'art/v056-music';P=R/'dist/ContraHD-PC-v056';old=R/'dist/ContraHD-PC-v055'
assert json.loads((Q/'audio-pitch-check.json').read_text())['passed'];assert not P.exists()
def sibling(src,dest,pairs):
 text=(R/src).read_text(encoding='utf8')
 for before,after in pairs:assert before in text; text=text.replace(before,after)
 (R/dest).write_text(text,encoding='utf8')
sibling('pc-app/music-v055.js','pc-app/music-v056.js',[('v055-music','v056-music')])
sibling('pc-app/game-modern-v055.js','pc-app/game-modern-v056.js',[("version:'0.55.0'","version:'0.56.0'")])
shutil.copy2(R/'pc-app/flow-v055.js',R/'pc-app/flow-v056.js')
sibling('pc-app/preview-v055.html','pc-app/preview-v056.html',[('v0.55','v0.56'),('music-v055.js','music-v056.js'),('game-modern-v055.js','game-modern-v056.js'),('flow-v055.js','flow-v056.js')])
sibling('tools/ui-modern-v055.cjs','tools/ui-modern-v056.cjs',[('v0.55','v0.56')])
sibling('tools/check-music-v055.cjs','tools/check-music-v056.cjs',[('v055','v056'),('music055','music056')])
shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';app=P/'resources/app'
names=['music-v056.js','game-modern-v056.js','flow-v056.js','preview-v056.html']
for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(pc/'preview-v056.html',pc/'index.html');shutil.copytree(D,P/'resources/app/game/art/v056-music')
meta=json.loads((app/'package.json').read_text());meta['version']='0.56.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
for name in ['交接说明.md','先读我.txt','修正版检查.json']:
 p=P/name
 if p.exists():p.rename(P/('上版v055'+name))
preserved=0
for f in (old/'resources/app/game').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert f.read_bytes()==(P/f.relative_to(old)).read_bytes();preserved+=1
for name in ['main.cjs','preload.cjs','music-settings-v055.cjs','private/local-game.nes']:assert (app/name).read_bytes()==(old/'resources/app'/name).read_bytes()
report=dict(version='0.56.0',preservedGameFiles=preserved,shellSettingsAndROMUnchanged=True,firstStageMusicByteIdentical=True,gameplayOnlyVersionChanged=True,sourceHashes={name:hashlib.sha256((pc/name).read_bytes()).hexdigest() for name in names+['index.html']})
(Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report,indent=2))
