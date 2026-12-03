from pathlib import Path
import hashlib,json,shutil,sys,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v057';D=R/'art/v057-music'
P=R/'dist/ContraHD-PC-v057';old=R/'dist/ContraHD-PC-v056'
def sha(p):return hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
if '--finalize' not in sys.argv:
 assert json.loads((Q/'audio-check.json').read_text(encoding='utf8'))['passed']
 assert not P.exists(),'Preserve previous releases; do not overwrite.'
 for before,after,pairs in [
  ('pc-app/music-v056.js','pc-app/music-v057.js',[('v056-music','v057-music')]),
  ('pc-app/game-modern-v056.js','pc-app/game-modern-v057.js',[("version:'0.56.0'","version:'0.57.0'")]),
  ('pc-app/preview-v056.html','pc-app/preview-v057.html',[('v0.56','v0.57'),('music-v056.js','music-v057.js'),('game-modern-v056.js','game-modern-v057.js'),('flow-v056.js','flow-v057.js')]),
  ('tools/ui-modern-v056.cjs','tools/ui-modern-v057.cjs',[('v0.56','v0.57')]),
  ('tools/check-music-v056.cjs','tools/check-music-v057.cjs',[('v056','v057'),('music056','music057')])]:
  text=(R/before).read_text(encoding='utf8')
  for a,b in pairs:assert a in text;text=text.replace(a,b)
  (R/after).write_text(text,encoding='utf8')
 shutil.copy2(R/'pc-app/flow-v056.js',R/'pc-app/flow-v057.js')
 shutil.copytree(old,P)
 pc=P/'resources/app/game/pc-app';app=P/'resources/app'
 for name in ['preview-v057.html','game-modern-v057.js','flow-v057.js','music-v057.js']:shutil.copy2(R/'pc-app'/name,pc/name)
 shutil.copy2(pc/'preview-v057.html',pc/'index.html');shutil.copytree(D,P/'resources/app/game/art/v057-music')
 meta=json.loads((app/'package.json').read_text());meta['version']='0.57.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
 for name in ['交接说明.md','先读我.txt','修正版检查.json']:
  p=P/name
  if p.exists():p.rename(P/('上版v056'+name))
 count=0
 for p in (old/'resources/app/game').rglob('*'):
  if p.is_file() and p.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(p)==sha(P/p.relative_to(old));count+=1
 for name in ['main.cjs','preload.cjs','music-settings-v055.cjs','private/local-game.nes']:assert sha(app/name)==sha(old/'resources/app'/name)
 report=dict(passed=True,preservedGameFiles=count,shellSettingsROMUnchanged=True,gameplayOnlyVersionChanged=True,
  files={n:sha(pc/n) for n in ['preview-v057.html','game-modern-v057.js','flow-v057.js','music-v057.js','index.html']})
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
else:
 runtime=json.loads((Q/'package-report.json').read_text(encoding='utf8'));audio=json.loads((Q/'audio-check.json').read_text(encoding='utf8'))
 assert runtime['passed'] and audio['passed']
 manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'));pc=P/'resources/app/game/pc-app'
 for t in manifest['tracks']:
  assert sha(D/t['file'])==t['sha256']==sha(P/'resources/app/game/art/v057-music'/t['file'])
  oldtr=json.loads((R/'art/v056-music/manifest.json').read_text(encoding='utf8'))['tracks'][t['stage']-1]
  for key in ['musicCodes','duration','loopStart','loopEnd','cycleFrames','subdivisionFrames','sourceEntryNativeFrame','sourceSHA256']:assert t[key]==oldtr[key]
 assert (pc/'game-modern-v057.js').read_text(encoding='utf8').replace("version:'0.57.0'","version:'0.56.0'")==(R/'pc-app/game-modern-v056.js').read_text(encoding='utf8')
 assert (pc/'flow-v057.js').read_bytes()==(R/'pc-app/flow-v056.js').read_bytes()
 principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
 handoff='''# v057 吉他噪感收敛与架子鼓前移

2026-11-28。用户要求电吉他稍微减少、多来架子鼓，补充电吉他杂音过重。本轮对八关已有校订版声部分轨重新混音：两个旋律吉他同减1.8dB，左右节奏吉他各减3dB，架子鼓加1.3dB，贝斯不变。吉他低频杂波与2.9/4.6kHz刺耳频段收敛，5.1/5.5kHz低通，零相位滤波不延迟音符；保持两个原生旋律声部的相对RMS比例。不是重新推理低增益音箱，也不能称完全去除非线性失真；本轮实际做的是减法均衡与声部平衡。4.5～11kHz吉他能量约降低10～14dB（含音量调整），不能将该数值当作用户听感验收。

复用v056第二至八关修订音符及v055保留的第一关分轨，原曲旋律、节奏、鼓击事件文件逐字节一致，未新增鼓击、改音高或变速。首关也按这次新的混音要求调整，不再声称与旧版音轨逐字节一致。旧分轨只保存到曲末，原先折回循环起点的一秒释放尾音从旧混音按归一化系数恢复，保留为共享释放总线并轻降0.5dB，不能冒称逐乐器尾音独立精确还原。原诊断鼓分轨有极少PCM16饱和样本，利用无削波的旧混音恢复对应鼓峰；新中间分轨用浮点WAV，混音后统一母带限峰，不在分轨导出时截断峰值。8毫秒循环去咔哒处理沿用。

八关解码、有限样本、峰值和循环边界检查通过；原生音乐代码、入关偏移、循环长度及事件哈希不变。新包隐藏Electron窗口实际点击开始、八关音频加载、切回原版、暂停恢复、特殊曲目退出、只读核心与两关缓存检查通过，证据在audio-check.json与package-report.json。曲谱/采样基音校准沿用v056，音符事件未变，不将滤波统计当作新的听辨或每音符基频验收。设置IPC/preload/壳层/ROM与v056一致，原版/新版选择保存沿用v055验证，本轮未重跑两进程设置持久化或独立EXE存读档全套检查。

电脑版v057沿用原版/新版音乐选择。Boss/死亡/清关/结尾仍原曲，此处仅八关背景音乐。36秒首关试听与八关各10秒约82秒短听在art/v057-listening；试听拷贝单独淡出，游戏音轨保持循环。没有新安卓/荣耀WIN真机验证、八关完整连续通关或用户听感认可。旧包、音乐、素材、视频与存档全部保留。音源/模型/IR许可证和来源限制沿用v056并随资源复制。地图、人物动作、机制及已知第三关落石/Boss/跳跃、第八关接缝等问题本轮未改。

## 高清重制不可变原则（每份交接继续保留）'''+principles
 (Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v057\n八关吉他减少刺耳高频与叠加音量，架子鼓前移；旋律、速度及玩法沿用。菜单背景音乐可切原版/新版并保存选择。Boss/清关/结尾仍原曲。本版听感待反馈。\n',encoding='utf8')
 (P/'修正版检查.json').write_text(json.dumps(dict(passed=True,audio=audio,runtime=runtime),ensure_ascii=False,indent=2),encoding='utf8')
 agents=R/'AGENTS.md';text=agents.read_text(encoding='utf8')
 note='2026-11-28 v057：按用户最新反馈八关旋律吉他-1.8dB、节奏吉他-3dB、鼓+1.3dB，减法EQ收敛高频噪感；并非重新低增益音箱推理。音符/鼓击/速度/入关及循环参数不变。音频与新包八关加载/开始/切换暂停/只读检查通过；听感待用户。仅PC，无新安卓/全通。旧包/素材/音轨/视频/存档保留，完整原则和技术边界见verification-v057/HANDOFF.md。\n\n'
 if '2026-11-28 v057：' not in text:agents.write_text(note+text,encoding='utf8')
 root=R/'HANDOFF.md';text=root.read_text(encoding='utf8')
 if '# v057 吉他噪感收敛与架子鼓前移' not in text:root.write_text(text+'\n\n---\n\n'+handoff,encoding='utf8')
 launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
 if 'ContraHD-PC-v057' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v056','if exist "dist\\ContraHD-PC-v057\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v057\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v056',1)
 launcher.write_text(text,encoding='utf8')
 (R/'launch-modern-v057.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v057\\ContraHD.exe"\n',encoding='utf8')
 zpath=R/'dist/ContraHD-PC-v057-99Lives-Test.zip';assert not zpath.exists()
 files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
 with zipfile.ZipFile(zpath,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for i,p in enumerate(files):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(zpath) as z:assert z.testzip() is None;assert len(z.namelist())==len(files)
 release=dict(path=str(zpath),sha256=sha(zpath),bytes=zpath.stat().st_size,files=len(files),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
