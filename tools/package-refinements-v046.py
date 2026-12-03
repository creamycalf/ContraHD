from pathlib import Path
import json, shutil, hashlib
R=Path(__file__).resolve().parents[1]; Q=R/'verification-v046'; P=R/'dist/ContraHD-PC-v046'
reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf8')) for n in ['checks','features','routes','visual','ui','fallback','metadata-fallback']}
assert all(d['passed'] for d in reports.values())
assert (Q/'checks-report.json').stat().st_mtime >= (R/'pc-app/refinements-v046.js').stat().st_mtime
assert reports['checks']['fullErasure']['stale']==0
assert reports['visual']['nativeMismatch']==0 and reports['visual']['unsafeEffectPixels']==0
assert not (Q/'package.json').exists(), 'An assembled package must be preserved'
assert not P.exists(), 'Do not overwrite an existing package'
old=R/'dist/ContraHD-PC-v045'; shutil.copytree(old,P)
pc=P/'resources/app/game/pc-app'
names=['refinements-v046.js','game-refinements-v046.js','runtime-fast-v046.js','preview-v046.html']
for n in names: shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v046.html',pc/'index.html')
for n in ['v046-runtime','v046-guardian']: shutil.copytree(R/'art'/n,P/'resources/app/game/art'/n)
p=P/'resources/app/package.json'; d=json.loads(p.read_text(encoding='utf8')); d['version']='0.46.0'; p.write_text(json.dumps(d,indent=2),encoding='utf8')
for n in ['交接说明.md','修正版检查.json','先读我.txt']:
 p=P/n
 if p.exists(): p.rename(P/('上版v045'+n))
preserved=0
for f in (old/'resources/app/game').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':
  assert f.read_bytes()==(P/f.relative_to(old)).read_bytes(),str(f)
  preserved+=1
for n in ['main.cjs','preload.cjs','private/local-game.nes']:
 assert (old/'resources/app'/n).read_bytes()==(P/'resources/app'/n).read_bytes()
data=dict(version='0.46.0',package=str(P),preservedFiles=preserved,originalCoreAndROMUnchanged=True,fullCampaignClear=False,physicalAndroidTested=False,gameDiff='presentation constructors, equivalent JSON routing, image reuse, single lighting evaluation, one paint per native frame batch; no native frame dropped',sourceHashes={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in names+['index.html']})
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(data,ensure_ascii=False,indent=2),flush=True)
