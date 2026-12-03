from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v045';P=R/'dist/ContraHD-PC-v045'
reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf8')) for n in ['checks','features','targets','ui','fallback']}
assert all(d['passed'] for d in reports.values())
assert (Q/'checks-report.json').stat().st_mtime>=(R/'pc-app/corrections-v045.js').stat().st_mtime
assert reports['checks']['coreVariants'] and all(r['hdPixels']==256 for r in reports['checks']['coreVariants'])
assert not (Q/'package.json').exists(),'Preserve an already assembled v045 package'
if not P.exists():shutil.copytree(R/'dist/ContraHD-PC-v044',P)
else:assert (P/'ContraHD.exe').read_bytes()==(R/'dist/ContraHD-PC-v044/ContraHD.exe').read_bytes(),'Unexpected partial package'
pc=P/'resources/app/game/pc-app'
for n in ['corrections-v045.js','game-corrections-v045.js','preview-v045.html']:shutil.copy2(R/'pc-app'/n,pc/n)
shutil.copy2(R/'pc-app/preview-v045.html',pc/'index.html');shutil.copytree(R/'art/v045-corrections',P/'resources/app/game/art/v045-corrections',dirs_exist_ok=True)
p=P/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf8'));d['version']='0.45.0';p.write_text(json.dumps(d,indent=2),encoding='utf8')
for n in ['交接说明.md','修正版检查.json','先读我.txt']:
 p=P/n
 if p.exists():p.rename(P/('上版v044'+n))
old=R/'dist/ContraHD-PC-v044/resources/app/game';preserved=[]
for folder in ['pc-app','art']:
 for f in (old/folder).rglob('*'):
  if not f.is_file() or f.name=='index.html':continue
  other=R/f.relative_to(old)
  if other.exists():
   relative=f.relative_to(old).as_posix()
   if relative!='art/v032-combat/production-manifest.json':assert f.read_bytes()==other.read_bytes(),str(other)
   assert f.read_bytes()==(P/'resources/app/game'/f.relative_to(old)).read_bytes(),relative
   preserved.append(relative)
base=(R/'pc-app/game-surfaces-v044.js').read_text(encoding='utf8')
expected=base.replace('new DetailedCampaignRenderer()','new CorrectedCampaignRenderer()').replace('new ShapeAwareCombatActors()','new StateVisibleCampaignActors()').replace('new AuditedCampaignPresentation()','new CompleteCampaignPresentation()').replace('new CampaignWeatherParticles()','new DreadCampaignParticles()')
assert expected==(R/'pc-app/game-corrections-v045.js').read_text(encoding='utf8')
for n in ['main.cjs','preload.cjs','private/local-game.nes']:
 assert (P/'resources/app'/n).read_bytes()==(R/'dist/ContraHD-PC-v044/resources/app'/n).read_bytes()
metadata=dict(version='0.45.0',package=str(P),preservedOldFiles=len(preserved),preexistingSourcePackageMetadataDifference='art/v032-combat/production-manifest.json; copied v044 package metadata unchanged',gameDiff='four presentation constructors only',originalCoreAndROMUnchanged=True,fullCampaignClear=False,physicalAndroidTested=False,sourceHashes={n:hashlib.sha256((pc/n).read_bytes()).hexdigest() for n in ['corrections-v045.js','game-corrections-v045.js','index.html']})
(Q/'package.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding='utf8')
(R/'launch-corrections-v045.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v045\\ContraHD.exe"\n',encoding='utf8')
print('Packaged',P,flush=True)
