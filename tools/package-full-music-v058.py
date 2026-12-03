from pathlib import Path
import hashlib,json,shutil,sys,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v058';D=R/'art/v058-music';P=R/'dist/ContraHD-PC-v058';old=R/'dist/ContraHD-PC-v057'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize' not in sys.argv:
 for name in ['audio-check.json','cue-pitch-check.json','source-report.json']:assert json.loads((Q/name).read_text(encoding='utf8'))['passed'],name
 assert not P.exists(),'Do not overwrite an existing release'
 shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';app=P/'resources/app'
 files=['preview-v058.html','game-modern-v058.js','flow-v058.js','music-v058.js']
 for name in files:shutil.copy2(R/'pc-app'/name,pc/name)
 shutil.copy2(pc/'preview-v058.html',pc/'index.html');shutil.copytree(D,P/'resources/app/game/art/v058-music')
 shutil.copy2(R/'pc-shell/main-v058.cjs',app/'main.cjs')
 meta=json.loads((app/'package.json').read_text());meta['version']='0.58.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
 for name in ['交接说明.md','先读我.txt','修正版检查.json']:
  p=P/name
  if p.exists():p.rename(P/('上版v057'+name))
 kept=0
 for f in (old/'resources/app/game').rglob('*'):
  if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(P/f.relative_to(old));kept+=1
 for name in ['preload.cjs','music-settings-v055.cjs','private/local-game.nes']:assert sha(app/name)==sha(old/'resources/app'/name)
 assert (app/'main.cjs').read_text(encoding='utf8').replace("app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');","if(diagnostic)app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');",1)==(old/'resources/app/main.cjs').read_text(encoding='utf8')
 assert (pc/'game-modern-v058.js').read_text(encoding='utf8').replace("version:'0.58.0'","version:'0.57.0'")==(R/'pc-app/game-modern-v057.js').read_text(encoding='utf8')
 report=dict(passed=True,keptFiles=kept,gameplayOnlyVersionChanged=True,preloadSettingsROMUnchanged=True,shellOnlyAutoplayPolicyChanged=True,sourceHashes={n:sha(pc/n) for n in files+['index.html']})
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
else:
 reports={name:json.loads((Q/(name+'.json')).read_text(encoding='utf8')) for name in ['audio-check','cue-pitch-check','source-report','package-report','fallback-report','settings-write-report','settings-read-report','package']}
 assert all(x['passed'] for x in reports.values())
 manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'))
 for tr in manifest['tracks']+list(manifest['cues'].values()):assert tr['sha256']==sha(D/tr['file'])==sha(P/'resources/app/game/art/v058-music'/tr['file'])
 pc=P/'resources/app/game/pc-app'
 for name,digest in reports['package']['sourceHashes'].items():assert sha(pc/name)==digest
 principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
 handoff='''# v058 架子鼓加强与场景音乐补齐

2026-11-29。用户认为v057好些，要求再加强架子鼓并加入初始界面、胜利、失败、结尾和第二/第四关Boss音乐。八关继续使用v057较收敛的吉他分轨，鼓再加1.2dB（相对v056原鼓约+2.5dB）；本轮未改变八关旋律、吉他音色或重排其鼓点。新增原片头号角、二四关Boss、过关胜利、最终胜利、结尾字幕长曲及失败提示六首原曲改编，保留原生双声部比例、实际APU音高/门控与时长，延续录音吉他/贝斯/架子鼓，吉他采用v057减法EQ。新增曲目尚待用户试听，不以技术检查冒称听感认可。

从未修改的日版ROM原生声音入口调用并离线记录APU音高/门控；该生成夹具冻结世界RAM并调用原生声音函数，不进入产品、不作为实际打败Boss或全关通关证据。原生自然片头及结尾状态推进轨迹另行记录。曲目代码：片头0x3f、基地Boss0x5e、过关0x62、最终胜利0x66、结尾字幕0x6a、失败/原生结尾收束0x6e。原生字幕曲77.6167秒，之后按原生代码转入短收束，未缩短剧情/字幕时钟。基地Boss两个方波声部原生周期精确2100帧/35秒；三角低音有少数硬件线性计数器采样造成的单帧门控差异，同时有声的低音音高一致，不声称所有APU瞬时门控逐样本循环。新曲目实际干声/音箱后持续音抽样基频及原生门控覆盖通过，见cue-pitch-check.json，不能当作每瞬态听辨或真人演奏验收。

主界面由原片头号角接第一关主题并循环，属于用户新授权的菜单编配，不改变战役时间线。原版模式在初始界面播放原生片头录音一次，游戏内恢复未修改APU。电脑版壳层仅将原有诊断模式的允许自动播放策略扩展到正常启动，使初始界面可响；浏览器仍支持首个按键/点击解锁。声音准备失败不得锁住开始，菜单音乐不创建或推进游戏核心。暂停游戏不播放主界面音乐；页面隐藏停止播放。

特殊曲目从原生声音槽只读选择，新的帧观察包装只在实际nes.frame返回后读取状态；不写CPU/APU/RAM。原版/新版全场景切换与设置保存保留。短提示单次播放并记录完成，不循环/重复触发；二四关Boss按原生切曲进入35秒循环；字幕长曲单次播放并按原生结尾代码转收束。八关解码缓存仍两关，特殊曲目另限三条；开始后小曲后台预读，第二/四关后台预读Boss，无新增高清/音乐启动等待条件。

检查：八关/所有新增音频解码、峰值/有限数/循环边界；主界面无核心播放/切原版、源及包实际鼠标开始、八关加载/暂停恢复/原版切换/只读；二四关Boss/胜利/最终胜利/失败的原生声音调用路由夹具；保留原生结尾状态推进至字幕与收束的自然切曲夹具；缺音乐404回退；稳定userData设置跨两次进程保存与重读均通过。特殊场景路由测试中的原生声音调用及状态恢复是隔离测试，不是完整游戏实战路线。包内游戏脚本仅版本号变化，ROM、preload/设置IPC和旧资源字节相同；主壳层只改自动播放策略。本轮未进行独立EXE完整八关通关/战斗测试，也无新安卓或荣耀WIN真机验证。

资源与许可证在art/v058-music，音源/模型/IR来源及许可限制沿用v056；未取得/使用两条YouTube参考录音。本轮新试听在art/v058-listening，约60秒依次为初始界面→二四关Boss→胜利→失败→结尾→最终胜利，每首另有完整MP3。默认电脑版v058；旧包、试听、音乐、图片、视频与存档全部保留。已知第三关落石/Boss/特定跳跃、第八关贴合等问题本轮未动，不宣称已修复。

## 高清重制不可变原则（每份交接继续保留）'''+principles
 (Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v058\n八关鼓组继续加强；补齐初始界面、二四关Boss、过关/最终胜利、失败及结尾字幕音乐。菜单可切原版/新版并保存选择，音乐加载失败不锁住开始。旧版和存档保留。本版听感待反馈。\n',encoding='utf8')
 (P/'修正版检查.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
 agents=R/'AGENTS.md';text=agents.read_text(encoding='utf8')
 if '2026-11-29 v058：' not in text:agents.write_text('2026-11-29 v058：用户认可v057有所改善并要求加强鼓/补场景音乐。八关鼓+1.2dB，吉他分轨沿用；原片头/二四关Boss/胜利/最终胜利/失败/字幕长曲改编并按原生代码只读切换，保留原版选项与设置。新增曲目技术/源包路由/自然结尾夹具/404回退/设置两进程检查通过，听感待用户。仅PC，无新安卓/实战全通。所有旧包/素材/音轨/视频/存档保留，完整原则和边界见verification-v058/HANDOFF.md。\n\n'+text,encoding='utf8')
 root=R/'HANDOFF.md';text=root.read_text(encoding='utf8')
 if '# v058 架子鼓加强与场景音乐补齐' not in text:root.write_text(text+'\n\n---\n\n'+handoff,encoding='utf8')
 launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
 if 'ContraHD-PC-v058' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v057','if exist "dist\\ContraHD-PC-v058\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v058\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v057',1)
 launcher.write_text(text,encoding='utf8');(R/'launch-modern-v058.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v058\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v058-99Lives-Test.zip';assert not archive.exists()
 files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for i,p in enumerate(files):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive) as z:assert z.testzip() is None;assert len(z.namelist())==len(files)
 report=dict(path=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),files=len(files),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False),flush=True)
