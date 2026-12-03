from pathlib import Path
import hashlib,json,shutil,sys,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v059';P=R/'dist/ContraHD-PC-v059';old=R/'dist/ContraHD-PC-v058'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize' not in sys.argv:
 assert json.loads((Q/'source-report.json').read_text(encoding='utf8'))['passed'];assert not P.exists()
 shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';shell=P/'resources/app'
 names=['preview-v059.html','game-modern-v059.js','campaign-v059.js','campaign-v059.css','boot-v059.js','boot-phases-v059.js']
 for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
 shutil.copy2(pc/'preview-v059.html',pc/'index.html');shutil.copytree(R/'art/v059-ui',P/'resources/app/game/art/v059-ui')
 for source,dest in [('main-v059.cjs','main.cjs'),('preload-v059.cjs','preload.cjs'),('campaign-store-v059.cjs','campaign-store-v059.cjs')]:shutil.copy2(R/'pc-shell'/source,shell/dest)
 meta=json.loads((shell/'package.json').read_text());meta['version']='0.59.0';(shell/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
 for name in ['交接说明.md','先读我.txt','修正版检查.json']:
  p=P/name
  if p.exists():p.rename(P/('上版v058'+name))
 kept=0
 for f in (old/'resources/app/game').rglob('*'):
  if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(P/f.relative_to(old));kept+=1
 assert sha(shell/'private/local-game.nes')==sha(old/'resources/app/private/local-game.nes')
 assert sha(shell/'music-settings-v055.cjs')==sha(old/'resources/app/music-settings-v055.cjs')
 report=dict(passed=True,preservedGameFiles=kept,ROMMusicArtUnchanged=True,newCampaignStore='Separate campaign-v059.json.gz with atomic writes and validated backup; old save-v005.json untouched',sourceHashes={n:sha(pc/n) for n in names+['index.html']})
 (Q/'package.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False),flush=True)
else:
 names=['source-report','package-report','storage-report','fallback-report','package']
 reports={n:json.loads((Q/(n+'.json')).read_text(encoding='utf8')) for n in names};assert all(r['passed'] for r in reports.values())
 exe=json.loads((Q/'executable/pc-verification.json').read_text(encoding='utf8'));assert exe['passed'];reports['executable']=exe
 pc=P/'resources/app/game/pc-app'
 for name,digest in reports['package']['sourceHashes'].items():assert sha(pc/name)==digest
 principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
 start=principles.index('唯一玩法例外：');end=principles.index('\n\n',start)
 principles=principles[:start]+'''当前用户新授权的玩法例外（v059起，覆盖旧99命规则）：闯关模式初始3条命，保留原版分数加命，生命耗尽可不限次数从死亡关起点新开一轮；挑战模式固定3条命，不按分数加命，耗尽只能从第一关新开一轮。生命随原生死亡消耗，不逐帧/逐关补满，普通过关不重置生命；挑战失败存档记录必须保留，不能通过继续游戏回到耗尽前的生命。新模式以独立存档持久化当前角色、模式、剩余生命及最近保存点，已实际通关关卡才能重玩。旧99命包和旧存档原件保留，仅在导入旧存档到新闯关模式时按本轮规则开始3命，不修改旧文件。蓝/红主角仅按原生姿态染色，不开启第二玩家或改变能力。''' +principles[end:]
 handoff='''# v059 启动、主菜单与双模式闯关

2026-11-29。最新用户明确授权替代99命测试流程：exe进入带真实工作进度百分比的加载页，随后主菜单为开始游戏、继续游戏、选择关卡及独立设置。沿用既有原版风格高清标题背景，通过CSS遮住旧1/2 PLAYER文字，不修改原画稿；开始/选关后选择蓝或红主角。闯关模式初始3命、保留原版分数加命，耗尽从死亡关起点不限次数重新开始。用户补充：只有挑战模式固定3命、不额外加命，耗尽从第一关重新开始。此规则覆盖历史交接里的99命唯一例外，其余不可变原则继续有效。

加载百分比按成功读取资源的实际字节权重及核心/人物/地图/界面/存档五个完成阶段推进，非定时假进度。所有准备完成才100%进入高清菜单；部分高清资源失败仍可明确选择兼容画面进入，不锁死开始。加载清单来自v058成功启动资源记录，构建时按当前文件尺寸更新，音乐/入关状态缓存不作为开局完成条件。画面素材/原ROM/原生地图与动作/音乐资源与v058逐字节保留。

单人主角沿用同一套原生动作、时序和能力。红色对玩家高清画稿的蓝衣区域做缓存换色；原版兼容显示按实际P1 OAM非透明像素和原生颜色匹配染色。不会将P2加入游戏或修改原生碰撞/能力，原生闪烁与不可见帧保留。八关抽样检查在原生可见帧比较红蓝画面和只读状态，不能当作所有动作画面验收。

死亡、分数加命沿原生CPU生命写入观察，挑战模式仅阻止生命增加写入；新开一轮按2备用+当前生命设置3命，不逐帧补满。原生最后一次死亡动画及进入Game Over声音后显示新失败面板；失败曲播放一次。闯关重开当前关，挑战重开第一关，均保留选定角色。通过新开关卡核心取代原版有限continue次数，不改战斗过程的规则。正常过关携带剩余生命，不自动重置。关卡解锁只记录实际原生关卡递进与最终结尾状态，直接选择测试关卡不推定前面已通关；挑战失败不清掉全局既得通关解锁。

自动存档在入关/落地检查点、原生死亡或加命、约12秒的安全游玩点、暂停和退出时保存。独立campaign-v059.json.gz存角色/模式/生命/状态快照/解锁/设置，原save-v005.json不覆盖。CPU死亡事件立即安排持久化，挑战耗尽写入重新开始标志并移除旧快照，继续游戏不能退回旧生命；普通耗尽继续从当前关起点开3命。写入串行、gzip压缩、临时文件原子替换，并保留通过校验的上一份备份。启动读取损坏主档时回退备份，存储不可用显示错误不阻止游玩。旧v005存档仅导入新闯关记录，保留原件，不据旧练习关卡推定解锁。首次没有存档时继续游戏灰显；新开游戏后自动可继续。

设置提供原版/新版音乐、总音量、高清人物/地图、立体材质/细节、远景/天气/环境动态、全屏及操作说明。音乐选项沿用稳定userData IPC保存；音量与画面选项在新存档保存。全屏为即时窗口操作。没有新增在线素材或新音乐合成，保留v058音乐路由与缓存。

验证证据：source-report.json和package-report.json包含实际鼠标点击主菜单/选人/设置、加载进度单调至100%、红蓝差异/绘制只读、八关入口及原生闪烁等待、原版加命/挑战阻止加命、生命耗尽/两种重开目标、锁定关卡/解锁 bookkeeping、保存点恢复、设置及页面重载。原生死亡函数调用+后续原生帧推进的隔离失败夹具验证Game Over面板/音乐及重开；关卡解锁测试含明确标注的状态转移夹具，不是实际Boss通关。storage-report.json验证压缩原子存档/坏档备份/中断写入/串行写入/旧档保留；fallback-report.json验证高清404后兼容进入；executable/pc-verification.json来自实际最终EXE隔离配置的双模式/存读档冒烟检查。没有新安卓/荣耀WIN真机验证、八关连续实战通关或全部动作美术验收。旧第三关落石/Boss/特定跳跃和第八关接缝问题本轮未改。

保留所有旧独立包、原素材、音轨、视频及用户存档；默认电脑版改v059。新入口launch-modern-v059.cmd，新包去掉99Lives命名以免误导。以下完整原则按最新生命/续关授权更新。

## 高清重制不可变原则（每份交接继续保留）'''+principles
 (Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v059\n启动百分比加载→主菜单。开始游戏后选择蓝/红主角与模式。闯关：初始3命，原版分数加命，耗尽重开当前关。挑战：固定3命，耗尽从第一关重来。进度自动保存；继续游戏读最近存档点；选关只开放已通关关卡。设置含音乐、音量、画面与全屏。旧包及旧存档保留，新存档独立保存。\n',encoding='utf8')
 (P/'修正版检查.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
 agents=R/'AGENTS.md';text=agents.read_text(encoding='utf8');first=text.split('\n\n',1)
 if first[0].startswith('2026-11-29 v059'):text=first[1]
 agents.write_text('2026-11-29 v059：用户最新规则已实现：闯关3命起、保留原版加命、耗尽不限次重开当前关；挑战固定3命不加命、耗尽重开第一关，覆盖历史99命例外。百分比加载、标题背景三主入口/设置、蓝红选人、自动存档/继续点、已通关选关接入。源/包/实际EXE与隔离存储/失败路由/404兼容检查通过；非实战全通/全部美术验收，无安卓。新存档独立且旧包/原素材/视频/旧档保留。完整更新原则与证据在verification-v059/HANDOFF.md。\n\n'+text,encoding='utf8')
 root=R/'HANDOFF.md';text=root.read_text(encoding='utf8')
 if '# v059 启动、主菜单与双模式闯关' not in text:root.write_text(text+'\n\n---\n\n'+handoff,encoding='utf8')
 launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
 if 'ContraHD-PC-v059' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v058','if exist "dist\\ContraHD-PC-v059\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v059\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v058',1)
 launcher.write_text(text,encoding='utf8');(R/'launch-modern-v059.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v059\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v059.zip';assert not archive.exists();files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for i,p in enumerate(files):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive) as z:assert z.testzip() is None;assert len(z.namelist())==len(files)
 release=dict(path=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),files=len(files),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
