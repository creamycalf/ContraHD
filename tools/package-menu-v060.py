from pathlib import Path
import hashlib,json,shutil,sys,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v060';P=R/'dist/ContraHD-PC-v060';old=R/'dist/ContraHD-PC-v059'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
names=['preview-v060.html','game-modern-v060.js','campaign-v060.js','music-v060.js','boot-v060.js']
if '--finalize' not in sys.argv:
 assert not P.exists();shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';shell=P/'resources/app'
 for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
 shutil.copy2(pc/'preview-v060.html',pc/'index.html')
 for name in ['v060-ui','v060-music']:shutil.copytree(R/'art'/name,P/'resources/app/game/art'/name)
 shutil.copy2(R/'pc-shell/main-v060.cjs',shell/'main.cjs')
 d=json.loads((shell/'package.json').read_text());d['version']='0.60.0';(shell/'package.json').write_text(json.dumps(d,indent=2),encoding='utf8')
 kept=0
 for f in (old/'resources/app/game').rglob('*'):
  if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(P/f.relative_to(old));kept+=1
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs']:assert sha(shell/n)==sha(old/'resources/app'/n)
 (Q/'package.json').write_text(json.dumps(dict(passed=True,preservedGameFiles=kept,ROMArtMusicAndSaveModulesUnchanged=True,sourceHashes={n:sha(pc/n) for n in names}),indent=2),encoding='utf8')
 print('v060 package prepared; original resources and persistent-store identity retained.',flush=True)
else:
 reports={n:json.loads((Q/(n+'.json')).read_text(encoding='utf8')) for n in ['audio-report','source-report','source-idle','package-report','package-idle','package']}
 reports['executable']=json.loads((Q/'executable/pc-verification.json').read_text());assert all(r['passed'] for r in reports.values())
 pc=P/'resources/app/game/pc-app'
 for name,digest in reports['package']['sourceHashes'].items():assert sha(pc/name)==digest==sha(R/'pc-app'/name)
 previous=(R/'verification-v059/HANDOFF.md').read_text(encoding='utf8');principles=previous.split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
 handoff='''# v060 初始界面音乐与禁止自动试玩

2026-11-29。用户反馈菜单音乐跑调，要求按原版增加电吉他和架子鼓，并取消闲置自动试玩。
本轮只重做标题音乐：以未移调、未变速的日本原版片头录音为旋律主体，按原生两个方波声部的实际音高、音量门控加干净电吉他，并叠加已有录音鼓组。取消上一版片头后接第一关音乐的拼接；片头约5.08秒播放一次后留在菜单，不自动循环或进入试玩。原版音乐选项继续播放原片头。其他八关、Boss、胜利、失败和结尾音乐逐字节保留，不以本次菜单修正代表其他曲目听感验收。

既有菜单的主循环已在未开始时停止原生核心；新增显式tick保护，未开始且非启动准备时拒绝推进，防止原生标题核心进入attract。不会屏蔽开始游戏后的正常初始化、继续点、游戏帧或关卡机关。保留v059模式、菜单、选人、设置与同一userData/存档IPC身份，旧包和存档保留。

验证：音频无非有限数或削波，直接保留原片头信号；源入口和包入口各真实闲置90秒，并检查10800次菜单tick被拒绝、核心未创建、界面未切换、音乐自然结束。源/包继续执行v059的模式/存档/设置/八关入口隔离检查，最终EXE执行隔离配置诊断。这些不代表八关实战全通、全部美术验收或用户已认可听感。无新安卓或手机真机检查。所有既有未解决画面/第三关战斗问题继续保留。

本轮采样继续使用GeneralUser GS和BigRustyDrums既有授权来源，许可证随新音轨保留；未新增在线素材或参考视频音频。工具/render-title-v060.py可复现，逐帧音高与门控存verification-v060/title-notes.json；新听音MP3在art/v060-listening。菜单试看片头停止为最新授权界面例外，其他原则如下。

## 高清重制不可变原则（每份交接继续保留）'''+principles
 (Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v060\n解压后运行ContraHD.exe。菜单仅播放原版片头加电吉他与架子鼓，之后等待操作，不自动试玩。设置可切原版/新版音乐并调音量。其余菜单、闯关/挑战、人物选择、自动存档规则沿用v059。保留旧包与用户存档。\n',encoding='utf8')
 (P/'修正版检查.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
 agents=R/'AGENTS.md';agents.write_text('2026-11-29 v060：仅菜单片头重做，原生旋律录音+同音高干净电吉他+录音架子鼓，去掉第一关拼接，播放一次；新增菜单tick保护禁止闲置自动试玩。其他曲目/画面/存档身份保留。源/包各90秒真实闲置及隔离规则/设置检查、最终EXE诊断通过；听感待用户。完整最新原则在verification-v060/HANDOFF.md。\n\n'+agents.read_text(encoding='utf8'),encoding='utf8')
 root=R/'HANDOFF.md';root.write_text(root.read_text(encoding='utf8')+'\n\n---\n\n'+handoff,encoding='utf8')
 launch=R/'launch-playtest.cmd';s=launch.read_text(encoding='utf8');s=s.replace('if exist "dist\\ContraHD-PC-v059','if exist "dist\\ContraHD-PC-v060\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v060\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v059',1);launch.write_text(s,encoding='utf8')
 (R/'launch-modern-v060.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v060\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v060.zip';assert not archive.exists();files=sorted(f for f in P.rglob('*') if f.is_file());last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for i,f in enumerate(files):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive) as z:assert z.testzip() is None;assert len(z.namelist())==len(files)
 release=dict(path=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
