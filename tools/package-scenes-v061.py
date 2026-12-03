from pathlib import Path
import json,shutil,hashlib,sys,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v061';P=R/'dist/ContraHD-PC-v061';old=R/'dist/ContraHD-PC-v060'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
names=['preview-v061.html','game-modern-v061.js','campaign-v061.js','boot-v061.js','scene-fixes-v061.js']
if '--finalize' not in sys.argv:
 s=(R/'pc-app/campaign-v061.js').read_text('utf8').replace('v0.60','v0.61').replace('0.60.0','0.61.0');(R/'pc-app/campaign-v061.js').write_text(s,encoding='utf8')
 p=R/'pc-app/boot-v061.js';p.write_text(p.read_text('utf8').replace('art/v060-ui/','art/v061-ui/'),encoding='utf8')
 d=json.loads((R/'art/v060-ui/boot-plan.json').read_text('utf8'))
 for f in d['files']:
  for a,b in [('game-modern-v060.js','game-modern-v061.js'),('campaign-v060.js','campaign-v061.js'),('boot-v060.js','boot-v061.js'),('preview-v060.html','preview-v061.html')]:f['path']=f['path'].replace(a,b)
  p=R/f['path'].lstrip('/')
  if p.exists():f['bytes']=p.stat().st_size
 d['files'].append(dict(path='/pc-app/scene-fixes-v061.js',bytes=(R/'pc-app/scene-fixes-v061.js').stat().st_size))
 ui=R/'art/v061-ui';ui.mkdir(exist_ok=True);(ui/'boot-plan.json').write_text(json.dumps(d,separators=(',',':')),encoding='utf8')
 assert not P.exists();shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';shell=P/'resources/app'
 for n in names:shutil.copy2(R/'pc-app'/n,pc/n)
 shutil.copy2(pc/'preview-v061.html',pc/'index.html');shutil.copytree(ui,P/'resources/app/game/art/v061-ui');shutil.copy2(R/'pc-shell/main-v061.cjs',shell/'main.cjs')
 d=json.loads((shell/'package.json').read_text());d['version']='0.61.0';(shell/'package.json').write_text(json.dumps(d,indent=2),encoding='utf8')
 kept=0
 for f in (old/'resources/app/game').rglob('*'):
  if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(P/f.relative_to(old));kept+=1
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs']:assert sha(shell/n)==sha(old/'resources/app'/n)
 result=dict(passed=True,preservedFiles=kept,gameArtMusicROMAndStoresPreserved=True,foliagePreviewIncluded=any('foliage-preview' in f.name for f in pc.iterdir()),sourceHashes={n:sha(R/'pc-app'/n)for n in names})
 assert not result['foliagePreviewIncluded'];(Q/'package.json').write_text(json.dumps(result,indent=2),encoding='utf8');print('Prepared isolated v061 package; all prior game art/music/native resources and stores preserved.',flush=True)
else:
 reports={n:json.loads((Q/(n+'.json')).read_text('utf8'))for n in ['source-report','package-report','package']};assert all(r['passed']for r in reports.values())
 exe=json.loads((Q/'executable/pc-verification.json').read_text('utf8'));assert exe['passed'];reports['executable']=exe
 for n,digest in reports['package']['sourceHashes'].items():assert sha(R/'pc-app'/n)==sha(P/'resources/app/game/pc-app'/n)==digest
 handoff=(Q/'HANDOFF.md').read_text('utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v061\n运行ContraHD.exe。第五关撤掉独立雪山远景，恢复统一雪原画面；第六关加强局部管线放电与闪烁灯条，第八关加强有机墙面呼吸明暗、暗红雾气、滴液和局部闪电。树梢摆动试样已取消，不在本包。设置可关闭分关天气/环境动态，音乐与原有存档身份保持。旧版与旧存档保留。\n',encoding='utf8')
 (P/'修正版检查.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
 launch=R/'launch-playtest.cmd';s=launch.read_text('utf8');oldline='if exist "dist\\ContraHD-PC-v060'
 if 'if exist "dist\\ContraHD-PC-v061'not in s:s=s.replace(oldline,'if exist "dist\\ContraHD-PC-v061\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v061\\ContraHD.exe"\n) else '+oldline,1);launch.write_text(s,encoding='utf8')
 (R/'launch-scenes-v061.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v061\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v061.zip';assert not archive.exists();files=sorted(f for f in P.rglob('*')if f.is_file());last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for i,f in enumerate(files):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None;assert len(z.namelist())==len(files)
 release=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=True),flush=True)
