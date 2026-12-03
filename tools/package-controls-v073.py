from pathlib import Path
import json,shutil,zipfile,hashlib,sys,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v073';Q.mkdir(exist_ok=True)
OLD=R/'dist/ContraHD-PC-v072-99Lives';P=R/'dist/ContraHD-PC-v073-99Lives';G=P/'resources/app/game'
files=['preview-v073.html','campaign-v073-test99.js','game-modern-v073.js','controls-core-v073.js','controls-ui-v073.js','controls-v073.css']
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
handoff=Q/'HANDOFF.md'
if '高清重制不可变原则' not in handoff.read_text('utf8'):
 old=(R/'verification-v072/HANDOFF.md').read_text('utf8');principles=old[old.rfind('\n## '):].split('\nFinal pixel evidence:')[0]
 handoff.write_text(handoff.read_text('utf8')+'\n'+principles,encoding='utf8')
 video=R/'video/eight-clear-v072/HANDOFF.md'
 if '高清重制不可变原则' not in video.read_text('utf8'):video.write_text(video.read_text('utf8')+'\n'+principles,encoding='utf8')
if '--finalize'not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for name in files:shutil.copy2(R/'pc-app'/name,G/'pc-app'/name)
 shutil.copy2(G/'pc-app/preview-v073.html',G/'pc-app/index.html')
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.73.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 changed={'resources/app/package.json','resources/app/game/pc-app/index.html','HANDOFF.md','交接说明.md','README.txt','先读我.txt'}
 preserved=0
 for p in OLD.rglob('*'):
  if not p.is_file():continue
  rel=p.relative_to(OLD).as_posix()
  if rel not in changed:assert sha(p)==sha(P/rel),rel;preserved+=1
 (Q/'package.json').write_text(json.dumps(dict(passed=True,preservedFiles=preserved,sourceFiles={n:sha(R/'pc-app'/n)for n in files},previousZIP=sha(OLD.with_suffix('.zip')),saveProfile='ContraHD-99Life-Test-v064'),indent=2),encoding='utf8')
 print('Prepared v073; controls and title cheat.',flush=True)
else:
 for p in [Q/'source-report.json',Q/'package-report.json',Q/'executable-final/pc-verification.json']:assert json.loads(p.read_text('utf8'))['passed'],p
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZIP']==sha(OLD.with_suffix('.zip'))
 for n,v in meta['sourceFiles'].items():assert v==sha(R/'pc-app'/n)==sha(G/'pc-app'/n)
 for name in ['HANDOFF.md','交接说明.md']:shutil.copy2(handoff,P/name)
 text='魂斗罗 HD PC v073\n运行 ContraHD.exe。\n开始界面输入 上上下下左右左右BA（或默认Z、X），新开闯关30命；测试版不输入仍99命，挑战固定3命。\n设置 → 自定义按键，点击动作后按键；冲突自动交换；可恢复默认。\n原有存档、全关开放、画面和音乐保留。\n'
 for name in ['README.txt','先读我.txt']:(P/name).write_text(text,encoding='utf8')
 (R/'launch-test99-v073.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v073-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=P.with_suffix('.zip');assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,p in enumerate(p for p in P.rglob('*')if p.is_file()):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True);(Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result),flush=True)
