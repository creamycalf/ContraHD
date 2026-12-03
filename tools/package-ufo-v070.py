from pathlib import Path
import json,shutil,zipfile,hashlib,sys,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v070';OLD=R/'dist/ContraHD-PC-v069-99Lives';P=R/'dist/ContraHD-PC-v070-99Lives';G=P/'resources/app/game'
files=['preview-v070.html','campaign-v070-test99.js','states-v070.js','game-modern-v070.js']
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize'not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for name in files:shutil.copy2(R/'pc-app'/name,G/'pc-app'/name)
 shutil.copy2(G/'pc-app/preview-v070.html',G/'pc-app/index.html')
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.70.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 changed={'resources/app/package.json','resources/app/game/pc-app/index.html'}
 preserved=0
 for p in OLD.rglob('*'):
  if not p.is_file():continue
  rel=p.relative_to(OLD).as_posix()
  if rel not in changed:assert sha(p)==sha(P/rel),rel;preserved+=1
 (Q/'package.json').write_text(json.dumps(dict(passed=True,preservedFiles=preserved,sourceFiles={n:sha(R/'pc-app'/n)for n in files},previousZIP=sha(OLD.with_suffix('.zip')),saveProfile='ContraHD-99Life-Test-v064'),indent=2),encoding='utf8')
 print('Prepared v070; snow Boss presentation restored; gameplay and stage access preserved.',flush=True)
else:
 reports=[Q/'source-report.json',Q/'package-report.json',Q/'executable-final/pc-verification.json']
 for p in reports:
  j=json.loads(p.read_text('utf8'));assert j['passed'],p
 for p in reports[:2]:
  j=json.loads(p.read_text('utf8'));assert j['visibleFrames']>60 and not j['missed'] and not j['ghostFrames'] and not j['coreMismatch'] and not j['paintMutations'] and j['pausedStable'],p
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZIP']==sha(OLD.with_suffix('.zip'))
 for n,v in meta['sourceFiles'].items():assert v==sha(R/'pc-app'/n)==sha(G/'pc-app'/n)
 for name in ['HANDOFF.md','交接说明.md']:shutil.copy2(Q/'HANDOFF.md',P/name)
 for name in ['README.txt','先读我.txt']:(P/name).write_text('ContraHD v070 / 99 Lives Test Edition\nRun ContraHD.exe. Snow-field Boss background artwork restored with native bay, thruster and fade states. All eight stages remain available in Select Stage. Real cleared-stage progress and existing saves are preserved. Normal new attempt: 99 lives; challenge: fixed 3.\n',encoding='utf8')
 (P/'verification-v070.json').write_text((Q/'executable-final/pc-verification.json').read_text('utf8'),encoding='utf8')
 (R/'launch-test99-v070.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v070-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=P.with_suffix('.zip');assert not archive.exists()
 last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,p in enumerate(p for p in P.rglob('*')if p.is_file()):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True);(Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result),flush=True)
