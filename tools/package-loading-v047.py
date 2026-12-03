from pathlib import Path
import json, shutil, hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v047';P=R/'dist/ContraHD-PC-v047'
reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf8')) for n in ['checks','features','visual','ui','fallback','metadata-fallback','atlas-fallback','atlas-image-fallback']}
assert all(d['passed'] for d in reports.values())
assert reports['visual']['nativeMismatch']==0 and reports['visual']['unsafeEffectPixels']==0
assert reports['checks']['fullErasure']['stale']==0
parity=[json.loads((Q/('atlas-parity-'+n+'.json')).read_text(encoding='utf8')) for n in ['reference','prepared']]
assert parity[0]['graphSHA256']==parity[1]['graphSHA256']
assert parity[1]['prepared']['ready']
assert len(parity[1]['canvases'])==32
manifest=json.loads((R/'art/v047-runtime/manifest.json').read_text(encoding='utf8'))
for name,digest in manifest['sourceHashes'].items():
 assert hashlib.sha256((R/'pc-app'/name).read_bytes()).hexdigest()==digest, 'Regenerate prepared atlas after source changes: '+name
assert not P.exists(), 'Do not overwrite an existing package'
old=R/'dist/ContraHD-PC-v046';shutil.copytree(old,P)
pc=P/'resources/app/game/pc-app'
names=['fast-assets-v047.js','loading-v047.js','game-loading-v047.js','preview-v047.html']
for n in names:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v047.html',pc/'index.html')
art=P/'resources/app/game/art/v047-runtime';art.mkdir()
for name in ['atlas-state.json','manifest.json']+[im['name'] for im in manifest['images']]:
 shutil.copy2(R/'art/v047-runtime'/name,art/name)
p=P/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf8'));d['version']='0.47.0';p.write_text(json.dumps(d,indent=2),encoding='utf8')
for name in ['交接说明.md','修正版检查.json','先读我.txt']:
 p=P/name
 if p.exists():p.rename(P/('上版v046'+name))
preserved=0
for f in (old/'resources/app/game').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':
  assert f.read_bytes()==(P/f.relative_to(old)).read_bytes(),str(f)
  preserved+=1
for n in ['main.cjs','preload.cjs','private/local-game.nes']:
 assert (old/'resources/app'/n).read_bytes()==(P/'resources/app'/n).read_bytes()
data=dict(version='0.47.0',package=str(P),preservedFiles=preserved,originalCoreAndROMUnchanged=True,fullCampaignClear=False,physicalAndroidTested=False,gameDiff='bounded parallel presentation asset reads; identical build-time canvas graph replaces repeated atlas composition; original initialization fallback',atlasGraphSHA256=parity[1]['graphSHA256'],sourceHashes={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in names+['index.html']})
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(data,ensure_ascii=False,indent=2),flush=True)
