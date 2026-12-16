"""Archive the independent PC candidate and verify source, CRC and old packages."""
from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1]
P=R/'dist/ContraHD-PC-v103-Environment-Test'
G=P/'resources/app/game'
Z=R/'dist/ContraHD-PC-v103-Environment-Test-20261208.zip'
def digest(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
files=[p for p in (R/'pc-app').iterdir() if p.is_file() and p.suffix in ['.js','.css']]
files += [R/'art/actor-density-candidate/player-manifest.json',R/'art/new-art-trial/manifest.json']
files += [(R/'pc-app'/x['image']).resolve() for x in json.loads((R/'art/actor-density-candidate/player-manifest.json').read_text(encoding='utf8'))]
manifest=json.loads((R/'art/new-art-trial/manifest.json').read_text(encoding='utf8'))
files += [R/'art/new-art-trial'/c['file'] for s in manifest['stages'] for c in s['chunks']]
for p in files:assert digest(p)==digest(G/p.relative_to(R)),str(p)
main=(P/'resources/app/main.cjs').read_text(encoding='utf8')
html=(G/'pc-app/index.html').read_text(encoding='utf8')
assert 'ContraHD-PC-v103-Environment' in main and 'window.CONTRA_WIDE_LAYOUT_DEFAULT=true' in html
for name in ['environment-restore.js','world-actors-v094.js','world-spawn-v094.js','world-runtime-v094.js','native-tiles-v095.js','world-tiles-v095.js','world-background-v095.js','world-runtime-v095.js','world-display-v096.js','world-runtime-v096.js']:
 assert name in html,name
for name in ['ENVIRONMENT_RESTORE_CHECK.json','ENVIRONMENT_RESTORE_CHECK.json']:
 assert json.loads((R/'docs'/name).read_text(encoding='utf8'))['passed'],name
assert json.loads((R/'verification-current/pc103-environment/report.json').read_text(encoding='utf8'))['passed']
for version in [100,101,102]:
 old=json.loads((R/f'docs/PC_V{version}_ARCHIVE_CHECK.json').read_text(encoding='utf8'))
 assert digest(Path(old['archive']))==old['sha256'],f'Old v{version} archive changed'
with zipfile.ZipFile(Z,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 for p in sorted(P.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(P.parent).as_posix())
with zipfile.ZipFile(Z) as z:
 assert z.testzip() is None
 for name in ['ContraHD.exe','resources/app/main.cjs','resources/app/game/pc-app/environment-restore.js','resources/app/game/pc-app/world-actors-v094.js','resources/app/game/pc-app/index.html']:
  assert hashlib.sha256(z.read(P.name+'/'+name)).hexdigest()==digest(P/name)
 entries=len(z.namelist())
report=dict(status='候选',entry=str(P/'ContraHD.exe'),archive=str(Z),bytes=Z.stat().st_size,sha256=digest(Z),entries=entries,crcPassed=True,sourceFilesMatched=len(files),oldV100AndV101AndV102ArchivesUnchanged=True,aspects=['auto','16:9','16:10'],independentUserData='ContraHD-PC-v103-Environment',androidBuilt=False,limitations='Ten frozen-core environment samples plus actual packaged PC eight ratio/stage checks. Not full campaign clearance.')
(R/'docs/PC_V103_ARCHIVE_CHECK.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
