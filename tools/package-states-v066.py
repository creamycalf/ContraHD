from pathlib import Path
import sys,json,shutil,hashlib,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v066';OLD=R/'dist/ContraHD-PC-v065-99Lives';P=R/'dist/ContraHD-PC-v066-99Lives';G=P/'resources/app/game'
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
files=['preview-v066.html','game-modern-v066.js','states-v066.js','campaign-v066-test99.js']
assets=['guardian-half-original.png','guardian-open-original.png','guardian-cave-original.png','heart-poses-original.png','arteries-original.png','truck-body-original.png','truck-complete.png','snow-material-original.png','stage-5-native-clean.webp','stage-5-native-far.webp','stage-5-materials.bin','stage-5-floor.bin','snow-geometry.json','production.json','prompts.txt']
if '--finalize'not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for n in files:shutil.copy2(R/'pc-app'/n,G/'pc-app'/n)
 shutil.copy2(G/'pc-app/preview-v066.html',G/'pc-app/index.html');(G/'art/v066-states').mkdir(exist_ok=True)
 for n in assets:shutil.copy2(R/'art/v066-states'/n,G/'art/v066-states'/n)
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.66.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs','main.cjs']:assert sha(P/'resources/app'/n)==sha(OLD/'resources/app'/n)
 kept=0
 for f in (OLD/'resources/app/game').rglob('*'):
  if f.is_file()and f.relative_to(OLD/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(G/f.relative_to(OLD/'resources/app/game'));kept+=1
 report=dict(passed=True,preservedGameFiles=kept,sourceFiles={n:sha(R/'pc-app'/n)for n in files},assets={n:sha(R/'art/v066-states'/n)for n in assets},previousZipSHA256=sha(R/'dist/ContraHD-PC-v065-99Lives.zip'),sameTestUserData='ContraHD-99Life-Test-v064')
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print('Prepared v066; same test save profile; ROM, native core and previous builds preserved.',flush=True)
else:
 source=json.loads((Q/'source-report.json').read_text('utf8'));package=json.loads((Q/'package-report.json').read_text('utf8'));exe=json.loads((Q/'executable-final/pc-verification.json').read_text('utf8'));assert source['passed']and package['passed']and exe['passed']
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZipSHA256']==sha(R/'dist/ContraHD-PC-v065-99Lives.zip')
 for n,v in meta['sourceFiles'].items():assert v==sha(G/'pc-app'/n)==sha(R/'pc-app'/n)
 for n,v in meta['assets'].items():assert v==sha(G/'art/v066-states'/n)==sha(R/'art/v066-states'/n)
 for n in ['HANDOFF.md','交接说明.md']:(P/n).write_text((Q/'HANDOFF.md').read_text('utf8'),encoding='utf8')
 (P/'README.txt').write_text('ContraHD v066 / 99 Lives Test Edition. Run ContraHD.exe. Same test progress as v064/v065. Normal starts with 99 lives; Challenge stays 3. Native-state Boss/vehicle/destruction texture repairs and restored snow. See HANDOFF.md for validation boundaries.\n',encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗 HD v066 · 99命测试版\n运行 ContraHD.exe，沿用 v064/v065 测试存档。普通闯关99命，挑战3命。\n本轮调整雪地、斜向炮口、第三关嘴部、刺墙损毁地面、第八关墙怪及最终心脏 Boss。\n测试包含原生状态画面夹具和存档检查，尚未完成八关连续实战通关验收。详见交接说明.md。\n',encoding='utf8')
 (P/'verification-v066.json').write_text(json.dumps(dict(layouts=len(source['layouts']),dynamicStates=len(source['dynamic']),nativeMismatch=source['nativeMismatch'],paintMutations=source['paintMutations'],fullCampaignClear=False,executable=exe),ensure_ascii=False,indent=2),encoding='utf8')
 (R/'launch-test99-v066.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v066-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v066-99Lives.zip';assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,f in enumerate(sorted(p for p in P.rglob('*')if p.is_file())):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True);(Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result,ensure_ascii=True),flush=True)
