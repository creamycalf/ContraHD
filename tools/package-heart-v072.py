from pathlib import Path
import json,shutil,zipfile,hashlib,sys,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v072';OLD=R/'dist/ContraHD-PC-v071-99Lives';P=R/'dist/ContraHD-PC-v072-99Lives';G=P/'resources/app/game'
files=['preview-v072.html','campaign-v072-test99.js','states-v072.js','game-modern-v072.js']
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize'not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for name in files:shutil.copy2(R/'pc-app'/name,G/'pc-app'/name)
 shutil.copy2(G/'pc-app/preview-v072.html',G/'pc-app/index.html')
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.72.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 changed={'resources/app/package.json','resources/app/game/pc-app/index.html','HANDOFF.md','交接说明.md','README.txt','先读我.txt'}
 preserved=0
 for p in OLD.rglob('*'):
  if not p.is_file():continue
  rel=p.relative_to(OLD).as_posix()
  if rel not in changed:assert sha(p)==sha(P/rel),rel;preserved+=1
 (Q/'package.json').write_text(json.dumps(dict(passed=True,preservedFiles=preserved,sourceFiles={n:sha(R/'pc-app'/n)for n in files},previousZIP=sha(OLD.with_suffix('.zip')),saveProfile='ContraHD-99Life-Test-v064'),indent=2),encoding='utf8')
 print('Prepared v072; stable heart vascular underlay; native mouth animation and gameplay preserved.',flush=True)
else:
 reports=[Q/'source-report.json',Q/'package-report.json',Q/'executable-final/pc-verification.json']
 for p in reports:
  j=json.loads(p.read_text('utf8'));assert j['passed'],p
 for p in reports[:2]:
  j=json.loads(p.read_text('utf8'));assert not j['coreMismatch']and not j['paintWrites']and j['baselineRootFlicker']>0 and all(d['rootPixels']==0 for d in j['differences'][:-1]),p
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZIP']==sha(OLD.with_suffix('.zip'))
 for n,v in meta['sourceFiles'].items():assert v==sha(R/'pc-app'/n)==sha(G/'pc-app'/n)
 for name in ['HANDOFF.md','交接说明.md']:shutil.copy2(Q/'HANDOFF.md',P/name)
 for name in ['README.txt','先读我.txt']:(P/name).write_text('ContraHD v072 / 99 Lives Test Edition\nRun ContraHD.exe. Heart vascular attachment stays beneath transparent spawner poses; native animation and gameplay preserved. All eight stages remain available in Select Stage. Real cleared-stage progress and existing saves are preserved. Normal new attempt: 99 lives; challenge: fixed 3.\n',encoding='utf8')
 (P/'verification-v072.json').write_text((Q/'executable-final/pc-verification.json').read_text('utf8'),encoding='utf8')
 (R/'launch-test99-v072.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v072-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=P.with_suffix('.zip');assert not archive.exists()
 last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,p in enumerate(p for p in P.rglob('*')if p.is_file()):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True);(Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result),flush=True)
