from pathlib import Path
import sys,json,shutil,hashlib,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v067';OLD=R/'dist/ContraHD-PC-v066-99Lives';P=R/'dist/ContraHD-PC-v067-99Lives';G=P/'resources/app/game'
OLDZIP=R/'dist/ContraHD-PC-v066-99Lives.zip'
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
files=['preview-v067.html','game-modern-v067.js','states-v067.js','campaign-v067-test99.js']
assets=['stage-5-native-clean.webp','stage-5-native-far.webp','stage-5-materials.bin','stage-5-floor.bin','snow-geometry.json','landform-matches.json','restoration.json']
if '--finalize'not in sys.argv:
 baseline=zipfile.ZipFile(OLDZIP);prefix=OLD.name+'/'
 def oldsha(relative):return hashlib.sha256(baseline.read(prefix+relative)).hexdigest()
 if not P.exists():
  P.mkdir(parents=True)
  for item in baseline.infolist():
   if item.is_dir()or not item.filename.startswith(prefix):continue
   target=P/item.filename[len(prefix):]
   assert target.resolve().is_relative_to(P.resolve())
   target.parent.mkdir(parents=True,exist_ok=True)
   with baseline.open(item)as src,target.open('wb')as dst:shutil.copyfileobj(src,dst)
 for n in files:shutil.copy2(R/'pc-app'/n,G/'pc-app'/n)
 shutil.copy2(G/'pc-app/preview-v067.html',G/'pc-app/index.html');(G/'art/v067-snow').mkdir(exist_ok=True)
 for n in assets:shutil.copy2(R/'art/v067-snow'/n,G/'art/v067-snow'/n)
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.67.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs','main.cjs']:assert sha(P/'resources/app'/n)==oldsha('resources/app/'+n)
 kept=0
 gameprefix=prefix+'resources/app/game/'
 for item in baseline.infolist():
  if item.is_dir()or not item.filename.startswith(gameprefix):continue
  rel=item.filename[len(gameprefix):]
  if rel!='pc-app/index.html':assert hashlib.sha256(baseline.read(item)).hexdigest()==sha(G/rel),rel;kept+=1
 baseline.close()
 report=dict(passed=True,preservedGameFiles=kept,sourceFiles={n:sha(R/'pc-app'/n)for n in files},assets={n:sha(R/'art/v067-snow'/n)for n in assets},previousZipSHA256=sha(R/'dist/ContraHD-PC-v066-99Lives.zip'),sameTestUserData='ContraHD-99Life-Test-v064')
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print('Prepared v067; same test save profile; ROM, native core and previous builds preserved.',flush=True)
else:
 source=json.loads((Q/'source-report.json').read_text('utf8'));package=json.loads((Q/'package-report.json').read_text('utf8'));exe=json.loads((Q/'executable-final/pc-verification.json').read_text('utf8'));assert source['passed']and package['passed']and exe['passed']
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZipSHA256']==sha(R/'dist/ContraHD-PC-v066-99Lives.zip')
 finalResourceTime=max((R/'art/v067-snow'/n).stat().st_mtime for n in assets)
 for report in [Q/'source-report.json',Q/'package-report.json',Q/'executable-final/pc-verification.json']:assert report.stat().st_mtime>=finalResourceTime,report
 for n,v in meta['sourceFiles'].items():assert v==sha(G/'pc-app'/n)==sha(R/'pc-app'/n)
 for n,v in meta['assets'].items():assert v==sha(G/'art/v067-snow'/n)==sha(R/'art/v067-snow'/n)
 for n in ['HANDOFF.md','交接说明.md']:(P/n).write_text((Q/'HANDOFF.md').read_text('utf8'),encoding='utf8')
 (P/'README.txt').write_text('ContraHD v067 / 99 Lives Test Edition. Run ContraHD.exe. Same test progress as v064/v065/v066. Normal starts with 99 lives; Challenge stays 3. Restored earlier snow landforms and complete pipe surface; stable moving vehicle presentation. See HANDOFF.md for validation boundaries.\n',encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗 HD v067 · 99命测试版\n运行 ContraHD.exe，沿用 v064/v065/v066 测试存档。普通闯关99命，挑战3命。\n第五关恢复之前的积雪、蓝色冰岩和冰棱；恢复管道与接环的衔接，修复装甲车滚动时旧尖刺闪现。\n进行了装甲车路段连续输入回放与状态检查，尚未完成八关连续实战通关验收。详见交接说明.md。\n',encoding='utf8')
 (P/'verification-v067.json').write_text(json.dumps(dict(layouts=len(source['layouts']),dynamicStates=len(source['dynamic']),nativeMismatch=source['nativeMismatch'],paintMutations=source['paintMutations'],nativeTruckSource=source['nativeTruck'],nativeTruckPackage=package['nativeTruck'],fullCampaignClear=False,executable=exe),ensure_ascii=False,indent=2),encoding='utf8')
 (R/'launch-test99-v067.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v067-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v067-99Lives.zip';assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,f in enumerate(sorted(p for p in P.rglob('*')if p.is_file())):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True);(Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result,ensure_ascii=True),flush=True)
