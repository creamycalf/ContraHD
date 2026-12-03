from pathlib import Path
import sys,json,shutil,hashlib,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v065';OLD=R/'dist/ContraHD-PC-v064-99Lives';P=R/'dist/ContraHD-PC-v065-99Lives';G=P/'resources/app/game'
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
files=['preview-v065.html','game-modern-v065.js','repairs-v065.js','campaign-v065-test99.js']
assets=['guardian-atlas-original.png','robot-sheet-original.png','ice-material-original.png','stage-5-native-clean.webp','stage-5-native-far.webp','stage-5-materials.bin','stage-5-floor.bin','snow-geometry.json','production.json','prompts.txt']
if '--finalize'not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for n in files:shutil.copy2(R/'pc-app'/n,G/'pc-app'/n)
 shutil.copy2(G/'pc-app/preview-v065.html',G/'pc-app/index.html');(G/'art/v065-repair').mkdir(exist_ok=True)
 for n in assets:shutil.copy2(R/'art/v065-repair'/n,G/'art/v065-repair'/n)
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.65.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs','main.cjs']:
  assert sha(P/'resources/app'/n)==sha(OLD/'resources/app'/n)
 preserved=0
 for f in (OLD/'resources/app/game').rglob('*'):
  if f.is_file()and f.relative_to(OLD/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(G/f.relative_to(OLD/'resources/app/game'));preserved+=1
 report=dict(passed=True,preservedGameFiles=preserved,sourceFiles={n:sha(R/'pc-app'/n)for n in files},assets={n:sha(R/'art/v065-repair'/n)for n in assets},previousZipSHA256=sha(R/'dist/ContraHD-PC-v064-99Lives.zip'),sameTestUserData='ContraHD-99Life-Test-v064')
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print('v065 package prepared; original packages, ROM and save store unchanged.',flush=True)
else:
 source=json.loads((Q/'package-report.json').read_text('utf8'));exe=json.loads((Q/'executable/pc-verification.json').read_text('utf8'));assert source['passed']and exe['passed']
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZipSHA256']==sha(R/'dist/ContraHD-PC-v064-99Lives.zip')
 for n,v in meta['sourceFiles'].items():assert v==sha(G/'pc-app'/n)==sha(R/'pc-app'/n)
 for n,v in meta['assets'].items():assert v==sha(G/'art/v065-repair'/n)==sha(R/'art/v065-repair'/n)
 for n in ['HANDOFF.md','交接说明.md']:(P/n).write_text((Q/'HANDOFF.md').read_text('utf8'),encoding='utf8')
 (P/'README.txt').write_text('ContraHD v065 / 99 Lives Test Edition. Run ContraHD.exe. Same test save as v064; normal starts with 99 lives and Challenge remains 3. Scene/Boss/ending presentation repairs. See HANDOFF.md.\n',encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗 HD v065 · 画面修复 / 99命测试版\n运行 ContraHD.exe。继续沿用 v064 测试存档。闯关模式新一轮99命，挑战模式3命；死亡正常消耗。\n本轮修改第三关Boss、纵向地形显示、第四关Boss显示、第五关地形与远景/水面、第六关机械Boss、第七关刺墙清除、第八关墙怪材质和结尾登机/旋翼。\n原版碰撞、跳跃、伤害和难度不改。当前通过逐段布局和存档复核，尚不等于八关完整连续通关验收。详细范围及边界见交接说明。\n',encoding='utf8')
 (P/'verification-v065.json').write_text(json.dumps(dict(layouts=len(source['layouts']),nativeMismatch=source['nativeMismatch'],paintMutations=source['paintMutations'],clipFixtures=source['clipFixtures'],fullCampaignClear=False,executable=exe),ensure_ascii=False,indent=2),encoding='utf8')
 (R/'launch-test99-v065.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v065-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v065-99Lives.zip';assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,f in enumerate(sorted(p for p in P.rglob('*')if p.is_file())):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP files:',i+1,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 result=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(result,ensure_ascii=True),flush=True)
